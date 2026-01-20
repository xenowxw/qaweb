import express from 'express';
import Log from '../models/Log.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { generateCode, storeCode, verifyCode } from '../utils/verificationCodes.js';

const router = express.Router();

// Get all logs (admin/developer only)
router.get('/', authenticate, requireRole('admin', 'developer'), async (req, res) => {
  try {
    const { level, page = 1, limit = 100, startDate, endDate } = req.query;
    
    const query = {};
    if (level) {
      query.level = level;
    }
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }

    const logs = await Log.find(query)
      .populate('user', 'username email role')
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Log.countDocuments(query);

    res.json({
      logs,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / parseInt(limit))
    });
  } catch (error) {
    console.error('Error fetching logs:', error);
    res.status(500).json({ message: 'Failed to fetch logs', error: error.message });
  }
});

// Create a log entry (internal use)
router.post('/', async (req, res) => {
  try {
    const { level, message, user, username, action, metadata, ip } = req.body;

    const log = new Log({
      level: level || 'info',
      message,
      user: user || null,
      username: username || null,
      action: action || null,
      metadata: metadata || {},
      ip: ip || req.ip || null,
      timestamp: new Date()
    });

    await log.save();
    res.status(201).json(log);
  } catch (error) {
    console.error('Error creating log:', error);
    res.status(500).json({ message: 'Failed to create log', error: error.message });
  }
});

// Get log statistics
router.get('/stats', authenticate, requireRole('admin', 'developer'), async (req, res) => {
  try {
    const stats = await Log.aggregate([
      {
        $group: {
          _id: '$level',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalLogs = await Log.countDocuments();
    const recentLogs = await Log.countDocuments({
      timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
    });

    res.json({
      byLevel: stats,
      total: totalLogs,
      last24Hours: recentLogs
    });
  } catch (error) {
    console.error('Error fetching log stats:', error);
    res.status(500).json({ message: 'Failed to fetch log statistics', error: error.message });
  }
});

// Delete old logs (admin/developer only)
router.delete('/old', authenticate, requireRole('admin', 'developer'), async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const result = await Log.deleteMany({ timestamp: { $lt: cutoffDate } });

    res.json({
      message: `Deleted ${result.deletedCount} logs older than ${days} days`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('Error deleting old logs:', error);
    res.status(500).json({ message: 'Failed to delete old logs', error: error.message });
  }
});

// Request verification code to delete all logs
router.post('/request-delete-code', authenticate, requireRole('admin', 'developer'), async (req, res) => {
  try {
    const code = generateCode();
    storeCode(code);
    
    // Log the code to console for easy access - use process.stdout.write for immediate output
    process.stdout.write('\n');
    process.stdout.write('🔐 ============================================\n');
    process.stdout.write('🔐 LOG SİLME DOĞRULAMA KODU\n');
    process.stdout.write('🔐 ============================================\n');
    process.stdout.write(`🔐 KOD: ${code}\n`);
    process.stdout.write('🔐 ============================================\n');
    process.stdout.write('🔐 Bu kod 10 dakika geçerlidir.\n');
    process.stdout.write('\n');
    
    // Also use console.log as backup
    console.log('\n🔐 ============================================');
    console.log('🔐 LOG SİLME DOĞRULAMA KODU');
    console.log('🔐 ============================================');
    console.log(`🔐 KOD: ${code}`);
    console.log('🔐 ============================================');
    console.log('🔐 Bu kod 10 dakika geçerlidir.\n');
    
    // Don't send code to frontend - user must check console
    res.json({ 
      message: 'Doğrulama kodu oluşturuldu. Backend console\'da görüntüleyin.',
      expiresIn: '10 dakika'
    });
  } catch (error) {
    console.error('Error requesting delete code:', error);
    res.status(500).json({ message: 'Failed to generate verification code', error: error.message });
  }
});

// Delete all logs with verification code
router.delete('/all', authenticate, requireRole('admin', 'developer'), async (req, res) => {
  try {
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({ message: 'Doğrulama kodu gerekli' });
    }
    
    const verification = verifyCode(code);
    
    if (!verification.valid) {
      return res.status(400).json({ message: verification.message });
    }
    
    const result = await Log.deleteMany({});
    
    res.json({
      message: `Tüm loglar başarıyla silindi (${result.deletedCount} log)`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('Error deleting all logs:', error);
    res.status(500).json({ message: 'Failed to delete logs', error: error.message });
  }
});

export default router;

