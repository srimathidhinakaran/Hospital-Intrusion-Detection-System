import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import AttackCard from '../components/AttackCard';
import TrafficChart from '../components/TrafficChart';

function Dashboard({ socket }) {
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({ total: 0, critical: 0, warning: 0, info: 0 });
  const [auditedIPs, setAuditedIPs] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    try {
      const response = await api.get('/attack-logs');
      setLogs(response.data);

      // Calculate statistics
      const critical = response.data.filter((log) => log.severity === 'critical').length;
      const warning = response.data.filter((log) => log.severity === 'warning').length;
      const info = response.data.filter((log) => log.severity === 'info').length;

      setStats({
        total: response.data.length,
        critical,
        warning,
        info,
      });
    } catch (error) {
      console.error('Failed to fetch logs:', error.message);
    }
  };

  const fetchAuditedIPs = async () => {
    try {
      const response = await api.get('/traffic/firewall');
      if (response.data.success) {
        setAuditedIPs(response.data.data.map((item) => item.ip));
      }
    } catch (error) {
      console.error('Failed to fetch audited IP list:', error.message);
    }
  };

  const handleAuditIP = async (ip, reason) => {
    try {
      const response = await api.post('/traffic/firewall', {
        ip,
        reason: `IDS Flagged: ${reason}`,
      });
      if (response.data.success) {
        fetchAuditedIPs();
      }
    } catch (error) {
      console.error('Error auditing IP:', error.message);
    }
  };

  useEffect(() => {
    fetchLogs();
    fetchAuditedIPs();

    const interval = setInterval(() => {
      fetchLogs();
      fetchAuditedIPs();
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // Real-time socket updates
  useEffect(() => {
    if (!socket) return;

    if (socket.connected) {
      setConnectionStatus(true);
    }

    socket.on('connect', () => {
      setConnectionStatus(true);
      console.log('Connected to real-time updates');
    });

    socket.on('disconnect', () => {
      setConnectionStatus(false);
      console.log('Disconnected from real-time updates');
    });

    socket.on('new_attack', (data) => {
      setLogs((prevLogs) => [data, ...prevLogs]);
      fetchLogs(); // refresh counts
    });

    socket.on('firewall_update', () => {
      fetchAuditedIPs();
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('new_attack');
      socket.off('firewall_update');
    };
  }, [socket]);

  const chartData = useMemo(() => {
    const counts = {};

    logs.forEach((log) => {
      const minute = log.time ? log.time.slice(0, 16).replace('T', ' ') : 'Unknown';
      counts[minute] = (counts[minute] || 0) + 1;
    });

    const labels = Object.keys(counts).slice(-12);
    const data = labels.map((key) => counts[key]);

    return { labels, data };
  }, [logs]);

  return (
    <div className='container'>
      {/* Header */}
      <div className='card' style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', borderLeft: 'none' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
          <div>
            <h1 style={{ color: 'rgba(255,255,255,0.9)', marginBottom: '5px' }}>Intrusion Detection Dashboard</h1>
            <p style={{ color: 'rgba(255,255,255,0.9)', margin: 0 }}>Live monitoring of network threats and security events</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className='status-indicator' style={{ background: connectionStatus ? '#2e7d32' : '#d32f2f' }}></span>
            <span>{connectionStatus ? 'Live' : 'Offline'}</span>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginTop: '20px', marginBottom: '20px' }}>
        <div className='card' style={{ textAlign: 'center', borderLeft: '5px solid #d32f2f' }}>
          <h3 style={{ fontSize: '32px', color: '#d32f2f', margin: '10px 0' }}>{stats.total}</h3>
          <p style={{ color: '#666', margin: 0 }}>Total Incidents</p>
        </div>

        <div className='card' style={{ textAlign: 'center', borderLeft: '5px solid #f57c00' }}>
          <h3 style={{ fontSize: '32px', color: '#f57c00', margin: '10px 0' }}>{stats.critical}</h3>
          <p style={{ color: '#666', margin: 0 }}>Critical Threats</p>
        </div>

        <div className='card' style={{ textAlign: 'center', borderLeft: '5px solid #fbc02d' }}>
          <h3 style={{ fontSize: '32px', color: '#fbc02d', margin: '10px 0' }}>{stats.warning}</h3>
          <p style={{ color: '#666', margin: 0 }}>Warnings</p>
        </div>

        <div className='card' style={{ textAlign: 'center', borderLeft: '5px solid #667eea' }}>
          <h3 style={{ fontSize: '32px', color: '#667eea', margin: '10px 0' }}>{auditedIPs.length}</h3>
          <p style={{ color: '#666', margin: 0 }}>Flagged under Audit</p>
        </div>
      </div>

      {/* Chart Section */}
      {logs.length > 0 && (
        <div className='card'>
          <h3>Attack Activity Over Time</h3>
          <TrafficChart labels={chartData.labels} data={chartData.data} />
        </div>
      )}

      {/* Logs Section */}
      {logs.length === 0 ? (
        <div className='card' style={{ textAlign: 'center', padding: '40px' }}>
          <p style={{ fontSize: '18px', color: '#2e7d32', fontWeight: '600' }}>No attacks detected</p>
          <p style={{ color: '#888' }}>Network is secure. Monitoring continues...</p>
        </div>
      ) : (
        <div>
          <div className='card' style={{ background: '#fff3e0', borderLeft: '5px solid #f57c00' }}>
            <h3 style={{ color: '#f57c00', margin: '0 0 10px 0' }}>Latest Security Events</h3>
            <p style={{ color: '#666', margin: 0 }}>Total: {logs.length} events | Showing most recent first</p>
          </div>
          {logs.slice(0, 20).map((log, index) => (
            <AttackCard
              key={index}
              attack={log}
              isAudited={auditedIPs.includes(log.ip)}
              onAudit={() => handleAuditIP(log.ip, log.attack)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default Dashboard;
