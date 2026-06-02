export const dynamic = 'force-dynamic'
export const revalidate = 0
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { MobileNav } from '@/components/layout/mobile-nav'
import { ProductCard } from '@/components/cards/product-card'
import { CourseCard } from '@/components/cards/course-card'
import { CTASection } from '@/components/home/cta-section'
import dbConnect from '@/lib/mongodb'
import Product from '@/models/Product'
import Course from '@/models/Course'
import Review from '@/models/Review'

// Типы для данных
type Product = {
  id: string
  title: string
  description: string
  price: number
  category: string
  image: string
  inStock: boolean
  rating?: number
  reviewCount?: number
  seller?: string
  createdAt?: string
}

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
  author?: { name: string; avatar: string }
  seller?: string
  createdAt?: string
}

// Получаем данные напрямую из MongoDB
// Получаем данные напрямую из MongoDB
async function getData() {
  try {
    await dbConnect()
    
    const products = await Product.find({}).sort({ createdAt: -1 }).limit(4).lean()
    const courses = await Course.find({}).sort({ createdAt: -1 }).limit(4).lean()
    console.log('📦 DB Courses loaded:', courses.length, courses.map(c => c.title))
    // Вычисляем рейтинг для товаров
    const formattedProducts: Product[] = await Promise.all(products.map(async (p) => {
      const reviews = await Review.find({ itemId: p._id.toString(), type: 'product' }).lean()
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
        rating: Math.round(avgRating * 10) / 10,
        reviewCount,
        seller: p.seller,
        createdAt: p.createdAt?.toISOString(),
      }
    }))
    
    // Вычисляем рейтинг для курсов + ПРАВИЛЬНОЕ количество уроков
    const formattedCourses: Course[] = await Promise.all(courses.map(async (c) => {
      const reviews = await Review.find({ itemId: c._id.toString(), type: 'course' }).lean()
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
        // считаем уроки из массива lessons
        lessonsCount: c.lessons?.length || 0,
        studentsCount: c.studentsCount || 0,
        rating: Math.round(avgRating * 10) / 10,
        reviewCount,
        author: c.author || { name: 'Мастер', avatar: 'https://ui-avatars.com/api/?name=Пользователь&background=8B6F47&color=fff&size=128' },
        seller: c.seller,
        createdAt: c.createdAt?.toISOString(),
      }
    }))
    
    return { products: formattedProducts, courses: formattedCourses }
  } catch (error) {
    console.error('Error loading data:', error)
    return { products: [], courses: [] }
  }
}

export default async function HomePage() {
  const { products: newProducts, courses: newCourses } = await getData()

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 pb-20 md:pb-0">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-background to-muted/50">
          <div className="absolute inset-0 knit-pattern opacity-50" />
          
          <div className="container mx-auto px-4 py-16 md:py-24">
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              <div className="relative z-10 text-center lg:text-left">
                <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 text-balance">
                  Создавай с теплом и любовью
                </h1>
                <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-lg mx-auto lg:mx-0 leading-relaxed">
                  Курсы по вязанию и готовые изделия от мастеров. Научитесь создавать уютные вещи своими руками!
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <Link href="/courses">
                    <Button size="lg" className="w-full sm:w-auto">
                      Смотреть курсы
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                  <Link href="/products">
                    <Button size="lg" variant="outline" className="w-full sm:w-auto">
                      Смотреть товары
                    </Button>
                  </Link>
                </div>
              </div>
              
              <div className="hidden lg:flex justify-center items-center">
                <div className="relative w-full max-w-md">
                  <img src="/hero-girl.png" alt="Девушка вяжет" className="w-full h-auto opacity-90" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Новинки курсов */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-serif text-2xl md:text-3xl font-bold text-foreground">
                Новинки курсов
              </h2>
              <Link href="/courses" className="text-sm font-medium text-primary hover:underline flex items-center gap-1">
                Все курсы <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {newCourses.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {newCourses.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                Пока нет курсов
              </div>
            )}
          </div>
        </section>

        <div className="knit-braid-border w-full" />

        {/* Новинки товаров */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-serif text-2xl md:text-3xl font-bold text-foreground">
                Новинки товаров
              </h2>
              <Link href="/products" className="text-sm font-medium text-primary hover:underline flex items-center gap-1">
                Все товары <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {newProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {newProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                Пока нет товаров
              </div>
            )}
          </div>
        </section>

        {/* CTA Section - вынесена в отдельный клиентский компонент */}
        <CTASection />
      </main>

      <Footer />
      <MobileNav />
    </div>
  )
}