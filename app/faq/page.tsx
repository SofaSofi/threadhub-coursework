import { Home, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { MobileNav } from '@/components/layout/mobile-nav'

const faqItems = [
  {
    question: 'Как оформить заказ?',
    answer: 'Выберите понравившийся товар или курс, добавьте его в корзину, заполните данные для доставки и выберите способ оплаты. После оформления заказа наш администратор свяжется с вами для подтверждения.',
  },
  {
    question: 'Какие способы оплаты доступны?',
    answer: 'Мы принимаем банковские карты (Visa, Mastercard, МИР), онлайн-кошельки (ЮKassa, Robokassa), а также оплату при получении (наложенный платёж).',
  },
  {
    question: 'Как долго ждать доставку?',
    answer: 'Сроки доставки зависят от выбранного способа и вашего региона. После оформления заказа администратор сообщит вам точные сроки. Обычно доставка занимает от 3 до 14 дней.',
  },
  {
    question: 'Можно ли вернуть товар?',
    answer: 'Да, вы можете вернуть товар в течение 14 дней с момента получения. Товар должен сохранить товарный вид. Для оформления возврата заполните форму на странице «Возврат».',
  },
  {
    question: 'Как стать продавцом на ThreadHub?',
    answer: 'Зарегистрируйтесь на платформе и выберите подписку для мастеров. Доступны различные тарифы: от пробной бесплатной подписки до годовых планов со скидками.',
  },
  {
    question: 'Можно ли скачать курс?',
    answer: 'Курсы доступны только для онлайн-просмотра в личном кабинете. Скачивание видеоматериалов не предусмотрено для защиты авторских прав.',
  },
  {
    question: 'Как отслеживать заказ?',
    answer: 'Статус заказа отображается в личном кабинете в разделе «Мои заказы». Там вы увидите все этапы: обработка, оплачен, отправлен, доставлен.',
  },
  {
    question: 'Что делать, если товар пришёл повреждённым?',
    answer: 'Свяжитесь с нами по email support@threadhub.ru, приложите фото повреждений. Мы поможем решить проблему: заменим товар или вернём деньги.',
  },
]

export default function FAQPage() {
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
            <span className="text-foreground">Частые вопросы</span>
          </nav>

          <div className="max-w-3xl mx-auto">
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground text-center mb-4">
              Частые вопросы
            </h1>
            <p className="text-muted-foreground text-center mb-12">
              Ответы на популярные вопросы о работе платформы
            </p>

            <Accordion type="single" collapsible className="space-y-4">
              {faqItems.map((item, index) => (
                <AccordionItem
                  key={index}
                  value={`item-${index}`}
                  className="bg-card rounded-xl px-6 shadow-warm border-none"
                >
                  <AccordionTrigger className="text-left font-medium hover:no-underline">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>

            {/* Contact */}
            <div className="mt-12 bg-muted/50 rounded-xl p-6 text-center">
              <h3 className="font-serif text-lg font-semibold mb-2">
                Не нашли ответ?
              </h3>
              <p className="text-muted-foreground mb-4">
                Свяжитесь с нами, и мы обязательно поможем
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
