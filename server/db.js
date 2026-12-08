import mysql from 'mysql2/promise'

export const pool = mysql.createPool({
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME ?? 'mountains',
  charset: 'utf8mb4',
  dateStrings: true,
  connectionLimit: 10,
})

export async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params)
  return rows
}

export function rowToMountain(r) {
  return {
    id: r.id,
    name: { ua: r.name_ua, en: r.name_en },
    range: { ua: r.range_ua, en: r.range_en },
    altitude: r.altitude,
    difficulty: { ua: r.difficulty_ua, en: r.difficulty_en },
    image: r.image,
    description: { ua: r.description_ua, en: r.description_en },
    season: { ua: r.season_ua, en: r.season_en },
  }
}

export function rowToBooking(r) {
  return { id: r.id, userId: r.user_id, mountain: r.mountain_id, date: r.date, status: r.status }
}
