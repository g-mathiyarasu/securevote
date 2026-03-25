import Database from 'better-sqlite3';
import path from 'path';

const db = new Database('voting.db');

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    has_voted INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS candidates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    party TEXT NOT NULL,
    symbol TEXT,
    vote_count INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS votes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    voter_id INTEGER NOT NULL,
    candidate_id INTEGER NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (voter_id) REFERENCES users(id),
    FOREIGN KEY (candidate_id) REFERENCES candidates(id)
  );

  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS otps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL,
    hashed_otp TEXT NOT NULL,
    attempts INTEGER DEFAULT 0,
    expires_at DATETIME NOT NULL
  );
`);

// Seed admin if not exists
const adminExists = db.prepare('SELECT * FROM admins WHERE username = ?').get('admin');
if (!adminExists) {
  // In a real app, use a hashed password. For demo: 'admin123'
  // We'll hash it in the server logic or seed it properly.
  // For now, let's just ensure we have a way to create it.
}

// Seed some candidates
// We clear and re-seed to ensure Telangana politicians are present as requested
// To avoid FOREIGN KEY constraint errors, we must clear dependent tables first
db.exec('DELETE FROM votes');
db.exec('DELETE FROM otps');
db.exec('DELETE FROM users');
db.exec('DELETE FROM candidates');

const insert = db.prepare('INSERT INTO candidates (name, party, symbol) VALUES (?, ?, ?)');
insert.run('K. Chandrashekar Rao', 'Bharat Rashtra Samithi (BRS)', '🚗');
insert.run('A. Revanth Reddy', 'Indian National Congress (INC)', '✋');
insert.run('Bandi Sanjay Kumar', 'Bharatiya Janata Party (BJP)', '🪷');
insert.run('Asaduddin Owaisi', 'AIMIM', '🪁');
insert.run('K. T. Rama Rao', 'Bharat Rashtra Samithi (BRS)', '🚗');

export default db;
