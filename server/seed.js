import { readFileSync } from 'node:fs'
import { pool, query } from './db.js'

const json = JSON.parse(readFileSync(new URL('../mountains.json', import.meta.url), 'utf-8'))

const sql = `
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

for (const m of json.mountains) {
  await query(sql, [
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

console.log(`Seeded ${json.mountains.length} mountains`)
await pool.end()