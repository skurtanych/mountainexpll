import bcrypt from 'bcryptjs'
import cors from 'cors'
import express from 'express'
import { authRequired, signToken } from './auth.js'
import { query, rowToBooking, rowToMountain } from './db.js'

const app = express()
const PORT = process.env.PORT ?? 3001

app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') ?? 'http://localhost:5173' }))
app.use(express.json())

const publicUser = ({ id, name, email }) => ({ id, name, email })

app.get('/mountains', async (req, res) => {
  const rows = await query('SELECT * FROM mountains')
  res.json(rows.map(rowToMountain))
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
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ message: 'email and password are required' })
  }

  const [user] = await query('SELECT * FROM users WHERE email = ?', [email.trim().toLowerCase()])
  const passwordOk = user && (await bcrypt.compare(password, user.password))

  if (!passwordOk) {
    return res.status(401).json({ message: 'Invalid email or password' })
  }

  res.json({ token: signToken(user), user: publicUser(user) })
})

app.get('/bookings', authRequired, async (req, res) => {
  const rows = await query('SELECT * FROM bookings WHERE user_id = ? ORDER BY date', [req.user.id])
  res.json(rows.map(rowToBooking))
})

app.post('/bookings', authRequired, async (req, res) => {
  const { mountain, date } = req.body

  if (!mountain || !date) {
    return res.status(400).json({ message: 'mountain and date are required' })
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) {
    return res.status(400).json({ message: 'date must be in YYYY-MM-DD format' })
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
  const [booking] = await query('SELECT * FROM bookings WHERE id = ?', [req.params.id])

  if (!booking) {
    return res.status(404).json({ message: 'Booking not found' })
  }
  if (booking.user_id !== req.user.id) {
    return res.status(403).json({ message: 'You can only cancel your own bookings' })
  }

  await query('DELETE FROM bookings WHERE id = ?', [req.params.id])
  res.status(204).end()
})

app.listen(PORT, () => {
  console.log(`API: http://localhost:${PORT}`)
})
