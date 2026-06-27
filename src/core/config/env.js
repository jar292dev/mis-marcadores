import dotenv from 'dotenv';

dotenv.config();

function required(name, fallback) {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Falta variable de entorno requerida: ${name}`);
  }
  return value;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  isProd: process.env.NODE_ENV === 'production',
  isDev: process.env.NODE_ENV !== 'production',
  port: Number(process.env.PORT ?? 3000),
  dbPath: required('DB_PATH', './db/mis-marcadores.sqlite'),
  sessionSecret: required('SESSION_SECRET', 'cambia-esto-por-una-cadena-aleatoria-larga'),
};
