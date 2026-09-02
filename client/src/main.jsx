import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import axios from 'axios';
import './style.css';

const API = 'http://localhost:5000/api';
const api = axios.create({ baseURL: API });

function App() {
  const [token, setToken] = useState(localStorage.token || '');
  const [user, setUser] = useState(JSON.parse(localStorage.user || 'null'));
  const [tickets, setTickets] = useState([]);
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [showCreateTicket, setShowCreateTicket] = useState(false);
  const [showCreateCompany, setShowCreateCompany] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', assigned_to: '' });
  const [companyForm, setCompanyForm] = useState({ name: '' });
  const [inviteForm, setInviteForm] = useState({ email: '' });
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketEvents, setTicketEvents] = useState([]);
  const [error, setError] = useState('');

  // Clear error after 5 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const load = async () => {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    try {
      const [ticketsRes, usersRes, companiesRes] = await Promise.all([
        api.get('/tickets'),
        api.get('/users'),
        api.get('/me/companies')
      ]);
      setTickets(ticketsRes.data);
      setUsers(usersRes.data);
      setCompanies(companiesRes.data);
    } catch (e) {
      setError(e.response?.data?.message || 'Error loading data');
    }
  };

  useEffect(() => {
    if (token) load();
  }, [token]);

  if (!token) {
    return <Login onLogin={(x) => {
      localStorage.token = x.token;
      localStorage.user = JSON.stringify(x.user);
      setToken(x.token);
      setUser(x.user);
    }} />;
  }

  const createTicket = async e => {
    e.preventDefault();
    try {
      await api.post('/tickets', {
        ...form,
        company_id: selectedCompany ? selectedCompany.id : null,
        assigned_to: form.assigned_to || null
      });
      setForm({ title: '', description: '', priority: 'medium', assigned_to: '' });
      setShowCreateTicket(false);
      load();
    } catch (e) {
      setError(e.response?.data?.message || 'Error creating ticket');
    }
  };

  const createCompany = async e => {
    e.preventDefault();
    try {
      await api.post('/companies', companyForm);
      setCompanyForm({ name: '' });
      setShowCreateCompany(false);
      load();
    } catch (e) {
      setError(e.response?.data?.message || 'Error creating company');
    }
  };

  const inviteToCompany = async e => {
    e.preventDefault();
    if (!selectedCompany) return;
    try {
      await api.post(`/companies/${selectedCompany.id}/invite`, inviteForm);
      setInviteForm({ email: '' });
      setShowInvite(false);
      load();
    } catch (e) {
      setError(e.response?.data?.message || 'Error inviting user');
    }
  };

  const updateTicketStatus = async (id, status) => {
    try {
      await api.patch(`/tickets/${id}`, { status });
      load();
      if (selectedTicket?.id === id) {
        loadTicketEvents(id);
        const updated = tickets.find(t => t.id === id);
        if (updated) setSelectedTicket(updated);
      }
    } catch (e) {
      setError(e.response?.data?.message || 'Error updating ticket');
    }
  };

  const assignTicket = async (id, assignee_id) => {
    try {
      await api.patch(`/tickets/${id}`, { assigned_to: assignee_id });
      load();
      if (selectedTicket?.id === id) {
        loadTicketEvents(id);
        const updated = tickets.find(t => t.id === id);
        if (updated) setSelectedTicket(updated);
      }
    } catch (e) {
      setError(e.response?.data?.message || 'Error assigning ticket');
    }
  };

  const loadTicketEvents = async (ticketId) => {
    try {
      const res = await api.get(`/tickets/${ticketId}/events`);
      setTicketEvents(res.data);
    } catch (e) {
      setError(e.response?.data?.message || 'Error loading activity');
    }
  };

  const handleSelectTicket = async (ticket) => {
    setSelectedTicket(ticket);
    await loadTicketEvents(ticket.id);
  };

  const filteredTickets = selectedCompany
    ? tickets.filter(t => t.company_id === selectedCompany.id)
    : tickets;

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#4caf50';
      case 'in_progress': return '#2196f3';
      case 'seen': return '#ff9800';
      default: return '#9e9e9e';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return '#f44336';
      case 'high': return '#ff9800';
      case 'medium': return '#2196f3';
      case 'low': return '#4caf50';
      default: return '#9e9e9e';
    }
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">
          <h1>🎫 TicketFlow</h1>
        </div>
        <div className="user-info">
          <div className="avatar">{user.name[0].toUpperCase()}</div>
          <div>
            <p className="name">{user.name}</p>
            <p className="email">{user.email}</p>
          </div>
        </div>

        <div className="section">
          <h3>Mode</h3>
          <button
            className={`mode-btn ${!selectedCompany ? 'active' : ''}`}
            onClick={() => setSelectedCompany(null)}
          >
            👤 Personal
          </button>
        </div>

        <div className="section">
          <div className="section-header">
            <h3>Companies</h3>
            <button className="icon-btn" onClick={() => setShowCreateCompany(true)} title="Create company">
              +
            </button>
          </div>
          <div className="companies-list">
            {companies.map(c => (
              <div key={c.id}>
                <button
                  className={`company-btn ${selectedCompany?.id === c.id ? 'active' : ''}`}
                  onClick={() => setSelectedCompany(c)}
                >
                  {c.name}
                  {c.role === 'admin' && <span className="role-badge">Admin</span>}
                </button>
                {selectedCompany?.id === c.id && (
                  <button
                    className="icon-btn small"
                    onClick={() => setShowInvite(true)}
                    title="Invite members"
                  >
                    ➕
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="section">
          <h3>Stats</h3>
          <div className="stats">
            <div className="stat">
              <span className="stat-value">{filteredTickets.length}</span>
              <span className="stat-label">Total</span>
            </div>
            <div className="stat">
              <span className="stat-value">{filteredTickets.filter(t => t.status === 'open').length}</span>
              <span className="stat-label">Open</span>
            </div>
            <div className="stat">
              <span className="stat-value">{filteredTickets.filter(t => t.status === 'completed').length}</span>
              <span className="stat-label">Done</span>
            </div>
          </div>
        </div>

        <button className="logout-btn" onClick={() => {
          localStorage.clear();
          location.reload();
        }}>
          🚪 Logout
        </button>
      </aside>

      <main className="main-content">
        {error && (
          <div className="error-banner">
            <span>❌ {error}</span>
            <button className="close-error" onClick={() => setError('')}>×</button>
          </div>
        )}
        <header className="header">
          <div>
            <h2>Tickets</h2>
            <p>{selectedCompany ? `Company: ${selectedCompany.name}` : 'Personal Tickets'}</p>
          </div>
          <button className="btn-primary" onClick={() => setShowCreateTicket(true)}>
            + New Ticket
          </button>
        </header>

        <div className="content-grid">
          <section className="tickets-section">
            {filteredTickets.length === 0 ? (
              <div className="empty-state">
                <p>No tickets yet</p>
                <button className="btn-primary" onClick={() => setShowCreateTicket(true)}>
                  Create your first ticket
                </button>
              </div>
            ) : (
              <div className="tickets-list">
                {filteredTickets.map(t => (
                  <article
                    key={t.id}
                    className={`ticket-card ${selectedTicket?.id === t.id ? 'selected' : ''}`}
                    onClick={() => handleSelectTicket(t)}
                  >
                    <div className="ticket-header">
                      <div>
                        <h4>#{t.id} {t.title}</h4>
                        <p className="ticket-description">{t.description.substring(0, 80)}...</p>
                      </div>
                      <div className="ticket-badges">
                        <span
                          className="badge priority"
                          style={{ borderColor: getPriorityColor(t.priority) }}
                        >
                          {t.priority}
                        </span>
                        <span
                          className="badge status"
                          style={{ borderColor: getStatusColor(t.status) }}
                        >
                          {t.status.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                    <div className="ticket-meta">
                      <small>By {t.creator}</small>
                      <small>→ {t.assignee || 'Unassigned'}</small>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {selectedTicket && (
            <section className="ticket-details">
              <div className="details-header">
                <h3>#{selectedTicket.id}</h3>
                <button className="close-btn" onClick={() => setSelectedTicket(null)}>×</button>
              </div>

              <div className="details-content">
                <h2>{selectedTicket.title}</h2>
                <p className="full-description">{selectedTicket.description}</p>

                <div className="details-grid">
                  <div className="detail-item">
                    <label>Status</label>
                    <div className="status-buttons">
                      {selectedTicket.status !== 'completed' && (
                        <>
                          {selectedTicket.status === 'open' && (
                            <button className="btn-small" onClick={() => updateTicketStatus(selectedTicket.id, 'seen')}>
                              ✓ Mark Seen
                            </button>
                          )}
                          {selectedTicket.status === 'seen' && (
                            <button className="btn-small" onClick={() => updateTicketStatus(selectedTicket.id, 'in_progress')}>
                              ▶ Start Working
                            </button>
                          )}
                          {selectedTicket.status === 'in_progress' && (
                            <button className="btn-small" onClick={() => updateTicketStatus(selectedTicket.id, 'completed')}>
                              ✓ Complete
                            </button>
                          )}
                        </>
                      )}
                      {selectedTicket.status === 'completed' && (
                        <span className="badge status" style={{ borderColor: getStatusColor('completed') }}>
                          ✓ Completed
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="detail-item">
                    <label>Priority</label>
                    <span className="badge priority" style={{ borderColor: getPriorityColor(selectedTicket.priority) }}>
                      {selectedTicket.priority}
                    </span>
                  </div>

                  <div className="detail-item">
                    <label>Assigned To</label>
                    <select value={selectedTicket.assigned_to || ''} onChange={e => assignTicket(selectedTicket.id, e.target.value || null)}>
                      <option value="">Unassigned</option>
                      {users.map(u => (
                        <option key={u.id} value={u.id}>{u.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="detail-item">
                    <label>Created By</label>
                    <p>{selectedTicket.creator}</p>
                  </div>

                  {selectedTicket.company_name && (
                    <div className="detail-item">
                      <label>Company</label>
                      <p>{selectedTicket.company_name}</p>
                    </div>
                  )}

                  <div className="detail-item">
                    <label>Due Date</label>
                    <p>{selectedTicket.due_date || 'Not set'}</p>
                  </div>
                </div>

                <div className="activity-section">
                  <h4>Activity</h4>
                  <div className="activity-log">
                    {ticketEvents.length === 0 ? (
                      <p className="empty">No activity yet</p>
                    ) : (
                      ticketEvents.map(e => (
                        <div key={e.id} className="activity-item">
                          <div className="activity-icon">
                            {e.type === 'created' && '✨'}
                            {e.type === 'status_changed' && '🔄'}
                            {e.type === 'assigned' && '👤'}
                          </div>
                          <div className="activity-text">
                            <p>
                              <strong>{e.name}</strong> {e.type.replace('_', ' ')}
                              {e.old_value && ` from ${e.old_value}`}
                              {e.new_value && ` to ${e.new_value}`}
                            </p>
                            <small>{new Date(e.created_at).toLocaleString()}</small>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Modals */}
        {showCreateTicket && (
          <div className="modal-overlay" onClick={() => setShowCreateTicket(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <h3>Create Ticket</h3>
              <form onSubmit={createTicket}>
                <input
                  placeholder="Title"
                  required
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                />
                <textarea
                  placeholder="Description"
                  required
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  rows="4"
                />
                <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                  <option value="urgent">Urgent Priority</option>
                </select>
                <select value={form.assigned_to} onChange={e => setForm({ ...form, assigned_to: e.target.value })}>
                  <option value="">Assign later</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
                <div className="modal-buttons">
                  <button type="submit" className="btn-primary">Create Ticket</button>
                  <button type="button" className="btn-secondary" onClick={() => setShowCreateTicket(false)}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showCreateCompany && (
          <div className="modal-overlay" onClick={() => setShowCreateCompany(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <h3>Create Company</h3>
              <form onSubmit={createCompany}>
                <input
                  placeholder="Company name"
                  required
                  value={companyForm.name}
                  onChange={e => setCompanyForm({ ...companyForm, name: e.target.value })}
                />
                <div className="modal-buttons">
                  <button type="submit" className="btn-primary">Create Company</button>
                  <button type="button" className="btn-secondary" onClick={() => setShowCreateCompany(false)}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showInvite && (
          <div className="modal-overlay" onClick={() => setShowInvite(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <h3>Invite Member to {selectedCompany?.name}</h3>
              <form onSubmit={inviteToCompany}>
                <input
                  type="email"
                  placeholder="User email"
                  required
                  value={inviteForm.email}
                  onChange={e => setInviteForm({ ...inviteForm, email: e.target.value })}
                />
                <div className="modal-buttons">
                  <button type="submit" className="btn-primary">Invite</button>
                  <button type="button" className="btn-secondary" onClick={() => setShowInvite(false)}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');

  const submit = async e => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/' + (isRegister ? 'register' : 'login'),
        isRegister ? { name, email, password } : { email, password }
      );
      if (isRegister) {
        setError('Account created! Please login.');
        setIsRegister(false);
        setEmail('');
        setPassword('');
        setName('');
      } else {
        onLogin(res.data);
      }
    } catch (e) {
      setError(e.response?.data?.message || 'Error');
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">
          <h1>🎫 TicketFlow</h1>
          <p>Manage tickets, collaborate with your team</p>

          <form onSubmit={submit}>
            {isRegister && (
              <input
                placeholder="Full name"
                value={name}
                onChange={e => setName(e.target.value)}
                required={isRegister}
              />
            )}
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />

            {error && <div className={`error-message ${error.includes('created') ? 'success' : ''}`}>{error}</div>}

            <button type="submit" className="btn-primary" style={{ width: '100%' }}>
              {isRegister ? 'Create Account' : 'Login'}
            </button>
          </form>

          <p className="toggle-form">
            {isRegister ? "Already have an account? " : "Don't have an account? "}
            <button type="button" onClick={() => setIsRegister(!isRegister)}>
              {isRegister ? 'Login' : 'Sign up'}
            </button>
          </p>
        </div>

        <div className="login-features">
          <h2>Features</h2>
          <ul>
            <li>✅ Track ticket status from creation to completion</li>
            <li>✅ Assign tickets to team members</li>
            <li>✅ Organize tickets by company/workspace</li>
            <li>✅ See activity and changes in real-time</li>
            <li>✅ Set priorities and due dates</li>
            <li>✅ Invite team members to collaborate</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
