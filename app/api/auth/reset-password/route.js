import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import User from '@/models/User'
import bcrypt from 'bcryptjs'  

export async function POST(req) {
  try {
    await dbConnect()
    const { email, code, newPassword } = await req.json()
    
    console.log(' Reset password request:', { email, code: code ? '***' : 'empty', newPassword: newPassword ? '***' : 'empty' }) 

    if (!email || !code || !newPassword) {
      return NextResponse.json({ success: false, error: 'Заполните все поля' }, { status: 400 })
    }

    if (newPassword.length < 8) {
      return NextResponse.json({ success: false, error: 'Пароль должен быть не менее 8 символов' }, { status: 400 })
    }

    const user = await User.findOne({
      email,
      resetCode: code,
      resetCodeExpires: { $gt: new Date() }
    })

    console.log('🔍 User found:', !!user) 

    if (!user) {
      return NextResponse.json({ success: false, error: 'Неверный код или срок его действия истёк' }, { status: 400 })
    }


    const hashedPassword = await bcrypt.hash(newPassword, 10)
    user.password = hashedPassword
    user.resetCode = null
    user.resetCodeExpires = null
    
    await user.save()  
    console.log(' Password updated for:', email) 

    return NextResponse.json({ success: true, message: 'Пароль успешно изменён' })
  } catch (error) {
    console.error(' Reset password error:', error) 
    return NextResponse.json({ success: false, error: error.message || 'Ошибка сервера' }, { status: 500 })
  }
}