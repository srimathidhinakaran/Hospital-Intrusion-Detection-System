import { useState, useEffect } from 'react';
import axios from 'axios';

function ThreatModel() {
  const [modelStatus, setModelStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchModelStatus = async () => {
      try {
        const response = await axios.get('http://localhost:10000/');
        setModelStatus(response.data);
      } catch (error) {
        setModelStatus({
          status: 'Offline / Unreachable',
          message: 'The Flask ML Engine is currently offline.'
        });
      } finally {
        setLoading(false);
      }
    };

    fetchModelStatus();
  }, []);

  // Mock sample from CIC-IDS2017 / NSL-KDD dataset
  const datasetSample = [
    { flow_duration: '45,302', total_fwd_pkts: '2', fwd_pkt_length: '0', label: 'Brute Force Attempt', risk: 'High' },
    { flow_duration: '82,105,431', total_fwd_pkts: '8', fwd_pkt_length: '65', label: 'DDoS Attack', risk: 'Critical' },
    { flow_duration: '1,204', total_fwd_pkts: '1', fwd_pkt_length: '8', label: 'Port Scan', risk: 'High' },
    { flow_duration: '4,591', total_fwd_pkts: '7', fwd_pkt_length: '412', label: 'Normal Traffic', risk: 'None' },
    { flow_duration: '5,102,994', total_fwd_pkts: '11', fwd_pkt_length: '1042', label: 'Web Attack / SQLi', risk: 'Critical' }
  ];

  return (
    <div className='container'>
      {/* Header Banner */}
      <div className='card' style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', borderLeft: 'none', marginBottom: '30px' }}>
        <h1 style={{ color: 'white', marginBottom: '5px' }}>Threat Intelligence & ML Model</h1>
        <p style={{ color: 'rgba(255,255,255,0.9)', margin: 0 }}>
          Deep-dive analytics into the active machine learning classification engine and underlying training dataset.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '20px', marginBottom: '20px' }}>
        
        {/* API Status Card */}
        <div className='card' style={{ borderLeft: '5px solid #2e7d32', margin: 0 }}>
          <h3 style={{ color: '#333', marginBottom: '15px' }}>ML Classification Engine Status</h3>
          {loading ? (
            <p>Querying Python inference engine...</p>
          ) : (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
                <span className='status-indicator' style={{ background: modelStatus?.status?.includes('Trained') ? '#2e7d32' : '#f57c00' }}></span>
                <strong style={{ fontSize: '18px', color: modelStatus?.status?.includes('Trained') ? '#2e7d32' : '#f57c00' }}>
                  {modelStatus?.status}
                </strong>
              </div>
              <p style={{ color: '#666', fontSize: '14px', margin: '0 0 10px 0' }}>Endpoint: <code>http://localhost:10000/predict</code></p>
              <p style={{ color: '#666', fontSize: '14px', margin: 0 }}>Message: {modelStatus?.message}</p>
            </div>
          )}
        </div>

        {/* Feature Importance Card */}
        <div className='card' style={{ borderLeft: '5px solid #667eea', margin: 0 }}>
          <h3 style={{ color: '#333', marginBottom: '15px' }}>Primary Traffic Features Analyzed</h3>
          <ul style={{ color: '#555', fontSize: '14px', lineHeight: '1.6', paddingLeft: '20px' }}>
            <li style={{ marginBottom: '8px' }}>
              <strong>Flow Duration (ms):</strong> Measures the total length of the active network connection. DDoS attacks typically manifest as artificially prolonged flows.
            </li>
            <li style={{ marginBottom: '8px' }}>
              <strong>Total Forward Packets:</strong> The volume of packets transmitted from source to destination. Anomalously high counts indicate volumetric attacks or scans.
            </li>
            <li>
              <strong>Total Forward Packet Length:</strong> The payload size. Exfiltration attacks or Web Exploits often show irregular payload byte patterns.
            </li>
          </ul>
        </div>
      </div>

      {/* Dataset Sample Table */}
      <div className='card' style={{ borderLeft: '5px solid #4facfe' }}>
        <h3 style={{ color: '#333', marginBottom: '5px' }}>Training Dataset Sample (CIC-IDS2017)</h3>
        <p style={{ color: '#666', fontSize: '13px', marginBottom: '20px' }}>
          This sample illustrates the decision boundaries the Random Forest model uses to classify network intrusions.
        </p>
        
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#f5f5f5', borderBottom: '2px solid #ddd' }}>
                <th style={{ padding: '12px', fontSize: '13px', fontWeight: '600', color: '#333' }}>Flow Duration</th>
                <th style={{ padding: '12px', fontSize: '13px', fontWeight: '600', color: '#333' }}>Total Fwd Pkts</th>
                <th style={{ padding: '12px', fontSize: '13px', fontWeight: '600', color: '#333' }}>Fwd Pkt Length</th>
                <th style={{ padding: '12px', fontSize: '13px', fontWeight: '600', color: '#333' }}>Model Classification</th>
                <th style={{ padding: '12px', fontSize: '13px', fontWeight: '600', color: '#333' }}>Assigned Risk Level</th>
              </tr>
            </thead>
            <tbody>
              {datasetSample.map((row, index) => (
                <tr key={index} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '12px', fontSize: '13px', fontFamily: 'monospace', color: '#666' }}>{row.flow_duration}</td>
                  <td style={{ padding: '12px', fontSize: '13px', fontFamily: 'monospace', color: '#666' }}>{row.total_fwd_pkts}</td>
                  <td style={{ padding: '12px', fontSize: '13px', fontFamily: 'monospace', color: '#666' }}>{row.fwd_pkt_length}</td>
                  <td style={{ padding: '12px', fontSize: '13px', fontWeight: '600', color: row.risk === 'None' ? '#2e7d32' : '#d32f2f' }}>
                    {row.label}
                  </td>
                  <td style={{ padding: '12px', fontSize: '13px' }}>
                    <span style={{ 
                      padding: '4px 8px', 
                      borderRadius: '4px', 
                      backgroundColor: row.risk === 'None' ? '#e8f5e9' : row.risk === 'High' ? '#fff3e0' : '#ffebee',
                      color: row.risk === 'None' ? '#2e7d32' : row.risk === 'High' ? '#f57c00' : '#d32f2f',
                      fontWeight: '600'
                    }}>
                      {row.risk}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default ThreatModel;
