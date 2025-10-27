const express = require('express');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.json());

// Hardcoded user for simplicity
const user = {
  username: 'admin',
  password: '12345'
};

// Secret key for JWT signing and verification
const SECRET_KEY = 'mysecretkey';

// Login Route - Issues JWT if credentials match
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  // Check user credentials
  if (username === user.username && password === user.password) {
    // Create token (expires in 1 hour)
    const token = jwt.sign({ username: user.username }, SECRET_KEY, { expiresIn: '1h' });
    return res.json({ message: 'Login successful!', token });
  } else {
    return res.status(401).json({ message: 'Invalid credentials!' });
  }
});

// Middleware to verify JWT
function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization'];

  // Check if Authorization header exists
  if (!authHeader) {
    return res.status(403).json({ message: 'Token missing!' });
  }

  // Extract token from "Bearer <token>"
  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.user = decoded; // store decoded info
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token!' });
  }
}

// Protected route
app.get('/dashboard', verifyToken, (req, res) => {
  res.json({
    message: `Welcome, ${req.user.username}!`,
    data: 'This is a protected route accessible only with a valid token.'
  });
});

// Public route
app.get('/', (req, res) => {
  res.send('Public route: Use POST /login to get a token.');
});

// Start server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
