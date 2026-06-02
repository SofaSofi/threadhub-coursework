'use client'

import { useState, use } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Home, ChevronRight, ShoppingCart, Play, Lock, Users, BookOpen, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { MobileNav } from '@/components/layout/mobile-nav'
import { CourseCard } from '@/components/cards/course-card'
import { Rating } from '@/components/ui/rating'
import { useCart } from '@/lib/cart-context'
import { useAuth } from '@/lib/auth-context'
import { courses, reviews, formatPrice, getLevelLabel, getLevelColor } from '@/lib/mock-data'

export default function CoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { addItem, items } = useCart()
  const { isAuthenticated } = useAuth()
  const [reviewRating, setReviewRating] = useState(0)
  const [reviewText, setReviewText] = useState('')

  const course = courses.find((c) => c.id === id)
  const isInCart = items.some((item) => item.id === id)

  if (!course) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="font-serif text-2xl font-bold mb-4">Курс не найден</h1>
            <Button onClick={() => router.push('/courses')}>
              Вернуться к каталогу
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  // Calculate total duration
  const totalDuration = course.lessons.reduce((acc, lesson) => {
    const minutes = parseInt(lesson.duration.replace(' мин', ''))
    return acc + minutes
  }, 0)

  // Similar courses (same level, exclude current)
  const similarCourses = courses
    .filter((c) => c.level === course.level && c.id !== course.id)
    .slice(0, 3)

  // Course reviews
  const courseReviews = reviews.slice(0, 3)

  const handleAddToCart = () => {
    addItem({
      id: course.id,
      name: course.title,
      price: course.price,
      image: course.image,
      type: 'course',
    })
  }

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault()
    alert('Отзыв отправлен!')
    setReviewRating(0)
    setReviewText('')
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 pb-20 md:pb-0">
        <div className="container mx-auto px-4 py-6">
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6 overflow-x-auto whitespace-nowrap">
            <Link href="/" className="hover:text-primary flex items-center gap-1 shrink-0">
              <Home className="h-4 w-4" />
              Главная
            </Link>
            <ChevronRight className="h-4 w-4 shrink-0" />
            <Link href="/courses" className="hover:text-primary shrink-0">
              Курсы
            </Link>
            <ChevronRight className="h-4 w-4 shrink-0" />
            <span className="text-foreground truncate">{course.title}</span>
          </nav>

          {/* Hero Section */}
          <div className="grid lg:grid-cols-3 gap-8 mb-12">
            {/* Main Info */}
            <div className="lg:col-span-2">
              {/* Cover Image */}
              <div className="aspect-video bg-muted rounded-xl overflow-hidden mb-6">
                <img
                  src={course.image}
                  alt={course.title}
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Title */}
              <div className="flex items-start gap-3 mb-4">
                <Badge className={getLevelColor(course.level)}>
                  {getLevelLabel(course.level)}
                </Badge>
              </div>
              
              <h1 className="font-serif text-2xl md:text-3xl font-bold text-foreground mb-4">
                {course.title}
              </h1>

              {/* Author */}
              <div className="flex items-center gap-3 mb-4">
                <img
                  src={course.author.avatar}
                  alt={course.author.name}
                  className="h-12 w-12 rounded-full object-cover"
                />
                <div>
                  <p className="font-medium">{course.author.name}</p>
                  <p className="text-sm text-muted-foreground">Автор курса</p>
                </div>
              </div>

              {/* Rating */}
              <div className="flex items-center gap-4 mb-6">
                <Rating value={course.rating} showValue reviewCount={course.reviewCount} />
                <span className="text-sm text-muted-foreground flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {course.studentsCount} студентов
                </span>
              </div>

              {/* Description */}
              <p className="text-muted-foreground leading-relaxed mb-8">
                {course.description}
              </p>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="bg-muted/30 rounded-xl p-4 text-center">
                  <BookOpen className="h-8 w-8 text-primary mx-auto mb-2" />
                  <p className="text-2xl font-bold">{course.lessonsCount}</p>
                  <p className="text-sm text-muted-foreground">уроков</p>
                </div>
                <div className="bg-muted/30 rounded-xl p-4 text-center">
                  <Clock className="h-8 w-8 text-primary mx-auto mb-2" />
                  <p className="text-2xl font-bold">{Math.floor(totalDuration / 60)}ч {totalDuration % 60}м</p>
                  <p className="text-sm text-muted-foreground">общая длительность</p>
                </div>
                <div className="bg-muted/30 rounded-xl p-4 text-center">
                  <Users className="h-8 w-8 text-primary mx-auto mb-2" />
                  <p className="text-2xl font-bold">{course.studentsCount}</p>
                  <p className="text-sm text-muted-foreground">студентов</p>
                </div>
              </div>

              {/* Course Program */}
              <section className="mb-8">
                <h2 className="font-serif text-xl font-bold mb-4">Программа курса</h2>
                <Accordion type="single" collapsible className="w-full">
                  {course.lessons.map((lesson, index) => (
                    <AccordionItem key={lesson.id} value={lesson.id}>
                      <AccordionTrigger className="hover:no-underline">
                        <div className="flex items-center gap-3 text-left">
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary shrink-0">
                            {index + 1}
                          </span>
                          <div className="flex-1">
                            <p className="font-medium">{lesson.title}</p>
                            <p className="text-sm text-muted-foreground">{lesson.duration}</p>
                          </div>
                          {lesson.isFree ? (
                            <Badge variant="outline" className="ml-2 shrink-0">
                              <Play className="h-3 w-3 mr-1" />
                              Бесплатно
                            </Badge>
                          ) : (
                            <Lock className="h-4 w-4 text-muted-foreground ml-2 shrink-0" />
                          )}
                        </div>
                      </AccordionTrigger>
                      <AccordionContent>
                        <p className="text-muted-foreground pl-11">
                          В этом уроке вы узнаете основные техники и приёмы. Подробные объяснения и практические упражнения помогут закрепить материал.
                        </p>
                        {lesson.isFree && (
                          <Link href={`/course/${course.id}/lesson/${lesson.id}`}>
                            <Button variant="link" className="pl-11 mt-2">
                              <Play className="h-4 w-4 mr-2" />
                              Смотреть превью
                            </Button>
                          </Link>
                        )}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </section>

              {/* Reviews */}
              <section>
                <h2 className="font-serif text-xl font-bold mb-4">Отзывы студентов</h2>

                {/* Review Form */}
                {isAuthenticated ? (
                  <form onSubmit={handleSubmitReview} className="bg-muted/30 rounded-xl p-6 mb-6">
                    <h3 className="font-medium mb-4">Оставить отзыв</h3>
                    <div className="mb-4">
                      <p className="text-sm text-muted-foreground mb-2">Ваша оценка</p>
                      <Rating
                        value={reviewRating}
                        interactive
                        onChange={setReviewRating}
                        size="lg"
                      />
                    </div>
                    <Textarea
                      placeholder="Расскажите о своих впечатлениях..."
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      className="mb-4"
                      rows={4}
                    />
                    <Button type="submit" disabled={reviewRating === 0}>
                      Отправить отзыв
                    </Button>
                  </form>
                ) : (
                  <div className="bg-muted/30 rounded-xl p-6 mb-6 text-center">
                    <p className="text-muted-foreground mb-4">
                      Войдите, чтобы оставить отзыв
                    </p>
                    <Link href="/login">
                      <Button>Войти</Button>
                    </Link>
                  </div>
                )}

                {/* Reviews List */}
                <div className="space-y-6">
                  {courseReviews.map((review) => (
                    <div key={review.id} className="border-b border-border pb-6 last:border-0">
                      <div className="flex items-start gap-4">
                        <img
                          src={review.userAvatar}
                          alt={review.userName}
                          className="h-10 w-10 rounded-full object-cover"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium">{review.userName}</span>
                            <Rating value={review.rating} size="sm" />
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {new Date(review.date).toLocaleDateString('ru-RU', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })}
                          </p>
                          <p className="text-foreground">{review.comment}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Sidebar - Purchase Card */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 bg-card rounded-xl p-6 shadow-warm-lg">
                <p className="text-3xl font-bold text-primary mb-4">
                  {formatPrice(course.price)}
                </p>

                <Button
                  size="lg"
                  className="w-full mb-4"
                  onClick={handleAddToCart}
                  disabled={isInCart}
                >
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  {isInCart ? 'Уже в корзине' : 'Купить курс'}
                </Button>

                {isInCart && (
                  <Link href="/cart">
                    <Button variant="outline" size="lg" className="w-full mb-4">
                      Перейти в корзину
                    </Button>
                  </Link>
                )}

                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-primary" />
                    <span>{course.lessonsCount} уроков</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-primary" />
                    <span>{Math.floor(totalDuration / 60)}ч {totalDuration % 60}м видео</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-primary" />
                    <span>{course.studentsCount} студентов</span>
                  </div>
                </div>

                <div className="border-t border-border mt-4 pt-4">
                  <p className="text-sm text-muted-foreground">
                    Бессрочный доступ к материалам курса. Сертификат по окончании.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Similar Courses */}
          {similarCourses.length > 0 && (
            <section>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-6">
                Похожие курсы
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {similarCourses.map((c) => (
                  <CourseCard key={c.id} course={c} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
      <MobileNav />
    </div>
  )
}
