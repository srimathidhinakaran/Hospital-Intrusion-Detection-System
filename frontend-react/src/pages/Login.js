import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', {
        username,
        password,
      });

      if (response.data.authorized) {
        setStatus('Login successful! Redirecting...');
        setTimeout(() => {
          onLogin();
          navigate('/dashboard');
        }, 1000);
      } else {
        setStatus('Unauthorized access detected');
      }
    } catch (error) {
      setStatus('Unauthorized access detected');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='auth-container'>
      <div className='auth-card'>
        <div className='auth-header'>
          <h2>Secure Login</h2>
          <p>Hospital IDS Access Portal</p>
        </div>

        <form onSubmit={handleSubmit} className='auth-form'>
          <div className='form-group'>
            <label>Username</label>
            <input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              type='text'
              placeholder='Enter your username'
              required
              disabled={loading}
            />
          </div>

          <div className='form-group'>
            <label>Password</label>
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type='password'
              placeholder='Enter your password'
              required
              disabled={loading}
            />
          </div>

          <button type='submit' className='auth-button' disabled={loading}>
            {loading ? 'Verifying...' : 'Login'}
          </button>
        </form>

        {status && <p className={`status-message ${status.includes('successful') ? 'success' : 'error'}`}>{status}</p>}

        <div className='auth-footer'>
          <p>Don't have an account? <Link to='/signup'>Sign up here</Link></p>
        </div>

        {/* Demo Credentials */}
        <div style={{ 
          marginTop: '25px', 
          padding: '15px', 
          backgroundColor: '#f0f4ff', 
          borderRadius: '8px',
          borderLeft: '4px solid #667eea'
        }}>
          <p style={{ color: '#667eea', fontWeight: '600', marginBottom: '8px' }}>Demo Credentials:</p>
          <p style={{ color: '#555', fontSize: '13px', margin: '5px 0' }}>
            <strong>Username:</strong> admin
          </p>
          <p style={{ color: '#555', fontSize: '13px', margin: '5px 0' }}>
            <strong>Password:</strong> hospital123
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
