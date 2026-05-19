import { useState } from 'react';
import api from '../services/api';

function SecureDataShare() {
  const [fileName, setFileName] = useState('');
  const [fileSizeMB, setFileSizeMB] = useState('');
  const [department, setDepartment] = useState('Radiology');
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleShare = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      const response = await api.post('/data-share/upload', {
        fileName,
        fileSizeMB: parseFloat(fileSizeMB) || 0,
        department
      });

      setStatus({
        type: 'success',
        message: response.data.message
      });
      setFileName('');
      setFileSizeMB('');
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Connection error while sharing data.';
      const isIntrusion = error.response?.data?.intrusion;

      setStatus({
        type: isIntrusion ? 'intrusion' : 'error',
        message: errorMsg
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='container'>
      {/* Header Banner */}
      <div className='card' style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', borderLeft: 'none', marginBottom: '30px' }}>
        <h1 style={{ color: 'white', marginBottom: '5px' }}>Secure Data Sharing</h1>
        <p style={{ color: 'rgba(255,255,255,0.9)', margin: 0 }}>
          Transfer patient records and scan files securely. Monitored by the IDS.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) minmax(300px, 1fr)', gap: '25px' }}>
        
        {/* Upload Form */}
        <div className='card' style={{ borderLeft: '5px solid #667eea', margin: 0 }}>
          <h3 style={{ marginBottom: '15px', color: '#333' }}>Upload Patient File</h3>
          
          <form onSubmit={handleShare} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: '600' }}>File Name / Description</label>
              <input
                type='text'
                required
                placeholder='e.g., Patient_MRI_Scan.zip'
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                style={{ margin: 0, padding: '10px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: '600' }}>Estimated File Size (MB)</label>
              <input
                type='number'
                required
                step='0.1'
                min='0.1'
                placeholder='e.g., 15'
                value={fileSizeMB}
                onChange={(e) => setFileSizeMB(e.target.value)}
                style={{ margin: 0, padding: '10px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: '600' }}>Target Department</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                style={{ margin: 0, padding: '10px' }}
              >
                <option value='Radiology'>Radiology</option>
                <option value='Cardiology'>Cardiology</option>
                <option value='Neurology'>Neurology</option>
                <option value='External Specialist'>External Specialist</option>
              </select>
            </div>

            <button type='submit' disabled={loading} style={{ marginTop: '10px' }}>
              {loading ? 'Transferring...' : 'Secure Transfer'}
            </button>
          </form>
        </div>

        {/* Status / IDS Notification Panel */}
        <div>
          {status && (
            <div
              className='card'
              style={{
                borderLeft: status.type === 'intrusion' ? '5px solid #d32f2f' : status.type === 'success' ? '5px solid #2e7d32' : '5px solid #f57c00',
                background: status.type === 'intrusion' ? '#ffebee' : status.type === 'success' ? '#e8f5e9' : '#fff3e0',
                margin: 0,
                marginBottom: '20px',
                animation: 'scaleIn 0.3s ease'
              }}
            >
              <h3 style={{ color: status.type === 'intrusion' ? '#d32f2f' : status.type === 'success' ? '#2e7d32' : '#f57c00', margin: '0 0 10px 0' }}>
                {status.type === 'intrusion' ? 'IDS Security Alert' : status.type === 'success' ? 'Transfer Complete' : 'Transfer Error'}
              </h3>
              <p style={{ margin: 0, fontWeight: '600', color: '#333' }}>{status.message}</p>
            </div>
          )}

          <div className='card' style={{ background: '#f8f9ff', borderLeft: '5px solid #4facfe', margin: 0 }}>
            <h3 style={{ color: '#4facfe', marginBottom: '15px' }}>Security Policies</h3>
            <ul style={{ color: '#555', fontSize: '14px', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '10px' }}>All data transfers are encrypted end-to-end via TLS 1.3 protocol.</li>
              <li style={{ marginBottom: '10px' }}>File sizes exceeding normal operational limits (50MB+) are actively flagged by the IDS as potential <strong>Data Exfiltration</strong> threats.</li>
              <li style={{ marginBottom: '10px' }}>Excessively rapid upload requests may trigger a temporary block due to the <strong>DDoS prevention</strong> matrix.</li>
              <li>Every successful transfer logs an audit trail attached to your user ID.</li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
}

export default SecureDataShare;
