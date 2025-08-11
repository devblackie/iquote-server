import mongoose from 'mongoose';

const BeneficiarySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  spouse: {
    name: { type: String },
    dob: { type: Date }, // Store DOB instead of age
    age: { type: Number }, // Optional, updated by cron job
  },
  children: { type: Number, default: 0 },
});

export default mongoose.model('Beneficiary', BeneficiarySchema);