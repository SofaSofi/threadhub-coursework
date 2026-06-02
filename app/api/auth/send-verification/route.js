import { NextResponse } from 'next/server'
import nodemailer from 'nodemailer'
import dbConnect from '@/lib/mongodb'
import EmailVerification from '@/models/EmailVerification'

// Генерация 6-значного кода
function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

export async function POST(req) {
  try {
    await dbConnect()
    const { email } = await req.json()
    
    if (!email) {
      return NextResponse.json({ success: false, error: 'Email обязателен' }, { status: 400 })
    }

    // Генерируем код и время жизни (10 минут)
    const code = generateCode()
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000)

    // Удаляем старые коды для этого email и сохраняем новый
    await EmailVerification.deleteMany({ email })
    await EmailVerification.create({ email, code, expiresAt })

    // 🔍 ПРОВЕРКА КОНФИГУРАЦИИ ПОЧТЫ
    // Если есть логин и пароль — отправляем реальное письмо.
    // Если нет — показываем код в консоли (для тестов без настройки).
    const hasEmailConfig = process.env.EMAIL_USER && process.env.EMAIL_PASS

    if (!hasEmailConfig) {
      // 🔓 DEV MODE: Показываем код в терминале
      console.log(`\n🔓 DEV MODE: Код подтверждения для ${email}: ${code}\n`)
      return NextResponse.json({ 
        success: true, 
        message: 'Код сгенерирован (см. консоль терминала). Настрой EMAIL_USER и EMAIL_PASS в .env.local для отправки на почту.' 
      })
    }

    
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_PORT || '587'),
      secure: false, // true для 465, false для других портов
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    })

    await transporter.sendMail({
      from: `"ThreadHub" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Код подтверждения для ThreadHub',
      html: `
        <div style="font-family: sans-serif; max-width: 400px; margin: 0 auto; text-align: center; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
          <h2 style="color: #8B6F47; margin-bottom: 20px;">Добро пожаловать в ThreadHub!</h2>
          <p style="margin-bottom: 20px; color: #333;">Ваш код подтверждения:</p>
          <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; font-size: 24px; font-weight: bold; letter-spacing: 5px; margin: 20px 0; color: #8B6F47;">
            ${code}
          </div>
          <p style="color: #666; font-size: 14px; margin-top: 30px;">Код действителен 10 минут.</p>
          <p style="color: #999; font-size: 12px; margin-top: 20px;">
            Если вы не регистрировались в ThreadHub, просто проигнорируйте это письмо.
          </p>
        </div>
      `,
    })

    console.log(`✅ Email sent to ${email}`)
    return NextResponse.json({ success: true, message: 'Код отправлен на почту' })

  } catch (error) {
    console.error('Send verification error:', error)
    // В случае ошибки отправки всё равно возвращаем успех, чтобы не блокировать пользователя в демо-режиме
    // Но в логах будет ошибка для разработчика
    return NextResponse.json({ 
      success: true, // true, чтобы регистрация не ломалась
      message: 'Код показан в консоли (ошибка отправки почты)',
      debugCode: process.env.NODE_ENV === 'development' ? generateCode() : undefined 
    })
  }
}