const { contextBridge } = require('electron');

// No auto-login functionality - removed
contextBridge.exposeInMainWorld('electronAPI', {
  // Auto-login has been disabled
});