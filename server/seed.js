import bcrypt from 'bcryptjs'
import { ensureSchema, pool, query, seedMountains } from './db.js'

await ensureSchema()
const count = await seedMountains()

const demoPasswordHash = await bcrypt.hash('mountainpass', 10)
await query('INSERT IGNORE INTO users (name, email, password) VALUES (?, ?, ?)', [
  'Traveler',
  'traveler@mountains.ua',
  demoPasswordHash,
])

console.log(`Seeded ${count} mountains and ensured schema is ready`)
await pool.end()
