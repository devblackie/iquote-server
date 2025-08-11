import mongoose from 'mongoose';

const CoverTypeSchema = new mongoose.Schema({
  name: { type: String, enum: ['Inpatient', 'Outpatient', 'Maternity', 'Optical', 'Dental', 'Last Expense'], required: true },
  insurers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Insurer' }],
  limits: [{ type: String, enum: ['0-500', '>1m', '>2m', '>5m', '10m'] }],
});

export default mongoose.model('CoverType', CoverTypeSchema);