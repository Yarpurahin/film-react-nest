import { registerAs } from '@nestjs/config';

export interface AppConfig {
  database: AppConfigDatabase;
  port: number;
}

export interface AppConfigDatabase {
  driver: string;
  url: string;
}

export const configProvider = registerAs('app', (): AppConfig => {
  const driver = process.env.DATABASE_DRIVER ?? 'mongodb';
  const url = process.env.DATABASE_URL;
  const port = Number(process.env.PORT ?? 3000);

  if (driver !== 'mongodb' || !url) {
    throw new Error('Set DATABASE_DRIVER=mongodb and DATABASE_URL in .env');
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }

  return { database: { driver, url }, port };
});
