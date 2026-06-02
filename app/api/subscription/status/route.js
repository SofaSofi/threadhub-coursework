import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Subscription from '@/models/Subscription'

export async function GET(req) {
  try {
    await dbConnect()
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('userId')
    
    if (!userId) {
      return NextResponse.json({ success: false, error: 'userId required' }, { status: 400 })
    }
    
    const subscription = await Subscription.findOne({
      userId,
      status: 'active',
      endDate: { $gt: new Date() }
    }).sort({ endDate: -1 })
    
    if (!subscription) {
      return NextResponse.json({ success: true, subscription: null })
    }
    
    const daysLeft = Math.ceil((subscription.endDate - new Date()) / (1000 * 60 * 60 * 24))
    
    return NextResponse.json({
      success: true,
      subscription: {
        ...subscription.toObject(),
        id: subscription._id.toString(),
        daysLeft
      }
    })
  } catch (error) {
    console.error('Error checking subscription:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}