'use client'

import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Search, Package, BookOpen, ArrowLeft } from 'lucide-react'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'

export default function SearchPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [results, setResults] = useState({ products: [], courses: [] })
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    const q = searchParams.get('q')
    if (q) {
      setQuery(q)
      setSearchTerm(q)
      performSearch(q)
    }
  }, [searchParams])

  const performSearch = async (searchQuery) => {
    if (!searchQuery || searchQuery.length < 2) return
    
    setLoading(true)
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`)
      const data = await response.json()
      if (data.success) {
        setResults({ products: data.products, courses: data.courses })
      }
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchTerm.length >= 2) {
      router.push(`/search?q=${encodeURIComponent(searchTerm)}`)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pb-20 md:pb-0">
        <div className="container mx-auto px-4 py-8">
          {/* Кнопка назад */}
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-[#7D6B5D] hover:text-[#8B6F47] mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Назад
          </button>

          {/* Заголовок и поиск */}
          <div className="max-w-2xl mx-auto mb-8">
            <h1 className="font-serif text-3xl font-bold text-[#3D3229] mb-6 text-center">
              Поиск
            </h1>
            
            <form onSubmit={handleSearch} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7D6B5D]" />
                <Input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Поиск товаров и курсов..."
                  className="pl-10 border-[#E8D5C4] focus:border-[#8B6F47] h-12"
                />
              </div>
              <Button 
                type="submit" 
                className="bg-[#8B6F47] hover:bg-[#7a613f] px-6"
                disabled={searchTerm.length < 2}
              >
                Найти
              </Button>
            </form>
          </div>

          {/* Результаты */}
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-pulse text-[#7D6B5D]">Поиск...</div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto space-y-8">
              {/* Товары */}
              {results.products.length > 0 && (
                <section>
                  <h2 className="font-serif text-xl font-bold text-[#3D3229] mb-4 flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Товары ({results.products.length})
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {results.products.map((product) => (
                      <Link 
                        key={product._id || product.id} 
                        href={`/product/${product._id || product.id}`}
                        className="bg-[#FFFBF5] rounded-xl p-4 shadow-sm border border-[#E8D5C4] hover:shadow-md transition-shadow"
                      >
                        <img 
                          src={product.image || 'https://placehold.co/400x300/E8D5C4/8B6F47?text=Нет+фото'} 
                          alt={product.title}
                          className="w-full h-40 object-cover rounded-lg mb-3 bg-[#E8D5C4]/20"
                        />
                        <h3 className="font-medium text-[#3D3229] mb-2 line-clamp-2">
                          {product.title}
                        </h3>
                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className="text-xs border-[#E8D5C4]">
                            {product.category}
                          </Badge>
                          <span className="font-bold text-[#8B6F47]">
                            {product.price} ₽
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              {/* Курсы */}
              {results.courses.length > 0 && (
                <section>
                  <h2 className="font-serif text-xl font-bold text-[#3D3229] mb-4 flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    Курсы ({results.courses.length})
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {results.courses.map((course) => (
                      <Link 
                        key={course._id || course.id} 
                        href={`/course/${course._id || course.id}`}
                        className="bg-[#FFFBF5] rounded-xl overflow-hidden shadow-sm border border-[#E8D5C4] hover:shadow-md transition-shadow"
                      >
                        <div className="aspect-video bg-[#E8D5C4]/20">
                          <img 
                            src={course.image || '/course-placeholder.jpg'} 
                            alt={course.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-4">
                          <h3 className="font-medium text-[#3D3229] mb-2 line-clamp-2">
                            {course.title}
                          </h3>
                          <div className="flex items-center justify-between text-sm text-[#7D6B5D]">
                            <span>
                              {course.level === 'beginner' && 'Начинающий'}
                              {course.level === 'intermediate' && 'Средний'}
                              {course.level === 'advanced' && 'Продвинутый'}
                            </span>
                            <span className="font-bold text-[#8B6F47]">
                              {course.price} ₽
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              {/* Нет результатов */}
{results.products.length === 0 && results.courses.length === 0 && query && (
  <div className="text-center py-16 px-4">
    {/* Иконка */}
    <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-[#E8D5C4]/30 flex items-center justify-center">
      <Search className="h-10 w-10 text-[#7D6B5D]" />
    </div>
    
    {/* Заголовок */}
    <h3 className="font-serif text-xl font-bold text-[#3D3229] mb-3">
      К сожалению, ничего не найдено
    </h3>
    
    {/* Сообщение */}
    <p className="text-[#7D6B5D] text-lg mb-2">
      По запросу <span className="font-medium text-[#3D3229]">"{query}"</span>
    </p>
    
    {/* Советы */}
    <div className="max-w-md mx-auto mt-6 p-4 bg-[#FFFBF5] rounded-lg border border-[#E8D5C4]">
      <p className="text-sm text-[#7D6B5D] mb-3">Попробуйте:</p>
      <ul className="text-sm text-[#7D6B5D] space-y-2 text-left">
        <li className="flex items-start gap-2">
          <span className="text-[#8B6F47] font-medium">•</span>
          Проверить правильность написания
        </li>
        <li className="flex items-start gap-2">
          <span className="text-[#8B6F47] font-medium">•</span>
          Использовать более общие слова (например, "шарф" вместо "шерстяной шарф синий")
        </li>
        <li className="flex items-start gap-2">
          <span className="text-[#8B6F47] font-medium">•</span>
          Посмотреть <Link href="/products" className="text-[#8B6F47] hover:underline">все товары</Link> или <Link href="/courses" className="text-[#8B6F47] hover:underline">все курсы</Link>
        </li>
      </ul>
    </div>
    
    {/* Кнопка сброса */}
    <Button 
      variant="outline" 
      className="mt-6 border-[#E8D5C4] hover:bg-[#E8D5C4]/30"
      onClick={() => router.push('/')}
    >
      Вернуться на главную
    </Button>
  </div>
)}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}