import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable inside .env.local')
}

async function dbConnect() {
  // Если уже подключены — возвращаем соединение
  if (mongoose.connection.readyState >= 1) {
    return mongoose.connection
  }

  // Подключаемся с правильными опциями
  await mongoose.connect(MONGODB_URI, {
    bufferCommands: true,
    serverSelectionTimeoutMS: 10000, // 10 секунд таймаут
  })

  console.log('✅ MongoDB connected:', mongoose.connection.readyState)
  return mongoose.connection
}

export default dbConnect