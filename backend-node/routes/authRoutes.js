const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();
const logsPath = path.join(__dirname, '../../ml-model/logs/attacks.json');
const dataDir = path.join(__dirname, '../data');
const usersPath = path.join(dataDir, 'users.json');

// Ensure data directory and users file exist on startup
function initializeUsersFile() {
  try {
    // Create data directory if it doesn't exist
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
      console.log('Created data directory');
    }

    // Initialize users file if it doesn't exist
    if (!fs.existsSync(usersPath)) {
      const defaultUsers = [
        { 
          id: 1, 
          username: 'admin', 
          password: 'hospital123', 
          email: 'admin@hospital.com', 
          fullName: 'Administrator', 
          role: 'admin',
          createdAt: new Date().toISOString()
        },
        { 
          id: 2, 
          username: 'doctor1', 
          password: 'doctor123', 
          email: 'doctor@hospital.com', 
          fullName: 'Dr. Jane Smith', 
          role: 'doctor',
          createdAt: new Date().toISOString()
        },
      ];
      fs.writeFileSync(usersPath, JSON.stringify(defaultUsers, null, 2), 'utf8');
      console.log('Created users.json with default users');
    } else {
      console.log('Users file already exists');
    }
  } catch (error) {
    console.error('Error initializing users file:', error.message);
  }
}

// Initialize on module load
initializeUsersFile();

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
    fs.writeFileSync(logsPath, JSON.stringify(logs.slice(0, 200), null, 2), 'utf8');
  } catch (error) {
    console.error('Error appending log:', error.message);
  }
}

function getUsers() {
  try {
    if (!fs.existsSync(usersPath)) {
      console.warn('Users file does not exist, reinitializing...');
      initializeUsersFile();
      return [];
    }

    const raw = fs.readFileSync(usersPath, 'utf8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Error reading users:', error.message);
    return [];
  }
}

function saveUsers(users) {
  try {
    // Ensure data directory exists
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    fs.writeFileSync(usersPath, JSON.stringify(users, null, 2), 'utf8');
    console.log('Users saved successfully');
    return true;
  } catch (error) {
    console.error('Error saving users:', error.message);
    return false;
  }
}

router.post('/login', (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        authorized: false,
        message: 'Username and password are required.',
      });
    }

    const users = getUsers();
    const user = users.find((u) => u.username === username && u.password === password);
    const isAuthorized = !!user;

    const time = new Date().toISOString();
    const logEntry = {
      attack: isAuthorized ? 'Normal Portal Access' : 'Unauthorized Portal Access Attempt',
      ip: req.ip || '0.0.0.0',
      time,
      source: 'Portal Login',
      username: username || 'unknown',
    };

    if (!isAuthorized) {
      appendLog(logEntry);
      if (global.io) {
        global.io.emit('new_attack', logEntry);
      }
      console.warn(`Failed login attempt: ${username}`);
      return res.status(401).json({
        authorized: false,
        message: 'Invalid username or password. Attempt logged.',
        attack: true,
      });
    }

    console.log(`Successful login: ${username}`);
    return res.json({
      authorized: true,
      message: 'Access granted. Welcome to the portal.',
      user: { 
        id: user.id, 
        username: user.username, 
        fullName: user.fullName, 
        role: user.role,
        email: user.email
      },
    });
  } catch (error) {
    console.error('Login error:', error.message);
    return res.status(500).json({
      authorized: false,
      message: 'Server error. Please try again later.',
    });
  }
});

router.post('/signup', (req, res) => {
  try {
    const { username, email, password, fullName, role } = req.body;

    console.log('Signup attempt:', { username, email, fullName, role });

    // Validation
    if (!username || !email || !password || !fullName) {
      console.warn('Missing required fields');
      return res.status(400).json({
        success: false,
        message: 'All fields are required.',
      });
    }

    if (username.length < 3) {
      console.warn('Username too short');
      return res.status(400).json({
        success: false,
        message: 'Username must be at least 3 characters.',
      });
    }

    if (password.length < 6) {
      console.warn('Password too short');
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters.',
      });
    }

    // Get current users
    const users = getUsers();

    // Check if user already exists
    if (users.some((u) => u.username === username)) {
      console.warn(`Username already exists: ${username}`);
      return res.status(400).json({
        success: false,
        message: 'Username already exists. Please choose another.',
      });
    }

    if (users.some((u) => u.email === email)) {
      console.warn(`Email already registered: ${email}`);
      return res.status(400).json({
        success: false,
        message: 'Email already registered.',
      });
    }

    // Create new user
    const newUser = {
      id: users.length > 0 ? Math.max(...users.map((u) => u.id || 0)) + 1 : 1,
      username,
      email,
      password,
      fullName,
      role: role || 'doctor',
      createdAt: new Date().toISOString(),
    };

    // Add new user to array
    users.push(newUser);

    // Save to file
    const saved = saveUsers(users);

    if (!saved) {
      console.error('Failed to save user to file');
      return res.status(500).json({
        success: false,
        message: 'Failed to save account. Please try again.',
      });
    }

    // Log the signup
    const logEntry = {
      attack: 'New Account Registration',
      ip: req.ip || '0.0.0.0',
      time: new Date().toISOString(),
      source: 'Portal Signup',
      username: username,
    };
    appendLog(logEntry);

    console.log(`Account created successfully: ${username}`);

    return res.json({
      success: true,
      message: 'Account created successfully!',
      user: { 
        id: newUser.id, 
        username: newUser.username, 
        fullName: newUser.fullName, 
        role: newUser.role,
        email: newUser.email
      },
    });
  } catch (error) {
    console.error('Signup error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error. Please try again later.',
      error: error.message,
    });
  }
});

module.exports = router;

