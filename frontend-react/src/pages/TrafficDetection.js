import { useEffect, useState, useMemo } from 'react';
import axios from 'axios';

function TrafficDetection({ socket }) {
  const [trafficData, setTrafficData] = useState([]);
  const [stats, setStats] = useState(null);
  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [sortBy, setSortBy] = useState('timestamp');

  const threatLevelColors = {
    Critical: '#d32f2f',
    High: '#f57c00',
    Medium: '#fbc02d',
    Low: '#2e7d32',
  };

  const threatLevelIcons = {
    Critical: '🔴',
    High: '🟠',
    Medium: '🟡',
    Low: '🟢',
  };

  // Fetch traffic data
  const fetchTrafficData = async () => {
    setLoading(true);
    try {
      const response = await axios.get('https://hospital-intrusion-detection-system.onrender.com//traffic');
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
      const response = await axios.get('https://hospital-intrusion-detection-system.onrender.com//traffic/stats/summary');
      if (response.data.success) {
        setStats(response.data.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  // Initial fetch and polling
  useEffect(() => {
    fetchTrafficData();
    fetchStats();

    const interval = setInterval(() => {
      fetchTrafficData();
      fetchStats();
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
    });

    return () => {
      socket.off('new_traffic');
    };
  }, [socket]);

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
      {/* Header */}
      <div className='card' style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', borderLeft: 'none' }}>
        <h2 style={{ color: 'white', marginBottom: '5px' }}>🌐 Network Traffic Detection</h2>
        <p style={{ color: 'rgba(255,255,255,0.9)', margin: 0 }}>
          Real-time network traffic monitoring and threat analysis | Updated: {lastUpdate.toLocaleTimeString()}
        </p>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '15px', marginTop: '20px', marginBottom: '20px' }}>
          <div className='card' style={{ textAlign: 'center', borderLeft: '5px solid #d32f2f' }}>
            <h3 style={{ fontSize: '28px', color: '#d32f2f', margin: '10px 0' }}>{stats.critical}</h3>
            <p style={{ color: '#666', margin: 0, fontSize: '12px' }}>🔴 Critical</p>
          </div>

          <div className='card' style={{ textAlign: 'center', borderLeft: '5px solid #f57c00' }}>
            <h3 style={{ fontSize: '28px', color: '#f57c00', margin: '10px 0' }}>{stats.high}</h3>
            <p style={{ color: '#666', margin: 0, fontSize: '12px' }}>🟠 High</p>
          </div>

          <div className='card' style={{ textAlign: 'center', borderLeft: '5px solid #fbc02d' }}>
            <h3 style={{ fontSize: '28px', color: '#fbc02d', margin: '10px 0' }}>{stats.medium}</h3>
            <p style={{ color: '#666', margin: 0, fontSize: '12px' }}>🟡 Medium</p>
          </div>

          <div className='card' style={{ textAlign: 'center', borderLeft: '5px solid #2e7d32' }}>
            <h3 style={{ fontSize: '28px', color: '#2e7d32', margin: '10px 0' }}>{stats.low}</h3>
            <p style={{ color: '#666', margin: 0, fontSize: '12px' }}>🟢 Low</p>
          </div>

          <div className='card' style={{ textAlign: 'center', borderLeft: '5px solid #667eea' }}>
            <h3 style={{ fontSize: '28px', color: '#667eea', margin: '10px 0' }}>{stats.totalRecords}</h3>
            <p style={{ color: '#666', margin: 0, fontSize: '12px' }}>📊 Total</p>
          </div>

          <div className='card' style={{ textAlign: 'center', borderLeft: '5px solid #764ba2' }}>
            <h3 style={{ fontSize: '28px', color: '#764ba2', margin: '10px 0' }}>{stats.blocked}</h3>
            <p style={{ color: '#666', margin: 0, fontSize: '12px' }}>🚫 Blocked</p>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className='card' style={{ background: '#f8f9ff', borderLeft: '5px solid #667eea' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>🔍 Search</label>
            <input
              type='text'
              placeholder='IP, Protocol, Description...'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ margin: 0, padding: '10px 15px' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>⚠️ Threat Level</label>
            <select value={filter} onChange={(e) => setFilter(e.target.value)} style={{ margin: 0, padding: '10px 15px' }}>
              <option value='All'>All Levels</option>
              <option value='Critical'>🔴 Critical</option>
              <option value='High'>🟠 High</option>
              <option value='Medium'>🟡 Medium</option>
              <option value='Low'>🟢 Low</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>📊 Sort By</label>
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
              {loading ? '🔄 Refreshing...' : '🔄 Refresh Now'}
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
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', fontSize: '13px' }}>Description</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan='8' style={{ padding: '30px', textAlign: 'center', color: '#888' }}>
                    ✅ No traffic data matching criteria
                  </td>
                </tr>
              ) : (
                filteredData.slice(0, 100).map((item, index) => (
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
                        {threatLevelIcons[item.threatLevel]} {item.threatLevel}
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
                    <td style={{ padding: '12px', fontSize: '12px', color: '#555', maxWidth: '200px' }}>{item.description}</td>
                  </tr>
                ))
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
