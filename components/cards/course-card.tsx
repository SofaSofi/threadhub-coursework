'use client'

import Link from 'next/link'
import { BookOpen, Star } from 'lucide-react'  // ← Убрали Users
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatPrice, getLevelLabel, getLevelColor, type Course } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

interface CourseCardProps {
  course: Course
  className?: string
}

// Функция для склонения "урок/урока/уроков"
function pluralizeLessons(count: number): string {
  const lastDigit = count % 10
  const lastTwoDigits = count % 100
  
  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) return 'уроков'
  if (lastDigit === 1) return 'урок'
  if (lastDigit >= 2 && lastDigit <= 4) return 'урока'
  return 'уроков'
}

export function CourseCard({ course, className }: CourseCardProps) {
  const lessonsCount = course.lessonsCount || 0
  
  return (
    <Link href={`/courses/${course.id}`} className={cn('block group', className)}>
      <div className="relative bg-card rounded-xl overflow-hidden shadow-warm transition-all duration-300 hover:shadow-warm-lg hover:-translate-y-1">
        <div className="relative aspect-video overflow-hidden bg-muted">
          <img
            src={course.image || '/course-placeholder.jpg'}
            alt={course.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          
          <div className="absolute top-3 left-3">
            <Badge className={getLevelColor(course.level)}>
              {getLevelLabel(course.level)}
            </Badge>
          </div>
        </div>

        <div className="p-4">
          <h3 className="font-serif text-lg font-semibold text-foreground line-clamp-2 mb-2 min-h-[3rem]">
            {course.title}
          </h3>

          <div className="flex items-center gap-2 mb-3">
            <img
              src={course.author?.avatar || 'https://ui-avatars.com/api/?name=Пользователь&background=8B6F47&color=fff&size=128'}
              alt={course.author?.name || 'Автор'}
              className="h-6 w-6 rounded-full object-cover"
            />
            <span className="text-sm text-muted-foreground">
              {course.author?.name || 'Мастер'}
            </span>
          </div>

          <div className="flex items-center gap-4 mb-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <BookOpen className="h-4 w-4" />
              {/* Только уроки с правильным склонением */}
              <span>{lessonsCount} {pluralizeLessons(lessonsCount)}</span>
            </div>
          </div>

          <div className="flex items-center gap-1 mb-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    'h-4 w-4',
                    i < Math.floor(course.rating || 0)
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-muted-foreground/30'
                  )}
                />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">
              {course.rating || 0} ({course.reviewCount || 0})
            </span>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-lg font-bold text-primary">
              {formatPrice(course.price)}
            </p>
            <Button size="sm" variant="outline">
              Подробнее
            </Button>
          </div>
        </div>
      </div>
    </Link>
  )
}