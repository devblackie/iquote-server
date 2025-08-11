import express, { Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User';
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

router.post('/register', async (req, res) => {
  console.log('Received payload:', req.body);
  const { name, dob, phone, email, password } = req.body;
  const missingFields = [];
  if (!name) missingFields.push('name');
  if (!dob) missingFields.push('dob');
  if (!phone) missingFields.push('phone');
  if (!email) missingFields.push('email');
  if (!password) missingFields.push('password');
  if (missingFields.length > 0) {
    return res.status(400).json({ message: `Missing fields: ${missingFields.join(', ')}` });
  }

  try {
    const birthDate = new Date(dob);
    if (isNaN(birthDate.getTime())) {
      return res.status(400).json({ message: 'Invalid date of birth format' });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not defined');
    }

    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const age = calculateAge(birthDate);

    user = new User({
      name,
      dob: birthDate,
      age,
      phone,
      email,
      password: hashedPassword,
      role: 'client',
    });

    await user.save();
    console.log('Created user:', user);

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.status(201).json({ token, user: { id: user._id, name, email, dob, age, role: user.role } });
  } catch (error: any) {
    console.error('Registration error:', error.message, error.stack);
    res.status(500).json({ message: 'Server error', details: error.message });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }
  if (!email.includes('@')) {
    return res.status(400).json({ message: 'Invalid email format' });
  }
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not defined');
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.json({ token, user: { id: user._id, name: user.name, email, dob: user.dob, age: user.age, role: user.role } });
  } catch (error: any) {
    console.error('Login error:', error.message, error.stack);
    res.status(500).json({ message: 'Server error', details: error.message });
  }
});

router.put('/profile', protect, async (req: AuthRequest, res: Response) => {
  const { name, email, phone, dob } = req.body;
  const userId = req.user?.id;

  if (!userId) {
    return res.status(401).json({ message: 'User not authenticated' });
  }

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.name = name || user.name;
    user.email = email || user.email;
    user.phone = phone || user.phone;
    if (dob) {
      user.dob = new Date(dob);
      user.age = calculateAge(new Date(dob));
    }
    await user.save();

    res.json({ user: { id: user._id, name: user.name, email: user.email, phone: user.phone, dob: user.dob, age: user.age, role: user.role } });
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', details: error.message });
  }
});

export default router;