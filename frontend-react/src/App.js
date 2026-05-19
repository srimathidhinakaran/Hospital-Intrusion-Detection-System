import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Home from './pages/Home';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import TrafficDetection from './pages/TrafficDetection';
import SecureDataShare from './pages/SecureDataShare';
import ThreatModel from './pages/ThreatModel';
import Navbar from './components/Navbar';
import io from 'socket.io-client';

function ProtectedRoute({ auth, children }) {
  return auth ? children : <Navigate to='/login' replace />;
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('hospital-auth') === 'true';
  });

  const [socket, setSocket] = useState(null);

  useEffect(() => {
    // Connect to WebSocket for real-time updates
    const newSocket = io('http://localhost:5000', {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, []);

  const handleLogin = () => {
    localStorage.setItem('hospital-auth', 'true');
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('hospital-auth');
    setIsAuthenticated(false);
  };

  return (
    <HashRouter>
      <Navbar auth={isAuthenticated} onLogout={handleLogout} />

      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/signup' element={<SignUp />} />
        <Route path='/login' element={<Login onLogin={handleLogin} />} />
        <Route
          path='/dashboard'
          element={
            <ProtectedRoute auth={isAuthenticated}>
              <Dashboard socket={socket} />
            </ProtectedRoute>
          }
        />
        <Route
          path='/patients'
          element={
            <ProtectedRoute auth={isAuthenticated}>
              <Patients />
            </ProtectedRoute>
          }
        />
        <Route
          path='/traffic'
          element={
            <ProtectedRoute auth={isAuthenticated}>
              <TrafficDetection socket={socket} />
            </ProtectedRoute>
          }
        />
        <Route
          path='/data-sharing'
          element={
            <ProtectedRoute auth={isAuthenticated}>
              <SecureDataShare />
            </ProtectedRoute>
          }
        />
        <Route
          path='/model-intelligence'
          element={
            <ProtectedRoute auth={isAuthenticated}>
              <ThreatModel />
            </ProtectedRoute>
          }
        />
      </Routes>
    </HashRouter>
  );
}

export default App;
