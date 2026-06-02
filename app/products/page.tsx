// app/products/page.tsx
'use client'

import { useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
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
import { ProductCard } from '@/components/cards/product-card'
import { categories, formatPrice } from '@/lib/mock-data'

// Расширенный тип товара с полями для сортировки и метаданными
type Product = {
  id: string
  title: string
  description: string
  price: number
  category: 'home' | 'accessories' | 'courses' // Строгая типизация категории
  image: string
  inStock: boolean
  rating?: number
  reviewCount?: number
  isNew?: boolean
  seller?: string
  createdAt?: string
}

const sortOptions = [
  { value: 'popular', label: 'По популярности' },
  { value: 'price-asc', label: 'По цене: возр.' },
  { value: 'price-desc', label: 'По цене: убыв.' },
  { value: 'rating', label: 'По рейтингу' },
  { value: 'newest', label: 'Сначала новые' },
]

const ITEMS_PER_PAGE = 6

export default function ProductsPage() {
  const searchParams = useSearchParams()
  const initialCategory = searchParams.get('category')

  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialCategory ? [initialCategory.toLowerCase()] : [] // Нормализация категории из URL
  )
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000])
  const [inStockOnly, setInStockOnly] = useState(false)
  const [sortBy, setSortBy] = useState('popular')
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('/api/products')
        const data = await res.json()
        if (data.success) {
          setProducts(data.products)
          if (data.products.length > 0) {
            const prices = data.products.map((p: Product) => p.price)
            setPriceRange([Math.min(...prices), Math.max(...prices)])
          }
        }
      } catch (error) {
        console.error('Ошибка загрузки товаров:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  const maxPrice = useMemo(() => {
    if (products.length === 0) return 10000
    return Math.max(...products.map((p) => p.price))
  }, [products])

  // Оптимизированная фильтрация с обработкой краевых случаев
  const filteredProducts = useMemo(() => {
    let result = [...products]

    // Фильтр по категориям с нормализацией регистра (case-insensitive)
    if (selectedCategories.length > 0) {
      result = result.filter((p) => 
        selectedCategories.includes(p.category?.toLowerCase())
      )
    }

    // Фильтр по диапазону цен с проверкой на валидность значения
    result = result.filter(
      (p) => typeof p.price === 'number' && p.price >= priceRange[0] && p.price <= priceRange[1]
    )

    // Фильтр по наличию
    if (inStockOnly) {
      result = result.filter((p) => p.inStock)
    }

    // Сортировка с защитой от undefined значений
    switch (sortBy) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        result.sort((a, b) => b.price - a.price)
        break
      case 'rating':
        result.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
        break
      case 'newest':
        result.sort((a, b) => {
          const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0
          const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0
          return dateB - dateA
        })
        break
      case 'popular':
      default:
        result.sort((a, b) => (b.reviewCount ?? 0) - (a.reviewCount ?? 0))
    }

    return result
  }, [products, selectedCategories, priceRange, inStockOnly, sortBy])

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE)
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  )

  const handleCategoryChange = (categoryId: string, checked: boolean) => {
    const normalizedId = categoryId.toLowerCase() // Нормализация ключа категории
    if (checked) {
      setSelectedCategories([...selectedCategories, normalizedId])
    } else {
      setSelectedCategories(selectedCategories.filter((c) => c !== normalizedId))
    }
    setCurrentPage(1) // Сброс на первую страницу при изменении фильтров
  }

  const resetFilters = () => {
    setSelectedCategories([])
    setPriceRange([0, maxPrice])
    setInStockOnly(false)
    setCurrentPage(1)
  }

  const FiltersContent = () => (
    <div className="space-y-6">
      <div>
        <h4 className="font-medium mb-3">Категория</h4>
        <div className="space-y-2">
          {categories.map((category) => (
            <label
              key={category.id}
              className="flex items-center gap-2 cursor-pointer"
            >
              <Checkbox
                checked={selectedCategories.includes(category.id.toLowerCase())}
                onCheckedChange={(checked) =>
                  handleCategoryChange(category.id, checked as boolean)
                }
              />
              <span className="text-sm">{category.name}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-medium mb-3">Цена</h4>
        <Slider
          value={priceRange}
          onValueChange={(value) => {
            setPriceRange(value as [number, number])
            setCurrentPage(1)
          }}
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
        <label className="flex items-center gap-2 cursor-pointer">
          <Checkbox
            checked={inStockOnly}
            onCheckedChange={(checked) => {
              setInStockOnly(checked as boolean)
              setCurrentPage(1)
            }}
          />
          <span className="text-sm">Только в наличии</span>
        </label>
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
            <p className="text-muted-foreground">Загрузка товаров...</p>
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
            <span className="text-foreground">Товары</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="font-serif text-3xl font-bold text-foreground mb-1">
                Готовые изделия
              </h1>
              <p className="text-muted-foreground">
                Найдено: {filteredProducts.length} товаров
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
              {(selectedCategories.length > 0 || inStockOnly) && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {selectedCategories.map((catId) => {
                    const cat = categories.find((c) => c.id.toLowerCase() === catId)
                    return cat ? (
                      <Button
                        key={catId}
                        variant="secondary"
                        size="sm"
                        onClick={() => handleCategoryChange(catId, false)}
                      >
                        {cat.name}
                        <X className="ml-1 h-3 w-3" />
                      </Button>
                    ) : null
                  })}
                  {inStockOnly && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setInStockOnly(false)}
                    >
                      В наличии
                      <X className="ml-1 h-3 w-3" />
                    </Button>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {filteredProducts.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-muted-foreground mb-4">
                    Товары не найдены
                  </p>
                  <Button onClick={resetFilters} variant="outline">
                    Сбросить фильтры
                  </Button>
                </div>
              )}

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    Назад
                  </Button>
                  {[...Array(totalPages)].map((_, i) => (
                    <Button
                      key={i}
                      variant={currentPage === i + 1 ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setCurrentPage(i + 1)}
                      className="w-10"
                    >
                      {i + 1}
                    </Button>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    disabled={currentPage === totalPages}
                  >
                    Вперёд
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