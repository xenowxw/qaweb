import express from 'express';
import User from '../models/User.js';
import BFASConfig from '../models/BFASConfig.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Verify BFAS password and upgrade to premium
router.post('/verify', authenticate, async (req, res) => {
  try {
    const { password } = req.body;
    
    console.log('🔐 BFAS verify - Raw request body:', JSON.stringify(req.body));
    console.log('🔐 BFAS verify - Password received:', password);
    console.log('🔐 BFAS verify - Password type:', typeof password);
    
    if (!password) {
      return res.status(400).json({ message: 'Password is required' });
    }

    // BFAS password is ALWAYS 1259 - hardcoded check
    const inputPassword = String(password).trim();
    const correctPassword = '1259';
    
    console.log('🔐 BFAS verify - Input:', JSON.stringify(inputPassword));
    console.log('🔐 BFAS verify - Correct:', JSON.stringify(correctPassword));
    console.log('🔐 BFAS verify - Match:', inputPassword === correctPassword);
    console.log('🔐 BFAS verify - Input length:', inputPassword.length);
    console.log('🔐 BFAS verify - Correct length:', correctPassword.length);
    
    // Always accept 1259, regardless of what's in DB
    if (inputPassword !== correctPassword) {
      console.log('❌ BFAS Password mismatch!');
      console.log('❌ Input char codes:', inputPassword.split('').map(c => c.charCodeAt(0)));
      console.log('❌ Correct char codes:', correctPassword.split('').map(c => c.charCodeAt(0)));
      return res.status(401).json({ message: `Invalid password. Expected: 1259, Got: ${JSON.stringify(inputPassword)}` });
    }
    
    console.log('✅ BFAS Password verified successfully!');

    // Upgrade user to premium
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role !== 'premium' && user.role !== 'admin' && user.role !== 'developer') {
      user.role = 'premium';
      await user.save();
    }

    res.json({ 
      message: 'Access granted! You are now premium.',
      user: {
        id: user._id,
        username: user.username,
        role: user.role
      }
    });
  } catch (error) {
    console.error('❌ BFAS verify error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get BFAS password (admin/developer only)
router.get('/password', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'developer') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const config = await BFASConfig.getConfig();
    res.json({ password: config.password });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update BFAS password (admin/developer only)
router.put('/password', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'developer') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { password } = req.body;
    
    if (!password || password.length < 4) {
      return res.status(400).json({ message: 'Password must be at least 4 characters' });
    }

    const config = await BFASConfig.getConfig();
    config.password = password;
    await config.save();

    res.json({ message: 'BFAS password updated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
