import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Product from '@/models/Product'

export async function GET(req, { params }) {
  try {
    await dbConnect()
    
    // В Next.js 15+ params — это Promise, нужно await
    const { id } = await params
    
    const product = await Product.findById(id)
    
    if (!product) {
      return NextResponse.json({ success: false, error: 'Товар не найден' }, { status: 404 })
    }
    
    return NextResponse.json({ 
      success: true, 
      product: {
        id: product._id.toString(),
        title: product.title,
        description: product.description,
        price: product.price,
        category: product.category,
        image: product.image || 'https://placehold.co/400x300/E8D5C4/8B6F47?text=Нет+фото',
        inStock: product.inStock,
        seller: product.seller,
        createdAt: product.createdAt,
      }
    })
  } catch (error) {
    console.error('Error fetching product:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}