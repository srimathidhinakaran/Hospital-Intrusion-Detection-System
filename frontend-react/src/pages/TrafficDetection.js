import { useEffect, useState, useMemo } from 'react';
import api from '../services/api';

function TrafficDetection({ socket }) {
  const [trafficData, setTrafficData] = useState([]);
  const [stats, setStats] = useState(null);
  const [auditedIPs, setAuditedIPs] = useState([]);
  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [sortBy, setSortBy] = useState('timestamp');

  // Audit Form State
  const [manualIP, setManualIP] = useState('');
  const [manualReason, setManualReason] = useState('');
  const [auditError, setAuditError] = useState('');
  const [auditSuccess, setAuditSuccess] = useState('');

  const threatLevelColors = {
    Critical: '#d32f2f',
    High: '#f57c00',
    Medium: '#fbc02d',
    Low: '#2e7d32',
  };

  // Fetch traffic data
  const fetchTrafficData = async () => {
    setLoading(true);
    try {
      const response = await api.get('/traffic');
      if (response.data.success) {
        setTrafficData(response.data.data || []);
        setLastUpdate(new Date());
      }
    } catch (error) {
      console.error('Error fetching traffic data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch statistics
  const fetchStats = async () => {
    try {
      const response = await api.get('/traffic/stats/summary');
      if (response.data.success) {
        setStats(response.data.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  // Fetch audited list
  const fetchAuditedList = async () => {
    try {
      const response = await api.get('/traffic/firewall');
      if (response.data.success) {
        setAuditedIPs(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching audited list:', error);
    }
  };

  // Action: Audit an IP
  const handleAuditIP = async (ip, reason = 'Flagged suspicious activity') => {
    setAuditError('');
    setAuditSuccess('');
    try {
      const response = await api.post('/traffic/firewall', { ip, reason });
      if (response.data.success) {
        setAuditSuccess(`IP ${ip} successfully flagged for active audit.`);
        setManualIP('');
        setManualReason('');
        fetchAuditedList();
        fetchTrafficData();
        fetchStats();
      } else {
        setAuditError(response.data.message || 'Failed to apply audit rule.');
      }
    } catch (error) {
      setAuditError(error.response?.data?.message || error.message || 'Audit connection error.');
    }
  };

  // Action: Stop Auditing an IP
  const handleRemoveAuditIP = async (ip) => {
    setAuditError('');
    setAuditSuccess('');
    try {
      const response = await api.delete(`/traffic/firewall/${ip}`);
      if (response.data.success) {
        setAuditSuccess(`IP ${ip} removed from active audit queue.`);
        fetchAuditedList();
        fetchTrafficData();
        fetchStats();
      } else {
        setAuditError(response.data.message || 'Failed to revoke audit rule.');
      }
    } catch (error) {
      setAuditError(error.response?.data?.message || error.message || 'Audit connection error.');
    }
  };

  // Initial fetch and polling
  useEffect(() => {
    fetchTrafficData();
    fetchStats();
    fetchAuditedList();

    const interval = setInterval(() => {
      fetchTrafficData();
      fetchStats();
      fetchAuditedList();
    }, 5000); // Refresh every 5 seconds

    return () => clearInterval(interval);
  }, []);

  // Real-time socket updates
  useEffect(() => {
    if (!socket) return;

    socket.on('connect', () => {
      socket.emit('subscribe_traffic');
    });

    socket.on('new_traffic', (data) => {
      setTrafficData((prev) => [data, ...prev].slice(0, 100));
      fetchStats();
    });

    socket.on('firewall_update', () => {
      fetchAuditedList();
      fetchTrafficData();
      fetchStats();
    });

    return () => {
      socket.off('new_traffic');
      socket.off('firewall_update');
    };
  }, [socket]);

  const auditedIPsSet = useMemo(() => new Set(auditedIPs.map((item) => item.ip)), [auditedIPs]);

  // Filter and sort data
  const filteredData = useMemo(() => {
    let result = [...trafficData];

    if (filter !== 'All') {
      result = result.filter((item) => item.threatLevel === filter);
    }

    if (searchTerm) {
      result = result.filter(
        (item) =>
          item.sourceIP.includes(searchTerm) ||
          item.destinationIP.includes(searchTerm) ||
          item.protocol.includes(searchTerm) ||
          item.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    result.sort((a, b) => {
      if (sortBy === 'timestamp') {
        return new Date(b.timestamp) - new Date(a.timestamp);
      } else if (sortBy === 'riskScore') {
        return b.riskScore - a.riskScore;
      } else if (sortBy === 'bytes') {
        return b.bytesTransferred - a.bytesTransferred;
      }
      return 0;
    });

    return result;
  }, [trafficData, filter, searchTerm, sortBy]);

  const getProtocolBadgeColor = (protocol) => {
    const colors = {
      TCP: '#667eea',
      UDP: '#764ba2',
      ICMP: '#f093fb',
      DNS: '#4facfe',
      HTTP: '#43e97b',
      HTTPS: '#38f9d7',
      SSH: '#fa709a',
      FTP: '#fee140',
    };
    return colors[protocol] || '#667eea';
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return (bytes / Math.pow(k, i)).toFixed(2) + ' ' + sizes[i];
  };

  return (
    <div className='container'>
      {/* Header Banner */}
      <div className='card' style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', borderLeft: 'none' }}>
        <h1 style={{ color: 'white', marginBottom: '5px' }}>Network Traffic Detection</h1>
        <p style={{ color: 'rgba(255,255,255,0.9)', margin: 0 }}>
          Real-time network traffic monitoring and threat analysis | Updated: {lastUpdate.toLocaleTimeString()}
        </p>
      </div>

      {/* Audit Notifications */}
      {(auditError || auditSuccess) && (
        <div
          className='card'
          style={{
            borderLeft: auditError ? '5px solid #d32f2f' : '5px solid #fbc02d',
            color: auditError ? '#d32f2f' : '#8a6d3b',
            background: auditError ? '#fff0f0' : '#fcf8e3',
            marginBottom: '20px',
          }}
        >
          <p style={{ margin: 0, fontWeight: '600' }}>{auditError || auditSuccess}</p>
        </div>
      )}

      {/* Grid: Stats and Audit controls */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', marginTop: '20px' }}>
        
        {/* Dynamic IP Audit and Flag Manager */}
        <div className='card' style={{ borderLeft: '5px solid #fbc02d', background: '#fafbff' }}>
          <h3 style={{ color: '#b58900', marginTop: 0, marginBottom: '10px' }}>IDS Audit Rule Registry</h3>
          <p style={{ fontSize: '13px', color: '#666', marginBottom: '15px' }}>
            Flag suspicious laptop or remote subnet IP addresses for active tracking, behavioral logging, and continuous audit analysis.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAuditIP(manualIP, manualReason);
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}
          >
            <input
              type='text'
              required
              placeholder='IP address to audit (e.g., 10.227.36.244)'
              value={manualIP}
              onChange={(e) => setManualIP(e.target.value)}
              style={{ margin: 0, padding: '8px' }}
            />
            <input
              type='text'
              placeholder='Investigation Reason (e.g., Port Scanning anomaly)'
              value={manualReason}
              onChange={(e) => setManualReason(e.target.value)}
              style={{ margin: 0, padding: '8px' }}
            />
            <button type='submit' style={{ margin: 0, background: '#fbc02d', color: '#333', border: '1px solid #d4af37' }}>
              Add to Audit Queue
            </button>
          </form>

          <h4 style={{ margin: '15px 0 10px 0', borderBottom: '1px solid #eee', paddingBottom: '5px' }}>
            Active Flagged IP Audits ({auditedIPs.length})
          </h4>
          {auditedIPs.length === 0 ? (
            <p style={{ fontSize: '13px', color: '#888', fontStyle: 'italic', margin: 0 }}>No active audit investigations</p>
          ) : (
            <div style={{ maxHeight: '180px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {auditedIPs.map((audited, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: 'white',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <div>
                    <strong style={{ fontSize: '13px', color: '#333', fontFamily: 'monospace' }}>{audited.ip}</strong>
                    <p style={{ fontSize: '11px', color: '#888', margin: 0 }}>{audited.reason}</p>
                  </div>
                  <button
                    onClick={() => handleRemoveAuditIP(audited.ip)}
                    style={{
                      margin: 0,
                      padding: '4px 8px',
                      fontSize: '11px',
                      background: '#777',
                      color: 'white',
                      borderRadius: '4px',
                    }}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Overview Stats */}
        {stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '15px' }}>
            <div className='card' style={{ textAlign: 'center', borderLeft: '5px solid #d32f2f', margin: 0 }}>
              <h3 style={{ fontSize: '28px', color: '#d32f2f', margin: '5px 0' }}>{stats.critical}</h3>
              <p style={{ color: '#666', margin: 0, fontSize: '12px' }}>Critical Threats</p>
            </div>

            <div className='card' style={{ textAlign: 'center', borderLeft: '5px solid #f57c00', margin: 0 }}>
              <h3 style={{ fontSize: '28px', color: '#f57c00', margin: '5px 0' }}>{stats.high}</h3>
              <p style={{ color: '#666', margin: 0, fontSize: '12px' }}>High Threat Flows</p>
            </div>

            <div className='card' style={{ textAlign: 'center', borderLeft: '5px solid #fbc02d', margin: 0 }}>
              <h3 style={{ fontSize: '28px', color: '#fbc02d', margin: '5px 0' }}>{stats.medium}</h3>
              <p style={{ color: '#666', margin: 0, fontSize: '12px' }}>Medium Risks</p>
            </div>

            <div className='card' style={{ textAlign: 'center', borderLeft: '5px solid #2e7d32', margin: 0 }}>
              <h3 style={{ fontSize: '28px', color: '#2e7d32', margin: '5px 0' }}>{stats.low}</h3>
              <p style={{ color: '#666', margin: 0, fontSize: '12px' }}>Normal Streams</p>
            </div>

            <div className='card' style={{ textAlign: 'center', borderLeft: '5px solid #667eea', margin: 0 }}>
              <h3 style={{ fontSize: '28px', color: '#667eea', margin: '5px 0' }}>{stats.totalRecords}</h3>
              <p style={{ color: '#666', margin: 0, fontSize: '12px' }}>Total Analyzed</p>
            </div>

            <div className='card' style={{ textAlign: 'center', borderLeft: '5px solid #fbc02d', margin: 0 }}>
              <h3 style={{ fontSize: '28px', color: '#b58900', margin: '5px 0' }}>{auditedIPs.length}</h3>
              <p style={{ color: '#666', margin: 0, fontSize: '12px' }}>Actively Audited</p>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className='card' style={{ background: '#f8f9ff', borderLeft: '5px solid #667eea', marginTop: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>Search</label>
            <input
              type='text'
              placeholder='IP, Protocol, Description...'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ margin: 0, padding: '10px 15px' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>Threat Level</label>
            <select value={filter} onChange={(e) => setFilter(e.target.value)} style={{ margin: 0, padding: '10px 15px' }}>
              <option value='All'>All Levels</option>
              <option value='Critical'>Critical</option>
              <option value='High'>High</option>
              <option value='Medium'>Medium</option>
              <option value='Low'>Low</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>Sort By</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ margin: 0, padding: '10px 15px' }}>
              <option value='timestamp'>Latest First</option>
              <option value='riskScore'>Highest Risk</option>
              <option value='bytes'>Most Data</option>
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button
              onClick={() => {
                fetchTrafficData();
                fetchStats();
              }}
              style={{ margin: 0, width: '100%' }}
              disabled={loading}
            >
              {loading ? 'Refreshing...' : 'Refresh Now'}
            </button>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className='card' style={{ marginTop: '20px', padding: '0' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f5f5f5', borderBottom: '2px solid #ddd' }}>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', fontSize: '13px' }}>Time</th>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', fontSize: '13px' }}>Source IP</th>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', fontSize: '13px' }}>Destination IP</th>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', fontSize: '13px' }}>Protocol</th>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', fontSize: '13px' }}>Threat Level</th>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', fontSize: '13px' }}>Risk Score</th>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', fontSize: '13px' }}>Data</th>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', fontSize: '13px' }}>Mitigation Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan='8' style={{ padding: '30px', textAlign: 'center', color: '#888' }}>
                    No traffic data matching criteria
                  </td>
                </tr>
              ) : (
                filteredData.slice(0, 100).map((item, index) => {
                  const isAudited = auditedIPsSet.has(item.sourceIP);
                  return (
                    <tr key={index} style={{ borderBottom: '1px solid #eee', backgroundColor: index % 2 === 0 ? '#fafafa' : 'white' }}>
                      <td style={{ padding: '12px', fontSize: '12px', color: '#666' }}>{new Date(item.timestamp).toLocaleTimeString()}</td>
                      <td style={{ padding: '12px', fontSize: '12px', color: '#333', fontFamily: 'monospace' }}>{item.sourceIP}</td>
                      <td style={{ padding: '12px', fontSize: '12px', color: '#333', fontFamily: 'monospace' }}>{item.destinationIP}</td>
                      <td style={{ padding: '12px' }}>
                        <span
                          style={{
                            backgroundColor: getProtocolBadgeColor(item.protocol),
                            color: 'white',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '11px',
                            fontWeight: '600',
                            display: 'inline-block',
                          }}
                        >
                          {item.protocol}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span
                          style={{
                            color: threatLevelColors[item.threatLevel],
                            fontWeight: '600',
                            fontSize: '12px',
                          }}
                        >
                          {item.threatLevel}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <div style={{ width: '80px', height: '6px', backgroundColor: '#ddd', borderRadius: '3px', overflow: 'hidden' }}>
                          <div
                            style={{
                              width: `${item.riskScore}%`,
                              height: '100%',
                              backgroundColor: item.riskScore > 75 ? '#d32f2f' : item.riskScore > 50 ? '#f57c00' : '#2e7d32',
                            }}
                          />
                        </div>
                        <span style={{ fontSize: '11px', color: '#666' }}>{item.riskScore}%</span>
                      </td>
                      <td style={{ padding: '12px', fontSize: '12px', color: '#666' }}>{formatBytes(item.bytesTransferred)}</td>
                      <td style={{ padding: '12px' }}>
                        {isAudited ? (
                          <span
                            style={{
                              backgroundColor: '#fbc02d',
                              color: '#333',
                              padding: '4px 8px',
                              borderRadius: '4px',
                              fontSize: '11px',
                              fontWeight: '600',
                              border: '1px solid #d4af37',
                            }}
                          >
                            Auditing
                          </span>
                        ) : (
                          <button
                            onClick={() => handleAuditIP(item.sourceIP, item.description)}
                            style={{
                              margin: 0,
                              padding: '4px 8px',
                              fontSize: '11px',
                              background: '#fbc02d',
                              color: '#333',
                              border: '1px solid #d4af37',
                              borderRadius: '4px',
                            }}
                          >
                            Audit IP
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Showing info */}
      <div style={{ marginTop: '15px', color: '#666', fontSize: '13px' }}>
        Showing {filteredData.length} of {trafficData.length} records | Auto-refresh every 5 seconds
      </div>
    </div>
  );
}

export default TrafficDetection;
