import jwt from 'jsonwebtoken';
import { config } from './config.js';
import { AuditLog } from './models.js';

export function authenticate(req, res, next) {
  const token = req.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ error: 'Authentication required' });
  try { req.user = jwt.verify(token, config.sessionSecret, { algorithms: ['HS256'] }); return next(); }
  catch { return res.status(401).json({ error: 'Invalid or expired session' }); }
}
export const authorize = (...roles) => (req, res, next) => req.user && roles.includes(req.user.role) ? next() : res.status(403).json({ error: 'Insufficient permissions' });
export function validate(schema) { return (req, res, next) => { const errors = schema(req); return errors.length ? res.status(400).json({ error: 'Invalid request', details: errors }) : next(); }; }
export function audit(action, resource) { return async (req, _res, next) => { try { await AuditLog.create({ actor: req.user?._id, action, resource, resourceId: req.params.id, ip: req.ip }); } catch (error) { console.error('Audit write failed:', error.message); } next(); }; }
export function errorHandler(error, _req, res, _next) {
  if (res.headersSent) return;
  if (error?.name === 'MulterError') {
    const tooLarge = error.code === 'LIMIT_FILE_SIZE';
    return res.status(tooLarge ? 413 : 400).json({ error: tooLarge ? 'Each image must be 5 MB or smaller' : 'Invalid image upload' });
  }
  if (error?.name === 'ValidationError') return res.status(400).json({ error: 'Validation failed', details: Object.values(error.errors).map(e => e.message) });
  if (error?.code === 11000) return res.status(409).json({ error: 'A record with that value already exists' });
  if (error?.name === 'CastError') return res.status(400).json({ error: 'Invalid identifier' });
  console.error(error);
  res.status(error.status || 500).json({ error: error.status ? error.message : 'Internal server error' });
}
export const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);