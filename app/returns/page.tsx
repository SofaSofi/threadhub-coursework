import { Home, ChevronRight, RotateCcw, FileText, Camera, Send } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { MobileNav } from '@/components/layout/mobile-nav'

const returnSteps = [
  {
    icon: FileText,
    title: 'Заполните форму возврата',
    description: 'Укажите номер заказа и причину возврата',
  },
  {
    icon: Camera,
    title: 'Приложите фото товара',
    description: 'Сфотографируйте товар и прикрепите к заявке',
  },
  {
    icon: Send,
    title: 'Отправьте товар',
    description: 'Укажите адрес для отправки и отправьте товар',
  },
]

export default function ReturnsPage() {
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
            <span className="text-foreground">Возврат</span>
          </nav>

          <div className="max-w-3xl mx-auto">
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground text-center mb-4">
              Возврат товара
            </h1>
            <p className="text-muted-foreground text-center mb-12">
              Информация о возврате товаров
            </p>

            {/* Main Info */}
            <div className="bg-card rounded-xl p-8 shadow-warm mb-8">
              <div className="flex items-start gap-4 mb-6">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <RotateCcw className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h2 className="font-serif text-xl font-semibold mb-3">
                    Условия возврата
                  </h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Если товар не подошёл, вы можете оформить возврат в течение 14 дней с момента получения. Товар должен сохранить товарный вид и не иметь следов использования.
                  </p>
                </div>
              </div>

              {/* Steps */}
              <h3 className="font-serif text-lg font-semibold mb-4">
                Как оформить возврат
              </h3>
              <div className="space-y-4 mb-6">
                {returnSteps.map((step, index) => {
                  const Icon = step.icon
                  return (
                    <div key={index} className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-bold text-muted-foreground">
                        {index + 1}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <Icon className="h-4 w-4 text-primary" />
                          <span className="font-medium">{step.title}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{step.description}</p>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* CTA */}
              <Link href="/return-form">
                <Button size="lg" className="w-full">
                  Заполнить форму возврата
                </Button>
              </Link>
            </div>

            {/* Note */}
            <div className="bg-muted/50 rounded-xl p-6">
              <h3 className="font-semibold mb-2">Важно знать:</h3>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>Возврат средств осуществляется в течение 10 рабочих дней после получения товара</li>
                <li>Расходы на обратную доставку оплачивает покупатель, если товар надлежащего качества</li>
                <li>Курсы возврату не подлежат после начала просмотра</li>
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
