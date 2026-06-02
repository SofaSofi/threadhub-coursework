import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import User from '@/models/User'
import Subscription from '@/models/Subscription'

export async function GET() {
  try {
    await dbConnect()
    
    // Находим всех пользователей с ролью мастер/топ
    const users = await User.find({ 
      role: { $in: ['master', 'user'] } // master — для мастеров, user — для новичков
    }).lean()
    
    // Для каждого пользователя проверяем подписку
    const usersWithSubscription = await Promise.all(
      users.map(async (user) => {
        const subscription = await Subscription.findOne({
          userId: user._id.toString(),
          status: 'active',
          endDate: { $gt: new Date() }
        }).sort({ endDate: -1 }).lean()
        
        const daysLeft = subscription?.endDate 
          ? Math.ceil((new Date(subscription.endDate) - new Date()) / (1000 * 60 * 60 * 24))
          : 0
        
        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          role: user.role,
          subscription: subscription ? {
            plan: subscription.plan,
            status: subscription.status,
            daysLeft,
            endDate: subscription.endDate,
          } : null
        }
      })
    )
    
    // Сортируем: сначала топ, потом мастера, потом новички
    const sorted = usersWithSubscription.sort((a, b) => {
      const order = { top: 0, master: 1, basic: 2, trial: 3 }
      const aPlan = a.subscription?.plan || 'trial'
      const bPlan = b.subscription?.plan || 'trial'
      return order[aPlan] - order[bPlan]
    })
    
    return NextResponse.json({ 
      success: true, 
      users: sorted 
    })
  } catch (error) {
    console.error('Error fetching masters:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}