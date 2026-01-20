import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

async function checkServer() {
  console.log('🔍 Checking server status...\n');

  // 1. Check MongoDB connection
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/qawbsite');
    console.log('✅ MongoDB connection: OK');
  } catch (error) {
    console.error('❌ MongoDB connection: FAILED');
    console.error('   Error:', error.message);
    process.exit(1);
  }

  // 2. Check X100 user exists
  try {
    const user = await User.findOne({ username: 'X100' });
    if (user) {
      console.log('✅ X100 user exists');
      console.log(`   Role: ${user.role}`);
      console.log(`   Is Banned: ${user.isBanned}`);
      
      // Test password
      const bcrypt = (await import('bcryptjs')).default;
      const passwordMatch = await bcrypt.compare('2515241Arda', user.password);
      if (passwordMatch) {
        console.log('✅ X100 password: CORRECT');
      } else {
        console.log('❌ X100 password: INCORRECT');
      }
    } else {
      console.log('❌ X100 user: NOT FOUND');
    }
  } catch (error) {
    console.error('❌ User check: FAILED');
    console.error('   Error:', error.message);
  }

  // 3. Check port 5000
  try {
    const http = await import('http');
    const server = http.createServer();
    await new Promise((resolve, reject) => {
      server.listen(5000, () => {
        server.close(() => resolve());
      });
      server.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
          console.log('⚠️  Port 5000: IN USE (might be backend running)');
        } else {
          reject(err);
        }
      });
    });
    console.log('✅ Port 5000: AVAILABLE');
  } catch (error) {
    if (error.code !== 'EADDRINUSE') {
      console.error('❌ Port 5000 check: FAILED');
      console.error('   Error:', error.message);
    }
  }

  await mongoose.disconnect();
  console.log('\n✅ All checks completed!');
  process.exit(0);
}

checkServer().catch((error) => {
  console.error('❌ Check failed:', error);
  process.exit(1);
});

