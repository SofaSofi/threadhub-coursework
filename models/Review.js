import mongoose from 'mongoose'

const ReviewSchema = new mongoose.Schema({
  // К чему относится отзыв (ID товара или курса)
  itemId: { type: String, required: true },
  // Тип: 'product' или 'course'
  type: { type: String, enum: ['product', 'course'], required: true },
  
  authorName: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  
  createdAt: { type: Date, default: Date.now },
})

export default mongoose.models.Review || mongoose.model('Review', ReviewSchema)