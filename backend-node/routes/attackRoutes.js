const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const axios = require('axios');

const logsPath = path.join(__dirname, '../../ml-model/logs/attacks.json');

// Get existing attack history
router.get('/', (req, res) => {
  try {
    if (fs.existsSync(logsPath)) {
      const data = fs.readFileSync(logsPath, 'utf8');
      const logs = JSON.parse(data);
      res.json(logs);
    } else {
      res.json([]);
    }
  } catch (error) {
    console.error('Error fetching attack logs:', error.message);
    res.json([]);
  }
});

// Detect traffic using local ML model
router.post('/detect', async (req, res) => {
  try {
    const ip = req.body.ip || `192.168.1.${Math.floor(Math.random() * 253) + 2}`;
    const features = req.body.features || [1000, 10, 500]; // Fallback dummy features if not provided

    // Check if IP is blocked in firewall
    const firewallPath = path.join(__dirname, '../data/firewall.json');
    if (fs.existsSync(firewallPath)) {
      try {
        const firewallData = JSON.parse(fs.readFileSync(firewallPath, 'utf8'));
        if (firewallData.some((rule) => rule.ip === ip)) {
          console.log(`🛡️ Connection blocked/dropped from blacklisted IP: ${ip}`);
          return res.json({ success: true, prediction: 'Blocked by Firewall Policy', status: 'Blocked' });
        }
      } catch (e) {
        console.error('Error parsing firewall rule list:', e.message);
      }
    }

    // Send features to local Flask ML server
    const response = await axios.post('http://localhost:10000/predict', {
      features: features
    });
    
    // If prediction is anomalous or attack, add it to our logs
    const predictionText = response.data && response.data.prediction;
    if (predictionText && predictionText !== 'Normal Traffic') {
      const attackLog = {
        attack: predictionText,
        ip: ip,
        time: new Date().toISOString(),
        source: 'IDS Sensor',
        severity: predictionText.toLowerCase().includes('brute') || predictionText.toLowerCase().includes('ddos') || predictionText.toLowerCase().includes('port') ? 'critical' : 'warning'
      };
      
      // Save log to file
      let logs = [];
      try {
        const dir = path.dirname(logsPath);
        if (!fs.existsSync(dir)){
          fs.mkdirSync(dir, { recursive: true });
        }
        if (fs.existsSync(logsPath)) {
          const raw = fs.readFileSync(logsPath, 'utf8');
          logs = JSON.parse(raw);
        }
      } catch (e) {
        logs = [];
      }
      logs.unshift(attackLog);
      fs.writeFileSync(logsPath, JSON.stringify(logs.slice(0, 200), null, 2), 'utf8');
      
      // Emit to live socket room
      if (global.io) {
        global.io.emit('new_attack', attackLog);
      }
    }
    
    res.json(response.data);
  } catch (error) {
    console.error('ML Server Error:', error.message);
    res.status(500).json({ error: 'ML Server Error' });
  }
});

module.exports = router;