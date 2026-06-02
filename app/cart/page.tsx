'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Home, ChevronRight, Minus, Plus, X, ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { MobileNav } from '@/components/layout/mobile-nav'
import { EmptyState, YarnBasketIcon } from '@/components/ui/empty-state'
import { useCart } from '@/lib/cart-context'
import { useAuth } from '@/lib/auth-context'
import { formatPrice } from '@/lib/mock-data'

export default function CartPage() {
  const router = useRouter()
  const { items, updateQuantity, removeItem, totalPrice, isLoaded, clearCart } = useCart()
  const { isAuthenticated, user } = useAuth()
  const [isProcessing, setIsProcessing] = useState(false)

  // Оформление заказа
  const handleCheckout = async () => {
    if (!isAuthenticated) {
      router.push('/login?redirect=/cart')
      return
    }

    setIsProcessing(true)
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id || `guest-${Date.now()}`,
          userName: user?.name || 'Гость',
          userEmail: user?.email || '',
          items: items.map(item => ({
            itemId: item.id,
            type: item.type,
            name: item.name,
            price: item.price,
            image: item.image,
            quantity: item.quantity,
          })),
          total: totalPrice,
        }),
      })

      const data = await response.json()
      
      if (data.success) {
        clearCart()
        router.push('/profile?tab=orders')
      } else {
        alert('Ошибка: ' + (data.error || 'Не удалось оформить заказ'))
      }
    } catch (error) {
      console.error('Checkout error:', error)
      alert('Произошла ошибка при оформлении заказа')
    } finally {
      setIsProcessing(false)
    }
  }

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Загрузка...</div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 pb-20 md:pb-0">
        <div className="container mx-auto px-4 py-6">
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
            <Link href="/" className="hover:text-primary flex items-center gap-1">
              <Home className="h-4 w-4" />
              Главная
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-foreground">Корзина</span>
          </nav>

          <h1 className="font-serif text-3xl font-bold text-foreground mb-8">
            Корзина
          </h1>

          {items.length === 0 ? (
            <EmptyState
              icon={YarnBasketIcon}
              title="Ваша корзинка пуста"
              description="Добавьте туда что-нибудь уютное!"
              action={{
                label: 'Перейти в каталог',
                href: '/products',
              }}
              className="py-16"
            />
          ) : (
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Cart Items */}
              <div className="lg:col-span-2">
                <div className="bg-card rounded-xl shadow-warm overflow-hidden">
                  {/* Header */}
                  <div className="hidden md:grid grid-cols-12 gap-4 p-4 bg-muted/50 text-sm font-medium text-muted-foreground">
                    <div className="col-span-6">Товар</div>
                    <div className="col-span-2 text-center">Цена</div>
                    <div className="col-span-2 text-center">Количество</div>
                    <div className="col-span-2 text-right">Итого</div>
                  </div>

                  {/* Items */}
                  <div className="divide-y divide-border">
                    {items.map((item) => (
                      <div key={`${item.type}-${item.id}`} className="p-4">
                        <div className="grid grid-cols-12 gap-4 items-center">
                          {/* Product Info */}
                          <div className="col-span-12 md:col-span-6 flex items-center gap-4">
                            <img
                              src={item.image || 'https://placehold.co/400x300/E8D5C4/8B6F47?text=Нет+фото'}
                              alt={item.name}
                              className="h-20 w-20 rounded-lg object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <Link
                                // ✅ ИСПРАВЛЕНО: /courses/ вместо /course/
                                href={item.type === 'course' ? `/courses/${item.id}` : `/products/${item.id}`}
                                className="font-medium text-foreground hover:text-primary line-clamp-2"
                              >
                                {item.name}
                              </Link>
                              <p className="text-sm text-muted-foreground">
                                {item.type === 'course' ? 'Курс' : 'Товар'}
                              </p>
                              {/* Mobile Price */}
                              <p className="md:hidden text-primary font-medium mt-1">
                                {formatPrice(item.price)}
                              </p>
                            </div>
                          </div>

                          {/* Price */}
                          <div className="hidden md:block col-span-2 text-center">
                            <span className="font-medium">{formatPrice(item.price)}</span>
                          </div>

                          {/* Quantity */}
                          <div className="col-span-8 md:col-span-2 flex items-center justify-start md:justify-center">
                            {item.type === 'course' ? (
                              <span className="text-sm text-muted-foreground">1</span>
                            ) : (
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                >
                                  <Minus className="h-4 w-4" />
                                </Button>
                                <span className="w-8 text-center font-medium">
                                  {item.quantity}
                                </span>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                >
                                  <Plus className="h-4 w-4" />
                                </Button>
                              </div>
                            )}
                          </div>

                          {/* Total & Remove */}
                          <div className="col-span-4 md:col-span-2 flex items-center justify-end gap-3">
                            <span className="font-bold text-primary">
                              {formatPrice(item.price * item.quantity)}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                              onClick={() => removeItem(item.id)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <div className="sticky top-24 bg-card rounded-xl p-6 shadow-warm-lg">
                  <h2 className="font-serif text-xl font-bold mb-4">Итого</h2>

                  <div className="space-y-3 mb-6">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        Товаров: {items.reduce((sum, item) => sum + item.quantity, 0)}
                      </span>
                      <span>{formatPrice(totalPrice)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Доставка</span>
                      <span className="text-green-600">Бесплатно</span>
                    </div>
                  </div>

                  <div className="border-t border-border pt-4 mb-6">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">К оплате</span>
                      <span className="text-2xl font-bold text-primary">
                        {formatPrice(totalPrice)}
                      </span>
                    </div>
                  </div>

                  {/* ✅ Кнопка с обработкой оформления */}
                  <Button 
                    size="lg" 
                    className="w-full"
                    onClick={handleCheckout}
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <>
                        <span className="animate-spin mr-2">⏳</span>
                        Обработка...
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="mr-2 h-5 w-5" />
                        Оформить заказ
                      </>
                    )}
                  </Button>

                  <Link href="/products">
                    <Button variant="ghost" className="w-full mt-3">
                      Продолжить покупки
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
      <MobileNav />
    </div>
  )
}