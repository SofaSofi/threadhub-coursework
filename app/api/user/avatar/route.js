import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import User from '@/models/User'

export async function PUT(req) {
  try {
    await dbConnect()
    const body = await req.json()
    const { userId, userEmail, avatar } = body
    
    console.log('Updating avatar for:', { userId, userEmail }) // ← Лог для отладки
    
    if (!userEmail || !avatar) {
      return NextResponse.json({ success: false, error: 'userEmail и avatar обязательны' }, { status: 400 })
    }
    
    // Ищем пользователя по email
    const existingUser = await User.findOne({ email: userEmail })
    
    if (!existingUser) {
      console.warn('User not found in DB:', userEmail)
      // Для демо: создаём нового пользователя, если не найден
      // В продакшене лучше вернуть 404
      const newUser = await User.create({
        name: userId || userEmail.split('@')[0],
        email: userEmail,
        avatar,
        password: 'demo-password',
        role: 'user',
      })
      
      return NextResponse.json({ 
        success: true, 
        user: {
          ...newUser.toObject(),
          id: newUser._id.toString(),
        }
      })
    }
    
    // Обновляем аватар (используем returnDocument вместо new)
    const updatedUser = await User.findOneAndUpdate(
      { email: userEmail },
      { avatar },
      { returnDocument: 'after', runValidators: true } // ← Исправлено предупреждение
    )
    
    return NextResponse.json({ 
      success: true, 
      user: {
        ...updatedUser.toObject(),
        id: updatedUser._id.toString(),
      }
    })
  } catch (error) {
    console.error('Error updating avatar:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}