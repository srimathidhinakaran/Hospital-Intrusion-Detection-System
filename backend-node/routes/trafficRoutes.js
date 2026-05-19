const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '../data');
const firewallPath = path.join(dataDir, 'firewall.json');

// Get blocked IPs from firewall.json
function getBlockedIPs() {
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    if (!fs.existsSync(firewallPath)) {
      fs.writeFileSync(firewallPath, JSON.stringify([], null, 2), 'utf8');
      return [];
    }
    const raw = fs.readFileSync(firewallPath, 'utf8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Error reading firewall:', error.message);
    return [];
  }
}

// Save blocked IPs to firewall.json
function saveBlockedIPs(ips) {
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(firewallPath, JSON.stringify(ips, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Error saving firewall:', error.message);
    return false;
  }
}

// Sample traffic detection data
const generateSampleTrafficData = () => {
  const protocolTypes = ['TCP', 'UDP', 'ICMP', 'DNS', 'HTTP', 'HTTPS', 'SSH', 'FTP'];
  const threatLevels = ['Low', 'Medium', 'High', 'Critical'];
  const trafficTypes = ['Normal', 'Suspicious', 'Blocked', 'Monitored'];

  const blockedList = getBlockedIPs();
  const blockedIPsSet = new Set(blockedList.map((item) => item.ip));

  const data = [];
  const baseTime = Date.now();

  // Seed 5 records that explicitly match blocked IPs if firewall is active
  blockedList.forEach((blocked, i) => {
    data.push({
      id: i + 1,
      timestamp: new Date(baseTime - i * 60000).toISOString(),
      sourceIP: blocked.ip,
      destinationIP: '10.0.1.15',
      sourcePort: 49152 + i,
      destinationPort: 80,
      protocol: 'TCP',
      bytesTransferred: 0,
      packetsCount: 1,
      threatLevel: 'Critical',
      riskScore: 0,
      status: 'Blocked',
      description: `Blocked by Firewall Policy: ${blocked.reason}`,
      severity: 4,
    });
  });

  // Fill up the rest of the 50 sample records
  const remainingCount = Math.max(10, 50 - data.length);
  for (let i = 0; i < remainingCount; i++) {
    let sourceIP = `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
    
    // Random chance to match an existing blocked IP just to test preventions
    if (blockedList.length > 0 && Math.random() > 0.8) {
      sourceIP = blockedList[Math.floor(Math.random() * blockedList.length)].ip;
    }

    const isIPBlocked = blockedIPsSet.has(sourceIP);

    const threatLevel = isIPBlocked ? 'Critical' : threatLevels[Math.floor(Math.random() * threatLevels.length)];
    const severityMap = {
      'Low': 1,
      'Medium': 2,
      'High': 3,
      'Critical': 4,
    };

    data.push({
      id: data.length + 1,
      timestamp: new Date(baseTime - (data.length) * 60000).toISOString(),
      sourceIP,
      destinationIP: `10.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      sourcePort: Math.floor(Math.random() * 60000) + 1024,
      destinationPort: [80, 443, 22, 21, 53, 3306, 5432, 8080][Math.floor(Math.random() * 8)],
      protocol: protocolTypes[Math.floor(Math.random() * protocolTypes.length)],
      bytesTransferred: isIPBlocked ? 0 : Math.floor(Math.random() * 1000000),
      packetsCount: isIPBlocked ? 1 : Math.floor(Math.random() * 5000),
      threatLevel,
      riskScore: isIPBlocked ? 0 : Math.floor(Math.random() * 100),
      status: isIPBlocked ? 'Blocked' : trafficTypes[Math.floor(Math.random() * trafficTypes.length)],
      description: isIPBlocked ? 'Blocked by Firewall Policy' : [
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

// GET all firewall blocked IPs
router.get('/firewall', (req, res) => {
  try {
    const list = getBlockedIPs();
    res.json({ success: true, count: list.length, data: list });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST add firewall block rule
router.post('/firewall', (req, res) => {
  try {
    const { ip, reason } = req.body;
    if (!ip) {
      return res.status(400).json({ success: false, message: 'IP address is required' });
    }

    const list = getBlockedIPs();
    if (list.some((item) => item.ip === ip)) {
      return res.json({ success: true, message: 'IP address is already blocked' });
    }

    const newBlock = {
      ip,
      reason: reason || 'Suspicious automated activity',
      timestamp: new Date().toISOString(),
    };

    list.push(newBlock);
    saveBlockedIPs(list);

    // Notify connected UI sockets to trigger live refreshes
    if (global.io) {
      global.io.emit('firewall_update', { action: 'block', ip });
    }

    res.json({ success: true, message: `IP address ${ip} successfully blocked`, data: newBlock });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE unblock IP from firewall
router.delete('/firewall/:ip', (req, res) => {
  try {
    const ip = req.params.ip;
    const list = getBlockedIPs();
    const filtered = list.filter((item) => item.ip !== ip);

    if (list.length === filtered.length) {
      return res.status(404).json({ success: false, message: 'IP address not found in firewall list' });
    }

    saveBlockedIPs(filtered);

    // Notify connected UI sockets to trigger live refreshes
    if (global.io) {
      global.io.emit('firewall_update', { action: 'unblock', ip });
    }

    res.json({ success: true, message: `IP address ${ip} successfully unblocked` });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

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
    console.error('Error fetching traffic data:', error.message);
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
    console.error('Error filtering traffic:', error.message);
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
    console.error('Error fetching stats:', error.message);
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
