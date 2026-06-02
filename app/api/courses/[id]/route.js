import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Course from '@/models/Course'

export async function GET(req, { params }) {
  try {
    await dbConnect()
    
    // В Next.js 15+ params — это Promise, нужно await
    const { id } = await params
    
    const course = await Course.findById(id)
    
    if (!course) {
      return NextResponse.json({ success: false, error: 'Курс не найден' }, { status: 404 })
    }
    
    return NextResponse.json({ 
      success: true, 
      course: {
        id: course._id.toString(),
        title: course.title,
        description: course.description,
        price: course.price,
        level: course.level,
        image: course.image || '/course-placeholder.jpg',
        lessonsCount: course.lessonsCount,
        studentsCount: course.studentsCount,
        rating: course.rating,
        reviewCount: course.reviewCount,
        lessons: course.lessons,
        seller: course.seller,
        author: course.author || { name: 'Мастер', avatar: 'https://ui-avatars.com/api/?name=Пользователь&background=8B6F47&color=fff&size=128' },
        createdAt: course.createdAt,
      }
    })
  } catch (error) {
    console.error('Error fetching course:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}