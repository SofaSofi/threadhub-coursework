import mongoose from 'mongoose'

const OrderItemSchema = new mongoose.Schema({
  itemId: { type: String, required: true },
  type: { type: String, enum: ['product', 'course'], required: true },
  name: String,
  price: Number,
  image: String,
  quantity: { type: Number, default: 1 },
})

const OrderSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  userName: { type: String, required: true },
  userEmail: { type: String, required: true },
  items: [OrderItemSchema],
  total: { type: Number, required: true },
  status: { type: String, default: 'completed' },
  createdAt: { type: Date, default: Date.now },
})

export default mongoose.models.Order || mongoose.model('Order', OrderSchema)