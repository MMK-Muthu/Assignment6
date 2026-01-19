const jsonServer = require('json-server');
const jwt = require('jsonwebtoken');
const path = require('path');

// Create json-server instance
const server = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, 'db.json'));
const middlewares = jsonServer.defaults();

// Secret key for JWT
const JWT_SECRET = 'smart-office-secret-key-2026';
const JWT_EXPIRES_IN = '1h';

// Store for invalidated tokens (logout)
const blacklistedTokens = new Set();

// Apply default middlewares (logger, static, cors, no-cache)
server.use(middlewares);

// Parse JSON body
server.use(jsonServer.bodyParser);

// ==================== AUTH ROUTES (Public) ====================

// Login endpoint
server.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: 'Username and password are required'
    });
  }

  // Get users from database
  const db = router.db;
  const user = db.get('users').find({ username, password }).value();

  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid username or password'
    });
  }

  // Generate JWT token
  const token = jwt.sign(
    {
      userId: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  // Return token and user info (excluding password)
  const { password: _, ...userWithoutPassword } = user;

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      token,
      user: userWithoutPassword,
      expiresIn: JWT_EXPIRES_IN
    }
  });
});

// Logout endpoint
server.post('/api/auth/logout', (req, res) => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    blacklistedTokens.add(token);
  }

  res.status(200).json({
    success: true,
    message: 'Logout successful'
  });
});

// Verify token endpoint
server.get('/api/auth/verify', (req, res) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'No token provided'
    });
  }

  const token = authHeader.split(' ')[1];

  if (blacklistedTokens.has(token)) {
    return res.status(401).json({
      success: false,
      message: 'Token has been invalidated'
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    res.status(200).json({
      success: true,
      message: 'Token is valid',
      data: { user: decoded }
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
});

// ==================== JWT MIDDLEWARE ====================

server.use('/api', (req, res, next) => {
  // Skip auth routes
  if (req.path.startsWith('/auth')) {
    return next();
  }

  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No token provided. Please login first.'
    });
  }

  const token = authHeader.split(' ')[1];

  if (blacklistedTokens.has(token)) {
    return res.status(401).json({
      success: false,
      message: 'Token has been invalidated. Please login again.'
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token has expired. Please login again.'
      });
    }
    return res.status(401).json({
      success: false,
      message: 'Invalid token. Please login again.'
    });
  }
});

// ==================== CUSTOM PROTECTED ROUTES ====================

// Get current user's profile
server.get('/api/profile', (req, res) => {
  const db = router.db;
  const employee = db.get('employees').find({ userId: req.user.userId }).value();

  if (!employee) {
    return res.status(404).json({
      success: false,
      message: 'Employee profile not found'
    });
  }

  res.status(200).json({
    success: true,
    data: employee
  });
});

// Get current user's attendance
server.get('/api/my-attendance', (req, res) => {
  const db = router.db;
  const employee = db.get('employees').find({ userId: req.user.userId }).value();

  if (!employee) {
    return res.status(404).json({
      success: false,
      message: 'Employee not found'
    });
  }

  const attendance = db.get('attendance').filter({ employeeId: employee.id }).value();

  res.status(200).json({
    success: true,
    data: attendance
  });
});

// Get current user's tasks
server.get('/api/my-tasks', (req, res) => {
  const db = router.db;
  const employee = db.get('employees').find({ userId: req.user.userId }).value();

  if (!employee) {
    return res.status(404).json({
      success: false,
      message: 'Employee not found'
    });
  }

  const tasks = db.get('tasks').filter({ employeeId: employee.id }).value();

  res.status(200).json({
    success: true,
    data: tasks
  });
});

// ==================== JSON-SERVER ROUTER ====================

// Use json-server router for standard CRUD operations on /api
server.use('/api', router);

// ==================== VITE INTEGRATION ====================

const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  if (isProduction) {
    // Production: Serve static files from dist folder
    const express = require('express');
    const distPath = path.join(__dirname, '..', 'dist');
    server.use(express.static(distPath));
    
    // Handle SPA routing
    server.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        return next();
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    // Development: Use Vite as middleware
    const { createServer: createViteServer } = await import('vite');
    
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    
    server.use(vite.middlewares);
  }

  const PORT = process.env.PORT || 3000;

  server.listen(PORT, () => {
    console.log('\n🚀 Smart Office Portal is running!');
    console.log(`📡 URL: http://localhost:${PORT}`);
    console.log(`📦 Mode: ${isProduction ? 'Production' : 'Development'}`);
    console.log(`🔧 Server: JSON Server with JWT Auth\n`);
    console.log('📋 API Endpoints:\n');
    console.log('  AUTH (Public):');
    console.log('    POST /api/auth/login     - Login and get JWT token');
    console.log('    POST /api/auth/logout    - Logout and invalidate token');
    console.log('    GET  /api/auth/verify    - Verify token validity\n');
    console.log('  PROTECTED (Requires JWT Token):');
    console.log('    GET  /api/profile        - Get current user profile');
    console.log('    GET  /api/my-attendance  - Get current user attendance');
    console.log('    GET  /api/my-tasks       - Get current user tasks');
    console.log('    GET  /api/employees      - Get all employees');
    console.log('    GET  /api/attendance     - Get all attendance records');
    console.log('    GET  /api/tasks          - Get all tasks\n');
    console.log('  📝 Test Users:');
    console.log('    - john.doe@company.com / password123');
    console.log('    - jane.smith@company.com / password456');
    console.log('    - admin@company.com / admin123\n');
  });
}

startServer();
