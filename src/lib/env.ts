export function getEnvConfig() {
  const year = new Date().getFullYear();

  const parseDate = (value: string | undefined, fallbackIso: string): Date => {
    if (!value) return new Date(fallbackIso);
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? new Date(fallbackIso) : parsed;
  };

  return {
    mongoUri: process.env.MONGODB_URI || '',
    mongoDbName: process.env.MONGODB_DB_NAME || 'secret_santa',
    sessionSecret: process.env.SESSION_SECRET || '',
    adminUsername: (process.env.ADMIN_USERNAME || 'admin').trim(),
    adminPasswordHash: process.env.ADMIN_PASSWORD_HASH || '',
    eventKey: (process.env.EVENT_KEY || `christmas-secret-santa-${year}`).trim(),
    eventName: (process.env.EVENT_NAME || `Company Christmas Secret Santa ${year}`).trim(),
    registrationStart: parseDate(
      process.env.REGISTRATION_START,
      `${year}-12-22T00:00:00+05:30`
    ),
    registrationEnd: parseDate(
      process.env.REGISTRATION_END,
      `${year}-12-25T23:59:59+05:30`
    ),
    revealStart: parseDate(
      process.env.REVEAL_START,
      `${year}-12-24T00:00:00+05:30`
    ),
    revealEnd: parseDate(
      process.env.REVEAL_END,
      `${year}-12-26T23:59:59+05:30`
    ),
  };
}
