import { env } from '../config/env.js';
import morgan from 'morgan';

export const requestLogger = morgan(env.isProd ? 'combined' : 'dev');
