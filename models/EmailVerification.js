import mongoose from 'mongoose'

const EmailVerificationSchema = new mongoose.Schema({
  email: { type: String, required: true, lowercase: true, index: true },
  code: { type: String, required: true },
  expiresAt: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now }
})

// Автоматическое удаление кодов через 10 минут
EmailVerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

export default mongoose.models.EmailVerification || mongoose.model('EmailVerification', EmailVerificationSchema)