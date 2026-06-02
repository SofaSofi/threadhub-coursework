import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import dbConnect from '@/lib/mongodb'
import User from '@/models/User'

export async function POST(req) {
  try {
    await dbConnect()
    const body = await req.json()
    const { name, email, password, avatar } = body

    if (!name || !email || !password) {
      return NextResponse.json({ success: false, error: 'Все поля обязательны' }, { status: 400 })
    }

    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return NextResponse.json({ success: false, error: 'Пользователь с таким email уже существует' }, { status: 400 })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      avatar: avatar || null,
      role: 'user',
    })

    return NextResponse.json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role,
      }
    }, { status: 201 })
  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}