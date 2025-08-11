import mongoose from 'mongoose';

const InsurerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  coverTypes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'CoverType' }],
});

export default mongoose.model('Insurer', InsurerSchema);