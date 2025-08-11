import mongoose from 'mongoose';

const RequestSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  coverType: { type: String, required: true },
  coverLimit: { type: String },
  insurers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Insurer' }],
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('Request', RequestSchema);