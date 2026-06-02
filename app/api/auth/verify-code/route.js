import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import EmailVerification from '@/models/EmailVerification'
import User from '@/models/User'

export async function POST(req) {
  try {
    await dbConnect()
    const { email, code } = await req.json()
    if (!email || !code) return NextResponse.json({ success: false, error: 'Email и код обязательны' }, { status: 400 })

    const record = await EmailVerification.findOne({ email, code })
    if (!record) return NextResponse.json({ success: false, error: 'Неверный код' }, { status: 400 })
    
    if (record.expiresAt < new Date()) {
      await EmailVerification.deleteOne({ _id: record._id })
      return NextResponse.json({ success: false, error: 'Код истёк' }, { status: 400 })
    }

    // ✅ Помечаем пользователя как подтверждённого
    await User.updateOne({ email }, { $set: { emailVerified: true } })
    
    // Удаляем использованный код
    await EmailVerification.deleteOne({ _id: record._id })

    return NextResponse.json({ success: true, message: 'Email успешно подтверждён!' })
  } catch (error) {
    console.error('Verify code error:', error)
    return NextResponse.json({ success: false, error: 'Ошибка проверки кода' }, { status: 500 })
  }
}