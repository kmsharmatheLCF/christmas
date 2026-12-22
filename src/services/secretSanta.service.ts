import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/mongodb';
import { Event } from '@/models/Event';
import { User } from '@/models/User';
import { Assignment } from '@/models/Assignment';
import {
  generateDerangementAssignments,
  InsufficientParticipantsError,
} from '@/utils/assignment';
import { computeEventState, getOrCreateActiveEvent } from './event.service';
import type { AdminOverviewDTO, SantaStatusDTO } from '@/types';

export class SecretSantaError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = 'SecretSantaError';
    this.statusCode = statusCode;
  }
}

export async function getParticipantSantaStatus(userId: string): Promise<SantaStatusDTO> {
  await connectToDatabase();

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new SecretSantaError('Invalid participant session.', 401);
  }

  const [event, user] = await Promise.all([
    getOrCreateActiveEvent(),
    User.findById(userId).lean(),
  ]);

  if (!user || !user.isRegistered) {
    throw new SecretSantaError('You are not registered for this Secret Santa event.', 403);
  }

  const state = computeEventState(event, new Date());

  let recipientName: string | null = null;
  if (user.hasRevealed && event.assignmentsGenerated) {
    const assignment = await Assignment.findOne({
      eventId: event._id,
      giverId: user._id,
    })
      .populate<{ receiverId: { name: string } }>('receiverId', 'name')
      .lean();

    recipientName = assignment?.receiverId?.name ?? null;
  }

  let message = 'Your Secret Santa match reveal date is pending. Check back once announced!';
  if (user.hasRevealed && recipientName) {
    message = `You have already revealed your Secret Santa recipient.`;
  } else if (state.canReveal) {
    message = 'Your Secret Santa match is ready! Tap the button below to reveal.';
  } else if (!event.assignmentsGenerated && state.registrationStatus === 'closed') {
    message = 'Registration is closed. Waiting for the organizer to generate Secret Santa matches.';
  } else if (state.registrationStatus === 'open') {
    message = 'Registration is currently open. The Secret Santa reveal date is pending announcement.';
  }

  return {
    eventName: event.eventName,
    registrationStatus: state.registrationStatus,
    eventStatus: state.eventStatus,
    assignmentsGenerated: event.assignmentsGenerated,
    revealStart: event.revealStart.toISOString(),
    revealEnd: event.revealEnd.toISOString(),
    canReveal: state.canReveal,
    hasRevealed: user.hasRevealed,
    revealedAt: user.revealedAt ? user.revealedAt.toISOString() : null,
    recipientName,
    message,
  };
}

export async function revealSecretSantaForUser(userId: string): Promise<{
  recipientName: string;
  alreadyRevealed: boolean;
  revealedAt: string;
}> {
  await connectToDatabase();

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new SecretSantaError('Invalid participant session.', 401);
  }

  const event = await getOrCreateActiveEvent();
  const state = computeEventState(event, new Date());

  const user = await User.findById(userId).lean();
  if (!user || !user.isRegistered) {
    throw new SecretSantaError('You must be registered to participate in Secret Santa.', 403);
  }

  if (!event.assignmentsGenerated) {
    throw new SecretSantaError(
      'Secret Santa assignments have not been generated yet. Please check back soon!',
      403
    );
  }

  if (!state.canReveal && !user.hasRevealed) {
    throw new SecretSantaError(
      'The Secret Santa reveal date is pending. Please wait for the organizer to start the reveal.',
      403
    );
  }

  const assignment = await Assignment.findOne({
    eventId: event._id,
    giverId: user._id,
  })
    .populate<{ receiverId: { name: string } }>('receiverId', 'name')
    .lean();

  if (!assignment || !assignment.receiverId?.name) {
    throw new SecretSantaError(
      'No Secret Santa assignment was found for your account. Please contact the admin.',
      404
    );
  }

  // Atomic check-and-set to handle simultaneous reveal clicks safely
  const now = new Date();
  const updatedUser = await User.findOneAndUpdate(
    { _id: user._id, hasRevealed: false },
    { $set: { hasRevealed: true, revealedAt: now } },
    { new: true }
  ).lean();

  if (!updatedUser) {
    return {
      recipientName: assignment.receiverId.name,
      alreadyRevealed: true,
      revealedAt: user.revealedAt ? user.revealedAt.toISOString() : now.toISOString(),
    };
  }

  return {
    recipientName: assignment.receiverId.name,
    alreadyRevealed: false,
    revealedAt: updatedUser.revealedAt ? updatedUser.revealedAt.toISOString() : now.toISOString(),
  };
}

export async function generateAssignmentsForActiveEvent(): Promise<{
  totalAssigned: number;
  generatedAt: string;
}> {
  await connectToDatabase();
  const event = await getOrCreateActiveEvent();

  if (event.assignmentsGenerated) {
    throw new SecretSantaError(
      'Secret Santa assignments have already been generated and are locked permanently.',
      409
    );
  }

  // Atomic lock prevents concurrent requests from generating conflicting assignments
  const lockedEvent = await Event.findOneAndUpdate(
    { _id: event._id, assignmentsGenerated: false, generationLock: false },
    { $set: { generationLock: true } },
    { new: true }
  );

  if (!lockedEvent) {
    throw new SecretSantaError(
      'Assignment generation is already in progress or has already completed.',
      409
    );
  }

  try {
    const participants = await User.find({ isRegistered: true })
      .select('_id name')
      .lean();

    if (participants.length < 2) {
      throw new InsufficientParticipantsError(participants.length);
    }

    const participantIds = participants.map((p) => p._id.toString());
    const pairs = generateDerangementAssignments(participantIds);
    const now = new Date();

    const docs = pairs.map((pair) => ({
      eventId: lockedEvent._id,
      giverId: new mongoose.Types.ObjectId(pair.giverId),
      receiverId: new mongoose.Types.ObjectId(pair.receiverId),
      assignedAt: now,
    }));

    // Try MongoDB transaction (supported on Atlas replica sets)
    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        const existingCount = await Assignment.countDocuments({ eventId: lockedEvent._id }).session(session);
        if (existingCount > 0) {
          throw new SecretSantaError('Assignments already exist for this event.', 409);
        }

        await Assignment.insertMany(docs, { session, ordered: true });
        await Event.updateOne(
          { _id: lockedEvent._id },
          {
            $set: {
              assignmentsGenerated: true,
              assignmentsGeneratedAt: now,
              manualRegistrationClosed: true,
              registrationStatus: 'closed',
              eventStatus:
                lockedEvent.manualRevealStarted || now >= lockedEvent.revealStart
                  ? 'reveal_open'
                  : 'assignments_ready',
              generationLock: false,
            },
          },
          { session }
        );
      });
    } catch (txError: unknown) {
      const txMsg = txError instanceof Error ? txError.message : '';
      // Fallback for standalone local MongoDB without replica set transactions
      if (txMsg.includes('Transaction numbers are only allowed on a replica set')) {
        const existingCount = await Assignment.countDocuments({ eventId: lockedEvent._id });
        if (existingCount > 0) {
          throw new SecretSantaError('Assignments already exist for this event.', 409);
        }
        await Assignment.insertMany(docs, { ordered: true });
        await Event.updateOne(
          { _id: lockedEvent._id },
          {
            $set: {
              assignmentsGenerated: true,
              assignmentsGeneratedAt: now,
              manualRegistrationClosed: true,
              registrationStatus: 'closed',
              eventStatus:
                lockedEvent.manualRevealStarted || now >= lockedEvent.revealStart
                  ? 'reveal_open'
                  : 'assignments_ready',
              generationLock: false,
            },
          }
        );
      } else {
        throw txError;
      }
    } finally {
      await session.endSession();
    }

    return {
      totalAssigned: docs.length,
      generatedAt: now.toISOString(),
    };
  } catch (error) {
    // Release lock cleanly on failure
    await Event.updateOne(
      { _id: lockedEvent._id },
      { $set: { generationLock: false } }
    );

    if (error instanceof InsufficientParticipantsError) {
      throw new SecretSantaError(error.message, 400);
    }
    throw error;
  }
}

export async function getAdminOverview(): Promise<AdminOverviewDTO> {
  await connectToDatabase();
  const event = await getOrCreateActiveEvent();
  const now = new Date();
  const state = computeEventState(event, now);

  const [participants, assignments] = await Promise.all([
    User.find({ isRegistered: true })
      .select('name email isRegistered hasRevealed revealedAt createdAt')
      .sort({ createdAt: 1 })
      .lean(),
    event.assignmentsGenerated
      ? Assignment.find({ eventId: event._id })
          .populate<{ giverId: { _id: mongoose.Types.ObjectId; name: string } }>('giverId', 'name')
          .populate<{ receiverId: { _id: mongoose.Types.ObjectId; name: string } }>('receiverId', 'name')
          .sort({ assignedAt: 1 })
          .lean()
      : Promise.resolve([]),
  ]);

  return {
    event: {
      eventId: event._id.toString(),
      eventName: event.eventName,
      registrationStart: event.registrationStart.toISOString(),
      registrationEnd: event.registrationEnd.toISOString(),
      revealStart: event.revealStart.toISOString(),
      revealEnd: event.revealEnd.toISOString(),
      registrationStatus: state.registrationStatus,
      eventStatus: state.eventStatus,
      assignmentsGenerated: event.assignmentsGenerated,
      assignmentsGeneratedAt: event.assignmentsGeneratedAt
        ? event.assignmentsGeneratedAt.toISOString()
        : null,
      manualRegistrationClosed: event.manualRegistrationClosed,
      manualRevealStarted: event.manualRevealStarted,
      totalParticipants: participants.length,
      canRegister: state.canRegister,
      canReveal: state.canReveal,
      serverTime: now.toISOString(),
    },
    participants: participants.map((p) => ({
      id: p._id.toString(),
      name: p.name,
      email: p.email ?? '',
      isRegistered: p.isRegistered,
      hasRevealed: p.hasRevealed,
      revealedAt: p.revealedAt ? p.revealedAt.toISOString() : null,
      createdAt: p.createdAt.toISOString(),
    })),
    assignments: assignments.map((a) => ({
      id: a._id.toString(),
      giverId: a.giverId?._id?.toString() ?? '',
      giverName: a.giverId?.name ?? 'Unknown',
      receiverId: a.receiverId?._id?.toString() ?? '',
      receiverName: a.receiverId?.name ?? 'Unknown',
      assignedAt: a.assignedAt.toISOString(),
    })),
  };
}

export async function setRegistrationClosed(closed: boolean): Promise<void> {
  await connectToDatabase();
  const event = await getOrCreateActiveEvent();

  if (!closed && event.assignmentsGenerated) {
    throw new SecretSantaError(
      'Registration cannot be reopened after Secret Santa assignments have been generated.',
      400
    );
  }

  event.manualRegistrationClosed = closed;
  const state = computeEventState(event, new Date());
  event.registrationStatus = state.registrationStatus;
  event.eventStatus = state.eventStatus;
  await event.save();
}

export async function startRevealEvent(): Promise<void> {
  await connectToDatabase();
  const event = await getOrCreateActiveEvent();

  if (!event.assignmentsGenerated) {
    throw new SecretSantaError(
      'Generate Secret Santa assignments before starting the reveal event.',
      400
    );
  }

  event.manualRevealStarted = true;
  event.manualRegistrationClosed = true;
  event.registrationStatus = 'closed';
  event.eventStatus = 'reveal_open';
  await event.save();
}
