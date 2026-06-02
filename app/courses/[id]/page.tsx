'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, BookOpen, Users, Star, Play, ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { MobileNav } from '@/components/layout/mobile-nav'
import { formatPrice, getLevelLabel } from '@/lib/mock-data'
import { ReviewsList } from '@/components/reviews/reviews-list'
import { useAuth } from '@/lib/auth-context'
import { useCart } from '@/lib/cart-context'
import { toast } from 'sonner'

type Course = {
  id: string
  title: string
  description: string
  price: number
  level: string
  image: string
  lessonsCount: number
  studentsCount: number
  rating?: number
  reviewCount?: number
  lessons?: Array<{ title: string; videoUrl?: string; duration?: string }>
  author?: { name: string; avatar: string }
}

export default function CoursePage() {
  const params = useParams()
  const router = useRouter()
  const { user, isAuthenticated } = useAuth()
  const { addItem } = useCart()
  
  const [course, setCourse] = useState<Course | null>(null)
  const [loading, setLoading] = useState(true)
  const [isPurchased, setIsPurchased] = useState(false)
  const [checkingPurchase, setCheckingPurchase] = useState(false)
  const [activeLesson, setActiveLesson] = useState(0)

  // Загрузка данных курса
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const resolvedParams = await params
        const courseId = resolvedParams?.id as string
        
        if (!courseId) {
          router.push('/courses')
          return
        }
        
        const res = await fetch(`/api/courses/${courseId}`)
        if (res.ok) {
          const data = await res.json()
          setCourse(data.course)
        } else {
          router.push('/courses')
        }
      } catch (error) {
        console.error('Ошибка загрузки курса:', error)
        router.push('/courses')
      } finally {
        setLoading(false)
      }
    }
    
    fetchCourse()
  }, [params, router])

  // Проверка, куплен ли курс текущим пользователем
  useEffect(() => {
    if (!isAuthenticated || !user?.id || !course) return

    const checkPurchase = async () => {
      setCheckingPurchase(true)
      try {
        const res = await fetch(`/api/orders?userId=${user.id}`)
        const data = await res.json()
        
        if (data.success) {
          // Проверяем, есть ли этот курс в заказах пользователя
          const hasCourse = data.orders.some((order: any) => 
            order.items?.some((item: any) => 
              item.itemId === course.id && item.type === 'course'
            )
          )
          setIsPurchased(hasCourse)
        }
      } catch (error) {
        console.error('Ошибка проверки покупки:', error)
      } finally {
        setCheckingPurchase(false)
      }
    }
    
    checkPurchase()
  }, [isAuthenticated, user?.id, course])

  // Добавление курса в корзину
  const handleAddToCart = () => {
    if (!course) return
    
    addItem({
      id: course.id,
      name: course.title,
      price: course.price,
      image: course.image || '/course-placeholder.jpg',
      type: 'course',
    })
  }

  // Переход к урокам курса
  const handleContinueCourse = () => {
    router.push(`/courses/${course?.id}/lesson/1`)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Загрузка...</div>
        </main>
        <Footer /><MobileNav />
      </div>
    )
  }

  if (!course) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-lg text-muted-foreground mb-4">Курс не найден</p>
            <Link href="/courses"><Button variant="outline">Вернуться в каталог</Button></Link>
          </div>
        </main>
        <Footer /><MobileNav />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pb-20">
        <div className="container mx-auto px-4 py-6">
          <Link href="/courses" className="inline-flex items-center gap-2 text-sm text-muted-foreground mb-6">
            <ArrowLeft className="h-4 w-4" /> Назад в каталог
          </Link>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-[#FFFBF5] rounded-xl overflow-hidden border border-[#E8D5C4]">
                <img 
                  src={course.image || '/course-placeholder.jpg'} 
                  alt={course.title} 
                  className="w-full h-full object-cover aspect-video" 
                />
              </div>

              <div>
                <Badge className="mb-3">{getLevelLabel(course.level)}</Badge>
                <h1 className="font-serif text-3xl font-bold text-[#3D3229] mb-2">{course.title}</h1>
                <p className="text-[#7D6B5D] leading-relaxed">{course.description}</p>
              </div>

              <div className="flex flex-wrap gap-4 text-sm text-[#7D6B5D]">
                <div className="flex items-center gap-1"><BookOpen className="h-4 w-4" /><span>{course.lessonsCount} уроков</span></div>
                <div className="flex items-center gap-1"><Users className="h-4 w-4" /><span>{course.studentsCount} студентов</span></div>
                {course.rating && (
                  <div className="flex items-center gap-1"><Star className="h-4 w-4 fill-yellow-400 text-yellow-400" /><span>{course.rating} ({course.reviewCount})</span></div>
                )}
              </div>

              {course.lessons && course.lessons.length > 0 && (
                <div>
                  <h3 className="font-medium text-lg mb-3">Программа курса</h3>
                  <div className="space-y-2">
                    {course.lessons.map((lesson, index) => (
                      <button
                        key={index}
                        onClick={() => setActiveLesson(index)}
                        className={`w-full text-left p-4 rounded-lg border transition-colors ${
                          activeLesson === index ? 'border-[#8B6F47] bg-[#8B6F47]/5' : 'border-[#E8D5C4] hover:bg-[#E8D5C4]/30'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded-full bg-[#8B6F47] text-white text-xs flex items-center justify-center flex-shrink-0">{index + 1}</span>
                            <span className="font-medium">{lesson.title}</span>
                          </div>
                          {lesson.duration && <span className="text-xs text-muted-foreground">{lesson.duration}</span>}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Блок отзывов для курса */}
              <ReviewsList itemId={course.id} type="course" />
            </div>

            <div className="lg:col-span-1">
              <div className="sticky top-24 bg-[#FFFBF5] rounded-xl p-6 border border-[#E8D5C4] space-y-4">
                <div className="text-center">
                  <p className="text-3xl font-bold text-[#8B6F47] mb-1">{formatPrice(course.price)}</p>
                  <p className="text-sm text-muted-foreground">Единоразовый платёж</p>
                </div>

                {/* ✅ УМНАЯ КНОПКА: зависит от статуса покупки */}
                {isAuthenticated ? (
                  checkingPurchase ? (
                    <Button className="w-full bg-[#8B6F47] hover:bg-[#7a613f]" disabled>
                      <span className="animate-spin mr-2">⏳</span>
                      Проверка...
                    </Button>
                  ) : isPurchased ? (
                    <Button 
                      className="w-full bg-green-600 hover:bg-green-700"
                      onClick={handleContinueCourse}
                    >
                      <Play className="h-4 w-4 mr-2" /> Продолжить курс
                    </Button>
                  ) : (
                    <Button 
                      className="w-full bg-[#8B6F47] hover:bg-[#7a613f]"
                      onClick={handleAddToCart}
                    >
                      <ShoppingCart className="h-4 w-4 mr-2" /> Добавить в корзину
                    </Button>
                  )
                ) : (
                  <Link href={`/login?redirect=/courses/${course.id}`} className="block">
                    <Button className="w-full bg-[#8B6F47] hover:bg-[#7a613f]">
                      <ShoppingCart className="h-4 w-4 mr-2" /> Войти для покупки
                    </Button>
                  </Link>
                )}

                {course.author && (
                  <div className="pt-4 border-t border-[#E8D5C4]">
                    <p className="text-sm text-muted-foreground mb-2">Автор курса</p>
                    <div className="flex items-center gap-3">
                      <img src={course.author.avatar || 'https://ui-avatars.com/api/?name=Пользователь&background=8B6F47&color=fff&size=128'} alt={course.author.name} className="h-10 w-10 rounded-full object-cover" />
                      <span className="font-medium">{course.author.name}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer /><MobileNav />
    </div>
  )
}