export type UserRole = 'participant' | 'admin';

export type RegistrationStatus = 'upcoming' | 'open' | 'closed';

export type EventStatus =
  | 'pending'
  | 'registration_open'
  | 'registration_closed'
  | 'assignments_ready'
  | 'reveal_open'
  | 'completed';

export interface SessionPayload {
  userId: string;
  name: string;
  email?: string;
  role: UserRole;
}

export interface PublicEventStatus {
  eventId: string;
  eventName: string;
  registrationStart: string;
  registrationEnd: string;
  revealStart: string;
  revealEnd: string;
  registrationStatus: RegistrationStatus;
  eventStatus: EventStatus;
  assignmentsGenerated: boolean;
  totalParticipants: number;
  canRegister: boolean;
  canReveal: boolean;
  serverTime: string;
}

export interface ParticipantDTO {
  id: string;
  name: string;
  email: string;
  isRegistered: boolean;
  hasRevealed: boolean;
  revealedAt: string | null;
  createdAt: string;
}

export interface AdminAssignmentDTO {
  id: string;
  giverId: string;
  giverName: string;
  receiverId: string;
  receiverName: string;
  assignedAt: string;
}

export interface AdminOverviewDTO {
  event: PublicEventStatus & {
    manualRegistrationClosed: boolean;
    manualRevealStarted: boolean;
    assignmentsGeneratedAt: string | null;
  };
  participants: ParticipantDTO[];
  assignments: AdminAssignmentDTO[];
}

export interface SantaStatusDTO {
  eventName: string;
  registrationStatus: RegistrationStatus;
  eventStatus: EventStatus;
  assignmentsGenerated: boolean;
  revealStart: string;
  revealEnd: string;
  canReveal: boolean;
  hasRevealed: boolean;
  revealedAt: string | null;
  recipientName: string | null;
  message: string;
}
