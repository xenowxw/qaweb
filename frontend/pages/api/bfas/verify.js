export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { password } = req.body;

  if (password === '1259') {
    return res.json({ success: true, message: 'Password correct' });
  }

  return res.status(401).json({ success: false, message: 'Invalid password' });
}

