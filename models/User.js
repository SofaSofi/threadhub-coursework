import mongoose from 'mongoose'

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  emailVerified: { type: Boolean, default: false },
  password: { type: String, required: true },
  resetCode: { type: String, default: null },
  resetCodeExpires: { type: Date, default: null },
  role: { type: String, enum: ['user', 'master', 'admin'], default: 'user' },
  avatar: { type: String, default: 'https://ui-avatars.com/api/?name=Пользователь&background=8B6F47&color=fff&size=128' },
  phone: String,
  city: String,
  createdAt: { type: Date, default: Date.now },
})

export default mongoose.models.User || mongoose.model('User', UserSchema)