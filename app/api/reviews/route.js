import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Review from '@/models/Review'

// GET: Получить отзывы для конкретного товара/курса
export async function GET(req) {
  try {
    await dbConnect()
    const { searchParams } = new URL(req.url)
    const itemId = searchParams.get('itemId')
    const type = searchParams.get('type')

    if (!itemId || !type) {
      return NextResponse.json({ success: false, error: 'itemId и type обязательны' }, { status: 400 })
    }

    const reviews = await Review.find({ itemId, type }).sort({ createdAt: -1 })
    
    return NextResponse.json({ success: true, reviews })
  } catch (error) {
    console.error('Error fetching reviews:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

// POST: Создать новый отзыв
export async function POST(req) {
  try {
    await dbConnect()
    const body = await req.json()
    const { itemId, type, authorName, rating, comment } = body

    if (!itemId || !type || !authorName || !rating || !comment) {
      return NextResponse.json({ success: false, error: 'Все поля обязательны' }, { status: 400 })
    }

    const newReview = await Review.create({ itemId, type, authorName, rating, comment })
    
    return NextResponse.json({ success: true, review: newReview }, { status: 201 })
  } catch (error) {
    console.error('Error creating review:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}