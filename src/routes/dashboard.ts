import express, { Response } from 'express';
import { AuthRequest, protect } from '../middleware/auth';
import User from '../models/User';
import Request from '../models/Request';

const router = express.Router();

router.get('/client', protect, async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;

  if (!userId) {
    return res.status(401).json({ message: 'User not authenticated' });
  }

  try {
    const user = await User.findById(userId).select('-password');
    const requests = await Request.find({ userId })
      .populate('insurers', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({ user, recentRequests: requests });
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', details: error.message });
  }
});

export default router;