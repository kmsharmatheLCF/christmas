import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IAssignment extends Document {
  _id: mongoose.Types.ObjectId;
  giverId: mongoose.Types.ObjectId;
  receiverId: mongoose.Types.ObjectId;
  eventId: mongoose.Types.ObjectId;
  assignedAt: Date;
}

const AssignmentSchema = new Schema<IAssignment>(
  {
    giverId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    receiverId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    eventId: {
      type: Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    assignedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    collection: 'secretSantaAssignments',
  }
);

// Ensure one assignment per giver per event and one recipient per event
AssignmentSchema.index({ eventId: 1, giverId: 1 }, { unique: true });
AssignmentSchema.index({ eventId: 1, receiverId: 1 }, { unique: true });

// Prevent self-assignment at the schema validation level
AssignmentSchema.pre('validate', function () {
  if (this.giverId && this.receiverId && this.giverId.equals(this.receiverId)) {
    throw new Error('A participant cannot be assigned to themselves.');
  }
});

export const Assignment: Model<IAssignment> =
  mongoose.models.Assignment ||
  mongoose.model<IAssignment>('Assignment', AssignmentSchema);
