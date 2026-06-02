import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#FFFBF5]">
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        <Link href="/register" className="inline-flex items-center gap-2 text-[#7D6B5D] hover:text-[#8B6F47] mb-6 transition-colors">
          <ArrowLeft className="h-4 w-4" /> Назад к регистрации
        </Link>
        
        <h1 className="font-serif text-3xl font-bold text-[#3D3229] mb-6">Политика конфиденциальности</h1>
        
        <div className="prose text-[#5A4535] space-y-4 leading-relaxed">
          <p>ThreadHub уважает вашу конфиденциальность и обязуется защищать персональные данные, собираемые в процессе использования платформы.</p>
          
          <h2 className="font-serif text-xl font-semibold text-[#3D3229] mt-8">1. Сбор данных</h2>
          <p>При регистрации мы запрашиваем имя, email и город. При оплате обрабатываются только платёжные реквизиты через защищённые шлюзы. Мы не храним данные банковских карт.</p>
          
          <h2 className="font-serif text-xl font-semibold text-[#3D3229] mt-6">2. Использование данных</h2>
          <p>Данные используются исключительно для обработки заказов, улучшения сервиса и персонализации рекомендаций. Мы не передаём информацию третьим лицам без вашего согласия.</p>
          
          <h2 className="font-serif text-xl font-semibold text-[#3D3229] mt-6">3. Безопасность</h2>
          <p>Мы применяем современные методы шифрования (SSL/TLS) и контроля доступа. Вы можете в любой момент запросить удаление своих данных, написав в поддержку.</p>
          
          <p className="text-sm text-[#7D6B5D] mt-8 pt-4 border-t border-[#E8D5C4]">
            Последнее обновление: май 2026 г. | <Link href="/" className="underline hover:text-[#8B6F47]">Вернуться на главную</Link>
          </p>
        </div>
      </div>
    </div>
  )
}