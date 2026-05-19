import { useState, useEffect } from 'react';
import api from '../services/api';

function Patients() {
  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [newPatient, setNewPatient] = useState({
    name: '',
    age: '',
    condition: '',
    status: 'Stable',
    department: 'Cardiology',
  });

  const [editingPatientId, setEditingPatientId] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    age: '',
    condition: '',
    status: '',
    department: '',
  });

  // Fetch patients on load
  const fetchPatients = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/patients');
      if (response.data.success) {
        setPatients(response.data.data);
      } else {
        setError('Failed to fetch patient records');
      }
    } catch (e) {
      console.error('Fetch patients error:', e);
      setError('Unable to load patient records from secure server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleAddPatient = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await api.post('/patients', newPatient);
      if (response.data.success) {
        setPatients((prev) => [...prev, response.data.data]);
        setShowAddForm(false);
        setNewPatient({
          name: '',
          age: '',
          condition: '',
          status: 'Stable',
          department: 'Cardiology',
        });
      } else {
        setError(response.data.message || 'Failed to create patient record');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error creating record');
    }
  };

  const handleEditClick = (patient) => {
    setEditingPatientId(patient.id);
    setEditFormData({
      name: patient.name,
      age: patient.age,
      condition: patient.condition,
      status: patient.status,
      department: patient.department,
    });
  };

  const handleUpdatePatient = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await api.put(`/patients/${editingPatientId}`, editFormData);
      if (response.data.success) {
        setPatients((prev) =>
          prev.map((p) => (p.id === editingPatientId ? response.data.data : p))
        );
        setEditingPatientId(null);
      } else {
        setError(response.data.message || 'Failed to update patient record');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error updating record');
    }
  };

  const handleDeletePatient = async (id) => {
    if (!window.confirm('Are you sure you want to delete this patient record?')) return;
    setError('');
    try {
      const response = await api.delete(`/patients/${id}`);
      if (response.data.success) {
        setPatients((prev) => prev.filter((p) => p.id !== id));
      } else {
        setError(response.data.message || 'Failed to delete patient record');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error deleting record');
    }
  };

  const filteredPatients = patients.filter(
    (patient) =>
      patient.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.condition?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.department?.toLowerCase().includes(searchTerm.toLowerCase())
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
          <div>
            <h1 style={{ color: 'white', marginBottom: '5px' }}>Patient Records Management</h1>
            <p style={{ color: 'rgba(255,255,255,0.9)', margin: 0 }}>Secure real-time access to patient database and medical history</p>
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            style={{
              margin: 0,
              background: 'rgba(255, 255, 255, 0.2)',
              border: '1px solid white',
              color: 'white',
              cursor: 'pointer',
            }}
          >
            {showAddForm ? 'Cancel Add' : 'Add New Patient'}
          </button>
        </div>
      </div>

      {error && (
        <div className='card' style={{ borderLeft: '5px solid #d32f2f', color: '#d32f2f', marginBottom: '20px' }}>
          <p style={{ margin: 0, fontWeight: '600' }}>{error}</p>
        </div>
      )}

      {/* Add Form Widget */}
      {showAddForm && (
        <div className='card' style={{ marginBottom: '25px', background: '#f8f9ff', borderLeft: '5px solid #667eea' }}>
          <h3 style={{ margin: '0 0 15px 0' }}>Register New Patient Record</h3>
          <form onSubmit={handleAddPatient} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: '600' }}>Patient Name</label>
              <input
                type='text'
                required
                placeholder='e.g., John Smith'
                value={newPatient.name}
                onChange={(e) => setNewPatient((prev) => ({ ...prev, name: e.target.value }))}
                style={{ margin: 0, padding: '10px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: '600' }}>Age</label>
              <input
                type='number'
                required
                placeholder='e.g., 45'
                value={newPatient.age}
                onChange={(e) => setNewPatient((prev) => ({ ...prev, age: e.target.value }))}
                style={{ margin: 0, padding: '10px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: '600' }}>Department</label>
              <select
                value={newPatient.department}
                onChange={(e) => setNewPatient((prev) => ({ ...prev, department: e.target.value }))}
                style={{ margin: 0, padding: '10px' }}
              >
                <option value='Cardiology'>Cardiology</option>
                <option value='Surgery'>Surgery</option>
                <option value='Endocrinology'>Endocrinology</option>
                <option value='Obstetrics'>Obstetrics</option>
                <option value='Pulmonology'>Pulmonology</option>
                <option value='Neurology'>Neurology</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: '600' }}>Diagnosis Condition</label>
              <input
                type='text'
                required
                placeholder='e.g., Hypertension'
                value={newPatient.condition}
                onChange={(e) => setNewPatient((prev) => ({ ...prev, condition: e.target.value }))}
                style={{ margin: 0, padding: '10px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: '600' }}>Health Status</label>
              <select
                value={newPatient.status}
                onChange={(e) => setNewPatient((prev) => ({ ...prev, status: e.target.value }))}
                style={{ margin: 0, padding: '10px' }}
              >
                <option value='Stable'>Stable</option>
                <option value='Good'>Good</option>
                <option value='Excellent'>Excellent</option>
                <option value='Improving'>Improving</option>
                <option value='Monitoring'>Monitoring</option>
              </select>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button type='submit' style={{ margin: 0, width: '100%', background: '#667eea', color: 'white' }}>
                Save Record
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search Bar */}
      <div className='card' style={{ background: '#f8f9ff', borderLeft: '5px solid #667eea', marginBottom: '25px' }}>
        <label style={{ display: 'block', marginBottom: '10px', fontWeight: '600', color: '#333' }}>Search Secure Patients Database</label>
        <input
          type='text'
          placeholder='Search by name, condition, or department...'
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ margin: 0 }}
        />
        <p style={{ color: '#888', fontSize: '13px', marginTop: '8px' }}>
          Found {filteredPatients.length} patient record{filteredPatients.length !== 1 ? 's' : ''}
        </p>
      </div>

      {loading ? (
        <div className='card' style={{ textAlign: 'center', padding: '40px' }}>
          <p style={{ color: '#666' }}>Fetching secure records database...</p>
        </div>
      ) : filteredPatients.length === 0 ? (
        <div className='card' style={{ textAlign: 'center', padding: '40px' }}>
          <p style={{ fontSize: '16px', color: '#888' }}>No patients found matching your search</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px' }}>
          {filteredPatients.map((patient) => (
            <div
              key={patient.id}
              className='card'
              style={{
                borderLeft: `5px solid ${getStatusColor(patient.status)}`,
                transition: 'all 0.3s ease',
              }}
            >
              {editingPatientId === patient.id ? (
                /* Edit Inline Form */
                <form onSubmit={handleUpdatePatient} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <h4 style={{ margin: '0 0 5px 0' }}>Edit Patient #{patient.id}</h4>
                  <input
                    type='text'
                    required
                    value={editFormData.name}
                    onChange={(e) => setEditFormData((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder='Name'
                  />
                  <input
                    type='number'
                    required
                    value={editFormData.age}
                    onChange={(e) => setEditFormData((prev) => ({ ...prev, age: e.target.value }))}
                    placeholder='Age'
                  />
                  <input
                    type='text'
                    required
                    value={editFormData.condition}
                    onChange={(e) => setEditFormData((prev) => ({ ...prev, condition: e.target.value }))}
                    placeholder='Condition'
                  />
                  <select
                    value={editFormData.department}
                    onChange={(e) => setEditFormData((prev) => ({ ...prev, department: e.target.value }))}
                  >
                    <option value='Cardiology'>Cardiology</option>
                    <option value='Surgery'>Surgery</option>
                    <option value='Endocrinology'>Endocrinology</option>
                    <option value='Obstetrics'>Obstetrics</option>
                    <option value='Pulmonology'>Pulmonology</option>
                    <option value='Neurology'>Neurology</option>
                  </select>
                  <select
                    value={editFormData.status}
                    onChange={(e) => setEditFormData((prev) => ({ ...prev, status: e.target.value }))}
                  >
                    <option value='Stable'>Stable</option>
                    <option value='Good'>Good</option>
                    <option value='Excellent'>Excellent</option>
                    <option value='Improving'>Improving</option>
                    <option value='Monitoring'>Monitoring</option>
                  </select>
                  <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                    <button type='submit' style={{ margin: 0, flex: 1, background: '#2e7d32', color: 'white' }}>Save</button>
                    <button type='button' onClick={() => setEditingPatientId(null)} style={{ margin: 0, flex: 1, background: '#888', color: 'white' }}>Cancel</button>
                  </div>
                </form>
              ) : (
                /* Standard Display Card */
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                    <div>
                      <h3 style={{ margin: '0 0 5px 0', color: '#333', fontSize: '18px' }}>{patient.name}</h3>
                      <p style={{ margin: 0, color: '#888', fontSize: '13px' }}>ID: #{patient.id}</p>
                    </div>
                    <div style={{ display: 'flex', gap: '5px' }}>
                      <button
                        onClick={() => handleEditClick(patient)}
                        style={{
                          margin: 0,
                          padding: '4px 8px',
                          fontSize: '11px',
                          background: '#555',
                          color: 'white',
                          borderRadius: '4px',
                        }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeletePatient(patient.id)}
                        style={{
                          margin: 0,
                          padding: '4px 8px',
                          fontSize: '11px',
                          background: '#d32f2f',
                          color: 'white',
                          borderRadius: '4px',
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  <div style={{ backgroundColor: '#f8f9ff', padding: '12px', borderRadius: '8px', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ color: '#666', fontSize: '13px' }}>Age:</span>
                      <strong>{patient.age} years</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ color: '#666', fontSize: '13px' }}>Department:</span>
                      <strong>{patient.department}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#666', fontSize: '13px' }}>Condition:</span>
                      <strong>{patient.condition}</strong>
                    </div>
                  </div>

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
                      {patient.status}
                    </span>
                    <span style={{ fontSize: '12px', color: '#888' }}>Last: {patient.lastVisit}</span>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Footer Info */}
      <div className='card' style={{ marginTop: '30px', background: '#f0f4ff', borderLeft: '5px solid #667eea' }}>
        <h3 style={{ color: '#667eea', marginBottom: '10px' }}>Important Notes</h3>
        <ul style={{ color: '#555', fontSize: '14px' }}>
          <li>All patient data is encrypted and access is logged</li>
          <li>Only authorized medical personnel can view patient records</li>
          <li>Status indicators: Green = Excellent, Orange = Monitoring, Yellow = Improving</li>
        </ul>
      </div>
    </div>
  );
}

export default Patients;
