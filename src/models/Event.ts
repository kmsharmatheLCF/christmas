import mongoose, { Schema, type Document, type Model } from 'mongoose';
import type { EventStatus, RegistrationStatus } from '@/types';

export interface IEvent extends Document {
  _id: mongoose.Types.ObjectId;
  eventKey: string;
  eventName: string;
  registrationStart: Date;
  registrationEnd: Date;
  revealStart: Date;
  revealEnd: Date;
  registrationStatus: RegistrationStatus;
  eventStatus: EventStatus;
  manualRegistrationClosed: boolean;
  manualRevealStarted: boolean;
  assignmentsGenerated: boolean;
  assignmentsGeneratedAt: Date | null;
  generationLock: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const EventSchema = new Schema<IEvent>(
  {
    eventKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    eventName: {
      type: String,
      required: true,
      trim: true,
    },
    registrationStart: {
      type: Date,
      required: true,
    },
    registrationEnd: {
      type: Date,
      required: true,
    },
    revealStart: {
      type: Date,
      required: true,
    },
    revealEnd: {
      type: Date,
      required: true,
    },
    registrationStatus: {
      type: String,
      enum: ['upcoming', 'open', 'closed'],
      default: 'upcoming',
    },
    eventStatus: {
      type: String,
      enum: [
        'pending',
        'registration_open',
        'registration_closed',
        'assignments_ready',
        'reveal_open',
        'completed',
      ],
      default: 'pending',
    },
    manualRegistrationClosed: {
      type: Boolean,
      default: false,
    },
    manualRevealStarted: {
      type: Boolean,
      default: false,
    },
    assignmentsGenerated: {
      type: Boolean,
      default: false,
    },
    assignmentsGeneratedAt: {
      type: Date,
      default: null,
    },
    generationLock: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    collection: 'events',
  }
);

export const Event: Model<IEvent> =
  mongoose.models.Event || mongoose.model<IEvent>('Event', EventSchema);
