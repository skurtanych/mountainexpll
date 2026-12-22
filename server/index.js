import bcrypt from 'bcryptjs'
import cors from 'cors'
import express from 'express'
import { authRequired, signToken } from './auth.js'
import { ensureDatabaseReady, query, rowToBooking, rowToMountain } from './db.js'

const app = express()
const PORT = Number(process.env.PORT ?? 3001)

const configuredOrigins = (process.env.CORS_ORIGIN ?? 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

const localDevOriginPattern = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || configuredOrigins.includes(origin) || localDevOriginPattern.test(origin)) {
        return callback(null, true)
      }
      return callback(new Error(`Origin ${origin} is not allowed by CORS`))
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
)
app.use(express.json())

const publicUser = ({ id, name, email }) => ({ id, name, email })

function isValidIsoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const parsed = new Date(Date.UTC(year, month - 1, day))
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  )
}

app.get('/health', async (_req, res) => {
  await query('SELECT 1')
  res.json({ ok: true })
})

app.get('/mountains', async (_req, res) => {
  const rows = await query('SELECT * FROM mountains')
  res.json(rows.map(rowToMountain))
})

app.post('/auth/register', async (req, res) => {
  const { name, email, password } = req.body ?? {}

  if (!name?.trim() || !email?.trim() || !password) {
=======
import { readDb, writeDb } from './db.js'

const app = express()
const PORT = process.env.PORT ?? 3001

app.use(cors())
app.use(express.json())

const publicUser = ({ id, name, email }) => ({ id, name, email })
const nextId = (items) => items.reduce((max, i) => Math.max(max, Number(i.id) || 0), 0) + 1

app.get('/mountains', async (req, res) => {
  const db = await readDb()
  res.json(db.mountains)
})

app.post('/auth/register', async (req, res) => {
  const { name, email, password } = req.body

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'name, email and password are required' })
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' })
  }

  const normalizedEmail = email.trim().toLowerCase()
  const exists = await query('SELECT id FROM users WHERE email = ?', [normalizedEmail])
  if (exists.length) {
    return res.status(409).json({ message: 'Email is already registered' })
  }

  const hash = await bcrypt.hash(password, 10)
  try {
    const result = await query('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [
      name.trim(),
      normalizedEmail,
      hash,
    ])
    const user = { id: result.insertId, name: name.trim(), email: normalizedEmail }
    res.status(201).json({ token: signToken(user), user: publicUser(user) })
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Email is already registered' })
    }
    throw err
  }
})

app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body ?? {}

  if (!email?.trim() || !password) {
    return res.status(400).json({ message: 'email and password are required' })
  }

  const [user] = await query('SELECT * FROM users WHERE email = ?', [email.trim().toLowerCase()])
  const db = await readDb()
  const normalizedEmail = email.trim().toLowerCase()

  if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return res.status(409).json({ message: 'Email is already registered' })
  }

  const user = {
    id: nextId(db.users),
    name: name.trim(),
    email: normalizedEmail,
    password: await bcrypt.hash(password, 10),
  }

  db.users.push(user)
  await writeDb(db)
  res.status(201).json({ token: signToken(user), user: publicUser(user) })
})

app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ message: 'email and password are required' })
  }

  const db = await readDb()
  const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
  const passwordOk = user && (await bcrypt.compare(password, user.password))

  if (!passwordOk) {
    return res.status(401).json({ message: 'Invalid email or password' })
  }

  res.json({ token: signToken(user), user: publicUser(user) })
})

app.get('/auth/me', authRequired, (req, res) => {
  res.json({ user: publicUser(req.user) })
})

app.get('/bookings', authRequired, async (req, res) => {
  const rows = await query('SELECT * FROM bookings WHERE user_id = ? ORDER BY date, id', [
    req.user.id,
  ])
  res.json(rows.map(rowToBooking))
})

app.post('/bookings', authRequired, async (req, res) => {
  const { mountain, date } = req.body ?? {}
app.get('/bookings', authRequired, async (req, res) => {
  const db = await readDb()
  res.json(db.bookings.filter((b) => b.userId === req.user.id))
})

app.post('/bookings', authRequired, async (req, res) => {
  const { mountain, date } = req.body

  if (!mountain || !date) {
    return res.status(400).json({ message: 'mountain and date are required' })
  }
  if (!isValidIsoDate(date)) {
    return res.status(400).json({ message: 'date must be a valid YYYY-MM-DD date' })
  }

  const found = await query('SELECT id FROM mountains WHERE id = ?', [mountain])
  if (!found.length) {
    return res.status(404).json({ message: 'Mountain not found' })
  }

  try {
    const result = await query(
      'INSERT INTO bookings (user_id, mountain_id, date) VALUES (?, ?, ?)',
      [req.user.id, mountain, date],
    )
    const [booking] = await query('SELECT * FROM bookings WHERE id = ?', [result.insertId])
    res.status(201).json(rowToBooking(booking))
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'You already booked this mountain for this date' })
    }
    throw err
  }
})

app.delete('/bookings/:id', authRequired, async (req, res) => {
  const bookingId = Number(req.params.id)
  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    return res.status(404).json({ message: 'Booking not found' })
  }

  const [booking] = await query('SELECT * FROM bookings WHERE id = ?', [bookingId])

  const db = await readDb()

  const duplicate = db.bookings.some(
    (b) => b.userId === req.user.id && b.mountain === mountain && b.date === date,
  )
  if (duplicate) {
    return res.status(409).json({ message: 'You already booked this mountain for this date' })
  }

  const booking = {
    id: nextId(db.bookings),
    userId: req.user.id,
    mountain,
    date,
    status: 'pending',
  }

  db.bookings.push(booking)
  await writeDb(db)
  res.status(201).json(booking)
})
app.delete('/bookings/:id', authRequired, async (req, res) => {
  const db = await readDb()
  const booking = db.bookings.find((b) => String(b.id) === req.params.id)

  if (!booking) {
    return res.status(404).json({ message: 'Booking not found' })
  }
  if (Number(booking.user_id) !== Number(req.user.id)) {
    return res.status(403).json({ message: 'You can only cancel your own bookings' })
  }

  await query('DELETE FROM bookings WHERE id = ?', [bookingId])
  res.status(204).end()
})

app.use((_req, res) => {
  res.status(404).json({ message: 'Not found' })
})

app.use((err, _req, res, next) => {
  void next
  if (err.message?.includes('not allowed by CORS')) {
    return res.status(403).json({ message: err.message })
  }
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: 'Invalid JSON payload' })
  }
  console.error(err)
  res.status(500).json({ message: 'Internal server error' })
})

await ensureDatabaseReady()

  if (booking.userId !== req.user.id) {
    return res.status(403).json({ message: 'You can only cancel your own bookings' })
  }

  db.bookings = db.bookings.filter((b) => String(b.id) !== req.params.id)
  await writeDb(db)
  res.status(204).end()
})

app.listen(PORT, () => {
  console.log(`API: http://localhost:${PORT}`)
})
