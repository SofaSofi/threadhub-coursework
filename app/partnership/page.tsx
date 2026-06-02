'use client'

import { Home, ChevronRight, Check } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { MobileNav } from '@/components/layout/mobile-nav'
import { useAuth } from '@/lib/auth-context'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

const subscriptionPlans = [
  {
    id: 'trial',
    name: 'Пробная',
    price: 0,
    period: '1 месяц',
    description: 'Размещение 1 товара или 1 курса',
    features: ['1 товар или 1 курс', 'Базовая статистика', 'Поддержка по email'],
    isPopular: false,
    badge: 'Бесплатно',
  },
  {
    id: 'month',
    name: 'Месячная',
    price: 990,
    period: 'месяц',
    description: 'Безлимитное размещение на 1 месяц',
    features: ['Безлимитные товары и курсы', 'Расширенная статистика', 'Приоритетная поддержка', 'Продвижение в каталоге'],
    isPopular: false,
  },
  {
    id: '3months',
    name: '3 месяца',
    price: 2490,
    originalPrice: 2970,
    period: '3 месяца',
    description: 'Экономия 16%',
    features: ['Всё из месячной подписки', 'Скидка 16%'],
    isPopular: true,
    badge: 'Популярный',
  },
  {
    id: '6months',
    name: '6 месяцев',
    price: 4490,
    originalPrice: 5940,
    period: '6 месяцев',
    description: 'Экономия 24%',
    features: ['Всё из месячной подписки', 'Скидка 24%'],
    isPopular: false,
  },
  {
    id: 'year',
    name: '1 год',
    price: 7990,
    originalPrice: 11880,
    period: 'год',
    description: 'Экономия 33%',
    features: ['Всё из месячной подписки', 'Скидка 33%', 'VIP-значок мастера'],
    isPopular: false,
  },
  {
    id: '2years',
    name: '2 года',
    price: 13990,
    originalPrice: 23760,
    period: '2 года',
    description: 'Максимальная экономия 41%',
    features: ['Всё из месячной подписки', 'Скидка 41%', 'VIP-значок мастера', 'Персональный менеджер'],
    isPopular: false,
    badge: 'Лучшая цена',
  },
]

function formatPrice(price: number) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
  }).format(price)
}

export default function PartnershipPage() {
  const router = useRouter()
  const { isAuthenticated, user } = useAuth()

  // Обработка выбора подписки
  const handleSelectPlan = (planId: string) => {
    if (!isAuthenticated || !user) {
      // Гость → редирект на регистрацию с возвратом на эту страницу
      router.push(`/register?redirect=/partnership&plan=${planId}`)
      toast.info('Сначала создайте аккаунт, чтобы оформить подписку')
      return
    }

    // Авторизован → переход на оплату (или активацию пробной)
    if (planId === 'trial') {
      toast.success('Пробная подписка активирована! 🎉')
      // Здесь можно сразу вызвать API активации
      router.push('/profile?tab=products')
    } else {
      toast.info('Переход к оплате...')
      router.push(`/checkout/subscription?plan=${planId}`)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 pb-20 md:pb-0">
        <div className="container mx-auto px-4 py-6">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
            <Link href="/" className="hover:text-primary flex items-center gap-1">
              <Home className="h-4 w-4" /> Главная
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-foreground">Партнёрство</span>
          </nav>

          <div className="max-w-5xl mx-auto">
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground text-center mb-4">
              Станьте продавцом на ThreadHub!
            </h1>
            <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
              Размещайте свои изделия и курсы на нашей платформе. Выберите подписку, которая подходит именно вам.
            </p>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {subscriptionPlans.map((plan) => (
                <div
                  key={plan.id}
                  className={cn(
                    'bg-card rounded-xl p-6 shadow-warm relative flex flex-col', // ✅ flex flex-col
                    plan.isPopular && 'ring-2 ring-primary'
                  )}
                >
                  {plan.badge && (
                    <Badge
                      className={cn(
                        'absolute -top-3 left-1/2 -translate-x-1/2',
                        plan.isPopular ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'
                      )}
                    >
                      {plan.badge}
                    </Badge>
                  )}
                  
                  <div className="mb-4">
                    <h3 className="font-serif text-xl font-semibold mb-2 text-center">{plan.name}</h3>
                    <p className="text-sm text-muted-foreground text-center">{plan.description}</p>
                  </div>
                  
                  <div className="text-center mb-6">
                    {plan.originalPrice && (
                      <span className="text-sm text-muted-foreground line-through mr-2">
                        {formatPrice(plan.originalPrice)}
                      </span>
                    )}
                    <span className="text-3xl font-bold text-primary">
                      {plan.price === 0 ? 'Бесплатно' : formatPrice(plan.price)}
                    </span>
                    {plan.price > 0 && (
                      <span className="text-sm text-muted-foreground"> / {plan.period}</span>
                    )}
                  </div>

                  {/* ✅ flex-1 растягивает список, прижимая кнопку вниз */}
                  <ul className="space-y-2 mb-6 flex-1">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <Check className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {/* ✅ mt-auto фиксирует кнопку внизу карточки */}
                  <Button
                    className="w-full mt-auto"
                    variant={plan.isPopular ? 'default' : 'outline'}
                    onClick={() => handleSelectPlan(plan.id)}
                  >
                    {plan.price === 0 ? 'Попробовать' : 'Выбрать'}
                  </Button>
                </div>
              ))}
            </div>

            <div className="mt-12 bg-muted/50 rounded-xl p-6 text-center">
              <h3 className="font-serif text-lg font-semibold mb-2">Остались вопросы?</h3>
              <p className="text-muted-foreground mb-4">
                Свяжитесь с нами, и мы поможем выбрать оптимальный тариф
              </p>
              <a href="mailto:support@threadhub.ru" className="text-primary hover:underline">
                support@threadhub.ru
              </a>
            </div>
          </div>
        </div>
      </main>

      <Footer />
      <MobileNav />
    </div>
  )
}