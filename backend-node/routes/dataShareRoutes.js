const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const logsPath = path.join(__dirname, '../../ml-model/logs/attacks.json');

// In-memory rate limiter for upload tracking
// Key: IP address, Value: Array of timestamps of recent uploads
const uploadTracker = {};

function appendLog(entry) {
  try {
    let logs = [];
    try {
      if (fs.existsSync(logsPath)) {
        const raw = fs.readFileSync(logsPath, 'utf8');
        logs = JSON.parse(raw);
      }
    } catch (error) {
      logs = [];
    }

    logs.unshift(entry);
    // Keep only last 200 logs
    fs.writeFileSync(logsPath, JSON.stringify(logs.slice(0, 200), null, 2), 'utf8');
  } catch (error) {
    console.error('Error appending IDS log:', error.message);
  }
}

function triggerIntrusionAlert(req, attackType, severity) {
  const time = new Date().toISOString();
  const logEntry = {
    attack: attackType,
    ip: req.ip || req.connection.remoteAddress || '192.168.1.50',
    time,
    source: 'Data Share Portal',
    severity: severity
  };

  appendLog(logEntry);
  if (global.io) {
    global.io.emit('new_attack', logEntry);
  }
  console.warn(`🚨 Intrusion Alert Logged: ${attackType} from ${logEntry.ip}`);
}

router.post('/upload', (req, res) => {
  try {
    const { fileName, fileSizeMB } = req.body;
    const ip = req.ip || req.connection.remoteAddress || '192.168.1.50';
    const now = Date.now();

    // 1. Check for Data Exfiltration (Large File Transfer)
    // Threshold: > 50 MB
    if (fileSizeMB && parseFloat(fileSizeMB) > 50) {
      triggerIntrusionAlert(req, 'Data Exfiltration Attempt', 'critical');
      return res.status(403).json({
        success: false,
        message: 'Upload Blocked: Suspicious large data transfer detected. Action flagged by IDS.',
        intrusion: true
      });
    }

    // 2. Check for DDoS / Rapid Uploads (Short period of time)
    // Threshold: > 3 uploads within 10 seconds
    if (!uploadTracker[ip]) {
      uploadTracker[ip] = [];
    }

    // Filter out timestamps older than 10 seconds
    uploadTracker[ip] = uploadTracker[ip].filter(timestamp => now - timestamp < 10000);
    
    // Add current upload
    uploadTracker[ip].push(now);

    if (uploadTracker[ip].length > 3) {
      triggerIntrusionAlert(req, 'DDoS via Rapid Uploads', 'critical');
      return res.status(429).json({
        success: false,
        message: 'Upload Blocked: Excessive request rate detected. Action flagged by IDS.',
        intrusion: true
      });
    }

    // Normal upload
    return res.json({
      success: true,
      message: 'File successfully and securely shared.',
      intrusion: false
    });

  } catch (error) {
    console.error('Data sharing error:', error.message);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

module.exports = router;
