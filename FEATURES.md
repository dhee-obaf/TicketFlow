# TicketFlow Features & User Guide

Complete guide to using all features of the TicketFlow Business Ticket Management System.

## 🎯 Core Concepts

### Tickets
A ticket represents a task, request, or issue that needs to be tracked and resolved.

**Ticket Properties:**
- **Title**: Brief summary of the ticket
- **Description**: Detailed explanation of the issue or task
- **Priority**: Low, Medium, High, or Urgent
- **Status**: Open, Seen, In Progress, or Completed
- **Assigned To**: Person responsible for the ticket
- **Company**: Optional company/workspace
- **Due Date**: Optional deadline
- **Creator**: Person who created the ticket

### Statuses
Tickets progress through these statuses:

1. **Open** - New ticket, hasn't been reviewed yet
2. **Seen** - Someone has viewed the ticket
3. **In Progress** - Active work has started
4. **Completed** - Ticket is resolved or closed

### Priorities
- **Low** - Can wait, not urgent
- **Medium** - Normal priority, schedule soon
- **High** - Important, prioritize
- **Urgent** - Critical, work on immediately

## 👤 Personal Mode

Use personal mode to track your own tickets and tasks.

### Creating Personal Tickets

1. Click "Personal" in the sidebar to switch to personal mode
2. Click "+ New Ticket" button
3. Fill in:
   - **Title** (required): Short summary
   - **Description** (required): Detailed explanation
   - **Priority**: Select level (Low, Medium, High, Urgent)
   - **Assigned to**: Leave blank or assign to yourself
4. Click "Create Ticket"

### Managing Personal Tickets

**View Ticket Details:**
- Click on any ticket to see full details in the right panel
- See who created it and when
- View all changes in the Activity section

**Update Status:**
- Click appropriate button based on current status:
  - "✓ Mark Seen" (from Open)
  - "▶ Start Working" (from Seen)
  - "✓ Complete" (from In Progress)

**Change Assignee:**
- Use the dropdown in the details panel
- Reassign to another person or unassign

**View Activity:**
- Scroll down in details panel to see activity log
- See who did what and when

## 🏢 Company Mode

Create workspaces for teams to collaborate on shared tickets.

### Creating a Company

1. Click "+" next to "Companies" in the sidebar
2. Enter company name (e.g., "Acme Corp")
3. Click "Create Company"
4. You're automatically added as Admin

### Switching Between Companies

1. Click a company name in the sidebar
2. All displayed tickets will be for that company
3. "Personal" mode shows only your personal tickets

### Inviting Team Members

1. Select the company in the sidebar
2. Click "➕" button next to the company
3. Enter the email address of the person to invite
4. Click "Invite"

**Important:** The invited person must already have a TicketFlow account with that email address.

### Managing Company Tickets

Same as personal tickets, but:
- Tickets are visible to all company members
- Multiple people can work on the same tickets
- Company admins can manage company settings

## 🎫 Working with Tickets

### Creating Tickets

For **Personal Tickets:**
1. Switch to Personal mode
2. Create ticket (assign to yourself or others)

For **Company Tickets:**
1. Switch to a company
2. Create ticket (will be company ticket by default)

### Assigning Tickets

**Assign to yourself:**
- Select your name in the assignment dropdown

**Assign to a team member:**
- Click assignment dropdown
- Select team member's name
- They'll see the ticket immediately

**Unassign:**
- Select "Unassigned" in the dropdown

### Updating Status

**Mark as Seen:**
- Click "✓ Mark Seen" when you first view the ticket
- Tells others you've reviewed it

**Start Working:**
- Click "▶ Start Working" when you begin work
- Others see you're actively working on it

**Mark Complete:**
- Click "✓ Complete" when done
- Ticket moves to completed status

### Setting Priorities

**When Creating:**
- Select priority in the creation form

**When Editing:**
- (Not yet editable, use the creation form to set initially)

## 🔍 Viewing & Filtering

### Sidebar Stats
- **Total**: All tickets (personal or company)
- **Open**: Tickets not yet started
- **Done**: Completed tickets

### Ticket List
- Shows all tickets for current mode
- Click to see full details
- Shows creator and assignee
- Color-coded priority and status

### Empty State
- When no tickets exist
- Quick button to create your first ticket

## 📊 Activity Log

See complete history of ticket changes:
- ✨ When ticket was created
- 🔄 Status changes and who made them
- 👤 Assignment changes
- Timestamps for all actions

## 🔐 Authentication

### Creating an Account

1. Click "Sign up" on login page
2. Enter:
   - **Full Name**: Your name
   - **Email**: Valid email address (unique)
   - **Password**: Strong password
3. Click "Create Account"
4. You'll be returned to login page
5. Log in with your email and password

### Logging In

1. Enter your email address
2. Enter your password
3. Click "Login"
4. If credentials are correct, you'll enter the app

### Session Management

- Sessions last 7 days (set in JWT)
- Logging out clears your local session
- Login required to access tickets

## 🔑 Key Workflows

### Workflow 1: Creating & Resolving a Ticket

1. Click "+ New Ticket"
2. Fill in title and description
3. Set priority and assignee
4. Click "Create Ticket"
5. Click the ticket when ready to work
6. Change status: Open → Seen → In Progress → Completed
7. Ticket appears in "Done" stats when completed

### Workflow 2: Team Collaboration

1. Create company ("Acme Corp")
2. Invite team members
3. Create company ticket with task details
4. Assign to team member
5. Team member marks "Seen" when they review it
6. They mark "In Progress" when they start work
7. They mark "Completed" when done
8. You see all changes in activity log

### Workflow 3: Tracking Team Progress

1. Switch to company
2. View all company tickets in list
3. See at a glance:
   - Which tickets are open
   - Who's working on what
   - Which are completed
4. Click any ticket to see full activity

## ⚙️ Best Practices

### Creating Tickets
- ✅ Use clear, descriptive titles
- ✅ Provide detailed descriptions
- ✅ Assign appropriate priority
- ✅ Assign to responsible person immediately
- ❌ Don't create duplicate tickets
- ❌ Don't assign to people not in the company

### Managing Status
- ✅ Mark "Seen" immediately after reviewing
- ✅ Mark "In Progress" before starting work
- ✅ Mark "Complete" only when truly done
- ❌ Don't skip statuses
- ❌ Don't leave tickets in "In Progress" indefinitely

### Team Collaboration
- ✅ Communicate in ticket descriptions
- ✅ Update status regularly
- ✅ Comment in activity if needed (future feature)
- ❌ Don't create personal tickets in company workspace
- ❌ Don't forget to invite key team members

### Organization
- ✅ Use meaningful company names
- ✅ Set priorities consistently
- ✅ Use consistent naming conventions
- ✅ Archive completed tickets (future feature)
- ❌ Don't mix multiple projects in one company

## 🎨 UI Sections

### Sidebar
- **Logo**: TicketFlow branding
- **User Info**: Your profile
- **Mode**: Switch between Personal and Companies
- **Companies**: Your companies with member count
- **Stats**: Quick overview of ticket counts
- **Logout**: Sign out of the application

### Header
- **Title**: Current view title
- **New Ticket Button**: Create new ticket

### Tickets List (Left)
- Shows all tickets for current mode
- Click to select and view details
- Shows priority and status badges
- Shows creator and assignee

### Details Panel (Right)
- Full ticket information
- Status buttons for progression
- Assignment dropdown
- Activity log with all changes

## 🚀 Getting Started Today

1. **Sign up** with your email
2. **Create first ticket** in Personal mode
3. **View details** by clicking it
4. **Progress the status** through the workflow
5. **Create a company** to start collaborating
6. **Invite teammates** to join the company
7. **Create team tickets** and assign them

Enjoy using TicketFlow! 🎫
