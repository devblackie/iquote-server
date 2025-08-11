// import express, { Response } from 'express';
// import CoverType from '../models/CoverType';
// import Request from '../models/Request';
// import User from '../models/User';
// import { sendInsurerInfo } from '../config/email';
// import { AuthRequest, protect } from '../middleware/auth';

// const router = express.Router();

// // Get all cover types
// router.get('/cover-types', async (req: AuthRequest, res: Response) => {
//   try {
//     const coverTypes = await CoverType.find().populate('insurers', 'name');
//     res.json(coverTypes);
//   } catch (error: any) {
//     console.error('Error fetching cover types:', error.message);
//     res.status(500).json({ message: 'Server error', details: error.message });
//   }
// });

// // Request insurer info (sends email)
// router.post('/request-info', protect, async (req: AuthRequest, res: Response) => {
//   const { coverType, coverLimit } = req.body;
//   const userId = req.user?.id;

//    console.log('Request payload:', { coverType, coverLimit, userId });

//   if (!userId) {
//     return res.status(401).json({ message: 'User not authenticated' });
//   }

//   if (!coverType) {
//     return res.status(400).json({ message: 'Cover type is required' });
//   }

//   if (coverType === 'Inpatient' && !coverLimit) {
//     return res.status(400).json({ message: 'Cover limit is required for Inpatient' });
//   }

//   try {
//     const user = await User.findById(userId);
//     if (!user) {
//       return res.status(404).json({ message: 'User not found' });
//     }

//     const cover = await CoverType.findOne({ name: coverType }).populate('insurers', 'name');
//     if (!cover) {
//       return res.status(404).json({ message: 'Cover type not found' });
//     }

//     // Save request
//     const request = new Request({
//       userId,
//       coverType,
//       coverLimit: coverType === 'Inpatient' ? coverLimit : undefined,
//       insurers: cover.insurers,
//     });
//     await request.save();

//     // Transform insurers to match sendInsurerInfo expected type
//     const formattedInsurers = (cover.insurers as any[]).map((insurer) => ({
//       name: insurer.name,
//     }));

//     // Send email
//     await sendInsurerInfo(user.email, coverType, formattedInsurers, coverLimit);

//     res.json({ message: 'Insurer information sent to your email' });
//   } catch (error: any) {
//     console.error('Error requesting info:', error.message);
//     res.status(500).json({ message: 'Server error', details: error.message });
//   }
// });

// export default router;



import express, { Response } from 'express';
import CoverType from '../models/CoverType';
import Request from '../models/Request';
import User from '../models/User';
import { sendInsurerInfo } from '../config/email';
import { AuthRequest, protect } from '../middleware/auth';
import mongoose from 'mongoose';

const router = express.Router();

router.get('/cover-types', async (req: AuthRequest, res: Response) => {
  try {
    const coverTypes = await CoverType.find().populate('insurers', 'name');
    res.json(coverTypes);
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', details: error.message });
  }
});

router.post('/request-info', protect, async (req: AuthRequest, res: Response) => {
  const { coverType, coverLimit } = req.body;
  const userId = req.user?.id;

  console.log('Request payload:', { coverType, coverLimit, userId });

  if (!userId) {
    return res.status(401).json({ message: 'User not authenticated' });
  }

  if (!coverType) {
    return res.status(400).json({ message: 'Cover type is required' });
  }

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const cover = await CoverType.findOne({ name: coverType }).populate<{
      insurers: { _id: mongoose.Types.ObjectId; name: string }[];
    }>('insurers', 'name');
    if (!cover) {
      return res.status(404).json({ message: 'Cover type not found' });
    }

    // Require coverLimit if the cover type has limits
    if (cover.limits.length > 0 && !coverLimit) {
      return res.status(400).json({ message: `Cover limit is required for ${coverType}` });
    }

    const request = new Request({
      userId,
      coverType,
      coverLimit: cover.limits.length > 0 ? coverLimit : undefined,
      insurers: cover.insurers.map((insurer) => insurer._id),
    });
    await request.save();

    await sendInsurerInfo(user.email, coverType, cover.insurers, cover.limits.length > 0 ? coverLimit : undefined);

    res.json({ message: 'Insurer information sent to your email' });
  } catch (error: any) {
    console.error('Request info error:', error);
    res.status(500).json({ message: 'Server error', details: error.message });
  }
});

export default router;


