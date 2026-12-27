import { randomUUID } from 'node:crypto';
import express from 'express';
import jwt from 'jsonwebtoken';
import pino from 'pino';
import { z } from 'zod';
import { seedEvents, users, verifyPassword } from './data.js';

const STATUS_ORDER = ['reserved', 'confirmed', 'attended'];

class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    Object.assign(this, { status, code, details });
  }
}

const loginSchema = z.object({ username: z.string().min(1), password: z.string().min(1) });
const bookingSchema = z.object({
  resourceId: z.string().min(1, 'Choose an event'),
  seats: z.number().int('Seats must be a whole number').min(1, 'Reserve at least 1 seat').max(5, 'Reserve at most 5 seats'),
});
const statusSchema = z.object({ status: z.enum(STATUS_ORDER) });

function parse(schema, body) {
  const result = schema.safeParse(body ?? {});
  if (!result.success) {
    const details = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    throw new ApiError(422, 'VALIDATION_ERROR', details[0].message, details);
  }
  return result.data;
}

const toPositiveInt = (value, fallback, max) => {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? Math.min(n, max) : fallback;
};

export function createApp({ jwtSecret = process.env.JWT_SECRET, logLevel = process.env.LOG_LEVEL ?? 'info' } = {}) {
  if (!jwtSecret) throw new Error('JWT_SECRET is not set');

  const logger = pino({ level: logLevel, base: { service: 'campus-events-api' } });
  // Data lives in memory: it is reseeded whenever the process restarts.
  const events = seedEvents();
  const bookings = [];

  const present = (booking) => {
    const { id, title, category, venue, startsAt } = events.find((e) => e.id === booking.resourceId);
    return { ...booking, resource: { id, title, category, venue, startsAt } };
  };

  const requireRole = (role) => (req, _res, next) => {
    const token = req.get('authorization')?.match(/^Bearer (.+)$/)?.[1];
    if (!token) throw new ApiError(401, 'UNAUTHENTICATED', 'Log in to continue.');
    try {
      req.user = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
    } catch {
      throw new ApiError(401, 'UNAUTHENTICATED', 'Your session has expired. Log in again.');
    }
    if (req.user.role !== role) throw new ApiError(403, 'FORBIDDEN', `Only ${role} accounts can do this.`);
    next();
  };

  const app = express();
  app.disable('x-powered-by');

  app.use((req, res, next) => {
    const incoming = req.get('x-correlation-id');
    const correlationId = incoming && /^[\w.-]{1,64}$/.test(incoming) ? incoming : randomUUID();
    const started = performance.now();
    req.log = logger.child({ correlationId });
    res.set('x-correlation-id', correlationId);
    res.on('finish', () => req.log.info(
      { method: req.method, path: req.originalUrl.split('?')[0], status: res.statusCode, ms: Math.round(performance.now() - started) },
      'api request completed',
    ));
    next();
  });
  app.use(express.json({ limit: '10kb' }));

  const api = express.Router();

  api.post('/auth/login', (req, res) => {
    const { username, password } = parse(loginSchema, req.body);
    const user = users.find((u) => u.username === username);
    if (!user || !verifyPassword(password, user.password)) {
      throw new ApiError(401, 'INVALID_CREDENTIALS', 'Username or password is incorrect.');
    }
    const { id, name, role } = user;
    const accessToken = jwt.sign({ name, role }, jwtSecret, { subject: id, expiresIn: '8h' });
    res.json({ accessToken, user: { id, username, name, role } });
  });

  api.get('/resources', (req, res) => {
    const limit = toPositiveInt(req.query.limit, 10, 50);
    const page = toPositiveInt(req.query.page, 1, 10_000);
    const q = String(req.query.q ?? '').trim().toLowerCase();
    const matches = events.filter((e) =>
      [e.title, e.category, e.venue, e.host].some((field) => field.toLowerCase().includes(q)));
    res.json({
      data: matches.slice((page - 1) * limit, page * limit),
      meta: { page, limit, total: matches.length, totalPages: Math.max(1, Math.ceil(matches.length / limit)) },
    });
  });

  api.get('/resources/:id', (req, res) => {
    const event = events.find((e) => e.id === req.params.id);
    if (!event) throw new ApiError(404, 'NOT_FOUND', 'Event not found.');
    res.json({ data: event });
  });

  api.post('/bookings', requireRole('student'), (req, res) => {
    const { resourceId, seats } = parse(bookingSchema, req.body);
    const event = events.find((e) => e.id === resourceId);
    if (!event) throw new ApiError(422, 'VALIDATION_ERROR', 'That event does not exist.');
    // Check and decrement run in one synchronous step, so two requests cannot take the same seat.
    if (event.seatsLeft === 0) {
      throw new ApiError(409, 'NO_SEATS_LEFT', `No seats left for ${event.title}.`);
    }
    if (event.seatsLeft < seats) {
      throw new ApiError(409, 'NO_SEATS_LEFT',
        `Not enough seats left for ${event.title}: you asked for ${seats} and ${event.seatsLeft} ${event.seatsLeft === 1 ? 'is' : 'are'} available.`);
    }
    event.seatsLeft -= seats;
    const booking = {
      id: randomUUID(), resourceId, seats, status: STATUS_ORDER[0],
      createdAt: new Date().toISOString(),
      user: { id: req.user.sub, name: req.user.name },
    };
    bookings.unshift(booking);
    req.log.info({ bookingId: booking.id, resourceId, seats }, 'reservation created');
    res.status(201).json({ data: present(booking) });
  });

  api.get('/bookings/mine', requireRole('student'), (req, res) => {
    res.json({ data: bookings.filter((b) => b.user.id === req.user.sub).map(present) });
  });

  // Not in the exam's endpoint table: the staff page needs a way to list what it can update.
  api.get('/bookings', requireRole('staff'), (_req, res) => {
    res.json({ data: bookings.map(present) });
  });

  api.patch('/bookings/:id/status', requireRole('staff'), (req, res) => {
    const { status } = parse(statusSchema, req.body);
    const booking = bookings.find((b) => b.id === req.params.id);
    if (!booking) throw new ApiError(404, 'NOT_FOUND', 'Reservation not found.');
    if (STATUS_ORDER.indexOf(status) <= STATUS_ORDER.indexOf(booking.status)) {
      throw new ApiError(409, 'INVALID_TRANSITION', `A ${booking.status} reservation cannot be changed to ${status}.`);
    }
    booking.status = status;
    res.json({ data: present(booking) });
  });

  app.use('/api/v1', api);
  app.use((_req, _res, next) => next(new ApiError(404, 'NOT_FOUND', 'Endpoint not found.')));

  app.use((err, req, res, _next) => {
    const status = err.status ?? 500;
    if (status >= 500) req.log.error({ err }, 'unhandled error');
    const known = err instanceof ApiError;
    res.status(status).json({
      error: {
        code: known ? err.code : status < 500 ? 'BAD_REQUEST' : 'INTERNAL_ERROR',
        message: known ? err.message : status < 500 ? 'The request could not be read.' : 'Something went wrong on the server.',
        ...(err.details && known && { details: err.details }),
      },
    });
  });

  return app;
}
