import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import 'dotenv/config';

const app = express();
const PORT = process.env.PORT || 5000;
const secret = process.env.JWT_SECRET || 'dev-secret';

app.use(cors());
app.use(express.json());

// ============ MOCK DATA STORAGE ============
const mockUsers: any = {};
const mockCompanies: any = {};
const mockTickets: any = {};
const mockMembers: any = {}; // company members
let nextIds = { user: 100, company: 100, ticket: 100, event: 100 };

type Req = express.Request & { user?: any };

// Middleware: Authentication
function auth(req: Req, res: express.Response, next: express.NextFunction) {
  try {
    const h = req.headers.authorization;
    if (!h) return res.status(401).json({ message: 'Login required' });
    req.user = jwt.verify(h.split(' ')[1], secret);
    next();
  } catch (e) {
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

    if (mockUsers[email]) {
      return res.status(409).json({ message: 'Email already exists' });
    }

    const hash = await bcrypt.hash(password, 10);
    const id = nextIds.user++;
    mockUsers[email] = { id, name, email, password_hash: hash };
    res.status(201).json({ id, name, email });
  } catch (e: any) {
    res.status(500).json({ message: 'Registration error: ' + e.message });
  }
});

// Auth: Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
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
  } catch (e: any) {
    res.status(500).json({ message: 'Login error: ' + e.message });
  }
});

// Get current user's companies
app.get('/api/me/companies', auth, async (req: Req, res) => {
  try {
    const userCompanies = Object.values(mockMembers)
      .filter((m: any) => m.user_id === req.user.id)
      .map((m: any) => {
        const company = mockCompanies[m.company_id];
        return {
          id: m.company_id,
          name: company.name,
          created_by: company.created_by,
          creator: Object.values(mockUsers).find((u: any) => u.id === company.created_by)?.name || 'Unknown',
          role: m.role
        };
      });

    res.json(userCompanies);
  } catch (e: any) {
    res.status(500).json({ message: 'Error fetching companies' });
  }
});

// Create a company
app.post('/api/companies', auth, async (req: Req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Company name is required' });

    const id = nextIds.company++;
    const company = {
      id,
      name,
      created_by: req.user.id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    mockCompanies[id] = company;

    // Add creator as admin member
    const memberId = `${id}-${req.user.id}`;
    mockMembers[memberId] = {
      company_id: id,
      user_id: req.user.id,
      role: 'admin'
    };

    res.status(201).json(company);
  } catch (e: any) {
    res.status(500).json({ message: 'Error creating company' });
  }
});

// Get company members
app.get('/api/companies/:companyId/members', auth, async (req: Req, res) => {
  try {
    const companyId = Number(req.params.companyId);
    const members = Object.values(mockMembers)
      .filter((m: any) => m.company_id === companyId)
      .map((m: any) => {
        const user = Object.values(mockUsers).find((u: any) => u.id === m.user_id) as any;
        return {
          id: m.user_id,
          name: user?.name || 'Unknown',
          email: user?.email || '',
          role: m.role
        };
      });

    res.json(members);
  } catch (e: any) {
    res.status(500).json({ message: 'Error fetching members' });
  }
});

// Invite user to company
app.post('/api/companies/:companyId/invite', auth, async (req: Req, res) => {
  try {
    const companyId = Number(req.params.companyId);
    const { email } = req.body;

    const user = Object.values(mockUsers).find((u: any) => u.email === email) as any;
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const memberId = `${companyId}-${user.id}`;
    if (mockMembers[memberId]) {
      return res.status(409).json({ message: 'User already in company' });
    }

    mockMembers[memberId] = {
      company_id: companyId,
      user_id: user.id,
      role: 'member'
    };

    res.json({ message: 'User invited to company' });
  } catch (e: any) {
    res.status(500).json({ message: 'Error inviting user' });
  }
});

// Get all tickets (personal + company)
app.get('/api/tickets', auth, async (req: Req, res) => {
  try {
    const userCompanyIds = Object.values(mockMembers)
      .filter((m: any) => m.user_id === req.user.id)
      .map((m: any) => m.company_id);

    const tickets = Object.values(mockTickets)
      .filter((t: any) => 
        t.created_by === req.user.id ||
        t.assigned_to === req.user.id ||
        userCompanyIds.includes(t.company_id)
      )
      .map((t: any) => {
        const creator = Object.values(mockUsers).find((u: any) => u.id === t.created_by) as any;
        const assignee = t.assigned_to ? Object.values(mockUsers).find((u: any) => u.id === t.assigned_to) as any : null;
        const company = t.company_id ? mockCompanies[t.company_id] : null;

        return {
          ...t,
          creator: creator?.name || 'Unknown',
          assignee: assignee?.name || null,
          company_name: company?.name || null
        };
      })
      .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());

    res.json(tickets);
  } catch (e: any) {
    res.status(500).json({ message: 'Error fetching tickets' });
  }
});

// Get users for assignment
app.get('/api/users', auth, async (req: Req, res) => {
  try {
    const companyId = req.query.companyId ? Number(req.query.companyId) : null;
    let users;

    if (companyId) {
      // Get company members
      users = Object.values(mockMembers)
        .filter((m: any) => m.company_id === companyId)
        .map((m: any) => {
          const u = Object.values(mockUsers).find((u: any) => u.id === m.user_id) as any;
          return { id: u.id, name: u.name, email: u.email };
        });
    } else {
      // Get all users except current user
      users = Object.values(mockUsers)
        .filter((u: any) => u.id !== req.user.id)
        .map((u: any) => ({ id: u.id, name: u.name, email: u.email }));
    }

    res.json(users);
  } catch (e: any) {
    res.status(500).json({ message: 'Error fetching users' });
  }
});

// Create ticket
app.post('/api/tickets', auth, async (req, res) => {
  try {
    const { title, description, priority = 'medium', assigned_to, company_id, due_date } = req.body;

    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required' });
    }

    const id = nextIds.ticket++;
    const now = new Date().toISOString();
    const ticket = {
      id,
      title,
      description,
      priority,
      status: 'open',
      created_by: req.user.id,
      assigned_to: assigned_to || null,
      company_id: company_id || null,
      due_date: due_date || null,
      created_at: now,
      updated_at: now
    };

    mockTickets[id] = ticket;

    res.status(201).json(ticket);
  } catch (e: any) {
    res.status(500).json({ message: 'Error creating ticket' });
  }
});

// Update ticket status/assignment
app.patch('/api/tickets/:id', auth, async (req: Req, res) => {
  try {
    const id = Number(req.params.id);
    const { status, assigned_to, priority } = req.body;

    const ticket = mockTickets[id];
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    if (status) ticket.status = status;
    if (assigned_to !== undefined) ticket.assigned_to = assigned_to;
    if (priority) ticket.priority = priority;
    ticket.updated_at = new Date().toISOString();

    res.json(ticket);
  } catch (e: any) {
    res.status(500).json({ message: 'Error updating ticket' });
  }
});

// Get ticket activity
app.get('/api/tickets/:id/events', auth, async (req: Req, res) => {
  try {
    const ticketId = Number(req.params.id);
    // For mock mode, just return empty events
    res.json([]);
  } catch (e: any) {
    res.status(500).json({ message: 'Error fetching events' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 API running on http://localhost:${PORT}`);
  console.log(`📝 Using mock data storage (in-memory)`);
  console.log(`💾 Database integration: disabled (for database support, install PostgreSQL and set DATABASE_URL)`);
});
