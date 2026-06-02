import { Home, ChevronRight, Truck, Package, MapPin } from 'lucide-react'
import Link from 'next/link'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { MobileNav } from '@/components/layout/mobile-nav'

export default function DeliveryPage() {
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
            <span className="text-foreground">Доставка</span>
          </nav>

          <div className="max-w-3xl mx-auto">
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground text-center mb-4">
              Доставка
            </h1>
            <p className="text-muted-foreground text-center mb-12">
              Информация о доставке заказов
            </p>

            {/* Main Info */}
            <div className="bg-card rounded-xl p-8 shadow-warm mb-8">
              <div className="flex items-start gap-4 mb-6">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Truck className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h2 className="font-serif text-xl font-semibold mb-3">
                    Как происходит доставка
                  </h2>
                  <p className="text-muted-foreground leading-relaxed">
                    После оформления заказа наш администратор свяжется с вами для уточнения деталей доставки. Мы обсудим удобный способ и сроки отправки вашего заказа.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 mb-6">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Package className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h2 className="font-serif text-xl font-semibold mb-3">
                    Отслеживание заказа
                  </h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Отслеживание заказа доступно в личном кабинете в разделе «Мои заказы». Там вы сможете видеть текущий статус и информацию о доставке.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <MapPin className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h2 className="font-serif text-xl font-semibold mb-3">
                    Способы доставки
                  </h2>
                  <ul className="text-muted-foreground space-y-2">
                    <li>Почта России</li>
                    <li>СДЭК</li>
                    <li>Boxberry</li>
                    <li>Самовывоз (по договорённости с мастером)</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Note */}
            <div className="bg-muted/50 rounded-xl p-6">
              <p className="text-sm text-muted-foreground">
                <strong>Обратите внимание:</strong> сроки и стоимость доставки зависят от выбранного способа и региона. Точную информацию вы получите от администратора после оформления заказа.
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
