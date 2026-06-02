import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import User from '@/models/User'
import crypto from 'crypto'

export async function POST(req) {
  try {
    await dbConnect()
    const { email } = await req.json()
    if (!email) return NextResponse.json({ success: false, error: 'Email обязателен' }, { status: 400 })

    const user = await User.findOne({ email })
    if (!user) {
      // Не раскрываем, существует ли аккаунт
      return NextResponse.json({ success: true, message: 'Если аккаунт существует, ссылка отправлена на email' })
    }

    const resetToken = crypto.randomBytes(32).toString('hex')
    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex')

    user.resetPasswordToken = resetTokenHash
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000 // 15 минут
    await user.save()

    // 🔧 В разработке выводим ссылку в консоль сервера
    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}&email=${encodeURIComponent(email)}`
    console.log(`\n📧 ССЫЛКА ДЛЯ ВОССТАНОВЛЕНИЯ ПАРОЛЯ (${email}):`)
    console.log(resetUrl)
    console.log('🔧 Скопируй её в браузер. В проде замени на Resend/Nodemailer.\n')

    return NextResponse.json({ success: true, message: 'Инструкция отправлена на email' })
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}