import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';
import { logInfo, logSuccess } from '../utils/logger.js';

const router = express.Router();

// Sign up
router.post('/signup', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    // Check if username already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    // Check email if provided
    if (email) {
      const existingEmail = await User.findOne({ email });
      if (existingEmail) {
        return res.status(400).json({ message: 'Email already exists' });
      }
    }

    const user = new User({ username, email: email || null, password });
    await user.save();

    // Log user creation
    const clientIP = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown';
    await logSuccess(`${user.username} adında yeni hesap oluşturuldu`, {
      user: user._id,
      username: user.username,
      action: 'signup',
      ip: clientIP.split(',')[0].trim(),
      metadata: { email: user.email || 'yok', role: user.role }
    });

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { emailOrUsername, password } = req.body;

    if (!emailOrUsername || !password) {
      return res.status(400).json({ message: 'Email/Username and password are required' });
    }

    // Try to find user by email or username
    const user = await User.findOne({
      $or: [
        { email: emailOrUsername },
        { username: emailOrUsername }
      ]
    });
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (user.isBanned) {
      return res.status(403).json({ 
        message: 'Account is banned', 
        banReason: user.banReason 
      });
    }

    if (user.isIPBanned) {
      return res.status(403).json({ 
        message: 'Your IP address is banned', 
        ipBanReason: user.ipBanReason 
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Save user's IP address
    const clientIP = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown';
    user.lastIP = clientIP.split(',')[0].trim(); // Get first IP if multiple (from proxy)
    await user.save();

    // Log login
    await logInfo(`${user.username} giriş yaptı`, {
      user: user._id,
      username: user.username,
      action: 'login',
      ip: clientIP.split(',')[0].trim(),
      metadata: { role: user.role }
    });

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        warnings: user.warnings.length
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get current user
router.get('/me', authenticate, async (req, res) => {
  try {
    await req.user.populate({
      path: 'warnings.issuedBy',
      select: 'username'
    });
    
    // Save user's IP address
    const clientIP = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown';
    req.user.lastIP = clientIP.split(',')[0].trim();
    await req.user.save();
    
    // Filter out acknowledged warnings
    const unacknowledgedWarnings = req.user.warnings.filter(w => !w.acknowledged);
    
    res.json({
      user: {
        id: req.user._id,
        username: req.user.username,
        email: req.user.email,
        role: req.user.role,
        warnings: unacknowledgedWarnings,
        warningsCount: req.user.warnings.length,
        isBanned: req.user.isBanned
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

