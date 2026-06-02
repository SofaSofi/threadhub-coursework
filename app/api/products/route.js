import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Product from '@/models/Product'
import Review from '@/models/Review'
import Subscription from '@/models/Subscription' // ← Добавили импорт

// Лимиты товаров по тарифам
const PRODUCT_LIMITS = {
  trial: 1,
  basic: 5,
  master: 10,
  top: 50,
}

// GET: Получить все товары или товары конкретного продавца
export async function GET(req) {
  try {
    await dbConnect()
    
    const { searchParams } = new URL(req.url)
    const sellerId = searchParams.get('sellerId')
    
    const query = sellerId ? { seller: sellerId } : {}
    
    const products = await Product.find(query).sort({ createdAt: -1 })
    
    const formattedProducts = await Promise.all(products.map(async (p) => {
      const reviews = await Review.find({ itemId: p._id.toString(), type: 'product' })
      const reviewCount = reviews.length
      const avgRating = reviewCount > 0 
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount 
        : 0
        
      return {
        id: p._id.toString(),
        title: p.title,
        description: p.description,
        price: p.price,
        category: p.category,
        image: p.image || 'https://placehold.co/400x300/E8D5C4/8B6F47?text=Нет+фото',
        inStock: p.inStock,
        seller: p.seller,
        rating: Math.round(avgRating * 10) / 10,
        reviewCount,
        createdAt: p.createdAt,
      }
    }))
    
    return NextResponse.json({ success: true, products: formattedProducts })
  } catch (error) {
    console.error('Error fetching products:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

// POST: Создать новый товар (с проверкой подписки)
export async function POST(req) {
  try {
    await dbConnect()
    
    const body = await req.json()
    const { seller, ...productData } = body
    
    if (!seller) {
      return NextResponse.json({ success: false, error: 'seller ID required' }, { status: 400 })
    }
    
    // ✅ ПРОВЕРКА ПОДПИСКИ
    const subscription = await Subscription.findOne({
      userId: seller,
      status: 'active',
      endDate: { $gt: new Date() } // Подписка не истекла
    })
    
    if (!subscription) {
      return NextResponse.json({ 
        success: false, 
        error: 'Требуется активная подписка для создания товаров. Перейдите в раздел "Партнёрство"',
        code: 'SUBSCRIPTION_REQUIRED'
      }, { status: 403 })
    }
    
    // ✅ ПРОВЕРКА ЛИМИТА ТОВАРОВ
    const userProductsCount = await Product.countDocuments({ seller })
    const limit = PRODUCT_LIMITS[subscription.plan] || 1
    
    if (userProductsCount >= limit) {
      return NextResponse.json({ 
        success: false, 
        error: `Превышен лимит товаров (${limit}). Обновите подписку для размещения большего количества.`,
        code: 'LIMIT_EXCEEDED',
        currentCount: userProductsCount,
        limit: limit
      }, { status: 403 })
    }
    
    const newProduct = await Product.create({
      ...productData,
      seller,
      createdAt: new Date(),
    })
    
    return NextResponse.json({ 
      success: true, 
      product: {
        ...newProduct.toObject(),
        id: newProduct._id.toString(),
        seller: newProduct.seller.toString(),
      }
    }, { status: 201 })
    
  } catch (error) {
    console.error('Error creating product:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 400 })
  }
}

// PUT: Обновить товар
export async function PUT(req) {
  try {
    await dbConnect()
    
    const body = await req.json()
    const { id, seller, ...updateData } = body
    
    if (!id || !seller) {
      return NextResponse.json({ success: false, error: 'id и seller обязательны' }, { status: 400 })
    }
    
    // Проверка: пользователь может редактировать только свои товары
    const existingProduct = await Product.findById(id)
    if (!existingProduct || existingProduct.seller.toString() !== seller) {
      return NextResponse.json({ success: false, error: 'Доступ запрещён' }, { status: 403 })
    }
    
    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { ...updateData, updatedAt: new Date() },
      { new: true, runValidators: true }
    )
    
    return NextResponse.json({ 
      success: true, 
      product: {
        ...updatedProduct.toObject(),
        id: updatedProduct._id.toString(),
      }
    })
    
  } catch (error) {
    console.error('Error updating product:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 400 })
  }
}

// DELETE: Удалить товар
export async function DELETE(req) {
  try {
    await dbConnect()
    
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    const seller = searchParams.get('seller')
    
    if (!id || !seller) {
      return NextResponse.json({ success: false, error: 'id и seller обязательны' }, { status: 400 })
    }
    
    // Проверка прав
    const product = await Product.findById(id)
    if (!product || product.seller.toString() !== seller) {
      return NextResponse.json({ success: false, error: 'Доступ запрещён' }, { status: 403 })
    }
    
    await Product.findByIdAndDelete(id)
    // Удаляем связанные отзывы
    await Review.deleteMany({ itemId: id, type: 'product' })
    
    return NextResponse.json({ success: true, message: 'Товар удалён' })
    
  } catch (error) {
    console.error('Error deleting product:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}