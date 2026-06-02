import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import User from '@/models/User'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

export async function POST(req) {
  try {
    await dbConnect()
    const { email, password } = await req.json()
    
    if (!email || !password) {
      return NextResponse.json({ success: false, error: 'Заполните все поля' }, { status: 400 })
    }

    const user = await User.findOne({ email })
    if (!user) {
      return NextResponse.json({ success: false, error: 'Неверный email или пароль' }, { status: 401 })
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return NextResponse.json({ success: false, error: 'Неверный email или пароль' }, { status: 401 })
    }

// const isVerified = user.isEmailVerified === true || user.isEmailVerified === 'true';
// if (!isVerified) {
//  return NextResponse.json({ success: false, error: 'Подтвердите email для входа' }, { status: 403 });
// }

    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'dev-secret-key',
      { expiresIn: '7d' }
    )

    const userData = {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      avatar: user.avatar,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Вход выполнен',
      token,
      user: userData
    }, { 
      status: 200,
      headers: { 'Set-Cookie': `token=${token}; Path=/; HttpOnly; SameSite=Strict` }
    })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ success: false, error: 'Ошибка сервера' }, { status: 500 })
  }
}