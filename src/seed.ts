import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from './config/db';
import Insurer from './models/Insurer';
import CoverType from './models/CoverType';
import User from './models/User';
import bcrypt from 'bcryptjs';
import { calculateAge } from './lib/utils';


dotenv.config();

const seedDB = async () => {
  await connectDB();
  await Insurer.deleteMany({});
  await CoverType.deleteMany({});
  await User.deleteMany({});
await User.create({
  name: 'Admin User',
  email: 'admin@medihub.com',
  password: await bcrypt.hash('admin927', 10),
  phone: '1234567890',
  dob: new Date('1980-01-01'),
  age: calculateAge(new Date('1980-01-01')),
  role: 'admin',
});

  const insurers = await Insurer.insertMany([
    { name: 'Jubilee Insurance' },
    { name: 'AAR Shwaari' },
    { name: 'Old Mutual' },
  ]);

  await CoverType.insertMany([
    { name: 'Inpatient', insurers: insurers.map(i => i._id), limits: ['0-500', '>1m', '>2m', '>5m', '10m'] },
    { name: 'Outpatient', insurers: [insurers[0]._id, insurers[1]._id], limits: ['0-500', '>1m'] },
    { name: 'Maternity', insurers: [insurers[1]._id, insurers[2]._id], limits: ['>1m', '>2m'] },
    { name: 'Optical', insurers: [insurers[0]._id], limits: ['0-500'] },
    { name: 'Dental', insurers: [insurers[1]._id], limits: ['0-500'] },
    { name: 'Last Expense', insurers: [insurers[2]._id], limits: ['>1m'] },
  ]);

  console.log('Database seeded');
  mongoose.connection.close();
};

seedDB();