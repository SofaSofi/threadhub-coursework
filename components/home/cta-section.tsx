'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth-context'

export function CTASection() {
  const { isAuthenticated } = useAuth()

  return (
    <section className="py-16 bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 text-center">
        <h2 className="font-serif text-2xl md:text-3xl font-bold mb-4">
          {isAuthenticated ? 'Продолжай творить с нами!' : 'Начните свой творческий путь сегодня'}
        </h2>
        <p className="text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
          {isAuthenticated 
            ? 'Загружайте новые работы, проходите курсы и делитесь опытом в сообществе мастеров.'
            : 'Присоединяйтесь к сообществу мастеров рукоделия. Учитесь у лучших, создавайте уникальные изделия и делитесь своим творчеством.'}
        </p>
        
        {isAuthenticated ? (
          <Link href="/profile">
            <Button size="lg" variant="secondary">
              Перейти в кабинет
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        ) : (
          <Link href="/register">
            <Button size="lg" variant="secondary">
              Создать аккаунт
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        )}
      </div>
    </section>
  )
}