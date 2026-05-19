const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();
const dataDir = path.join(__dirname, '../data');
const patientsPath = path.join(dataDir, 'patients.json');

// Ensure data directory and patients file exist on startup
function initializePatientsFile() {
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    if (!fs.existsSync(patientsPath)) {
      const defaultPatients = [
        {
          id: 1,
          name: 'John Smith',
          age: 45,
          condition: 'Hypertension',
          status: 'Stable',
          lastVisit: '2024-05-15',
          department: 'Cardiology',
        },
        {
          id: 2,
          name: 'Mary Johnson',
          age: 32,
          condition: 'Post-Surgery Recovery',
          status: 'Good',
          lastVisit: '2024-05-16',
          department: 'Surgery',
        },
        {
          id: 3,
          name: 'Robert Brown',
          age: 68,
          condition: 'Diabetes Management',
          status: 'Monitoring',
          lastVisit: '2024-05-14',
          department: 'Endocrinology',
        },
        {
          id: 4,
          name: 'Sarah Davis',
          age: 28,
          condition: 'Pregnancy Check-up',
          status: 'Excellent',
          lastVisit: '2024-05-17',
          department: 'Obstetrics',
        },
        {
          id: 5,
          name: 'Michael Wilson',
          age: 55,
          condition: 'Respiratory Issues',
          status: 'Improving',
          lastVisit: '2024-05-16',
          department: 'Pulmonology',
        },
      ];
      fs.writeFileSync(patientsPath, JSON.stringify(defaultPatients, null, 2), 'utf8');
      console.log('Created patients.json with default patient records');
    }
  } catch (error) {
    console.error('Error initializing patients file:', error.message);
  }
}

// Initialize
initializePatientsFile();

function getPatients() {
  try {
    if (!fs.existsSync(patientsPath)) {
      initializePatientsFile();
    }
    const raw = fs.readFileSync(patientsPath, 'utf8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Error reading patients:', error.message);
    return [];
  }
}

function savePatients(patients) {
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(patientsPath, JSON.stringify(patients, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Error saving patients:', error.message);
    return false;
  }
}

// GET all patients
router.get('/', (req, res) => {
  const patients = getPatients();
  res.json({ success: true, data: patients });
});

// POST add new patient
router.post('/', (req, res) => {
  try {
    const { name, age, condition, status, department } = req.body;

    if (!name || !age || !condition || !status || !department) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    const patients = getPatients();
    const newPatient = {
      id: patients.length > 0 ? Math.max(...patients.map((p) => p.id || 0)) + 1 : 1,
      name,
      age: parseInt(age),
      condition,
      status,
      lastVisit: new Date().toISOString().split('T')[0],
      department,
    };

    patients.push(newPatient);
    savePatients(patients);

    res.json({ success: true, message: 'Patient record created', data: newPatient });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

// PUT update patient details
router.put('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name, age, condition, status, department } = req.body;

    const patients = getPatients();
    const index = patients.findIndex((p) => p.id === id);

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    const updated = {
      ...patients[index],
      name: name || patients[index].name,
      age: age ? parseInt(age) : patients[index].age,
      condition: condition || patients[index].condition,
      status: status || patients[index].status,
      department: department || patients[index].department,
    };

    patients[index] = updated;
    savePatients(patients);

    res.json({ success: true, message: 'Patient record updated', data: updated });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

// DELETE patient record
router.delete('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const patients = getPatients();
    const filtered = patients.filter((p) => p.id !== id);

    if (patients.length === filtered.length) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    savePatients(filtered);
    res.json({ success: true, message: 'Patient record deleted' });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

module.exports = router;
