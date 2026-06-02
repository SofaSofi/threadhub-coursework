import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Subscription from '@/models/Subscription'
import User from '@/models/User'

export async function POST() {
  try {
    await dbConnect()
    
    const now = new Date()
    
    // Находим все просроченные активные подписки
    const expiredSubscriptions = await Subscription.find({
      status: 'active',
      endDate: { $lte: now }
    })
    
    // Обновляем статус
    for (const sub of expiredSubscriptions) {
      sub.status = 'expired'
      await sub.save()
      
      // Опционально: меняем роль пользователя
      await User.findByIdAndUpdate(sub.userId, { 
        role: 'user' // или 'master' если базовая
      })
    }
    
    return NextResponse.json({ 
      success: true, 
      expired: expiredSubscriptions.length 
    })
  } catch (error) {
    console.error('Error checking expired subscriptions:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}