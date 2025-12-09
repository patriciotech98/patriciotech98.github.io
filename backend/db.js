const Database = require('better-sqlite3');
const bcrypt = require('bcrypt');
const path = require('path');
const db = new Database(path.join(__dirname,'data.db'));

function init() {
  db.prepare(`CREATE TABLE IF NOT EXISTS clients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`).run();

  db.prepare(`CREATE TABLE IF NOT EXISTS technicians (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`).run();

  db.prepare(`CREATE TABLE IF NOT EXISTS tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_id INTEGER,
    subject TEXT,
    description TEXT,
    status TEXT DEFAULT 'open',
    assigned_to INTEGER,
    attachment_path TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME,
    FOREIGN KEY (client_id) REFERENCES clients(id),
    FOREIGN KEY (assigned_to) REFERENCES technicians(id)
  )`).run();

  db.prepare(`CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    name TEXT,
    role TEXT DEFAULT 'admin',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`).run();

  db.prepare(`CREATE TABLE IF NOT EXISTS activity_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    actor TEXT,
    action TEXT,
    details TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`).run();

  const row = db.prepare('SELECT * FROM admins WHERE email = ?').get(process.env.ADMIN_EMAIL || 'admin@tallerpc.com');
  if (!row) {
    const pwd = process.env.ADMIN_PASSWORD || 'changeme';
    const hash = bcrypt.hashSync(pwd, 10);
    db.prepare('INSERT INTO admins (email,password,name,role) VALUES (?,?,?,?)').run(process.env.ADMIN_EMAIL || 'admin@tallerpc.com', hash, 'Admin', 'superadmin');
    console.log('Seeded admin with email:', process.env.ADMIN_EMAIL || 'admin@tallerpc.com');
  }
}

init();

module.exports = db;
