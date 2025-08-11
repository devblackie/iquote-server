import express from 'express';
import User from '../models/User';
import { AuthRequest, protect } from '../middleware/auth';

const router = express.Router();

router.get('/me', protect, async (req: AuthRequest, res) => {
  const userId = req.user?.id;

  if (!userId) {
    return res.status(401).json({ message: 'User not authenticated' });
  }

  try {
    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      dob: user.dob,
      age: user.age,
      phone: user.phone,
      role: user.role,
    });
  } catch (error: any) {
    console.error('Error fetching user:', error.message, error.stack);
    res.status(500).json({ message: 'Server error', details: error.message });
  }
});

export default router;