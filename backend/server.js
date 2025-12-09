require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const db = require('./db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const nodemailer = require('nodemailer');

const app = express();
app.use(cors());
app.use(express.json());

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

const storage = multer.diskStorage({
  destination: function (req, file, cb) { cb(null, uploadsDir) },
  filename: function (req, file, cb) { cb(null, Date.now() + '-' + file.originalname) }
});
const upload = multer({ storage });

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';

function logActivity(actor, action, details='') {
  db.prepare('INSERT INTO activity_log (actor, action, details) VALUES (?,?,?)').run(actor, action, details);
}

function authMiddleware(req,res,next){
  const auth = req.headers.authorization;
  if(!auth) return res.status(401).json({error:'No token'});
  const parts = auth.split(' ');
  if(parts.length!==2) return res.status(401).json({error:'Invalid token format'});
  const token = parts[1];
  try{
    const data = jwt.verify(token, JWT_SECRET);
    req.admin = data;
    next();
  }catch(e){ return res.status(401).json({error:'Invalid token'}); }
}

// Setup mailer
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
})

// AUTH: login (admin)
app.post('/api/auth/login', (req,res)=>{
  const { email, password } = req.body;
  const admin = db.prepare('SELECT * FROM admins WHERE email = ?').get(email);
  if(!admin) return res.status(401).json({error:'Invalid credentials'});
  const ok = bcrypt.compareSync(password, admin.password);
  if(!ok) return res.status(401).json({error:'Invalid credentials'});
  const token = jwt.sign({id:admin.id, email:admin.email, name:admin.name, role:admin.role}, JWT_SECRET, {expiresIn:'8h'});
  logActivity(admin.email, 'login', 'Admin logged in');
  res.json({token, admin:{id:admin.id,email:admin.email,name:admin.name,role:admin.role}});
});

// PUBLIC: create client
app.post('/api/clients', (req,res)=>{
  const { name, email, phone } = req.body;
  const info = db.prepare('INSERT INTO clients (name,email,phone) VALUES (?,?,?)').run(name,email,phone);
  const client = db.prepare('SELECT * FROM clients WHERE id = ?').get(info.lastInsertRowid);
  logActivity(email || name, 'create_client', JSON.stringify(client));
  res.json(client);
});

// TECHNICIANS
app.post('/api/technicians', authMiddleware, (req,res)=>{
  const { name, email, phone } = req.body;
  const info = db.prepare('INSERT INTO technicians (name,email,phone) VALUES (?,?,?)').run(name,email,phone);
  const tech = db.prepare('SELECT * FROM technicians WHERE id = ?').get(info.lastInsertRowid);
  logActivity(req.admin.email, 'create_technician', JSON.stringify(tech));
  res.json(tech);
});
app.get('/api/technicians', authMiddleware, (req,res)=>{
  const rows = db.prepare('SELECT * FROM technicians ORDER BY name').all();
  res.json(rows);
});

// TICKETS: create (public) with optional file upload
app.post('/api/tickets', upload.single('attachment'), (req,res)=>{
  const { client_id, subject, description } = req.body;
  const attachment_path = req.file ? req.file.filename : null;
  const info = db.prepare('INSERT INTO tickets (client_id,subject,description,attachment_path) VALUES (?,?,?,?)').run(client_id,subject,description,attachment_path);
  const ticket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(info.lastInsertRowid);
  logActivity(req.body.client_email || 'public', 'create_ticket', JSON.stringify(ticket));

  // send notification email if client email provided
  if(req.body.client_email && process.env.SMTP_USER){
    transporter.sendMail({
      from: process.env.SMTP_USER,
      to: req.body.client_email,
      subject: `Ticket recibido: ${subject}`,
      text: `Hemos recibido tu ticket (#${ticket.id}). Te contactaremos pronto.`
    }).catch(err=>console.error('Mail error',err));
  }

  res.json(ticket);
});

// ADMIN: list tickets with filters (status, technician)
app.get('/api/tickets', authMiddleware, (req,res)=>{
  const { status, assigned_to } = req.query;
  let query = `SELECT t.*, c.name as client_name, c.email as client_email, tech.name as technician_name FROM tickets t LEFT JOIN clients c ON c.id = t.client_id LEFT JOIN technicians tech ON tech.id = t.assigned_to`;
  const conditions = [];
  const params = [];
  if(status){ conditions.push('t.status = ?'); params.push(status); }
  if(assigned_to){ conditions.push('t.assigned_to = ?'); params.push(assigned_to); }
  if(conditions.length) query += ' WHERE ' + conditions.join(' AND ');
  query += ' ORDER BY t.created_at DESC';
  const rows = db.prepare(query).all(...params);
  res.json(rows);
});

// ADMIN: get ticket
app.get('/api/tickets/:id', authMiddleware, (req,res)=>{
  const row = db.prepare('SELECT t.*, c.name as client_name, c.email as client_email FROM tickets t LEFT JOIN clients c ON c.id = t.client_id WHERE t.id = ?').get(req.params.id);
  if(!row) return res.status(404).json({error:'Not found'});
  res.json(row);
});

// ADMIN: assign ticket to technician + optional notify email
app.put('/api/tickets/:id/assign', authMiddleware, (req,res)=>{
  const { technician_id } = req.body;
  db.prepare('UPDATE tickets SET assigned_to = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(technician_id, req.params.id);
  const row = db.prepare('SELECT t.*, tech.email as tech_email FROM tickets t LEFT JOIN technicians tech ON tech.id = t.assigned_to WHERE t.id = ?').get(req.params.id);
  logActivity(req.admin.email, 'assign_ticket', JSON.stringify({ticket_id: req.params.id, technician_id}));
  // notify technician by email
  if(row && row.tech_email && process.env.SMTP_USER){
    transporter.sendMail({
      from: process.env.SMTP_USER,
      to: row.tech_email,
      subject: `Nuevo ticket asignado: #${row.id}`,
      text: `Se te ha asignado el ticket #${row.id} - ${row.subject}`
    }).catch(err=>console.error('Mail error',err));
  }
  res.json(row);
});

// ADMIN: update ticket status or details
app.put('/api/tickets/:id', authMiddleware, (req,res)=>{
  const { status, subject, description } = req.body;
  db.prepare('UPDATE tickets SET status = ?, subject = ?, description = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(status,subject,description,req.params.id);
  const row = db.prepare('SELECT * FROM tickets WHERE id = ?').get(req.params.id);
  logActivity(req.admin.email, 'update_ticket', JSON.stringify(row));
  res.json(row);
});

// Serve attachment files
app.get('/api/attachments/:filename', (req,res)=>{
  const file = path.join(uploadsDir, req.params.filename);
  if(fs.existsSync(file)) res.sendFile(file);
  else res.status(404).json({error:'Not found'});
});

// ACTIVITY LOG
app.get('/api/activity', authMiddleware, (req,res)=>{
  const rows = db.prepare('SELECT * FROM activity_log ORDER BY created_at DESC LIMIT 500').all();
  res.json(rows);
});

// SIMPLE HEALTH
app.get('/api/health', (req,res)=>res.json({ok:true}));

const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=> console.log('Server running on', PORT));
