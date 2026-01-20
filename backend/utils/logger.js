import Log from '../models/Log.js';

export const createLog = async (level, message, options = {}) => {
  try {
    const log = new Log({
      level,
      message,
      user: options.user || null,
      username: options.username || null,
      action: options.action || null,
      metadata: options.metadata || {},
      ip: options.ip || null,
      timestamp: new Date()
    });

    await log.save();
    return log;
  } catch (error) {
    console.error('Error creating log:', error);
    // Don't throw error, just log it
  }
};

// Helper functions for common log types
export const logInfo = (message, options) => createLog('info', message, options);
export const logWarning = (message, options) => createLog('warning', message, options);
export const logError = (message, options) => createLog('error', message, options);
export const logSuccess = (message, options) => createLog('success', message, options);

