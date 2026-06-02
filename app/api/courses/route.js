import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Course from '@/models/Course'
import Review from '@/models/Review'
import Subscription from '@/models/Subscription'

// Лимиты курсов по тарифам
const COURSE_LIMITS = {
  trial: 1,
  basic: 3,
  master: 10,
  top: 50,
}

// GET: Получить все курсы или курсы конкретного продавца
export async function GET(req) {
  try {
    await dbConnect()
    
    const { searchParams } = new URL(req.url)
    const sellerId = searchParams.get('sellerId')
    const courseId = searchParams.get('id')
    
    // Если запрос конкретного курса
    if (courseId) {
      const course = await Course.findById(courseId)
      if (!course) {
        return NextResponse.json({ success: false, error: 'Курс не найден' }, { status: 404 })
      }
      
      const reviews = await Review.find({ itemId: course._id.toString(), type: 'course' })
      const reviewCount = reviews.length
      const avgRating = reviewCount > 0 
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount 
        : 0
      
      return NextResponse.json({
        success: true,
        course: {
          id: course._id.toString(),
          title: course.title,
          description: course.description,
          price: course.price,
          level: course.level,
          image: course.image,
          seller: course.seller,
          author: course.author,
          lessons: course.lessons,
          // ✅ ИСПРАВЛЕНО: прямой расчёт из массива
          lessonsCount: course.lessons?.length || 0,
          studentsCount: course.studentsCount || 0,
          rating: Math.round(avgRating * 10) / 10,
          reviewCount,
          createdAt: course.createdAt,
        }
      })
    }
    
    // Запрос списка курсов
    const query = sellerId ? { seller: sellerId } : {}
    const courses = await Course.find(query).sort({ createdAt: -1 })
    
    const formattedCourses = await Promise.all(courses.map(async (c) => {
      const reviews = await Review.find({ itemId: c._id.toString(), type: 'course' })
      const reviewCount = reviews.length
      const avgRating = reviewCount > 0 
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount 
        : 0
        
      return {
        id: c._id.toString(),
        title: c.title,
        description: c.description,
        price: c.price,
        level: c.level,
        image: c.image || '/course-placeholder.jpg',
        seller: c.seller,
        author: c.author,
        // ✅ ИСПРАВЛЕНО: прямой расчёт из массива (не виртуальное поле!)
        lessonsCount: c.lessons?.length || 0,
        studentsCount: c.studentsCount || 0,
        rating: Math.round(avgRating * 10) / 10,
        reviewCount,
        createdAt: c.createdAt,
      }
    }))
    
    return NextResponse.json({ success: true, courses: formattedCourses })
  } catch (error) {
    console.error('Error fetching courses:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

// POST: Создать новый курс (с проверкой подписки)
export async function POST(req) {
  try {
    await dbConnect()
    
    const body = await req.json()
    const { seller, ...courseData } = body
    
    if (!seller) {
      return NextResponse.json({ success: false, error: 'seller ID required' }, { status: 400 })
    }
    
    // ПРОВЕРКА ПОДПИСКИ
    const subscription = await Subscription.findOne({
      userId: seller,
      status: 'active',
      endDate: { $gt: new Date() }
    })
    
    if (!subscription) {
      return NextResponse.json({ 
        success: false, 
        error: 'Требуется активная подписка для создания курсов. Перейдите в раздел "Партнёрство"',
        code: 'SUBSCRIPTION_REQUIRED'
      }, { status: 403 })
    }
    
    // ПРОВЕРКА ЛИМИТА КУРСОВ
    const userCoursesCount = await Course.countDocuments({ seller })
    const limit = COURSE_LIMITS[subscription.plan] || 1
    
    if (userCoursesCount >= limit) {
      return NextResponse.json({ 
        success: false, 
        error: `Превышен лимит курсов (${limit}). Обновите подписку для размещения большего количества.`,
        code: 'LIMIT_EXCEEDED',
        currentCount: userCoursesCount,
        limit: limit
      }, { status: 403 })
    }
    
    const newCourse = await Course.create({
      ...courseData,
      seller,
      createdAt: new Date(),
    })
    
    return NextResponse.json({ 
      success: true, 
      course: {
        ...newCourse.toObject(),
        id: newCourse._id.toString(),
        seller: newCourse.seller.toString(),
      }
    }, { status: 201 })
    
  } catch (error) {
    console.error('Error creating course:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 400 })
  }
}

// PUT: Обновить курс
export async function PUT(req) {
  try {
    await dbConnect()
    
    const body = await req.json()
    const { id, seller, ...updateData } = body
    
    if (!id || !seller) {
      return NextResponse.json({ success: false, error: 'id и seller обязательны' }, { status: 400 })
    }
    
    const existingCourse = await Course.findById(id)
    if (!existingCourse || existingCourse.seller.toString() !== seller) {
      return NextResponse.json({ success: false, error: 'Доступ запрещён' }, { status: 403 })
    }
    
    const updatedCourse = await Course.findByIdAndUpdate(
      id,
      { ...updateData, updatedAt: new Date() },
      { new: true, runValidators: true }
    )
    
    return NextResponse.json({ 
      success: true, 
      course: {
        ...updatedCourse.toObject(),
        id: updatedCourse._id.toString(),
      }
    })
    
  } catch (error) {
    console.error('Error updating course:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 400 })
  }
}

// DELETE: Удалить курс
export async function DELETE(req) {
  try {
    await dbConnect()
    
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    const seller = searchParams.get('seller')
    
    if (!id || !seller) {
      return NextResponse.json({ success: false, error: 'id и seller обязательны' }, { status: 400 })
    }
    
    const course = await Course.findById(id)
    if (!course || course.seller.toString() !== seller) {
      return NextResponse.json({ success: false, error: 'Доступ запрещён' }, { status: 403 })
    }
    
    await Course.findByIdAndDelete(id)
    await Review.deleteMany({ itemId: id, type: 'course' })
    
    return NextResponse.json({ success: true, message: 'Курс удалён' })
    
  } catch (error) {
    console.error('Error deleting course:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}