import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Support.css';

function CustomerSupport() {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [formData, setFormData] = useState({
    subject: '',
    message: '',
    priority: 'medium'
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/support/tickets`);
      setTickets(response.data.tickets);
    } catch (error) {
      console.error('Failed to fetch tickets:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await axios.post(`${process.env.REACT_APP_API_URL}/support/tickets`, formData);
      setMessage('Ticket submitted successfully!');
      setFormData({ subject: '', message: '', priority: 'medium' });
      fetchTickets();
    } catch (error) {
      setMessage('Failed to submit ticket');
    }

    setLoading(false);
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: '#10b981',
      medium: '#f59e0b',
      high: '#ef4444'
    };
    return colors[priority] || '#666';
  };

  const getStatusColor = (status) => {
    const colors = {
      open: '#3b82f6',
      in_progress: '#f59e0b',
      resolved: '#10b981',
      closed: '#666'
    };
    return colors[status] || '#666';
  };

  return (
    <div className="support-container">
      <nav className="support-nav">
        <button onClick={() => navigate('/customer/dashboard')} className="nav-back">← Back</button>
        <h1>Support</h1>
      </nav>

      <div className="support-content">
        <div className="support-form-section">
          <h2>Submit a Ticket</h2>
          {message && (
            <div className={`message ${message.includes('success') ? 'success' : 'error'}`}>
              {message}
            </div>
          )}
          <form onSubmit={handleSubmit} className="support-form">
            <div className="form-group">
              <label>Subject</label>
              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="Brief description of your issue"
                required
              />
            </div>

            <div className="form-group">
              <label>Priority</label>
              <select name="priority" value={formData.priority} onChange={handleChange}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="form-group">
              <label>Message</label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Describe your issue in detail"
                rows="5"
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Ticket'}
            </button>
          </form>
        </div>

        <div className="tickets-section">
          <h2>Your Tickets</h2>
          {tickets.length === 0 ? (
            <div className="no-tickets">
              <p>No tickets submitted yet</p>
            </div>
          ) : (
            <div className="tickets-list">
              {tickets.map((ticket) => (
                <div key={ticket.id} className="ticket-card">
                  <div className="ticket-header">
                    <h3>{ticket.subject}</h3>
                    <div className="ticket-badges">
                      <span className="badge" style={{ backgroundColor: getPriorityColor(ticket.priority) }}>
                        {ticket.priority}
                      </span>
                      <span className="badge" style={{ backgroundColor: getStatusColor(ticket.status) }}>
                        {ticket.status}
                      </span>
                    </div>
                  </div>
                  <p className="ticket-message">{ticket.message}</p>
                  {ticket.admin_response && (
                    <div className="admin-response">
                      <strong>Admin Response:</strong>
                      <p>{ticket.admin_response}</p>
                    </div>
                  )}
                  <p className="ticket-date">
                    {new Date(ticket.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CustomerSupport;
