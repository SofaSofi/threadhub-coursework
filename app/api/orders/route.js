import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Order from '@/models/Order'

export async function POST(req) {
  try {
    await dbConnect()
    const body = await req.json()
    const { userId, userName, userEmail, items, total } = body
    
    if (!userId || !items?.length) {
      return NextResponse.json({ success: false, error: 'Некорректные данные' }, { status: 400 })
    }
    
    const newOrder = await Order.create({
      userId, userName, userEmail, items, total,
      status: 'completed',
      createdAt: new Date(),
    })
    
    return NextResponse.json({ 
      success: true, 
      orderId: newOrder._id.toString(),
      message: 'Заказ успешно оформлен'
    }, { status: 201 })
    
  } catch (error) {
    console.error('Error creating order:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function GET(req) {
  try {
    await dbConnect()
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('userId')
    
    if (!userId) {
      return NextResponse.json({ success: false, error: 'userId обязателен' }, { status: 400 })
    }
    
    const orders = await Order.find({ userId }).sort({ createdAt: -1 }).lean()
    const formattedOrders = orders.map(o => ({
      id: o._id.toString(),
      userId: o.userId,
      userName: o.userName,
      items: o.items,
      total: o.total,
      status: o.status,
      createdAt: o.createdAt,
    }))
    
    return NextResponse.json({ success: true, orders: formattedOrders })
  } catch (error) {
    console.error('Error fetching orders:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}