CREATE DATABASE IF NOT EXISTS mountains
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE mountains;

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
);

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  mountain_id VARCHAR(64) NOT NULL,
  date DATE NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'pending',
  UNIQUE KEY uq_user_mountain_date (user_id, mountain_id, date),
  CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_bookings_mountain FOREIGN KEY (mountain_id) REFERENCES mountains(id)
);

USE mountains;
SELECT id, name_ua FROM mountains;

SELECT id, name, email FROM users;