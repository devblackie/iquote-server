import express from "express";
import Beneficiary from "../models/Beneficiary";
import { AuthRequest, protect } from "../middleware/auth";

const router = express.Router();

// Calculate age from DOB
const calculateAge = (dob: Date): number => {
  const currentDate = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Nairobi' }));
  let age = currentDate.getFullYear() - dob.getFullYear();
  const monthDiff = currentDate.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && currentDate.getDate() < dob.getDate())) {
    age--;
  }
  return age;
};

// Create/Update Beneficiaries
router.post("/", protect, async (req: AuthRequest, res) => {
  const { spouseName, spouseDob, children } = req.body;
  const userId = req.user?.id;

  if (!userId) {
    return res.status(401).json({ message: "User not authenticated" });
  }

  try {
    let beneficiary = await Beneficiary.findOne({ userId });
    const spouse =
      spouseName && spouseDob
        ? {
            name: spouseName,
            dob: new Date(spouseDob),
            age: spouseDob ? calculateAge(new Date(spouseDob)) : undefined,
          }
        : undefined;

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
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Get Beneficiaries
router.get("/:userId", protect, async (req: AuthRequest, res) => {
  const userId = req.params.userId;

  if (req.user?.id !== userId && req.user?.role !== "admin") {
    return res.status(403).json({ message: "Access denied" });
  }

  try {
    const beneficiary = await Beneficiary.findOne({ userId });
    if (!beneficiary) {
      return res.status(404).json({ message: "Beneficiary not found" });
    }

    // Recalculate spouse age dynamically
    if (beneficiary.spouse?.dob) {
      beneficiary.spouse.age = calculateAge(beneficiary.spouse.dob);
      await beneficiary.save();
    }
    res.json(beneficiary);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
