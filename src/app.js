import express from 'express';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import helmet from 'helmet';

import { env } from './core/config/env.js';
import { APP_NAME } from './core/config/constants.js';
import { requestLogger } from './core/middleware/logger.js';
import { errorHandler, notFoundHandler } from './core/middleware/errorHandler.js';
import { buildRouter } from './routes.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.set('view engine', 'ejs');
  app.set('views', join(__dirname, 'views'));

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'https:'],
          connectSrc: ["'self'"],
        },
      },
    }),
  );

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  app.use(
    session({
      name: 'mm.sid',
      secret: env.sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: env.isProd,
        maxAge: 1000 * 60 * 60 * 24 * 7,
      },
    }),
  );

  app.use(requestLogger);

  app.use((req, res, next) => {
    res.locals.appName = APP_NAME;
    res.locals.profile = null;
    next();
  });

  app.use(express.static(join(__dirname, '..', 'public')));

  app.use(buildRouter());

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
