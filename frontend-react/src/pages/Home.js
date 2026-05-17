import { Link } from 'react-router-dom';

function Home() {
  return (
    <div className='container'>
      {/* Hero Section */}
      <div className='hero-section'>
        <h1>🏥 Hospital Intrusion Detection System</h1>
        <p>Advanced AI-powered network security monitoring for healthcare environments</p>
        <div style={{ marginTop: '25px', display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to='/login'>
            <button style={{ margin: 0 }}>🔐 Login</button>
          </Link>
          <Link to='/signup'>
            <button style={{ margin: 0, background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>📝 Create Account</button>
          </Link>
        </div>
      </div>

      {/* Features */}
      <div className='features'>
        <div className='feature-card'>
          <div className='feature-icon'>🔒</div>
          <h3>Real-time Threat Detection</h3>
          <p>Advanced AI algorithms detect network intrusions and suspicious activities in real-time with 99.5% accuracy.</p>
        </div>

        <div className='feature-card'>
          <div className='feature-icon'>📊</div>
          <h3>Live Dashboard</h3>
          <p>Monitor network traffic, view detailed attack logs, and track security events on an interactive dashboard.</p>
        </div>

        <div className='feature-card'>
          <div className='feature-icon'>👥</div>
          <h3>Patient Records</h3>
          <p>Securely manage and access patient information with role-based access control and audit trails.</p>
        </div>

        <div className='feature-card'>
          <div className='feature-icon'>📈</div>
          <h3>Attack Analytics</h3>
          <p>Comprehensive analytics with visual charts, threat statistics, and attack pattern analysis.</p>
        </div>

        <div className='feature-card'>
          <div className='feature-icon'>🛡️</div>
          <h3>Multi-layer Security</h3>
          <p>Portal access detection, network packet analysis, and behavioral anomaly detection systems.</p>
        </div>

        <div className='feature-card'>
          <div className='feature-icon'>⚡</div>
          <h3>Instant Alerts</h3>
          <p>Get real-time notifications for security incidents and suspicious network activities.</p>
        </div>
      </div>

      {/* About Section */}
      <div className='card' style={{ marginTop: '40px' }}>
        <h2>About This System</h2>
        <p>The Hospital IDS is an intelligent intrusion detection system designed specifically for healthcare networks. It combines machine learning models with real-time network monitoring to protect sensitive patient data and critical medical infrastructure.</p>
        
        <h3 style={{ marginTop: '25px', marginBottom: '15px' }}>Key Components:</h3>
        <ul>
          <li><strong>Network Packet Sniffer:</strong> Captures and analyzes network traffic</li>
          <li><strong>Login Detector:</strong> Identifies suspicious authentication attempts</li>
          <li><strong>ML-based Attack Detection:</strong> Uses trained models to identify known and new attack patterns</li>
          <li><strong>Dashboard:</strong> Real-time visualization of threats and network status</li>
        </ul>
        
        <p style={{ marginTop: '20px', color: '#888', fontStyle: 'italic' }}>
          💡 <strong>Tip:</strong> Create an account or login to access the full dashboard and see real-time threat intelligence.
        </p>
      </div>

      {/* Statistics Section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginTop: '30px' }}>
        <div className='card' style={{ textAlign: 'center', borderLeft: '5px solid #2e7d32' }}>
          <h3 style={{ fontSize: '32px', color: '#2e7d32' }}>99.5%</h3>
          <p>Detection Accuracy</p>
        </div>
        <div className='card' style={{ textAlign: 'center', borderLeft: '5px solid #d32f2f' }}>
          <h3 style={{ fontSize: '32px', color: '#d32f2f' }}>24/7</h3>
          <p>Continuous Monitoring</p>
        </div>
        <div className='card' style={{ textAlign: 'center', borderLeft: '5px solid #f57c00' }}>
          <h3 style={{ fontSize: '32px', color: '#f57c00' }}>&lt;100ms</h3>
          <p>Detection Latency</p>
        </div>
        <div className='card' style={{ textAlign: 'center', borderLeft: '5px solid #667eea' }}>
          <h3 style={{ fontSize: '32px', color: '#667eea' }}>ML-Powered</h3>
          <p>AI Detection Engine</p>
        </div>
      </div>
    </div>
  );
}

export default Home;
