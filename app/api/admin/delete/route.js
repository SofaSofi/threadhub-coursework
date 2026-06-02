import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Product from '@/models/Product'
import Course from '@/models/Course'
import User from '@/models/User' // ← Добавили импорт User

export async function POST(req) {
  try {
    await dbConnect()
    const body = await req.json()
    const { type, id } = body // type: 'product', 'course' или 'user'

    if (!type || !id) {
      return NextResponse.json({ success: false, error: 'Неверные данные' }, { status: 400 })
    }

    if (type === 'product') {
      await Product.findByIdAndDelete(id)
    } else if (type === 'course') {
      await Course.findByIdAndDelete(id)
    } else if (type === 'user') {
      // ← Новое: удаление пользователя
      await User.findByIdAndDelete(id)
    } else {
      return NextResponse.json({ success: false, error: 'Неверный тип' }, { status: 400 })
    }

    return NextResponse.json({ success: true, message: 'Удалено успешно' })
  } catch (error) {
    console.error('Admin delete error:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}