export interface AppConfig {
  DATABASE_DRIVER: 'mongodb';
  DATABASE_URL: string;
  PORT: number;
}

export function validateConfig(env: Record<string, unknown>): AppConfig {
  const driver = env.DATABASE_DRIVER ?? 'mongodb';
  const url = env.DATABASE_URL;
  const port = Number(env.PORT ?? 3000);

  if (driver !== 'mongodb' || typeof url !== 'string' || !url) {
    throw new Error('Set DATABASE_DRIVER=mongodb and DATABASE_URL in .env');
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }

  return { DATABASE_DRIVER: driver, DATABASE_URL: url, PORT: port };
}
