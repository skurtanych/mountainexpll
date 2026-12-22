import { existsSync } from 'node:fs'
import mysql from 'mysql2/promise'
import { mountains } from '../src/data/mountains.js'

const envFileUrl = new URL('../.env', import.meta.url)

export function loadEnv() {
  if (existsSync(envFileUrl) && typeof process.loadEnvFile === 'function') {
    process.loadEnvFile(envFileUrl)
  }
}

loadEnv()

const DB_HOST = process.env.DB_HOST ?? 'localhost'
const DB_PORT = Number(process.env.DB_PORT ?? 3306)
const DB_USER = process.env.DB_USER
const DB_PASSWORD = process.env.DB_PASSWORD
const DB_NAME = process.env.DB_NAME ?? 'mountains'

const baseConfig = {
  host: DB_HOST,
  port: DB_PORT,
  user: DB_USER,
  password: DB_PASSWORD,
  charset: 'utf8mb4',
  dateStrings: true,
  allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL !== 'false',
  ...(process.env.DB_SSL === 'true' ? { ssl: { rejectUnauthorized: false } } : {}),
}

export const pool = mysql.createPool({
  ...baseConfig,
  database: DB_NAME,
  connectionLimit: 10,
})

export async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params)
  return rows
}

const CREATE_MOUNTAINS_SQL = `
  CREATE TABLE IF NOT EXISTS mountains (
    id VARCHAR(64) PRIMARY KEY,
    name_ua VARCHAR(255) NOT NULL,
    name_en VARCHAR(255) NOT NULL,
    range_ua VARCHAR(255) NOT NULL,
    range_en VARCHAR(255) NOT NULL,
    altitude VARCHAR(32) NOT NULL,
    difficulty_ua VARCHAR(64) NOT NULL,
    difficulty_en VARCHAR(64) NOT NULL,
    image VARCHAR(512),
    description_ua TEXT,
    description_en TEXT,
    season_ua VARCHAR(128),
    season_en VARCHAR(128)
  )
`

const CREATE_USERS_SQL = `
  CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
  )
`

const CREATE_BOOKINGS_SQL = `
  CREATE TABLE IF NOT EXISTS bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    mountain_id VARCHAR(64) NOT NULL,
    date DATE NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'pending',
    UNIQUE KEY uq_user_mountain_date (user_id, mountain_id, date),
    CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_bookings_mountain FOREIGN KEY (mountain_id) REFERENCES mountains(id)
  )
`

const UPSERT_MOUNTAIN_SQL = `
  INSERT INTO mountains
    (id, name_ua, name_en, range_ua, range_en, altitude, difficulty_ua, difficulty_en,
     image, description_ua, description_en, season_ua, season_en)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON DUPLICATE KEY UPDATE
    name_ua = VALUES(name_ua), name_en = VALUES(name_en),
    range_ua = VALUES(range_ua), range_en = VALUES(range_en),
    altitude = VALUES(altitude),
    difficulty_ua = VALUES(difficulty_ua), difficulty_en = VALUES(difficulty_en),
    image = VALUES(image),
    description_ua = VALUES(description_ua), description_en = VALUES(description_en),
    season_ua = VALUES(season_ua), season_en = VALUES(season_en)
`

export async function ensureSchema() {
  const safeDbName = DB_NAME.replaceAll('`', '``')
  const setupConn = await mysql.createConnection(baseConfig)
  try {
    await setupConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${safeDbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    )
  } finally {
    await setupConn.end()
  }

  await query(CREATE_MOUNTAINS_SQL)
  await query(CREATE_USERS_SQL)
  await query(CREATE_BOOKINGS_SQL)
}

export async function seedMountains() {
  for (const m of mountains) {
    await query(UPSERT_MOUNTAIN_SQL, [
      m.id,
      m.name.ua,
      m.name.en,
      m.range.ua,
      m.range.en,
      m.altitude,
      m.difficulty.ua,
      m.difficulty.en,
      m.image,
      m.description.ua,
      m.description.en,
      m.season.ua,
      m.season.en,
    ])
  }
  return mountains.length
}

export async function ensureDatabaseReady() {
  await ensureSchema()
  const [{ count }] = await query('SELECT COUNT(*) AS count FROM mountains')
  if (Number(count) === 0) {
    await seedMountains()
  }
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
=======
import { readFile, writeFile } from 'node:fs/promises'

const DB_PATH = new URL('../db.json', import.meta.url)

export async function readDb() {
  return JSON.parse(await readFile(DB_PATH, 'utf-8'))
}

export async function writeDb(db) {
  await writeFile(DB_PATH, JSON.stringify(db, null, 2))
}
