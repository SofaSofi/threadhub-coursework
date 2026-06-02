'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { MobileNav } from '@/components/layout/mobile-nav'
import { formatPrice } from '@/lib/mock-data'
import { ReviewsList } from '@/components/reviews/reviews-list'

type Product = {
  id: string
  title: string
  description: string
  price: number
  category: string
  image: string
  inStock: boolean
}

export default function ProductPage() {
  const params = useParams()
  const router = useRouter()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const resolvedParams = await params
        const productId = resolvedParams?.id as string
        
        if (!productId) {
          router.push('/products')
          return
        }
        
        const res = await fetch(`/api/products/${productId}`)
        if (res.ok) {
          const data = await res.json()
          setProduct(data.product)
        } else {
          router.push('/products')
        }
      } catch (error) {
        console.error('Ошибка загрузки товара:', error)
        router.push('/products')
      } finally {
        setLoading(false)
      }
    }
    
    fetchProduct()
  }, [params, router])

  const addToCart = (product: Product) => {
    const cart = JSON.parse(localStorage.getItem('threadhub-cart') || '[]')
    const existing = cart.find((item: any) => item.id === product.id)
    
    if (existing) {
      existing.quantity += 1
    } else {
      cart.push({ ...product, quantity: 1 })
    }
    
    localStorage.setItem('threadhub-cart', JSON.stringify(cart))
    
    // Показываем простое уведомление
    alert(`${product.title} добавлен в корзину!`)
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

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-lg text-muted-foreground mb-4">Товар не найден</p>
            <Link href="/products"><Button variant="outline">Вернуться в каталог</Button></Link>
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
          <Link href="/products" className="inline-flex items-center gap-2 text-sm text-muted-foreground mb-6">
            <ArrowLeft className="h-4 w-4" /> Назад в каталог
          </Link>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-[#FFFBF5] rounded-xl overflow-hidden border border-[#E8D5C4]">
              <img 
                src={product.image || 'https://placehold.co/400x300/E8D5C4/8B6F47?text=Нет+фото'} 
                alt={product.title} 
                className="w-full h-full object-cover aspect-square" 
              />
            </div>
            <div className="space-y-6">
              <div>
                <Badge variant="outline" className="mb-3">{product.category}</Badge>
                <h1 className="font-serif text-3xl font-bold text-[#3D3229] mb-2">{product.title}</h1>
                <p className="text-2xl font-bold text-[#8B6F47]">{formatPrice(product.price)}</p>
              </div>
              <div>
                <h3 className="font-medium mb-2">Описание</h3>
                <p className="text-[#7D6B5D] leading-relaxed">{product.description}</p>
              </div>
              <Badge className={product.inStock ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                {product.inStock ? 'В наличии' : 'Нет в наличии'}
              </Badge>
              
              
              <Button 
                className="w-full bg-[#8B6F47] hover:bg-[#7a613f]" 
                disabled={!product.inStock}
                onClick={() => addToCart(product)}
              >
                <ShoppingBag className="h-4 w-4 mr-2" />
                {product.inStock ? 'Добавить в корзину' : 'Нет в наличии'}
              </Button>
              
            </div>
          </div>

          {/* БЛОК ОТЗЫВОВ ДЛЯ ТОВАРА */}
          <div className="mt-12">
            <ReviewsList itemId={product.id} type="product" />
          </div>
        </div>
      </main>
      <Footer /><MobileNav />
    </div>
  )
}