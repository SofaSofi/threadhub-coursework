'use client'

import { useState, use } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Home, ChevronRight, ShoppingCart, Heart, Star, Truck, CreditCard, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { MobileNav } from '@/components/layout/mobile-nav'
import { ProductCard } from '@/components/cards/product-card'
import { Rating } from '@/components/ui/rating'
import { useCart } from '@/lib/cart-context'
import { useAuth } from '@/lib/auth-context'
import { products, reviews, formatPrice } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { addItem } = useCart()
  const { isAuthenticated } = useAuth()
  const [isLiked, setIsLiked] = useState(false)
  const [selectedImage, setSelectedImage] = useState(0)
  const [reviewRating, setReviewRating] = useState(0)
  const [reviewText, setReviewText] = useState('')

  const product = products.find((p) => p.id === id)

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="font-serif text-2xl font-bold mb-4">Товар не найден</h1>
            <Button onClick={() => router.push('/products')}>
              Вернуться к каталогу
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  // Generate fake gallery images (in real app would come from API)
  const galleryImages = [
    product.image,
    product.image.replace('w=400', 'w=401'),
    product.image.replace('w=400', 'w=402'),
    product.image.replace('w=400', 'w=403'),
  ]

  // Similar products (same category, exclude current)
  const similarProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4)

  // Product reviews
  const productReviews = reviews.slice(0, 3)

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      type: 'product',
    })
  }

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault()
    // In real app, would submit to API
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
            <Link href="/products" className="hover:text-primary shrink-0">
              Товары
            </Link>
            <ChevronRight className="h-4 w-4 shrink-0" />
            <span className="text-foreground truncate">{product.name}</span>
          </nav>

          {/* Product Details */}
          <div className="grid lg:grid-cols-2 gap-8 mb-12">
            {/* Gallery */}
            <div className="space-y-4">
              <div className="aspect-square bg-muted rounded-xl overflow-hidden">
                <img
                  src={galleryImages[selectedImage]}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {galleryImages.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={cn(
                      'w-20 h-20 rounded-lg overflow-hidden shrink-0 ring-2 ring-offset-2 transition-all',
                      selectedImage === i
                        ? 'ring-primary'
                        : 'ring-transparent hover:ring-muted-foreground/30'
                    )}
                  >
                    <img
                      src={img}
                      alt={`${product.name} - фото ${i + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Info */}
            <div>
              <h1 className="font-serif text-2xl md:text-3xl font-bold text-foreground mb-4">
                {product.name}
              </h1>

              {/* Rating */}
              <div className="flex items-center gap-2 mb-4">
                <Rating value={product.rating} showValue />
                <span className="text-sm text-muted-foreground">
                  ({product.reviewCount} отзывов)
                </span>
              </div>

              {/* Price */}
              <p className="text-3xl font-bold text-primary mb-6">
                {formatPrice(product.price)}
              </p>

              {/* Actions */}
              <div className="flex gap-3 mb-6">
                <Button
                  size="lg"
                  className="flex-1"
                  onClick={handleAddToCart}
                  disabled={!product.inStock}
                >
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  {product.inStock ? 'В корзину' : 'Нет в наличии'}
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => setIsLiked(!isLiked)}
                >
                  <Heart
                    className={cn(
                      'h-5 w-5',
                      isLiked && 'fill-destructive text-destructive'
                    )}
                  />
                </Button>
              </div>

              {/* Short Description */}
              <p className="text-muted-foreground mb-6 leading-relaxed">
                {product.description}
              </p>

              {/* Characteristics */}
              <div className="bg-muted/50 rounded-xl p-4 space-y-3">
                <h3 className="font-medium mb-2">Характеристики</h3>
                <div className="flex items-center gap-3 text-sm">
                  <span className="text-xl">🧶</span>
                  <span className="text-muted-foreground">Материал:</span>
                  <span className="font-medium">{product.material}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <span className="text-xl">📏</span>
                  <span className="text-muted-foreground">Размер:</span>
                  <span className="font-medium">{product.size}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <span className="text-xl">⚖️</span>
                  <span className="text-muted-foreground">Вес:</span>
                  <span className="font-medium">{product.weight}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="description" className="mb-12">
            <TabsList className="w-full justify-start border-b rounded-none bg-transparent h-auto p-0 mb-6">
              <TabsTrigger
                value="description"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2"
              >
                Описание
              </TabsTrigger>
              <TabsTrigger
                value="reviews"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2"
              >
                Отзывы ({product.reviewCount})
              </TabsTrigger>
              <TabsTrigger
                value="delivery"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2"
              >
                Доставка и оплата
              </TabsTrigger>
            </TabsList>

            <TabsContent value="description" className="mt-0">
              <div className="prose prose-sm max-w-none text-muted-foreground">
                <p className="leading-relaxed">{product.description}</p>
                <p className="leading-relaxed mt-4">
                  Все изделия создаются вручную с любовью и заботой. Каждый товар уникален и может немного отличаться от фотографии. Мы используем только качественные натуральные материалы, безопасные для здоровья.
                </p>
                <p className="leading-relaxed mt-4">
                  Уход за изделием: рекомендуется ручная стирка при температуре не выше 30°C. Сушить в расправленном виде вдали от прямых солнечных лучей.
                </p>
              </div>
            </TabsContent>

            <TabsContent value="reviews" className="mt-0">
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
                {productReviews.map((review) => (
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
            </TabsContent>

            <TabsContent value="delivery" className="mt-0">
              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-muted/30 rounded-xl p-6 text-center">
                  <Truck className="h-10 w-10 text-primary mx-auto mb-4" />
                  <h4 className="font-medium mb-2">Доставка</h4>
                  <p className="text-sm text-muted-foreground">
                    Доставка по всей России. Бесплатно при заказе от 3000₽. Срок: 3-7 дней.
                  </p>
                </div>
                <div className="bg-muted/30 rounded-xl p-6 text-center">
                  <CreditCard className="h-10 w-10 text-primary mx-auto mb-4" />
                  <h4 className="font-medium mb-2">Оплата</h4>
                  <p className="text-sm text-muted-foreground">
                    Банковской картой, онлайн-банкинг, наложенный платёж.
                  </p>
                </div>
                <div className="bg-muted/30 rounded-xl p-6 text-center">
                  <RotateCcw className="h-10 w-10 text-primary mx-auto mb-4" />
                  <h4 className="font-medium mb-2">Возврат</h4>
                  <p className="text-sm text-muted-foreground">
                    14 дней на возврат. Обмен при наличии дефектов.
                  </p>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          {/* Similar Products */}
          {similarProducts.length > 0 && (
            <section>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-6">
                Похожие товары
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {similarProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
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
