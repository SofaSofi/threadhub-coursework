import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Product from '@/models/Product'
import Course from '@/models/Course'

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q')?.trim()
    
    if (!query || query.length < 2) {
      return NextResponse.json({ 
        success: true, 
        products: [], 
        courses: [],
        message: 'Введите минимум 2 символа'
      })
    }

    await dbConnect()
    
    // Ищем по названию и описанию (регистронезависимый поиск)
    const searchRegex = new RegExp(query, 'i')
    
    const [products, courses] = await Promise.all([
      Product.find({
        $or: [
          { title: searchRegex },
          { description: searchRegex },
          { category: searchRegex }
        ]
      }).limit(10),
      
      Course.find({
        $or: [
          { title: searchRegex },
          { description: searchRegex }
        ]
      }).limit(10)
    ])
    
    return NextResponse.json({
      success: true,
      products,
      courses,
      total: products.length + courses.length
    })
    
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 })
  }
}