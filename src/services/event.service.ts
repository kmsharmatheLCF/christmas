import { connectToDatabase } from '@/lib/mongodb';
import { getEnvConfig } from '@/lib/env';
import { Event, type IEvent } from '@/models/Event';
import { User } from '@/models/User';
import type { EventStatus, PublicEventStatus, RegistrationStatus } from '@/types';

export interface ComputedEventState {
  registrationStatus: RegistrationStatus;
  eventStatus: EventStatus;
  canRegister: boolean;
  canReveal: boolean;
}

export function computeEventState(event: IEvent, now: Date = new Date()): ComputedEventState {
  const nowMs = now.getTime();
  const regStartMs = event.registrationStart.getTime();
  const regEndMs = event.registrationEnd.getTime();
  const revealStartMs = event.revealStart.getTime();
  const revealEndMs = event.revealEnd.getTime();

  let registrationStatus: RegistrationStatus;
  if (event.manualRegistrationClosed || event.assignmentsGenerated || nowMs > regEndMs) {
    registrationStatus = 'closed';
  } else if (nowMs < regStartMs) {
    registrationStatus = 'upcoming';
  } else {
    registrationStatus = 'open';
  }

  const canRegister = registrationStatus === 'open';

  const revealTimeReached = event.manualRevealStarted || nowMs >= revealStartMs;
  const revealWindowEnded = nowMs > revealEndMs && !event.manualRevealStarted;
  const canReveal = event.assignmentsGenerated && revealTimeReached && !revealWindowEnded;

  let eventStatus: EventStatus;
  if (event.assignmentsGenerated) {
    if (revealWindowEnded) {
      eventStatus = 'completed';
    } else if (revealTimeReached) {
      eventStatus = 'reveal_open';
    } else {
      eventStatus = 'assignments_ready';
    }
  } else if (registrationStatus === 'open') {
    eventStatus = 'registration_open';
  } else if (registrationStatus === 'closed') {
    eventStatus = 'registration_closed';
  } else {
    eventStatus = 'pending';
  }

  return {
    registrationStatus,
    eventStatus,
    canRegister,
    canReveal,
  };
}

export async function getOrCreateActiveEvent(): Promise<IEvent> {
  await connectToDatabase();
  const config = getEnvConfig();

  let event = await Event.findOne({ eventKey: config.eventKey });

  if (!event) {
    try {
      event = await Event.create({
        eventKey: config.eventKey,
        eventName: config.eventName,
        registrationStart: config.registrationStart,
        registrationEnd: config.registrationEnd,
        revealStart: config.revealStart,
        revealEnd: config.revealEnd,
        registrationStatus: 'upcoming',
        eventStatus: 'pending',
        manualRegistrationClosed: false,
        manualRevealStarted: false,
        assignmentsGenerated: false,
        assignmentsGeneratedAt: null,
        generationLock: false,
      });
    } catch {
      // Handle race condition where another request created the event simultaneously
      event = await Event.findOne({ eventKey: config.eventKey });
      if (!event) {
        throw new Error('Failed to initialize the Secret Santa event.');
      }
    }
  } else {
    // Keep schedule dates and event name synced with environment/default config
    const datesChanged =
      event.registrationStart.getTime() !== config.registrationStart.getTime() ||
      event.registrationEnd.getTime() !== config.registrationEnd.getTime() ||
      event.revealStart.getTime() !== config.revealStart.getTime() ||
      event.revealEnd.getTime() !== config.revealEnd.getTime() ||
      event.eventName !== config.eventName;

    if (datesChanged) {
      event.eventName = config.eventName;
      event.registrationStart = config.registrationStart;
      event.registrationEnd = config.registrationEnd;
      event.revealStart = config.revealStart;
      event.revealEnd = config.revealEnd;
      const recomputed = computeEventState(event, new Date());
      event.registrationStatus = recomputed.registrationStatus;
      event.eventStatus = recomputed.eventStatus;
      await event.save();
    }
  }

  return event;
}

export async function getPublicEventStatus(): Promise<PublicEventStatus> {
  const event = await getOrCreateActiveEvent();
  const now = new Date();
  const computed = computeEventState(event, now);
  const totalParticipants = await User.countDocuments({ isRegistered: true });

  // Sync persisted statuses if changed
  if (
    event.registrationStatus !== computed.registrationStatus ||
    event.eventStatus !== computed.eventStatus
  ) {
    event.registrationStatus = computed.registrationStatus;
    event.eventStatus = computed.eventStatus;
    await event.save();
  }

  return {
    eventId: event._id.toString(),
    eventName: event.eventName,
    registrationStart: event.registrationStart.toISOString(),
    registrationEnd: event.registrationEnd.toISOString(),
    revealStart: event.revealStart.toISOString(),
    revealEnd: event.revealEnd.toISOString(),
    registrationStatus: computed.registrationStatus,
    eventStatus: computed.eventStatus,
    assignmentsGenerated: event.assignmentsGenerated,
    totalParticipants,
    canRegister: computed.canRegister,
    canReveal: computed.canReveal,
    serverTime: now.toISOString(),
  };
}
