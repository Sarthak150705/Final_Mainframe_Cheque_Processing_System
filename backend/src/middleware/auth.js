// import { Request, Response, NextFunction } from 'express';
// import jwt from 'jsonwebtoken';

// export interface AuthRequest extends Request {
//   user?: { id: string; username: string; role: string };
// }

// export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
//   const auth = req.headers.authorization;
//   if (!auth || !auth.startsWith('Bearer ')) {
//     return res.status(401).json({ message: 'Unauthorized' });
//   }
//   const token = auth.substring('Bearer '.length);
//   const secret = process.env.JWT_SECRET || 'dev-secret';
//   try {
//     const payload = jwt.verify(token, secret) as any;
//     req.user = { id: payload.id, username: payload.username, role: payload.role };
//     return next();
//   } catch {
//     return res.status(401).json({ message: 'Invalid token' });
//   }
// }









const jwt = require('jsonwebtoken');

function requireAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  const token = auth.substring('Bearer '.length);
  const secret = process.env.JWT_SECRET || 'dev-secret';
  try {
    const payload = jwt.verify(token, secret);
    req.user = { id: payload.id, username: payload.username, role: payload.role };
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

module.exports = {
  requireAuth
};
