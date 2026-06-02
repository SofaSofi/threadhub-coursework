'use client'

import Link from 'next/link'
import { Lock, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function SubscriptionRequired({ type = 'product' }: { type?: 'product' | 'course' }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-muted/50 px-4">
      <div className="max-w-md w-full bg-card rounded-2xl p-8 shadow-lg text-center">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <Lock className="h-8 w-8 text-primary" />
        </div>
        
        <h1 className="font-serif text-2xl font-bold mb-2">
          Требуется подписка
        </h1>
        
        <p className="text-muted-foreground mb-6">
          Для создания {type === 'product' ? 'товаров' : 'курсов'} необходима активная подписка мастера.
        </p>
        
        <div className="space-y-3">
          <Link href="/partnership" className="block">
            <Button className="w-full bg-primary hover:bg-primary/90">
              Выбрать подписку
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
          
          <Link href="/profile" className="block">
            <Button variant="outline" className="w-full">
              Вернуться в профиль
            </Button>
          </Link>
        </div>
        
        <div className="mt-6 p-4 bg-muted/50 rounded-lg">
          <p className="text-sm text-muted-foreground">
            💡 Подписка позволяет размещать товары и курсы, а также попасть в раздел "Наши мастера"
          </p>
        </div>
      </div>
    </div>
  )
}