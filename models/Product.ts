import mongoose, { Schema, Document } from 'mongoose'

// Технический интерфейс для типизации документа Product в TypeScript
export interface IProduct extends Document {
  title: string
  description: string
  price: number
  category: 'home' | 'accessories' | 'courses'
  image?: string
  inStock: boolean
  seller: string
  createdAt: Date
}

const ProductSchema = new Schema<IProduct>({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  category: { 
    type: String, 
    required: true,
    enum: ['home', 'accessories', 'courses'],
    lowercase: true
  },
  image: { 
    type: String, 
    default: 'https://placehold.co/400x300/E8D5C4/8B6F47?text=Нет+фото' 
  },
  inStock: { type: Boolean, default: true },
  seller: { type: String, required: true, ref: 'User' },
  createdAt: { type: Date, default: Date.now, index: true }
}, {
  timestamps: true
})

// Паттерн предотвращения перезаписи модели при горячей перезагрузке в Next.js
export default mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema)