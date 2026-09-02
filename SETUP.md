# TicketFlow Setup Guide

Complete setup instructions for running the TicketFlow Business Ticket Management System.

## System Requirements

- **Node.js**: 16.0.0 or higher
- **npm**: 7.0.0 or higher
- **PostgreSQL**: 12.0 or higher
- **Git** (optional, for cloning)
- **OS**: Windows, macOS, or Linux

## Installation Steps

### Step 1: Install Prerequisites

#### macOS
```bash
# Install Node.js using Homebrew
brew install node

# Install PostgreSQL
brew install postgresql
brew services start postgresql
```

#### Windows
1. Download Node.js from https://nodejs.org/
2. Download PostgreSQL from https://www.postgresql.org/download/windows/
3. Run both installers and follow the prompts

#### Linux (Ubuntu/Debian)
```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PostgreSQL
sudo apt-get install -y postgresql postgresql-contrib
```

### Step 2: Set Up PostgreSQL Database

#### Create Database

**On Windows (using pgAdmin or psql):**
```bash
# Open Command Prompt and connect to PostgreSQL
psql -U postgres

# In psql terminal:
CREATE DATABASE ticket_system;
\q
```

**On macOS/Linux:**
```bash
# Create the database
createdb ticket_system

# Connect to run schema
psql ticket_system < server/schema.sql
```

#### Verify Database Setup
```bash
psql -U postgres -d ticket_system -c "\dt"
```

You should see 5 tables:
- users
- companies
- company_members
- tickets
- ticket_events

### Step 3: Configure Server Environment

1. Navigate to the server directory:
```bash
cd server
```

2. Create `.env` file by copying the example:
```bash
cp .env.example .env
```

3. Edit `.env` with your PostgreSQL credentials:
```
DATABASE_URL=postgresql://username:password@localhost:5432/ticket_system
JWT_SECRET=generate_a_random_string_here
PORT=5000
NODE_ENV=development
```

**To generate a random JWT_SECRET:**
```bash
# On macOS/Linux
openssl rand -hex 32

# On Windows (using Node.js)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

4. Install dependencies:
```bash
npm install
```

5. Start the server:
```bash
npm run dev
```

Server will run on `http://localhost:5000`

### Step 4: Configure Client Environment

1. Navigate to the client directory:
```bash
cd client
```

2. Create `.env` file by copying the example:
```bash
cp .env.example .env
```

3. The default configuration should work:
```
VITE_API_URL=http://localhost:5000/api
```

4. Install dependencies:
```bash
npm install
```

5. Start the development server:
```bash
npm run dev
```

Client will run on `http://localhost:5173`

## Quick Start Summary

**Terminal 1 - Start Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Start Frontend:**
```bash
cd client
npm run dev
```

**Then:**
1. Open http://localhost:5173 in your browser
2. Sign up for a new account
3. Start creating tickets!

## First Time Usage

### Create Your Account
1. Click "Sign up" on the login page
2. Enter:
   - Full name
   - Email address
   - Password
3. Click "Create Account"
4. Log in with your credentials

### Create Your First Ticket (Personal Mode)
1. Make sure "Personal" is selected in the sidebar
2. Click "+ New Ticket"
3. Fill in:
   - Title: "First ticket"
   - Description: "Testing the system"
   - Priority: "Medium"
   - Assigned to: Your name or "Assign later"
4. Click "Create Ticket"

### Create a Company
1. Click "+" next to "Companies" in the sidebar
2. Enter company name (e.g., "Acme Corp")
3. Click "Create Company"
4. Click on the company to switch to company mode

### Invite Team Members
1. Select your company in the sidebar
2. Click "➕" next to the company button
3. Enter the email of a team member
4. Click "Invite"

**Note:** The invited user must already have a TicketFlow account with that email

## Project Structure

```
ticket-system/
├── server/                    # Node.js/Express API
│   ├── src/
│   │   └── index.ts          # Main server file
│   ├── schema.sql            # Database schema
│   ├── package.json
│   ├── .env.example
│   └── tsconfig.json
├── client/                    # React/Vite frontend
│   ├── src/
│   │   ├── main.jsx          # React app component
│   │   └── style.css         # Styling
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── .env.example
├── README.md
├── setup.sh                   # Linux/macOS setup
├── setup.bat                  # Windows setup
└── SETUP.md                   # This file
```

## Troubleshooting

### "Connection refused" when starting server
**Problem:** Database is not running or connection string is wrong

**Solution:**
1. Verify PostgreSQL is running
2. Check DATABASE_URL in server/.env
3. Test connection:
```bash
psql -U username -d ticket_system -c "SELECT version();"
```

### "Port 5000 already in use"
**Problem:** Another application is using the server port

**Solution:**
```bash
# Change PORT in server/.env to a different port (e.g., 5001)
PORT=5001
```

### "Port 5173 already in use"
**Problem:** Another application is using the client port

**Solution:**
```bash
# Edit client/vite.config.js and change the port
# In the defineConfig, update:
server: {
  port: 5174  // or any other available port
}
```

### "Cannot find module" error
**Problem:** Dependencies not installed

**Solution:**
```bash
# In the affected directory (server or client)
rm -rf node_modules
npm install
```

### Login fails with "Invalid credentials"
**Problem:** User doesn't exist or password is wrong

**Solution:**
1. Sign up for a new account first
2. Use the email and password you just created

### Database errors
**Problem:** Tables don't exist or schema isn't loaded

**Solution:**
```bash
# Recreate the database
psql -U postgres -c "DROP DATABASE IF EXISTS ticket_system;"
psql -U postgres -c "CREATE DATABASE ticket_system;"
psql -U postgres -d ticket_system -f server/schema.sql
```

### CORS errors in browser console
**Problem:** Client can't communicate with API

**Solution:**
1. Verify API URL in client/.env is correct
2. Verify server is running on the correct port
3. Check that server/src/index.ts has CORS enabled

## Running Tests

```bash
# Server
cd server
npm test

# Client
cd client
npm test
```

## Building for Production

### Server
```bash
cd server
npm run build
npm start
```

### Client
```bash
cd client
npm run build
```

## Database Backup & Restore

### Backup
```bash
pg_dump ticket_system > backup.sql
```

### Restore
```bash
psql ticket_system < backup.sql
```

## Advanced Configuration

### Enable HTTPS (Production)
Use environment variables or reverse proxy (nginx/Apache)

### Database Connection Pooling
Update DATABASE_URL with connection pool settings:
```
postgresql://user:password@localhost:5432/ticket_system?sslmode=require
```

### Email Notifications (Future)
Will be added in upcoming releases

## Useful Commands

```bash
# View server logs
# (logs are printed to console when running npm run dev)

# View database
psql -U postgres -d ticket_system

# Show all users
SELECT id, name, email FROM users;

# Show all tickets
SELECT * FROM tickets;

# Show all companies
SELECT * FROM companies;

# Rebuild dependencies
rm -rf node_modules package-lock.json
npm install

# Format code
# (Install prettier)
npm install -D prettier
npm run format

# Type check server
npm run type-check
```

## Getting Help

If you encounter issues:

1. Check the troubleshooting section above
2. Review server console output for errors
3. Check browser developer console (F12) for frontend errors
4. Verify database connection: `psql ticket_system`
5. Check that all environment variables are set correctly

## Next Steps

After successful installation:

1. **Explore the UI** - Familiarize yourself with the interface
2. **Create test data** - Set up companies and tickets
3. **Invite team members** - Test collaboration features
4. **Review the code** - Understand the architecture
5. **Customize** - Add your own features or branding

## File Permissions (Linux/macOS)

Make scripts executable:
```bash
chmod +x setup.sh
chmod +x server/node_modules/.bin/*
```

## Support

For additional help:
- Check README.md for feature documentation
- Review server logs for errors
- Test database connectivity
- Verify all environment variables are set

Good luck with TicketFlow! 🎫
