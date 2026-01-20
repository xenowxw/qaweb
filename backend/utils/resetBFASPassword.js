import mongoose from 'mongoose';
import dotenv from 'dotenv';
import BFASConfig from '../models/BFASConfig.js';

dotenv.config();

async function resetBFASPassword() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/qawbsite');
    console.log('✅ MongoDB connected');

    const config = await BFASConfig.findOne();
    if (config) {
      const oldPassword = config.password;
      config.password = '1259';
      await config.save();
      console.log(`✅ BFAS password reset from "${oldPassword}" to "1259"`);
    } else {
      const newConfig = await BFASConfig.create({ password: '1259' });
      console.log('✅ BFAS config created with password: 1259');
    }

    await mongoose.disconnect();
    console.log('✅ Done!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

resetBFASPassword();

