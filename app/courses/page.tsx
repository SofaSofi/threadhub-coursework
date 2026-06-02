'use client'

export const dynamic = 'force-dynamic'
import { useState, useMemo, useEffect } from 'react'
import Link from 'next/link'
import { SlidersHorizontal, Home, ChevronRight, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Slider } from '@/components/ui/slider'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from '@/components/ui/sheet'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { MobileNav } from '@/components/layout/mobile-nav'
import { CourseCard } from '@/components/cards/course-card'
import { levels, formatPrice, getLevelLabel } from '@/lib/mock-data'

type Course = {
  id: string
  title: string
  description: string
  price: number
  level: string
  image: string
  video?: string
  lessons: any[]
  lessonsCount: number
  earnings: number
  rating?: number
  reviewCount?: number
  seller?: string
  author?: {
    name: string
    avatar: string
  }
}

const sortOptions = [
  { value: 'popular', label: 'По популярности' },
  { value: 'price-asc', label: 'По цене: возр.' },
  { value: 'price-desc', label: 'По цене: убыв.' },
  { value: 'rating', label: 'По рейтингу' },
]

const durationOptions = [
  { value: 'short', label: 'До 5 уроков', max: 5 },
  { value: 'medium', label: '5–10 уроков', min: 5, max: 10 },
  { value: 'long', label: '10+ уроков', min: 10 },
]

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedLevels, setSelectedLevels] = useState<string[]>([])
  const [selectedAuthor, setSelectedAuthor] = useState<string>('')
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000])
  const [selectedDuration, setSelectedDuration] = useState<string>('')
  const [sortBy, setSortBy] = useState('popular')

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await fetch('/api/courses')
        const data = await res.json()
        if (data.success) {
          setCourses(data.courses)
          if (data.courses.length > 0) {
            const prices = data.courses.map((c: Course) => c.price)
            setPriceRange([Math.min(...prices), Math.max(...prices)])
          }
        }
      } catch (error) {
        console.error('Ошибка загрузки курсов:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchCourses()
  }, [])

  const authors = useMemo(() => {
    const names = [...new Set(courses.map((c) => c.author?.name || 'Неизвестный'))]
    return names.map((name) => ({
      name,
      avatar: courses.find((c) => c.author?.name === name)?.author?.avatar || '',
    }))
  }, [courses])

  const maxPrice = useMemo(() => {
    if (courses.length === 0) return 10000
    return Math.max(...courses.map((c) => c.price))
  }, [courses])

  const filteredCourses = useMemo(() => {
    let result = [...courses]

    if (selectedLevels.length > 0) {
      result = result.filter((c) => selectedLevels.includes(c.level))
    }

    if (selectedAuthor) {
      result = result.filter((c) => c.author?.name === selectedAuthor)
    }

    result = result.filter(
      (c) => c.price >= priceRange[0] && c.price <= priceRange[1]
    )

    if (selectedDuration) {
      const duration = durationOptions.find((d) => d.value === selectedDuration)
      if (duration) {
        result = result.filter((c) => {
          if (duration.min && duration.max) {
            return c.lessonsCount >= duration.min && c.lessonsCount <= duration.max
          } else if (duration.min) {
            return c.lessonsCount >= duration.min
          } else if (duration.max) {
            return c.lessonsCount <= duration.max
          }
          return true
        })
      }
    }

    switch (sortBy) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        result.sort((a, b) => b.price - a.price)
        break
      case 'rating':
        result.sort((a, b) => (b.rating || 0) - (a.rating || 0))
        break
      case 'popular':
      default:
        result.sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0))
    }

    return result
  }, [courses, selectedLevels, selectedAuthor, priceRange, selectedDuration, sortBy])

  const handleLevelChange = (levelId: string, checked: boolean) => {
    if (checked) {
      setSelectedLevels([...selectedLevels, levelId])
    } else {
      setSelectedLevels(selectedLevels.filter((l) => l !== levelId))
    }
  }

  const resetFilters = () => {
    setSelectedLevels([])
    setSelectedAuthor('')
    setPriceRange([0, maxPrice])
    setSelectedDuration('')
  }

  const FiltersContent = () => (
    <div className="space-y-6">
      <div>
        <h4 className="font-medium mb-3">Уровень</h4>
        <div className="space-y-2">
          {levels.map((level) => (
            <label
              key={level.id}
              className="flex items-center gap-2 cursor-pointer"
            >
              <Checkbox
                checked={selectedLevels.includes(level.id)}
                onCheckedChange={(checked) =>
                  handleLevelChange(level.id, checked as boolean)
                }
              />
              <span className="text-sm">{level.name}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-medium mb-3">Автор</h4>
        <Select value={selectedAuthor} onValueChange={setSelectedAuthor}>
          <SelectTrigger>
            <SelectValue placeholder="Все авторы" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Все авторы</SelectItem>
            {authors.map((author) => (
              <SelectItem key={author.name} value={author.name}>
                <div className="flex items-center gap-2">
                  <img
                    src={author.avatar}
                    alt={author.name}
                    className="h-5 w-5 rounded-full object-cover"
                  />
                  {author.name}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <h4 className="font-medium mb-3">Цена</h4>
        <Slider
          value={priceRange}
          onValueChange={(value) => setPriceRange(value as [number, number])}
          max={maxPrice}
          step={100}
          className="mb-2"
        />
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>{formatPrice(priceRange[0])}</span>
          <span>{formatPrice(priceRange[1])}</span>
        </div>
      </div>

      <div>
        <h4 className="font-medium mb-3">Длительность</h4>
        <div className="space-y-2">
          {durationOptions.map((option) => (
            <label
              key={option.value}
              className="flex items-center gap-2 cursor-pointer"
            >
              <Checkbox
                checked={selectedDuration === option.value}
                onCheckedChange={(checked) =>
                  setSelectedDuration(checked ? option.value : '')
                }
              />
              <span className="text-sm">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <Button onClick={resetFilters} variant="outline" className="flex-1">
          Сбросить
        </Button>
      </div>
    </div>
  )

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#8B6F47] mx-auto mb-4"></div>
            <p className="text-muted-foreground">Загрузка курсов...</p>
          </div>
        </main>
        <Footer />
        <MobileNav />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 pb-20 md:pb-0">
        <div className="container mx-auto px-4 py-6">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
            <Link href="/" className="hover:text-primary flex items-center gap-1">
              <Home className="h-4 w-4" />
              Главная
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-foreground">Курсы</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="font-serif text-3xl font-bold text-foreground mb-1">
                Курсы по вязанию
              </h1>
              <p className="text-muted-foreground">
                Найдено: {(() => {
                  const count = filteredCourses.length;
                  const mod10 = count % 10;
                  const mod100 = count % 100;
                  const word = (mod10 === 1 && mod100 !== 11) ? 'курс' :
                               (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) ? 'курса' :
                               'курсов';
                  return `${count} ${word}`;
                })()}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" className="md:hidden">
                    <SlidersHorizontal className="h-4 w-4 mr-2" />
                    Фильтры
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80">
                  <SheetHeader>
                    <SheetTitle className="flex items-center gap-2">
                      <SlidersHorizontal className="h-5 w-5" />
                      Фильтры
                    </SheetTitle>
                  </SheetHeader>
                  <div className="mt-6">
                    <FiltersContent />
                  </div>
                  <SheetClose asChild>
                    <Button className="w-full mt-6">Применить</Button>
                  </SheetClose>
                </SheetContent>
              </Sheet>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Сортировка" />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-8">
            <aside className="hidden md:block w-64 shrink-0">
              <div className="sticky top-24 bg-card rounded-xl p-6 shadow-warm">
                <h3 className="font-medium mb-4 flex items-center gap-2">
                  <SlidersHorizontal className="h-5 w-5 text-primary" />
                  Фильтры
                </h3>
                <FiltersContent />
              </div>
            </aside>

            <div className="flex-1">
              {(selectedLevels.length > 0 ||
                selectedAuthor ||
                selectedDuration) && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {selectedLevels.map((levelId) => (
                    <Button
                      key={levelId}
                      variant="secondary"
                      size="sm"
                      onClick={() => handleLevelChange(levelId, false)}
                    >
                      {getLevelLabel(levelId as 'beginner' | 'intermediate' | 'advanced')}
                      <X className="ml-1 h-3 w-3" />
                    </Button>
                  ))}
                  {selectedAuthor && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setSelectedAuthor('')}
                    >
                      {selectedAuthor}
                      <X className="ml-1 h-3 w-3" />
                    </Button>
                  )}
                  {selectedDuration && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setSelectedDuration('')}
                    >
                      {durationOptions.find((d) => d.value === selectedDuration)?.label}
                      <X className="ml-1 h-3 w-3" />
                    </Button>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCourses.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>

              {filteredCourses.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-muted-foreground mb-4">Курсы не найдены</p>
                  <Button onClick={resetFilters} variant="outline">
                    Сбросить фильтры
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
      <MobileNav />
    </div>
  )
}