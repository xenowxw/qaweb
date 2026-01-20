import express from 'express';
import User from '../models/User.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { logInfo, logWarning } from '../utils/logger.js';

const router = express.Router();

// Get all users (admin/developer only)
router.get('/', authenticate, requireRole('admin', 'developer'), async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .populate('warnings.issuedBy', 'username')
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Warn user (admin/developer only)
router.post('/:id/warn', authenticate, requireRole('admin', 'developer'), async (req, res) => {
  try {
    const { reason } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.warnings.push({
      reason: reason || 'No reason provided',
      issuedBy: req.user._id
    });

    await user.save();
    await user.populate('warnings.issuedBy', 'username');
    
    // Log warning
    const clientIP = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown';
    await logWarning(`${req.user.username} ${user.username} kullanıcısını uyardı: ${reason || 'No reason provided'}`, {
      user: req.user._id,
      username: req.user.username,
      action: 'warn_user',
      ip: clientIP.split(',')[0].trim(),
      metadata: { warnedUserId: user._id.toString(), warnedUsername: user.username, reason: reason || 'No reason provided' }
    });
    
    res.json({ message: 'User warned successfully', warnings: user.warnings.length, warning: user.warnings[user.warnings.length - 1] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Acknowledge warning (user acknowledges they won't do it again)
router.post('/:id/warnings/:warningId/acknowledge', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // User can only acknowledge their own warnings
    if (user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only acknowledge your own warnings' });
    }

    const warningIndex = user.warnings.findIndex(
      w => w._id.toString() === req.params.warningId
    );

    if (warningIndex === -1) {
      return res.status(404).json({ message: 'Warning not found' });
    }

    user.warnings[warningIndex].acknowledged = true;
    user.warnings[warningIndex].acknowledgedAt = new Date();
    await user.save();

    res.json({ 
      message: 'Warning acknowledged successfully', 
      unacknowledgedCount: user.warnings.filter(w => !w.acknowledged).length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Remove warning (admin/developer only)
router.delete('/:id/warnings/:warningId', authenticate, requireRole('admin', 'developer'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const warningIndex = user.warnings.findIndex(
      w => w._id.toString() === req.params.warningId
    );

    if (warningIndex === -1) {
      return res.status(404).json({ message: 'Warning not found' });
    }

    const removedWarning = user.warnings[warningIndex];
    user.warnings.splice(warningIndex, 1);
    await user.save();

    res.json({ 
      message: 'Warning removed successfully', 
      warnings: user.warnings.length,
      removedWarning 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Ban user (admin/developer only)
router.post('/:id/ban', authenticate, requireRole('admin', 'developer'), async (req, res) => {
  try {
    const { reason } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'developer') {
      return res.status(403).json({ message: 'Cannot ban developer' });
    }

    user.isBanned = true;
    user.banReason = reason || 'No reason provided';
    user.bannedAt = new Date();
    user.bannedBy = req.user._id;

    await user.save();
    
    // Log ban
    const clientIP = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown';
    await logWarning(`${req.user.username} ${user.username} kullanıcısını yasakladı: ${reason || 'No reason provided'}`, {
      user: req.user._id,
      username: req.user.username,
      action: 'ban_user',
      ip: clientIP.split(',')[0].trim(),
      metadata: { bannedUserId: user._id.toString(), bannedUsername: user.username, reason: reason || 'No reason provided' }
    });
    
    res.json({ message: 'User banned successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Unban user (admin/developer only)
router.post('/:id/unban', authenticate, requireRole('admin', 'developer'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isBanned = false;
    user.banReason = null;
    user.bannedAt = null;
    user.bannedBy = null;

    await user.save();
    
    // Log unban
    const clientIP = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown';
    await logInfo(`${req.user.username} ${user.username} kullanıcısının yasağını kaldırdı`, {
      user: req.user._id,
      username: req.user.username,
      action: 'unban_user',
      ip: clientIP.split(',')[0].trim(),
      metadata: { unbannedUserId: user._id.toString(), unbannedUsername: user.username }
    });
    
    res.json({ message: 'User unbanned successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user role (admin/developer only)
router.put('/:id/role', authenticate, requireRole('admin', 'developer'), async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Cannot change developer role
    if (user.role === 'developer') {
      return res.status(403).json({ message: 'Cannot change developer role' });
    }

    // Only developer can assign admin role
    if (role === 'admin' && req.user.role !== 'developer') {
      return res.status(403).json({ message: 'Only developer can assign admin role' });
    }

    // Only developer can assign developer role
    if (role === 'developer' && req.user.role !== 'developer') {
      return res.status(403).json({ message: 'Only developer can assign developer role' });
    }

    // Validate role
    const validRoles = ['user', 'premium', 'admin', 'developer'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ message: 'Invalid role. Valid roles: user, premium, admin, developer' });
    }

    user.role = role;
    await user.save();

    // Log role update
    const clientIP = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown';
    await logInfo(`${req.user.username} ${user.username} kullanıcısının rolünü ${role} olarak güncelledi`, {
      user: req.user._id,
      username: req.user.username,
      action: 'update_role',
      ip: clientIP.split(',')[0].trim(),
      metadata: { updatedUserId: user._id.toString(), updatedUsername: user.username, newRole: role }
    });

    res.json({ message: `User role updated to ${role}`, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// IP Ban user (admin/developer only)
router.post('/:id/ipban', authenticate, requireRole('admin', 'developer'), async (req, res) => {
  try {
    const { reason } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'developer') {
      return res.status(403).json({ message: 'Cannot IP ban developer' });
    }

    user.isIPBanned = true;
    user.ipBanReason = reason || 'No reason provided';
    user.ipBannedAt = new Date();
    user.ipBannedBy = req.user._id;

    await user.save();
    
    // Log IP ban
    const clientIP = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown';
    await logWarning(`${req.user.username} ${user.username} kullanıcısını IP yasağı ile yasakladı: ${reason || 'No reason provided'}`, {
      user: req.user._id,
      username: req.user.username,
      action: 'ip_ban_user',
      ip: clientIP.split(',')[0].trim(),
      metadata: { ipBannedUserId: user._id.toString(), ipBannedUsername: user.username, reason: reason || 'No reason provided', userIP: user.lastIP }
    });
    
    res.json({ message: 'User IP banned successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Remove IP Ban (admin/developer only)
router.post('/:id/unipban', authenticate, requireRole('admin', 'developer'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isIPBanned = false;
    user.ipBanReason = null;
    user.ipBannedAt = null;
    user.ipBannedBy = null;

    await user.save();
    
    // Log IP unban
    const clientIP = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown';
    await logInfo(`${req.user.username} ${user.username} kullanıcısının IP yasağını kaldırdı`, {
      user: req.user._id,
      username: req.user.username,
      action: 'unip_ban_user',
      ip: clientIP.split(',')[0].trim(),
      metadata: { unipBannedUserId: user._id.toString(), unipBannedUsername: user.username }
    });
    
    res.json({ message: 'IP ban removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

