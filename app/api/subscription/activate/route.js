import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Subscription from '@/models/Subscription'
import User from '@/models/User'

export async function POST(req) {
  try {
    await dbConnect()
    const body = await req.json()
    const { userId, plan, endDate } = body
    
    if (!userId || !plan || !endDate) {
      return NextResponse.json({ 
        success: false, 
        error: 'userId, plan и endDate обязательны' 
      }, { status: 400 })
    }
    
    // ✅ Все допустимые планы (из checkout)
    const validPlans = ['trial', 'month', '3months', '6months', 'year', '2years']
    if (!validPlans.includes(plan)) {
      return NextResponse.json({ 
        success: false, 
        error: `Неверный тип подписки: ${plan}. Допустимые: ${validPlans.join(', ')}` 
      }, { status: 400 })
    }
    
    // Определяем уровень мастера на основе плана
    let role = 'user' // По умолчанию обычный пользователь
    if (plan === 'year' || plan === '2years') {
      role = 'master' // Топ-мастера
    } else if (plan === '3months' || plan === '6months') {
      role = 'master' // Мастера
    } else if (plan === 'month') {
      role = 'user' // Базовый уровень
    }
    // trial остаётся user
    
    // Отменяем старые активные подписки
    await Subscription.updateMany(
      { userId, status: 'active' },
      { $set: { status: 'cancelled' } }
    )
    
    // Создаём новую подписку
    const subscription = await Subscription.create({
      userId,
      plan, // Сохраняем как есть (trial, month, 3months и т.д.)
      status: 'active',
      startDate: new Date(),
      endDate: new Date(endDate),
      autoRenew: false,
    })
    
    // Обновляем роль пользователя
    await User.findByIdAndUpdate(userId, { role })
    
    return NextResponse.json({
      success: true,
      subscription: {
        id: subscription._id.toString(),
        plan: subscription.plan,
        status: subscription.status,
        endDate: subscription.endDate,
      }
    })
  } catch (error) {
    console.error('Error activating subscription:', error)
    return NextResponse.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 })
  }
}