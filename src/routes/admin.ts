import express, { Response, NextFunction } from 'express';
import CoverType from '../models/CoverType';
import Insurer from '../models/Insurer';
import Request from '../models/Request';
import User from '../models/User';
import Beneficiary from '../models/Beneficiary';
import { AuthRequest, protect } from '../middleware/auth';

const router = express.Router();

const calculateAge = (dob: Date): number => {
  const currentDate = new Date();
  let age = currentDate.getFullYear() - dob.getFullYear();
  const monthDiff = currentDate.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && currentDate.getDate() < dob.getDate())) {
    age--;
  }
  return age;
};

// Middleware to restrict to admin
const adminOnly = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (req.user?.role !== 'admin') {
    res.status(403).json({ message: 'Admin access required' });
    return; // No explicit return value; res.json terminates the cycle
  }
  next();
};

// Get all requests
router.get('/requests', protect, adminOnly, async (req: AuthRequest, res: Response) => {
  try {
    const requests = await Request.find()
      .populate('userId', 'name email')
      .populate('insurers', 'name');
    res.json(requests);
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', details: error.message });
  }
});

// Get all users
router.get('/users', protect, adminOnly, async (req: AuthRequest, res: Response) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', details: error.message });
  }
});

// Get all insurers
router.get('/insurers', protect, adminOnly, async (req: AuthRequest, res: Response) => {
  try {
    const insurers = await Insurer.find();
    res.json(insurers);
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', details: error.message });
  }
});

// Add/Edit cover type
router.post('/cover-types', protect, adminOnly, async (req: AuthRequest, res: Response) => {
  const { name, insurers, limits } = req.body;

  try {
    let coverType = await CoverType.findOne({ name });
    if (coverType) {
      coverType.insurers = insurers || coverType.insurers;
      coverType.limits = limits || coverType.limits;
      await coverType.save();
    } else {
      coverType = new CoverType({ name, insurers, limits });
      await coverType.save();
    }
    res.json(coverType);
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', details: error.message });
  }
});

// Add/Edit insurer
router.post('/insurers', protect, adminOnly, async (req: AuthRequest, res: Response) => {
  const { name } = req.body;

  try {
    let insurer = await Insurer.findOne({ name });
    if (insurer) {
      return res.status(400).json({ message: 'Insurer already exists' });
    }
    insurer = new Insurer({ name });
    await insurer.save();
    res.json(insurer);
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', details: error.message });
  }
});

// Edit user beneficiaries
router.put('/beneficiaries/:userId', protect, adminOnly, async (req: AuthRequest, res: Response) => {
  const { spouseName, spouseDob, children } = req.body;
  const userId = req.params.userId;

  try {
    let beneficiary = await Beneficiary.findOne({ userId });
    const spouse = spouseName && spouseDob ? {
      name: spouseName,
      dob: new Date(spouseDob),
      age: spouseDob ? calculateAge(new Date(spouseDob)) : undefined,
    } : undefined;

    if (beneficiary) {
      beneficiary.spouse = spouse;
      beneficiary.children = children ? parseInt(children) : 0;
      await beneficiary.save();
    } else {
      beneficiary = new Beneficiary({
        userId,
        spouse,
        children: children ? parseInt(children) : 0,
      });
      await beneficiary.save();
    }
    res.json(beneficiary);
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', details: error.message });
  }
});
export default router;