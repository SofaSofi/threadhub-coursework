import mongoose from 'mongoose'

const SubscriptionSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  
  // ✅ Обновлённый enum: теперь включает все ID тарифов из checkout
  plan: { 
    type: String, 
    required: true, 
    enum: ['trial', 'month', '3months', '6months', 'year', '2years'] 
  },
  
  status: { 
    type: String, 
    default: 'active', 
    enum: ['active', 'expired', 'cancelled'] 
  },
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date, required: true },
  autoRenew: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
})

// Индекс для автоудаления просроченных подписок
SubscriptionSchema.index({ endDate: 1 }, { expireAfterSeconds: 0 })

export default mongoose.models.Subscription || mongoose.model('Subscription', SubscriptionSchema)