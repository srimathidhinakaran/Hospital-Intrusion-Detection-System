import { useState } from 'react';

function Patients() {
  const [patients, setPatients] = useState([
    {
      id: 1,
      name: 'John Smith',
      age: 45,
      condition: 'Hypertension',
      status: 'Stable',
      lastVisit: '2024-05-15',
      icon: '👨‍⚕️',
      department: 'Cardiology',
    },
    {
      id: 2,
      name: 'Mary Johnson',
      age: 32,
      condition: 'Post-Surgery Recovery',
      status: 'Good',
      lastVisit: '2024-05-16',
      icon: '👩‍⚕️',
      department: 'Surgery',
    },
    {
      id: 3,
      name: 'Robert Brown',
      age: 68,
      condition: 'Diabetes Management',
      status: 'Monitoring',
      lastVisit: '2024-05-14',
      icon: '👴',
      department: 'Endocrinology',
    },
    {
      id: 4,
      name: 'Sarah Davis',
      age: 28,
      condition: 'Pregnancy Check-up',
      status: 'Excellent',
      lastVisit: '2024-05-17',
      icon: '👩‍🤰',
      department: 'Obstetrics',
    },
    {
      id: 5,
      name: 'Michael Wilson',
      age: 55,
      condition: 'Respiratory Issues',
      status: 'Improving',
      lastVisit: '2024-05-16',
      icon: '👨‍💼',
      department: 'Pulmonology',
    },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);

  const filteredPatients = patients.filter(
    (patient) =>
      patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.condition.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'Stable':
      case 'Good':
      case 'Excellent':
        return '#2e7d32';
      case 'Improving':
        return '#f57c00';
      case 'Monitoring':
        return '#fbc02d';
      default:
        return '#666';
    }
  };

  return (
    <div className='container'>
      {/* Header */}
      <div className='card' style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', borderLeft: 'none', marginBottom: '30px' }}>
        <h2 style={{ color: 'white', marginBottom: '5px' }}>👥 Patient Records Management</h2>
        <p style={{ color: 'rgba(255,255,255,0.9)', margin: 0 }}>Secure access to patient information and medical history</p>
      </div>

      {/* Search Bar */}
      <div className='card' style={{ background: '#f8f9ff', borderLeft: '5px solid #667eea', marginBottom: '25px' }}>
        <label style={{ display: 'block', marginBottom: '10px', fontWeight: '600', color: '#333' }}>🔍 Search Patients</label>
        <input
          type='text'
          placeholder='Search by name, condition, or department...'
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ margin: 0 }}
        />
        <p style={{ color: '#888', fontSize: '13px', marginTop: '8px' }}>
          Found {filteredPatients.length} patient{filteredPatients.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Patient Cards */}
      {filteredPatients.length === 0 ? (
        <div className='card' style={{ textAlign: 'center', padding: '40px' }}>
          <p style={{ fontSize: '16px', color: '#888' }}>❌ No patients found matching your search</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px' }}>
          {filteredPatients.map((patient) => (
            <div
              key={patient.id}
              className='card'
              onClick={() => setSelectedPatient(selectedPatient?.id === patient.id ? null : patient)}
              style={{
                cursor: 'pointer',
                borderLeft: `5px solid ${getStatusColor(patient.status)}`,
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              {/* Patient Header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '15px' }}>
                <div style={{ fontSize: '40px' }}>{patient.icon}</div>
                <div>
                  <h3 style={{ margin: '0 0 5px 0', color: '#333', fontSize: '18px' }}>{patient.name}</h3>
                  <p style={{ margin: 0, color: '#888', fontSize: '13px' }}>ID: #{patient.id}</p>
                </div>
              </div>

              {/* Patient Info */}
              <div style={{ backgroundColor: '#f8f9ff', padding: '12px', borderRadius: '8px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: '#666', fontSize: '13px' }}>👤 Age:</span>
                  <strong>{patient.age} years</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: '#666', fontSize: '13px' }}>🏥 Department:</span>
                  <strong>{patient.department}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#666', fontSize: '13px' }}>📋 Condition:</span>
                  <strong>{patient.condition}</strong>
                </div>
              </div>

              {/* Status Badge */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  style={{
                    display: 'inline-block',
                    backgroundColor: getStatusColor(patient.status),
                    color: 'white',
                    padding: '6px 12px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: '600',
                  }}
                >
                  ● {patient.status}
                </span>
                <span style={{ fontSize: '12px', color: '#888' }}>Last: {patient.lastVisit}</span>
              </div>

              {/* Expanded Details */}
              {selectedPatient?.id === patient.id && (
                <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '2px solid #e0e0e0' }}>
                  <h4 style={{ color: '#333', marginBottom: '10px' }}>📊 Additional Information</h4>
                  <ul style={{ margin: 0, paddingLeft: '20px', color: '#666', fontSize: '13px' }}>
                    <li>Medical records up to date</li>
                    <li>All vital signs normal</li>
                    <li>Next appointment scheduled</li>
                    <li>No alerts or warnings</li>
                  </ul>
                  <div style={{ marginTop: '12px', display: 'flex', gap: '10px' }}>
                    <button style={{ margin: 0, flex: 1, fontSize: '12px' }}>📋 View Records</button>
                    <button style={{ margin: 0, flex: 1, fontSize: '12px' }}>📞 Contact</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Footer Info */}
      <div className='card' style={{ marginTop: '30px', background: '#f0f4ff', borderLeft: '5px solid #667eea' }}>
        <h3 style={{ color: '#667eea', marginBottom: '10px' }}>📌 Important Notes</h3>
        <ul style={{ color: '#555', fontSize: '14px' }}>
          <li>All patient data is encrypted and access is logged</li>
          <li>Only authorized medical personnel can view patient records</li>
          <li>Click on a patient card to view additional information</li>
          <li>Status indicators: Green = Excellent, Orange = Monitoring, Yellow = Improving</li>
        </ul>
      </div>
    </div>
  );
}

export default Patients;
