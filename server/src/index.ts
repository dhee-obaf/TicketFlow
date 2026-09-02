import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pg from 'pg';
import 'dotenv/config';

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const app = express();

app.use(cors());
app.use(express.json());

const secret = process.env.JWT_SECRET || 'dev-secret';

// ============= DEVELOPMENT MODE WITH MOCK DATA =============
// This allows testing without PostgreSQL
const DEV_MODE = process.env.DEV_MODE === 'true' || !process.env.DATABASE_URL;
const mockUsers: any = {};
const mockCompanies: any = {};
const mockTickets: any = {};
const mockEvents: any = {};
let nextId = { user: 1, company: 1, ticket: 1, event: 1 };

// Test database connection
let dbConnected = false;
pool.query('SELECT 1').then(() => {
  dbConnected = true;
  console.log('✅ Database connected');
}).catch((err: any) => {
  console.log('⚠️  Database not available - running in DEV MODE (mock data)');
  console.log('   To use real database, ensure PostgreSQL is running and DATABASE_URL is set');
});

type Req = express.Request & { user?: any };

// Middleware: Authentication
function auth(req: Req, res: express.Response, next: express.NextFunction) {
  try {
    const h = req.headers.authorization;
    if (!h) return res.status(401).json({ message: 'Login required' });
    req.user = jwt.verify(h.split(' ')[1], secret);
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

// Auth: Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    if (dbConnected) {
      const hash = await bcrypt.hash(password, 10);
      const r = await pool.query(
        'INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) RETURNING id,name,email',
        [name, email, hash]
      );
      res.status(201).json(r.rows[0]);
    } else {
      // Mock mode
      if (mockUsers[email]) {
        return res.status(409).json({ message: 'Email already exists' });
      }
      const hash = await bcrypt.hash(password, 10);
      const user = { id: nextId.user++, name, email, password_hash: hash };
      mockUsers[email] = user;
      res.status(201).json({ id: user.id, name: user.name, email: user.email });
    }
  } catch (e: any) {
    if (e.code === '23505') {
      res.status(409).json({ message: 'Email already exists' });
    } else {
      res.status(500).json({ message: 'Registration error' });
    }
  }
});

// Auth: Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (dbConnected) {
      const r = await pool.query('SELECT * FROM users WHERE email=$1', [email]);
      if (!r.rowCount || !(await bcrypt.compare(password, r.rows[0].password_hash))) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      const u = r.rows[0];
      const token = jwt.sign({ id: u.id, name: u.name, email: u.email }, secret, {
        expiresIn: '7d'
      });
      res.json({
        token,
        user: { id: u.id, name: u.name, email: u.email }
      });
    } else {
      // Mock mode
      const user = mockUsers[email];
      if (!user || !(await bcrypt.compare(password, user.password_hash))) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, secret, {
        expiresIn: '7d'
      });
      res.json({
        token,
        user: { id: user.id, name: user.name, email: user.email }
      });
    }
  } catch (e: any) {
    console.error('Login error:', e.message);
    res.status(500).json({ message: 'Login error: ' + e.message });
  }
});

// Get current user's companies
app.get('/api/me/companies', auth, async (req: Req, res) => {
  try {
    const r = await pool.query(
      `SELECT c.id, c.name, c.created_by, u.name as creator, cm.role
       FROM companies c
       JOIN company_members cm ON cm.company_id = c.id
       JOIN users u ON u.id = c.created_by
       WHERE cm.user_id = $1
       ORDER BY c.created_at DESC`,
      [req.user.id]
    );
    res.json(r.rows);
  } catch (e) {
    res.status(500).json({ message: 'Error fetching companies' });
  }
});

// Create a company
app.post('/api/companies', auth, async (req: Req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Company name is required' });

    const r = await pool.query(
      'INSERT INTO companies(name, created_by) VALUES($1, $2) RETURNING *',
      [name, req.user.id]
    );
    const company = r.rows[0];

    // Add creator as admin member
    await pool.query(
      'INSERT INTO company_members(company_id, user_id, role) VALUES($1, $2, $3)',
      [company.id, req.user.id, 'admin']
    );

    res.status(201).json(company);
  } catch (e) {
    res.status(500).json({ message: 'Error creating company' });
  }
});

// Get company members
app.get('/api/companies/:companyId/members', auth, async (req: Req, res) => {
  try {
    const companyId = Number(req.params.companyId);
    const r = await pool.query(
      `SELECT u.id, u.name, u.email, cm.role
       FROM company_members cm
       JOIN users u ON u.id = cm.user_id
       WHERE cm.company_id = $1
       ORDER BY u.name`,
      [companyId]
    );
    res.json(r.rows);
  } catch (e) {
    res.status(500).json({ message: 'Error fetching members' });
  }
});

// Invite user to company
app.post('/api/companies/:companyId/invite', auth, async (req: Req, res) => {
  try {
    const companyId = Number(req.params.companyId);
    const { email } = req.body;

    const userRes = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (!userRes.rowCount) {
      return res.status(404).json({ message: 'User not found' });
    }

    const userId = userRes.rows[0].id;
    await pool.query(
      'INSERT INTO company_members(company_id, user_id, role) VALUES($1, $2, $3)',
      [companyId, userId, 'member']
    );

    res.json({ message: 'User invited to company' });
  } catch (e: any) {
    if (e.code === '23505') {
      res.status(409).json({ message: 'User already in company' });
    } else {
      res.status(500).json({ message: 'Error inviting user' });
    }
  }
});

// Get all tickets (personal + company)
app.get('/api/tickets', auth, async (req: Req, res) => {
  try {
    const r = await pool.query(
      `SELECT t.*, 
              u.name as creator, 
              a.name as assignee,
              c.name as company_name
       FROM tickets t
       JOIN users u ON u.id = t.created_by
       LEFT JOIN users a ON a.id = t.assigned_to
       LEFT JOIN companies c ON c.id = t.company_id
       WHERE t.created_by = $1 
          OR t.assigned_to = $1
          OR (t.company_id IN (
            SELECT company_id FROM company_members WHERE user_id = $1
          ))
       ORDER BY t.updated_at DESC`,
      [req.user.id]
    );
    res.json(r.rows);
  } catch (e) {
    res.status(500).json({ message: 'Error fetching tickets' });
  }
});

// Get users for assignment (personal + company members)
app.get('/api/users', auth, async (req: Req, res) => {
  try {
    const companyId = req.query.companyId ? Number(req.query.companyId) : null;

    if (dbConnected) {
      let query = 'SELECT DISTINCT u.id, u.name, u.email FROM users u';
      let params: any[] = [];

      if (companyId) {
        query += ` JOIN company_members cm ON cm.user_id = u.id WHERE cm.company_id = $1`;
        params = [companyId];
      } else {
        query += ` WHERE u.id != $1`;
        params = [req.user.id];
      }

      query += ' ORDER BY u.name';
      const r = await pool.query(query, params);
      res.json(r.rows);
    } else {
      // Mock mode: return all users except current user
      const users = Object.values(mockUsers)
        .filter((u: any) => u.id !== req.user.id)
        .map((u: any) => ({ id: u.id, name: u.name, email: u.email }));
      res.json(users);
    }
  } catch (e) {
    res.status(500).json({ message: 'Error fetching users' });
  }
});

// Create ticket
app.post('/api/tickets', auth, async (req: Req, res) => {
  try {
    const { title, description, priority = 'medium', assigned_to, company_id, due_date } = req.body;

    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required' });
    }

    const r = await pool.query(
      `INSERT INTO tickets(title, description, priority, created_by, assigned_to, company_id, due_date)
       VALUES($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [title, description, priority, req.user.id, assigned_to || null, company_id || null, due_date || null]
    );

    const ticket = r.rows[0];

    // Log creation event
    await pool.query(
      `INSERT INTO ticket_events(ticket_id, user_id, type, new_value)
       VALUES($1, $2, $3, $4)`,
      [ticket.id, req.user.id, 'created', 'open']
    );

    res.status(201).json(ticket);
  } catch (e) {
    res.status(500).json({ message: 'Error creating ticket' });
  }
});

// Update ticket status/assignment
app.patch('/api/tickets/:id', auth, async (req: Req, res) => {
  try {
    const id = Number(req.params.id);
    const { status, assigned_to, priority } = req.body;

    // Get current ticket for change tracking
    const currentRes = await pool.query('SELECT * FROM tickets WHERE id = $1', [id]);
    if (!currentRes.rowCount) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    const current = currentRes.rows[0];

    const r = await pool.query(
      `UPDATE tickets 
       SET status = COALESCE($1, status),
           assigned_to = COALESCE($2, assigned_to),
           priority = COALESCE($3, priority),
           updated_at = NOW()
       WHERE id = $4
       RETURNING *`,
      [status || null, assigned_to !== undefined ? assigned_to : null, priority || null, id]
    );

    const updatedTicket = r.rows[0];

    // Log events for each change
    if (status && status !== current.status) {
      await pool.query(
        `INSERT INTO ticket_events(ticket_id, user_id, type, old_value, new_value)
         VALUES($1, $2, $3, $4, $5)`,
        [id, req.user.id, 'status_changed', current.status, status]
      );
    }

    if (assigned_to !== undefined && assigned_to !== current.assigned_to) {
      await pool.query(
        `INSERT INTO ticket_events(ticket_id, user_id, type, old_value, new_value)
         VALUES($1, $2, $3, $4, $5)`,
        [id, req.user.id, 'assigned', current.assigned_to, assigned_to]
      );
    }

    res.json(updatedTicket);
  } catch (e) {
    res.status(500).json({ message: 'Error updating ticket' });
  }
});

// Get ticket activity
app.get('/api/tickets/:id/events', auth, async (req: Req, res) => {
  try {
    const r = await pool.query(
      `SELECT e.*, u.name 
       FROM ticket_events e
       JOIN users u ON u.id = e.user_id
       WHERE e.ticket_id = $1
       ORDER BY e.created_at DESC`,
      [req.params.id]
    );
    res.json(r.rows);
  } catch (e) {
    res.status(500).json({ message: 'Error fetching events' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`API running on port ${PORT}`));
