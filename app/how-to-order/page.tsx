import { Home, ChevronRight, ShoppingCart, Package, CreditCard, CheckCircle, Clock } from 'lucide-react'
import Link from 'next/link'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { MobileNav } from '@/components/layout/mobile-nav'

const steps = [
  {
    icon: ShoppingCart,
    title: 'Выберите товар или курс',
    description: 'Просмотрите каталог товаров ручной работы или выберите интересующий вас курс по вязанию.',
  },
  {
    icon: Package,
    title: 'Добавьте в корзину',
    description: 'Нажмите кнопку «В корзину» на странице товара или курса. Вы можете добавить несколько позиций.',
  },
  {
    icon: CreditCard,
    title: 'Оформите заказ',
    description: 'Перейдите в корзину и заполните данные для доставки: ФИО, адрес, контактный телефон.',
  },
  {
    icon: CheckCircle,
    title: 'Оплатите удобным способом',
    description: 'Выберите способ оплаты: банковская карта, электронный кошелёк или оплата при получении.',
  },
  {
    icon: Clock,
    title: 'Ожидайте подтверждения',
    description: 'После оформления заказа наш администратор свяжется с вами для уточнения деталей и подтверждения.',
  },
]

export default function HowToOrderPage() {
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
            <span className="text-foreground">Как заказать</span>
          </nav>

          <div className="max-w-3xl mx-auto">
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground text-center mb-4">
              Как заказать
            </h1>
            <p className="text-muted-foreground text-center mb-12">
              Простая инструкция по оформлению заказа на ThreadHub
            </p>

            {/* Steps */}
            <div className="space-y-6">
              {steps.map((step, index) => {
                const Icon = step.icon
                return (
                  <div
                    key={index}
                    className="bg-card rounded-xl p-6 shadow-warm flex items-start gap-4"
                  >
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-primary font-bold">{index + 1}</span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Icon className="h-5 w-5 text-primary" />
                        <h3 className="font-serif text-lg font-semibold">
                          {step.title}
                        </h3>
                      </div>
                      <p className="text-muted-foreground">
                        {step.description}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Additional Info */}
            <div className="mt-12 bg-muted/50 rounded-xl p-6">
              <h3 className="font-serif text-lg font-semibold mb-3">
                Остались вопросы?
              </h3>
              <p className="text-muted-foreground mb-4">
                Если у вас возникли вопросы по оформлению заказа, вы можете связаться с нами:
              </p>
              <ul className="space-y-2 text-sm">
                <li>
                  Email: <a href="mailto:support@threadhub.ru" className="text-primary hover:underline">support@threadhub.ru</a>
                </li>
                <li>
                  Раздел: <Link href="/faq" className="text-primary hover:underline">Частые вопросы</Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      <Footer />
      <MobileNav />
    </div>
  )
}
