import jwt from 'jsonwebtoken'
import { loadEnv, query } from './db.js'

loadEnv()

export const JWT_SECRET = process.env.JWT_SECRET
if (!JWT_SECRET) throw new Error('JWT_SECRET is not set')

export const JWT_SECRET = process.env.JWT_SECRET ?? 'mountains-dev-secret'

export function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' })
}

export async function authRequired(req, res, next) {
export function authRequired(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ')

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Authorization token is missing' })
  }

  let payload
  try {
    payload = jwt.verify(token, JWT_SECRET)
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' })
  }

  const [user] = await query('SELECT id, name, email FROM users WHERE id = ?', [payload.id])
  if (!user) {
    return res.status(401).json({ message: 'User session is no longer valid' })
  }

  req.user = user
  next()
  try {
    req.user = jwt.verify(token, JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' })
  }
}
