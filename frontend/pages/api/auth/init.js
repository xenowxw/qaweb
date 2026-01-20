import connectDB from '@/lib/db';
import User from '@/lib/models/User';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  await connectDB();

  try {
    let developer = await User.findOne({ username: 'X100' });
    
    if (!developer) {
      developer = new User({
        username: 'X100',
        email: 'x100@developer.com',
        password: 'X100Developer2024!',
        role: 'developer'
      });
      await developer.save();
      return res.json({ message: 'X100 developer created', user: developer });
    }

    return res.json({ message: 'X100 developer already exists', user: developer });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

