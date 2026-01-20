const { app, BrowserWindow } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const http = require('http');

const BACKEND_PORT = 5001;
const FRONTEND_PORT = 3000;
const BACKEND_URL = `http://localhost:${BACKEND_PORT}`;
const FRONTEND_URL = `http://localhost:${FRONTEND_PORT}`;

let mainWindow;
let backendProcess;
let frontendProcess;

// Check if a server is running on a port
function isPortInUse(port) {
  return new Promise((resolve) => {
    const server = http.createServer();
    server.listen(port, () => {
      server.once('close', () => resolve(false));
      server.close();
    });
    server.on('error', () => resolve(true));
  });
}

// Wait for a server to be ready
function waitForServer(url, maxAttempts = 30) {
  return new Promise((resolve, reject) => {
    let attempts = 0;
    const checkServer = () => {
      attempts++;
      http.get(url, (res) => {
        resolve(true);
      }).on('error', () => {
        if (attempts >= maxAttempts) {
          reject(new Error(`Server at ${url} did not become ready in time`));
        } else {
          setTimeout(checkServer, 1000);
        }
      });
    };
    checkServer();
  });
}

// Start backend server
async function startBackend() {
  const backendPortInUse = await isPortInUse(BACKEND_PORT);
  
  if (!backendPortInUse) {
    console.log('Starting backend server...');
    const backendPath = path.join(__dirname, '..', 'backend');
    backendProcess = spawn('npm', ['run', 'dev'], {
      cwd: backendPath,
      shell: true,
      stdio: 'pipe'
    });

    backendProcess.stdout.on('data', (data) => {
      console.log(`[Backend] ${data.toString().trim()}`);
    });

    backendProcess.stderr.on('data', (data) => {
      console.error(`[Backend Error] ${data.toString().trim()}`);
    });

    // Wait for backend to be ready
    try {
      await waitForServer(`${BACKEND_URL}/`, 60);
      console.log('✅ Backend server is ready');
    } catch (error) {
      console.error('❌ Backend server failed to start:', error.message);
    }
  } else {
    console.log('✅ Backend server is already running');
  }
}

// Start frontend server
async function startFrontend() {
  const frontendPortInUse = await isPortInUse(FRONTEND_PORT);
  
  if (!frontendPortInUse) {
    console.log('Starting frontend server...');
    const frontendPath = path.join(__dirname, '..', 'frontend');
    frontendProcess = spawn('npm', ['run', 'dev'], {
      cwd: frontendPath,
      shell: true,
      stdio: 'pipe',
      env: { 
        ...process.env, 
        NEXT_PUBLIC_API_URL: `${BACKEND_URL}/api`,
        NEXT_PUBLIC_SOCKET_URL: BACKEND_URL
      }
    });

    frontendProcess.stdout.on('data', (data) => {
      const output = data.toString().trim();
      if (output) {
        console.log(`[Frontend] ${output}`);
      }
    });

    frontendProcess.stderr.on('data', (data) => {
      const output = data.toString().trim();
      if (output && !output.includes('webpack')) {
        console.error(`[Frontend Error] ${output}`);
      }
    });

    // Wait for frontend to be ready
    try {
      await waitForServer(FRONTEND_URL, 120);
      console.log('✅ Frontend server is ready');
    } catch (error) {
      console.error('❌ Frontend server failed to start:', error.message);
    }
  } else {
    console.log('✅ Frontend server is already running');
  }
}

// Create Electron window
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: false // Allow localhost connections
    },
    icon: path.join(__dirname, 'icon.png'), // Optional: add icon
    titleBarStyle: 'default',
    show: false // Don't show until ready
  });

  // Load the local frontend
  mainWindow.loadURL(FRONTEND_URL);

  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    console.log('✅ Electron window is ready');
  });

  // Page loaded
  mainWindow.webContents.on('did-finish-load', () => {
    console.log('✅ Page loaded');
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Open DevTools in development
  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools();
  }
}

// Auto-login has been disabled

// App lifecycle
app.whenReady().then(async () => {
  console.log('🚀 Starting QA Website Desktop App...');
  
  try {
    // Start servers
    await startBackend();
    await startFrontend();
    
    // Create window
    createWindow();
  } catch (error) {
    console.error('❌ Failed to start app:', error);
    app.quit();
  }
});

app.on('window-all-closed', () => {
  // On macOS, keep app running even when all windows are closed
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// Cleanup on quit
app.on('before-quit', () => {
  console.log('Shutting down servers...');
  
  if (backendProcess) {
    backendProcess.kill();
  }
  
  if (frontendProcess) {
    frontendProcess.kill();
  }
});

// Handle errors
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});