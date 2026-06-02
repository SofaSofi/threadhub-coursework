import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#FFFBF5]">
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        <Link href="/register" className="inline-flex items-center gap-2 text-[#7D6B5D] hover:text-[#8B6F47] mb-6 transition-colors">
          <ArrowLeft className="h-4 w-4" /> Назад к регистрации
        </Link>
        
        <h1 className="font-serif text-3xl font-bold text-[#3D3229] mb-6">Условия использования ThreadHub</h1>
        
        <div className="prose text-[#5A4535] space-y-4 leading-relaxed">
          <p>Настоящие Условия использования регулируют порядок доступа и использования платформы ThreadHub. Регистрируясь на платформе, вы принимаете данные условия в полном объёме.</p>
          
          <h2 className="font-serif text-xl font-semibold text-[#3D3229] mt-8">1. Общие положения</h2>
          <p>ThreadHub предоставляет мастерам возможность размещать курсы и товары, а покупателям — приобретать их. Платформа является информационной площадкой и не выступает стороной сделки.</p>
          
          <h2 className="font-serif text-xl font-semibold text-[#3D3229] mt-6">2. Права и обязанности пользователей</h2>
          <p>Мастера гарантируют авторство размещаемых материалов и несут ответственность за качество товаров. Покупатели обязуются предоставлять достоверные данные при оформлении заказов.</p>
          
          <h2 className="font-serif text-xl font-semibold text-[#3D3229] mt-6">3. Ответственность платформы</h2>
          <p>ThreadHub не гарантирует бесперебойную работу сервиса, но прилагает все усилия для обеспечения стабильности и безопасности данных. Все споры решаются в досудебном порядке.</p>
          
          <p className="text-sm text-[#7D6B5D] mt-8 pt-4 border-t border-[#E8D5C4]">
            Последнее обновление: май 2026 г. | <Link href="/" className="underline hover:text-[#8B6F47]">Вернуться на главную</Link>
          </p>
        </div>
      </div>
    </div>
  )
}