# TicketFlow
TicketFlow is a multi-user ticket management webapp with two modes:<br/>
**Personal Mode** – create, assign, track, and complete your own tickets.<br/>
**Company Mode** – team members can see shared tickets, assign tickets to colleagues, and see real-time status changes.

## Core ticket workflow

Created → Seen → In Progress → Completed

### TicketFlow implements<br/>
Registration/login<br/>
Create and assign tickets<br/>
Shared company tickets<br/>
Ticket states: Open → Seen → In Progress → Completed<br/>
Priority levels<br/>
Ticket activity/event tracking<br/>
Responsive dashboard<br/>


## Screenshots
Login page<br/>
<img width="800" height="500" alt="Login page" src="https://github.com/user-attachments/assets/0fb284cd-ae81-4c9b-b6d0-08a190f5dd2f" />

Dashboard<br/>
<img width="800" height="500" alt="Dashboard" src="https://github.com/user-attachments/assets/8b60c3ec-0e7e-486b-b281-89ab392d6a4b" />



## Tech Stack
React + Vite frontend<br/>
Node.js + Express REST API<br/>
PostgreSQL database<br/>
User registration/login with JWT<br/>


### Important feature

When someone opens a ticket:

John: "Printer isn't working"

→ Sarah receives it
→ Sarah opens it → Seen ✓
→ Sarah clicks Start Working → In Progress 🔵
→ John can immediately see that Sarah has started working
→ Sarah finishes → Completed ✓

For a company, permissions should control who can see all tickets, assign tickets, manage users, and change company settings.
