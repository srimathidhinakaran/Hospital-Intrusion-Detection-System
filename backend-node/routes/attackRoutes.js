const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

router.get('/', (req, res) => {
  try {
    const data = fs.readFileSync(path.join(__dirname, '../../ml-model/logs/attacks.json'), 'utf8');
    const logs = JSON.parse(data);
    res.json(logs);
  } catch (error) {
    res.json([]);
  }
});

module.exports = router;
