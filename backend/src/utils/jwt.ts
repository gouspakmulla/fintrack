import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;

export interface JwtPayload {
  userId: string;
}

export const generateAccessToken = (payload: JwtPayload): string => {
  if (!JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined in environment variables');
  }
  // Short-lived access token, e.g., 2 hours
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '2h' });
};

export const verifyAccessToken = (token: string): JwtPayload => {
  if (!JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined in environment variables');
  }
  return jwt.verify(token, JWT_SECRET) as JwtPayload;
};
