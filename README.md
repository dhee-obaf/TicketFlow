# TicketFlow

React + Vite frontend and Node/Express/PostgreSQL API.

## Run API
1. Create PostgreSQL database `ticket_system`.
2. Run `schema.sql`.
3. Copy `.env.example` to `.env` and set DATABASE_URL/JWT_SECRET.
4. `npm install && npm run dev`

## Run frontend
`cd client && npm install && npm run dev`

The starter implements registration/login, ticket creation, assignment, shared ticket visibility, Seen, In Progress, Completed, priority, and an activity event table.

For production add WebSockets/SSE for instant team updates, company/workspace membership, comments, attachments, notifications, audit logs, pagination, validation, rate limiting, and role permissions.


--------

I created a working TicketFlow starter project with:

React + Vite frontend
Node.js + Express REST API
PostgreSQL database
User registration/login with JWT
Create and assign tickets
Shared company tickets
Ticket states: Open → Seen → In Progress → Completed
Priority levels
Ticket activity/event tracking
Responsive dashboard

The architecture follows the common Node/Express + PostgreSQL ticket-management approach. [1] Role-based access can also be expanded using JWT authorization. [5]

Project download

Download the complete TicketFlow project


Important feature

When someone opens a ticket:

John: "Printer isn't working"

→ Sarah receives it
→ Sarah opens it → Seen ✓
→ Sarah clicks Start Working → In Progress 🔵
→ John can immediately see that Sarah has started working
→ Sarah finishes → Completed ✓

For a company, permissions should control who can see all tickets, assign tickets, manage users, and change company settings.