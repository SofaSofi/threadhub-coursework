'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ChevronLeft, ChevronRight, CheckCircle, Play, Lock, Volume2, VolumeX, Trophy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { MobileNav } from '@/components/layout/mobile-nav'
import { useAuth } from '@/lib/auth-context'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { formatPrice } from '@/lib/mock-data'

type Lesson = {
  title: string
  videoUrl?: string
  duration?: string
  description?: string
}

type Course = {
  id: string
  title: string
  description: string
  price: number
  level: string
  image: string
  lessons: Lesson[]
  author?: { name: string; avatar: string }
  seller?: string
}

export default function LessonPage() {
  const params = useParams()
  const router = useRouter()
  const { user, isAuthenticated } = useAuth()
  
  const [course, setCourse] = useState<Course | null>(null)
  const [loading, setLoading] = useState(true)
  const [lessonsProgress, setLessonsProgress] = useState<boolean[]>([])
  const [isCompleting, setIsCompleting] = useState(false)
  const [progressPercent, setProgressPercent] = useState(0)
  const [isMuted, setIsMuted] = useState(false)
  const [videoError, setVideoError] = useState(false)
  const [isCourseCompleted, setIsCourseCompleted] = useState(false) // ← НОВОЕ

  const courseId = params.id as string
  const lessonNumber = parseInt(params.lessonNumber as string, 10) - 1

  // Загрузка данных курса
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const res = await fetch(`/api/courses/${courseId}`)
        if (res.ok) {
          const data = await res.json()
          setCourse(data.course)
        } else {
          router.push('/courses')
        }
      } catch (error) {
        console.error('Error loading course:', error)
        router.push('/courses')
      } finally {
        setLoading(false)
      }
    }
    
    if (courseId) fetchCourse()
  }, [courseId, router])

  // Загрузка прогресса
  useEffect(() => {
    if (!isAuthenticated || !user?.id || !course) return

    const fetchProgress = async () => {
      try {
        const res = await fetch(`/api/courses/${courseId}/progress?userId=${user.id}`)
        const data = await res.json()
        
        if (data.success && data.progress) {
          const progress = new Array(course.lessons.length).fill(false)
          data.progress.lessonsProgress?.forEach((lp: any) => {
            if (lp.completed) progress[lp.lessonIndex] = true
          })
          setLessonsProgress(progress)
          setProgressPercent(data.progress.progressPercent || 0)
          setIsCourseCompleted(data.progress.progressPercent === 100) // ← НОВОЕ
        } else {
          setLessonsProgress(new Array(course.lessons.length).fill(false))
        }
      } catch (error) {
        console.error('Error loading progress:', error)
      }
    }
    
    fetchProgress()
  }, [isAuthenticated, user?.id, course, courseId])

  // Проверка: куплен ли курс
  useEffect(() => {
    if (!isAuthenticated || !user?.id || !course) return

    const checkPurchase = async () => {
      try {
        const res = await fetch(`/api/orders?userId=${user.id}`)
        const data = await res.json()
        
        if (data.success) {
          const hasCourse = data.orders.some((order: any) => 
            order.items?.some((item: any) => 
              item.itemId === course.id && item.type === 'course'
            )
          )
          if (!hasCourse) {
            toast.error('Курс не приобретён')
            router.push(`/courses/${courseId}`)
          }
        }
      } catch (error) {
        console.error('Error checking purchase:', error)
      }
    }
    
    checkPurchase()
  }, [isAuthenticated, user?.id, course, courseId, router])

  // Отметить урок как пройденный
  const handleCompleteLesson = async () => {
    if (!isAuthenticated || !user?.id) return
    
    setIsCompleting(true)
    try {
      const newProgress = [...lessonsProgress]
      newProgress[lessonNumber] = true
      setLessonsProgress(newProgress)
      
      // ← НОВОЕ: Сразу пересчитываем процент локально для мгновенного отклика
      const completedCount = newProgress.filter(Boolean).length
      const newPercent = Math.round((completedCount / course!.lessons.length) * 100)
      setProgressPercent(newPercent)
      
      if (newPercent === 100) {
        setIsCourseCompleted(true)
        toast.success('🎉 Поздравляем! Курс полностью пройден!', { duration: 5000 })
      }
      
      const res = await fetch(`/api/courses/${courseId}/progress`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          lessonIndex: lessonNumber,
          completed: true,
          courseTitle: course?.title,
          courseImage: course?.image,
          totalLessons: course?.lessons.length,
        }),
      })
      
      const data = await res.json()
      if (data.success) {
        // Сервер может вернуть уточнённый процент
        setProgressPercent(data.progress.progressPercent)
        if (data.progress.progressPercent === 100) {
          setIsCourseCompleted(true)
        }
        toast.success('Урок пройден! 🎉')
        
        // Автопереход к следующему уроку, если он есть
        if (lessonNumber < course!.lessons.length - 1) {
          setTimeout(() => {
            router.push(`/courses/${courseId}/lesson/${lessonNumber + 2}`)
          }, 1500)
        }
      } else {
        toast.error('Ошибка: ' + data.error)
        // Откатываем локальное изменение при ошибке
        setLessonsProgress(lessonsProgress)
      }
    } catch (error) {
      console.error('Error completing lesson:', error)
      toast.error('Не удалось сохранить прогресс')
    } finally {
      setIsCompleting(false)
    }
  }

  // Переход к уроку
  const goToLesson = (index: number) => {
    if (index >= 0 && index < course!.lessons.length) {
      router.push(`/courses/${courseId}/lesson/${index + 1}`)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Загрузка урока...</div>
        </main>
        <Footer /><MobileNav />
      </div>
    )
  }

  if (!course || !course.lessons[lessonNumber]) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-lg text-muted-foreground mb-4">Урок не найден</p>
            <Link href={`/courses/${courseId}`}>
              <Button variant="outline">Вернуться к курсу</Button>
            </Link>
          </div>
        </main>
        <Footer /><MobileNav />
      </div>
    )
  }

  const currentLesson = course.lessons[lessonNumber]
  const isLastLesson = lessonNumber === course.lessons.length - 1
  const isFirstLesson = lessonNumber === 0
  const isLessonCompleted = lessonsProgress[lessonNumber]
  const nextLessonIndex = lessonNumber + 1
  const prevLessonIndex = lessonNumber - 1

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 pb-20">
        <div className="container mx-auto px-4 py-6">
{/* Header */}
<div className="mb-6">
  <Link 
    href={`/profile?tab=courses`} 
    className="inline-flex items-center gap-2 text-sm text-muted-foreground mb-4 hover:text-primary transition-colors"
  >
    <ArrowLeft className="h-4 w-4" /> Назад к курсам
  </Link>
  
  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
    <div>
      <h1 className="font-serif text-xl md:text-2xl font-bold text-foreground mb-1">{course.title}</h1>
      <p className="text-muted-foreground">
        Урок {lessonNumber + 1} из {course.lessons.length}: {currentLesson.title}
      </p>
    </div>
              
              <div className="flex items-center gap-3 bg-card px-4 py-2 rounded-lg border">
                <span className="text-sm font-medium text-muted-foreground">Прогресс:</span>
                <div className="w-32 md:w-48">
                  {/* ← НОВОЕ: Зелёная шкала при 100% */}
                  <Progress value={progressPercent} className={cn("h-2", progressPercent === 100 && "[&>div]:bg-green-600")} />
                </div>
                <span className={cn("text-sm font-bold min-w-[40px] text-right", progressPercent === 100 ? "text-green-600" : "text-primary")}>
                  {progressPercent}%
                </span>
              </div>
            </div>
            
            {/* ← НОВОЕ: Баннер "Курс пройден" при 100% */}
            {isCourseCompleted && (
              <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
                <Trophy className="h-5 w-5 text-green-600" />
                <span className="text-sm font-medium text-green-700">🎉 Курс полностью пройден! Отличная работа!</span>
              </div>
            )}
          </div>

          <div className="grid lg:grid-cols-4 gap-6">
            {/* Video Player Section */}
            <div className="lg:col-span-3 space-y-6">
              {/* Video Container */}
              <div className="bg-black rounded-xl overflow-hidden aspect-video relative group">
                {currentLesson.videoUrl && !videoError ? (
                  <video
                    controls
                    muted={isMuted}
                    className="w-full h-full object-contain"
                    poster={course.image || '/course-placeholder.jpg'}
                    onError={() => setVideoError(true)}
                  >
                    <source src={currentLesson.videoUrl} type="video/mp4" />
                    Ваш браузер не поддерживает видео
                  </video>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#1a1a1a] to-[#2d2d2d]">
                    <div className="w-20 h-20 rounded-full bg-[#8B6F47]/20 flex items-center justify-center mb-4">
                      <Play className="h-10 w-10 text-[#8B6F47]" />
                    </div>
                    <p className="text-muted-foreground text-center px-4">
                      {videoError ? 'Ошибка загрузки видео' : 'Видео урока'}
                    </p>
                    {currentLesson.description && (
                      <p className="text-sm text-muted-foreground mt-2 max-w-md text-center">
                        {currentLesson.description}
                      </p>
                    )}
                  </div>
                )}
                
                {/* Mute Toggle */}
                {currentLesson.videoUrl && !videoError && (
                  <button
                    onClick={() => setIsMuted(!isMuted)}
                    className="absolute bottom-4 right-4 p-2 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors"
                  >
                    {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                  </button>
                )}
              </div>

              {/* Lesson Controls */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-card rounded-xl border">
                <div className="flex items-center gap-2 flex-wrap">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToLesson(prevLessonIndex)}
                    disabled={isFirstLesson}
                    className="border-border hover:bg-muted"
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" /> Предыдущий
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToLesson(nextLessonIndex)}
                    disabled={isLastLesson || (nextLessonIndex < course.lessons.length && !lessonsProgress[lessonNumber])}
                    className="border-border hover:bg-muted"
                  >
                    Следующий <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>

                {/* ← НОВОЕ: Кнопка с изменённым текстом и цветом при 100% */}
                <Button
                  onClick={handleCompleteLesson}
                  disabled={isCompleting || isLessonCompleted || progressPercent === 100}
                  className={cn(
                    'bg-primary hover:bg-primary/90 text-primary-foreground transition-colors',
                    (isLessonCompleted || progressPercent === 100) && 'bg-green-600 hover:bg-green-700'
                  )}
                  size="sm"
                >
                  {isCompleting ? (
                    <span className="flex items-center gap-2">
                      <span className="animate-spin">⏳</span> Сохранение...
                    </span>
                  ) : progressPercent === 100 ? (
                    <><CheckCircle className="h-4 w-4 mr-2" /> Курс пройден ✓</>
                  ) : isLessonCompleted ? (
                    <><CheckCircle className="h-4 w-4 mr-2" /> Пройдено</>
                  ) : (
                    <><CheckCircle className="h-4 w-4 mr-2" /> Отметить как пройденное</>
                  )}
                </Button>
              </div>

              {/* Lesson Description */}
              {currentLesson.description && (
                <div className="p-4 bg-card rounded-xl border">
                  <h3 className="font-medium mb-2">Описание урока</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{currentLesson.description}</p>
                </div>
              )}
            </div>

            {/* Lesson List Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-card rounded-xl p-4 border sticky top-24">
                <h3 className="font-medium mb-4 text-foreground">Программа курса</h3>
                <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
                  {course.lessons.map((lesson, index) => {
                    const isCompleted = lessonsProgress[index]
                    const isCurrent = index === lessonNumber
                    const isLocked = index > 0 && !lessonsProgress[index - 1] && index !== lessonNumber
                    // ← НОВОЕ: Если курс пройден полностью — все уроки считаются завершёнными
                    const isAllCompleted = progressPercent === 100
                    
                    return (
                      <button
                        key={index}
                        onClick={() => !isLocked && goToLesson(index)}
                        disabled={isLocked}
                        className={cn(
                          'w-full text-left p-3 rounded-lg border transition-all flex items-center gap-3',
                          isCurrent 
                            ? 'border-primary bg-primary/5' 
                            : 'border-border hover:bg-muted/50',
                          isLocked && 'opacity-50 cursor-not-allowed hover:bg-transparent',
                          // ← НОВОЕ: Зелёный стиль при полном завершении
                          isAllCompleted && 'border-green-200 bg-green-50/50'
                        )}
                      >
                        <div className={cn(
                          'w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 transition-colors',
                          // ← НОВОЕ: Зелёная галочка при завершении
                          (isCompleted || isAllCompleted) ? 'bg-green-100 text-green-600' : 
                          isCurrent ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                        )}>
                          {(isCompleted || isAllCompleted) ? <CheckCircle className="h-4 w-4" /> : 
                           isLocked ? <Lock className="h-3 w-3" /> : 
                           <span className="text-xs font-medium">{index + 1}</span>}
                        </div>
                        <div className="flex-1 min-w-0">
                          {/* ← НОВОЕ: Зачёркнутый текст при завершении */}
                          <p className={cn(
                            'text-sm font-medium truncate transition-colors',
                            (isCompleted || isAllCompleted) ? 'text-green-700 line-through' :
                            isCurrent ? 'text-primary' : 'text-foreground'
                          )}>
                            {lesson.title}
                          </p>
                          {lesson.duration && (
                            <p className="text-xs text-muted-foreground">{lesson.duration}</p>
                          )}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer /><MobileNav />
    </div>
  )
}