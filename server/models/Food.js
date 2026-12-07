import mongoose from 'mongoose';

const foodSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  category: { type: String, enum: ['Produce','Bakery','Fruit','Meals','Groceries'], required: true },
  businessName: { type: String, required: true },
  quantityAvailable: { type: Number, required: true, min: 1 },
  imageUrl: { type: String, default: '' },
  pickupStart: { type: Date, required: true },
  pickupEnd: { type: Date, required: true },
  expiresAt: { type: Date, required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['available','reserved','collected','expired'], default: 'available' }
}, { timestamps: true });

export default mongoose.model('Food', foodSchema);
