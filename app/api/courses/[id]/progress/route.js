import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import CourseProgress from '@/models/CourseProgress'

// GET: Получить прогресс пользователя по курсу
export async function GET(req, { params }) {
  try {
    await dbConnect()
    const { id } = await params
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('userId')
    
    if (!userId) {
      return NextResponse.json({ success: false, error: 'userId обязателен' }, { status: 400 })
    }
    
    const progress = await CourseProgress.findOne({ userId, courseId: id }).lean()
    
    if (!progress) {
      return NextResponse.json({ success: true, progress: null })
    }
    
    // Расчёт прогресса (вручную, чтобы гарантировать корректность)
    const totalLessons = progress.lessonsProgress?.length || 0
    const completedLessons = progress.lessonsProgress?.filter((l) => l.completed).length || 0
    const progressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0
    
    return NextResponse.json({ 
      success: true, 
      progress: {
        ...progress,
        id: progress._id.toString(),
        progressPercent,
        completedLessons,
        totalLessons,
      }
    })
  } catch (error) {
    console.error('Error fetching progress:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

// PUT: Обновить прогресс (отметить урок как пройденный)
// PUT: Обновить прогресс
export async function PUT(req, { params }) {
  try {
    await dbConnect()
    const { id } = await params
    const body = await req.json()
    const { userId, lessonIndex, completed, lastWatchedPosition, courseTitle, courseImage, totalLessons } = body
    
    if (!userId || lessonIndex === undefined) {
      return NextResponse.json({ success: false, error: 'userId и lessonIndex обязательны' }, { status: 400 })
    }
    
    let progress = await CourseProgress.findOne({ userId, courseId: id })
    
    if (!progress) {
      // Создаём новый прогресс СО ВСЕМИ УРОКАМИ
      const allLessons = []
      const lessonsCount = totalLessons || 1 // Если не передано, ставим 1
      
      for (let i = 0; i < lessonsCount; i++) {
        allLessons.push({
          lessonIndex: i,
          completed: i === lessonIndex ? (completed || false) : false,
          lastWatchedPosition: 0,
          completedAt: (i === lessonIndex && completed) ? new Date() : null,
        })
      }
      
      progress = new CourseProgress({ 
        userId, 
        courseId: id, 
        courseTitle: courseTitle || '',
        courseImage: courseImage || '',
        lessonsProgress: allLessons,
        currentLessonIndex: lessonIndex,
      })
    } else {
      // Обновляем существующий прогресс
      const lessonProgress = progress.lessonsProgress.find(l => l.lessonIndex === lessonIndex)
      
      if (lessonProgress) {
        lessonProgress.completed = completed !== undefined ? completed : lessonProgress.completed
        lessonProgress.lastWatchedPosition = lastWatchedPosition !== undefined ? lastWatchedPosition : lessonProgress.lastWatchedPosition
        if (completed && !lessonProgress.completedAt) {
          lessonProgress.completedAt = new Date()
        }
      } else {
        // Если урока нет в массиве — добавляем
        progress.lessonsProgress.push({
          lessonIndex,
          completed: completed || false,
          lastWatchedPosition: lastWatchedPosition || 0,
          completedAt: completed ? new Date() : null,
        })
      }
      
      progress.currentLessonIndex = lessonIndex
    }
    
    progress.updatedAt = new Date()
    
    // Проверяем, завершён ли курс
    const totalLessonsCount = progress.lessonsProgress.length
    const completedLessonsCount = progress.lessonsProgress.filter(l => l.completed).length
    const allLessonsCompleted = completedLessonsCount === totalLessonsCount && totalLessonsCount > 0
    
    if (allLessonsCompleted) {
      progress.completedAt = new Date()
    }
    
    await progress.save()
    
    // Расчёт прогресса для ответа
    const progressPercent = totalLessonsCount > 0 ? Math.round((completedLessonsCount / totalLessonsCount) * 100) : 0
    
    return NextResponse.json({ 
      success: true, 
      progress: {
        ...progress.toObject(),
        id: progress._id.toString(),
        progressPercent,
        completedLessons: completedLessonsCount,
        totalLessons: totalLessonsCount,
      }
    })
  } catch (error) {
    console.error('Error updating progress:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}