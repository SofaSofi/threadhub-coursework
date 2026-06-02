import { Home, ChevronRight, Star, TrendingUp, Users, Shield } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { MobileNav } from '@/components/layout/mobile-nav'

const benefits = [
  {
    icon: TrendingUp,
    title: 'Продавайте свои изделия',
    description: 'Размещайте товары ручной работы и находите покупателей по всей стране',
  },
  {
    icon: Users,
    title: 'Делитесь знаниями',
    description: 'Создавайте курсы и обучайте других мастеров своему ремеслу',
  },
  {
    icon: Star,
    title: 'Развивайте личный бренд',
    description: 'Получайте отзывы, набирайте подписчиков и становитесь топ-мастером',
  },
  {
    icon: Shield,
    title: 'Безопасные сделки',
    description: 'Мы гарантируем защиту ваших товаров и честные расчёты',
  },
]

export default function ForCreatorsPage() {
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
            <span className="text-foreground">Для мастеров</span>
          </nav>

          {/* Hero */}
          <section className="max-w-3xl mx-auto text-center mb-16">
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-6">
              Присоединяйтесь к сообществу мастеров
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              ThreadHub — это платформа, где мастера вязания могут продавать свои изделия, создавать курсы и находить единомышленников.
            </p>
            <Link href="/partnership">
              <Button size="lg">
                Выбрать подписку
              </Button>
            </Link>
          </section>

          {/* Benefits */}
          <section className="mb-16">
            <h2 className="font-serif text-2xl font-bold text-foreground text-center mb-8">
              Преимущества работы с нами
            </h2>
            <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {benefits.map((benefit, index) => {
                const Icon = benefit.icon
                return (
                  <div key={index} className="bg-card rounded-xl p-6 shadow-warm flex gap-4">
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-serif text-lg font-semibold mb-2">
                        {benefit.title}
                      </h3>
                      <p className="text-muted-foreground">
                        {benefit.description}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* How it works */}
          <section className="max-w-3xl mx-auto mb-16">
            <h2 className="font-serif text-2xl font-bold text-foreground text-center mb-8">
              Как начать?
            </h2>
            <div className="space-y-4">
              {[
                'Зарегистрируйтесь на платформе',
                'Выберите подходящую подписку',
                'Заполните профиль мастера',
                'Добавьте свои товары или курсы',
                'Начните получать заказы!',
              ].map((step, index) => (
                <div key={index} className="flex items-center gap-4 bg-card rounded-xl p-4 shadow-warm">
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
                    {index + 1}
                  </div>
                  <span className="font-medium">{step}</span>
                </div>
              ))}
            </div>
          </section>

          {/* CTA */}
          <section className="bg-primary/10 rounded-2xl p-8 text-center max-w-3xl mx-auto">
            <h2 className="font-serif text-2xl font-bold mb-4">
              Готовы начать?
            </h2>
            <p className="text-muted-foreground mb-6">
              Попробуйте бесплатную подписку и разместите свой первый товар или курс
            </p>
            <Link href="/register">
              <Button size="lg">
                Зарегистрироваться
              </Button>
            </Link>
          </section>
        </div>
      </main>

      <Footer />
      <MobileNav />
    </div>
  )
}
