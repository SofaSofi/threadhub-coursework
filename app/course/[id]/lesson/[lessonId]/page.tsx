'use client'

import { useState, useEffect, use } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Home,
  ChevronRight,
  ChevronLeft,
  Play,
  Check,
  Menu,
  X,
  Lock,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { MobileNav } from '@/components/layout/mobile-nav'
import { courses } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

export default function LessonPage({ params }: { params: Promise<{ id: string; lessonId: string }> }) {
  const resolvedParams = use(params)
  const router = useRouter()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [completedLessons, setCompletedLessons] = useState<string[]>([])

  const course = courses.find((c) => c.id === resolvedParams.id)
  const currentLesson = course?.lessons.find((l) => l.id === resolvedParams.lessonId)
  const currentLessonIndex = course?.lessons.findIndex((l) => l.id === resolvedParams.lessonId) ?? -1

  useEffect(() => {
    // Load completed lessons from localStorage
    const saved = localStorage.getItem(`course-${resolvedParams.id}-progress`)
    if (saved) {
      setCompletedLessons(JSON.parse(saved))
    }
  }, [resolvedParams.id])

  if (!course || !currentLesson) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Урок не найден</p>
          <Link href="/courses">
            <Button>Вернуться к курсам</Button>
          </Link>
        </div>
      </div>
    )
  }

  const prevLesson = currentLessonIndex > 0 ? course.lessons[currentLessonIndex - 1] : null
  const nextLesson = currentLessonIndex < course.lessons.length - 1 ? course.lessons[currentLessonIndex + 1] : null

  const progress = Math.round((completedLessons.length / course.lessons.length) * 100)

  const markAsCompleted = () => {
    if (!completedLessons.includes(currentLesson.id)) {
      const newCompleted = [...completedLessons, currentLesson.id]
      setCompletedLessons(newCompleted)
      localStorage.setItem(`course-${resolvedParams.id}-progress`, JSON.stringify(newCompleted))
    }
  }

  const goToLesson = (lessonId: string) => {
    router.push(`/course/${resolvedParams.id}/lesson/${lessonId}`)
    setIsSidebarOpen(false)
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 pb-20 md:pb-0">
        <div className="container mx-auto px-4 py-6">
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6 flex-wrap">
            <Link href="/" className="hover:text-primary flex items-center gap-1">
              <Home className="h-4 w-4" />
              Главная
            </Link>
            <ChevronRight className="h-4 w-4" />
            <Link href="/courses" className="hover:text-primary">
              Курсы
            </Link>
            <ChevronRight className="h-4 w-4" />
            <Link href={`/course/${course.id}`} className="hover:text-primary truncate max-w-[150px]">
              {course.title}
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-foreground truncate max-w-[150px]">{currentLesson.title}</span>
          </nav>

          <div className="flex gap-8">
            {/* Main Content */}
            <div className="flex-1 min-w-0">
              {/* Mobile Sidebar Toggle */}
              <Button
                variant="outline"
                className="lg:hidden mb-4 w-full"
                onClick={() => setIsSidebarOpen(true)}
              >
                <Menu className="h-4 w-4 mr-2" />
                Список уроков
              </Button>

              {/* Video Player */}
              <div className="aspect-video bg-foreground/5 rounded-xl mb-6 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/20" />
                <div className="relative z-10 text-center">
                  <div className="w-20 h-20 rounded-full bg-background/90 flex items-center justify-center mx-auto mb-4 cursor-pointer hover:scale-105 transition-transform shadow-lg">
                    <Play className="h-8 w-8 text-primary ml-1" />
                  </div>
                  <p className="text-muted-foreground">Видео урока</p>
                  <p className="text-sm text-muted-foreground">{currentLesson.duration}</p>
                </div>
              </div>

              {/* Lesson Info */}
              <div className="mb-6">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">
                      Урок {currentLessonIndex + 1} из {course.lessons.length}
                    </p>
                    <h1 className="font-serif text-2xl md:text-3xl font-bold">
                      {currentLesson.title}
                    </h1>
                  </div>
                  {completedLessons.includes(currentLesson.id) ? (
                    <div className="flex items-center gap-2 text-green-600 text-sm">
                      <Check className="h-5 w-5" />
                      Завершён
                    </div>
                  ) : (
                    <Button onClick={markAsCompleted} variant="outline" size="sm">
                      <Check className="h-4 w-4 mr-2" />
                      Отметить как пройденный
                    </Button>
                  )}
                </div>

                {/* Progress */}
                <div className="mb-6">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Прогресс курса</span>
                    <span className="font-medium">{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>

                {/* Description */}
                <div className="bg-card rounded-xl p-6 shadow-warm">
                  <h2 className="font-serif text-lg font-semibold mb-3">Описание урока</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    В этом уроке вы узнаете основные техники и приёмы, которые помогут вам освоить {currentLesson.title.toLowerCase()}. Мы разберём все шаги детально, чтобы вы могли повторить их самостоятельно.
                  </p>
                </div>
              </div>

              {/* Navigation */}
              <div className="flex items-center justify-between gap-4">
                {prevLesson ? (
                  <Button
                    variant="outline"
                    onClick={() => goToLesson(prevLesson.id)}
                    className="flex-1 max-w-[200px]"
                  >
                    <ChevronLeft className="h-4 w-4 mr-2" />
                    <span className="truncate">Предыдущий</span>
                  </Button>
                ) : (
                  <div />
                )}
                
                {nextLesson ? (
                  <Button
                    onClick={() => goToLesson(nextLesson.id)}
                    className="flex-1 max-w-[200px]"
                  >
                    <span className="truncate">Следующий урок</span>
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </Button>
                ) : (
                  <Link href={`/course/${course.id}`}>
                    <Button>Завершить курс</Button>
                  </Link>
                )}
              </div>
            </div>

            {/* Sidebar - Desktop */}
            <aside className="hidden lg:block w-80 flex-shrink-0">
              <div className="bg-card rounded-xl p-4 shadow-warm sticky top-24">
                <h3 className="font-serif text-lg font-semibold mb-4">Содержание курса</h3>
                <div className="space-y-1 max-h-[60vh] overflow-y-auto">
                  {course.lessons.map((lesson, index) => {
                    const isCompleted = completedLessons.includes(lesson.id)
                    const isCurrent = lesson.id === currentLesson.id
                    const isLocked = !lesson.isFree && index > 1 // Demo: first 2 lessons free
                    
                    return (
                      <button
                        key={lesson.id}
                        onClick={() => !isLocked && goToLesson(lesson.id)}
                        disabled={isLocked}
                        className={cn(
                          'w-full text-left p-3 rounded-lg transition-colors flex items-start gap-3',
                          isCurrent && 'bg-primary/10',
                          !isCurrent && !isLocked && 'hover:bg-muted',
                          isLocked && 'opacity-50 cursor-not-allowed'
                        )}
                      >
                        <div className={cn(
                          'w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-medium',
                          isCompleted && 'bg-green-100 text-green-600',
                          isCurrent && !isCompleted && 'bg-primary text-primary-foreground',
                          !isCompleted && !isCurrent && 'bg-muted text-muted-foreground'
                        )}>
                          {isLocked ? (
                            <Lock className="h-3 w-3" />
                          ) : isCompleted ? (
                            <Check className="h-3 w-3" />
                          ) : (
                            index + 1
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className={cn(
                            'text-sm font-medium truncate',
                            isCurrent && 'text-primary'
                          )}>
                            {lesson.title}
                          </p>
                          <p className="text-xs text-muted-foreground">{lesson.duration}</p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            </aside>

            {/* Sidebar - Mobile */}
            {isSidebarOpen && (
              <div className="fixed inset-0 z-50 lg:hidden">
                <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setIsSidebarOpen(false)} />
                <div className="absolute right-0 top-0 bottom-0 w-80 max-w-full bg-card shadow-xl">
                  <div className="p-4 border-b border-border flex items-center justify-between">
                    <h3 className="font-serif text-lg font-semibold">Содержание курса</h3>
                    <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(false)}>
                      <X className="h-5 w-5" />
                    </Button>
                  </div>
                  <div className="p-4 overflow-y-auto h-[calc(100%-65px)]">
                    <div className="space-y-1">
                      {course.lessons.map((lesson, index) => {
                        const isCompleted = completedLessons.includes(lesson.id)
                        const isCurrent = lesson.id === currentLesson.id
                        const isLocked = !lesson.isFree && index > 1
                        
                        return (
                          <button
                            key={lesson.id}
                            onClick={() => !isLocked && goToLesson(lesson.id)}
                            disabled={isLocked}
                            className={cn(
                              'w-full text-left p-3 rounded-lg transition-colors flex items-start gap-3',
                              isCurrent && 'bg-primary/10',
                              !isCurrent && !isLocked && 'hover:bg-muted',
                              isLocked && 'opacity-50 cursor-not-allowed'
                            )}
                          >
                            <div className={cn(
                              'w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-medium',
                              isCompleted && 'bg-green-100 text-green-600',
                              isCurrent && !isCompleted && 'bg-primary text-primary-foreground',
                              !isCompleted && !isCurrent && 'bg-muted text-muted-foreground'
                            )}>
                              {isLocked ? (
                                <Lock className="h-3 w-3" />
                              ) : isCompleted ? (
                                <Check className="h-3 w-3" />
                              ) : (
                                index + 1
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className={cn(
                                'text-sm font-medium truncate',
                                isCurrent && 'text-primary'
                              )}>
                                {lesson.title}
                              </p>
                              <p className="text-xs text-muted-foreground">{lesson.duration}</p>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
      <MobileNav />
    </div>
  )
}
