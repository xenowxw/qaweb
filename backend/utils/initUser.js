import User from '../models/User.js';
import bcrypt from 'bcryptjs';

const DEFAULT_USERNAME = 'X100';
const DEFAULT_PASSWORD = '2515241Arda';

export async function initializeDefaultUser() {
  try {
    const existingUser = await User.findOne({ username: DEFAULT_USERNAME });
    
    if (!existingUser) {
      const developer = new User({
        username: DEFAULT_USERNAME,
        email: null, // Email optional for X100
        password: DEFAULT_PASSWORD, // Pre-save hook will hash it automatically
        role: 'developer'
      });

      await developer.save();
      console.log('✅ X100 developer user created successfully!');
      console.log(`   Username: ${DEFAULT_USERNAME}`);
      console.log(`   Password: ${DEFAULT_PASSWORD}`);
      console.log('   Role: developer');
    } else {
      let updated = false;

      if (existingUser.role !== 'developer') {
        existingUser.role = 'developer';
        updated = true;
      }

      const passwordMatches = await existingUser.comparePassword(DEFAULT_PASSWORD);
      if (!passwordMatches) {
        // Set plain password - pre-save hook will hash it
        existingUser.password = DEFAULT_PASSWORD;
        existingUser.markModified('password'); // Force pre-save hook to run
        updated = true;
      }

      if (updated) {
        await existingUser.save();
        console.log('✅ X100 developer user updated successfully!');
      } else {
        console.log('ℹ️  X100 user already up to date');
      }
    }
  } catch (error) {
    console.error('Error initializing default user:', error);
  }
}

