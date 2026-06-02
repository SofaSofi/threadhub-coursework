import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import User from '@/models/User'

export async function GET(req) {
  try {
    await dbConnect()
    
    // Получаем всех пользователей, кроме админов (чтобы админ не удалил сам себя случайно)
    const users = await User.find({ role: { $ne: 'admin' } }).lean()
    
    // Форматируем ответ (убираем пароли)
    const formattedUsers = users.map(u => ({
      id: u._id.toString(),
      name: u.name,
      email: u.email,
      role: u.role,
      avatar: u.avatar,
      createdAt: u.createdAt
    }))

    return NextResponse.json({ success: true, users: formattedUsers })
  } catch (error) {
    console.error('Error fetching users:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}