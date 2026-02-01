import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Table, Button, Spinner, Alert, Card } from 'react-bootstrap';
import { toast } from 'react-toastify';
import axiosInstance from '../utils/axiosConfig';

const Dashboard = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get('/users');
      setUsers(response.data);
      setError('');
    } catch (error) {
      console.error('Error fetching users:', error);
      
      if (error.response?.status === 401) {
        toast.error('Session expired. Please login again.');
        navigate('/login');
      } else {
        setError('Failed to fetch users. Please try again.');
        toast.error('Failed to load users');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    toast.success('Logged out successfully');
    navigate('/login');
  };

  useEffect(() => {
    fetchUsers();
    
    // Optional: Set up periodic refresh
    const interval = setInterval(fetchUsers, 30000); // Refresh every 30 seconds
    
    return () => clearInterval(interval);
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Container className="dashboard-container">
      <Card className="mb-4">
        <Card.Body className="d-flex justify-content-between align-items-center">
          <div>
            <h1 className="h3 mb-0">User Dashboard</h1>
            <p className="text-muted mb-0">
              Manage and view all registered users
            </p>
          </div>
          <div>
            <Button 
              variant="outline-primary" 
              onClick={fetchUsers}
              disabled={loading}
              className="me-2"
            >
              Refresh
            </Button>
            <Button 
              variant="outline-danger" 
              onClick={handleLogout}
            >
              Logout
            </Button>
          </div>
        </Card.Body>
      </Card>

      <div className="table-container">
        {loading ? (
          <div className="loading-spinner">
            <Spinner animation="border" role="status">
              <span className="visually-hidden">Loading users...</span>
            </Spinner>
          </div>
        ) : error ? (
          <Alert variant="danger">
            {error}
            <div className="mt-2">
              <Button variant="outline-primary" size="sm" onClick={fetchUsers}>
                Retry
              </Button>
            </div>
          </Alert>
        ) : (
          <>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">Registered Users ({users.length})</h5>
              <small className="text-muted">
                Last updated: {new Date().toLocaleTimeString()}
              </small>
            </div>
            
            {users.length === 0 ? (
              <Alert variant="info">
                No users found. Be the first to register!
              </Alert>
            ) : (
              <Table striped bordered hover responsive>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Created At</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user, index) => (
                    <tr key={user._id}>
                      <td>{index + 1}</td>
                      <td>
                        <strong>{user.username}</strong>
                      </td>
                      <td>{user.email}</td>
                      <td>{formatDate(user.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </>
        )}
      </div>

      <div className="mt-4 text-center text-muted">
        <small>
          Protected route - Only accessible with valid authentication token
        </small>
      </div>
    </Container>
  );
};

export default Dashboard;