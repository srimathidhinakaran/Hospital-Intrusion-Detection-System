const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

// Sample traffic detection data
const generateSampleTrafficData = () => {
  const protocolTypes = ['TCP', 'UDP', 'ICMP', 'DNS', 'HTTP', 'HTTPS', 'SSH', 'FTP'];
  const threatLevels = ['Low', 'Medium', 'High', 'Critical'];
  const trafficTypes = ['Normal', 'Suspicious', 'Blocked', 'Monitored'];

  const data = [];
  const baseTime = Date.now();

  for (let i = 0; i < 50; i++) {
    const threatLevel = threatLevels[Math.floor(Math.random() * threatLevels.length)];
    const severityMap = {
      'Low': 1,
      'Medium': 2,
      'High': 3,
      'Critical': 4,
    };

    data.push({
      id: i + 1,
      timestamp: new Date(baseTime - i * 60000).toISOString(),
      sourceIP: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      destinationIP: `10.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      sourcePort: Math.floor(Math.random() * 60000) + 1024,
      destinationPort: [80, 443, 22, 21, 53, 3306, 5432, 8080][Math.floor(Math.random() * 8)],
      protocol: protocolTypes[Math.floor(Math.random() * protocolTypes.length)],
      bytesTransferred: Math.floor(Math.random() * 1000000),
      packetsCount: Math.floor(Math.random() * 5000),
      threatLevel,
      riskScore: Math.floor(Math.random() * 100),
      status: trafficTypes[Math.floor(Math.random() * trafficTypes.length)],
      description: [
        'Port scanning detected',
        'SQL injection attempt',
        'DDoS traffic pattern',
        'Malware signature match',
        'Unauthorized access attempt',
        'Data exfiltration detected',
        'Network reconnaissance',
        'Brute force attack',
      ][Math.floor(Math.random() * 8)],
      severity: severityMap[threatLevel],
    });
  }

  return data;
};

// Get all traffic detection records
router.get('/', (req, res) => {
  try {
    const trafficData = generateSampleTrafficData();
    res.json({
      success: true,
      count: trafficData.length,
      data: trafficData,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('❌ Error fetching traffic data:', error.message);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Get filtered traffic by threat level
router.get('/threat-level/:level', (req, res) => {
  try {
    const level = req.params.level;
    const trafficData = generateSampleTrafficData();
    const filtered = trafficData.filter((t) => t.threatLevel === level);

    res.json({
      success: true,
      threatLevel: level,
      count: filtered.length,
      data: filtered,
    });
  } catch (error) {
    console.error('❌ Error filtering traffic:', error.message);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Get traffic statistics
router.get('/stats/summary', (req, res) => {
  try {
    const trafficData = generateSampleTrafficData();

    const stats = {
      totalPackets: trafficData.reduce((sum, t) => sum + t.packetsCount, 0),
      totalBytes: trafficData.reduce((sum, t) => sum + t.bytesTransferred, 0),
      totalRecords: trafficData.length,
      critical: trafficData.filter((t) => t.threatLevel === 'Critical').length,
      high: trafficData.filter((t) => t.threatLevel === 'High').length,
      medium: trafficData.filter((t) => t.threatLevel === 'Medium').length,
      low: trafficData.filter((t) => t.threatLevel === 'Low').length,
      blocked: trafficData.filter((t) => t.status === 'Blocked').length,
      suspicious: trafficData.filter((t) => t.status === 'Suspicious').length,
      avgRiskScore: (trafficData.reduce((sum, t) => sum + t.riskScore, 0) / trafficData.length).toFixed(2),
      topProtocols: getTopProtocols(trafficData),
      topThreats: getTopThreats(trafficData),
      timestamp: new Date().toISOString(),
    };

    res.json({
      success: true,
      stats,
    });
  } catch (error) {
    console.error('❌ Error fetching stats:', error.message);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Helper functions
function getTopProtocols(data) {
  const protocols = {};
  data.forEach((t) => {
    protocols[t.protocol] = (protocols[t.protocol] || 0) + 1;
  });
  return Object.entries(protocols)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([protocol, count]) => ({ protocol, count }));
}

function getTopThreats(data) {
  const threats = {};
  data.forEach((t) => {
    threats[t.description] = (threats[t.description] || 0) + 1;
  });
  return Object.entries(threats)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([threat, count]) => ({ threat, count }));
}

module.exports = router;
