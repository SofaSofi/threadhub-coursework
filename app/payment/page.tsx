import { Home, ChevronRight, CreditCard, Wallet, Truck } from 'lucide-react'
import Link from 'next/link'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { MobileNav } from '@/components/layout/mobile-nav'

const paymentMethods = [
  {
    icon: CreditCard,
    title: 'Банковские карты',
    items: ['Visa', 'Mastercard', 'МИР'],
  },
  {
    icon: Wallet,
    title: 'Онлайн-кошельки',
    items: ['ЮKassa', 'Robokassa'],
  },
  {
    icon: Truck,
    title: 'При получении',
    items: ['Наложенный платёж'],
  },
]

export default function PaymentPage() {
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
            <span className="text-foreground">Оплата</span>
          </nav>

          <div className="max-w-3xl mx-auto">
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground text-center mb-4">
              Способы оплаты
            </h1>
            <p className="text-muted-foreground text-center mb-12">
              Мы принимаем различные способы оплаты
            </p>

            {/* Payment Methods */}
            <div className="grid md:grid-cols-3 gap-6 mb-12">
              {paymentMethods.map((method, index) => {
                const Icon = method.icon
                return (
                  <div key={index} className="bg-card rounded-xl p-6 shadow-warm text-center">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-serif text-lg font-semibold mb-3">
                      {method.title}
                    </h3>
                    <ul className="space-y-1">
                      {method.items.map((item, i) => (
                        <li key={i} className="text-sm text-muted-foreground">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              })}
            </div>

            {/* For Masters */}
            <div className="bg-muted/50 rounded-xl p-6">
              <h3 className="font-serif text-lg font-semibold mb-3">
                Для мастеров
              </h3>
              <p className="text-muted-foreground">
                Оплата подписки происходит автоматически в начале каждого периода. Вы можете изменить способ оплаты или отменить подписку в любое время в настройках личного кабинета.
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
      <MobileNav />
    </div>
  )
}
