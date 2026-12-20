export interface AppConfig {
  DATABASE_DRIVER: 'postgres';
  DATABASE_URL: string;
  DATABASE_USERNAME: string;
  DATABASE_PASSWORD: string;
  PORT: number;
}

export function validateConfig(env: Record<string, unknown>): AppConfig {
  const driver = env.DATABASE_DRIVER;
  const url = env.DATABASE_URL;
  const username = env.DATABASE_USERNAME;
  const password = env.DATABASE_PASSWORD;
  const port = Number(env.PORT ?? 3000);

  if (driver !== 'postgres' || typeof url !== 'string' || !url) {
    throw new Error('Set DATABASE_DRIVER=postgres and DATABASE_URL in .env');
  }
  if (
    typeof username !== 'string' ||
    !username ||
    typeof password !== 'string' ||
    !password
  ) {
    throw new Error('Set DATABASE_USERNAME and DATABASE_PASSWORD in .env');
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }

  return {
    DATABASE_DRIVER: driver,
    DATABASE_URL: url,
    DATABASE_USERNAME: username,
    DATABASE_PASSWORD: password,
    PORT: port,
  };
}
