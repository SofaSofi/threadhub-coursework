'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Check, CreditCard, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/lib/auth-context'
import { toast } from 'sonner'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { MobileNav } from '@/components/layout/mobile-nav'

const plans = {
  trial: { name: 'Пробная', price: 0, period: '1 месяц' },
  month: { name: 'Месячная', price: 990, period: 'месяц' },
  '3months': { name: '3 месяца', price: 2490, period: '3 месяца' },
  '6months': { name: '6 месяцев', price: 4490, period: '6 месяцев' },
  year: { name: '1 год', price: 7990, period: 'год' },
  '2years': { name: '2 года', price: 13990, period: '2 года' },
}

export default function CheckoutSubscriptionPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, isAuthenticated } = useAuth()
  
  const [loading, setLoading] = useState(false)
  const [planId, setPlanId] = useState<string | null>(null)
  
  useEffect(() => {
    const plan = searchParams.get('plan')
    if (!plan) {
      toast.error('Не выбран тариф')
      router.push('/partnership')
      return
    }
    setPlanId(plan)
  }, [searchParams, router])
  
  useEffect(() => {
    if (!isAuthenticated && isAuthenticated !== undefined) {
      router.push('/login?redirect=/checkout/subscription')
    }
  }, [isAuthenticated, router])
  
  const handlePayment = async () => {
    if (!planId || !user?.id) return
    
    setLoading(true)
    
    try {
      const planDurations: { [key: string]: number } = {
        trial: 1,
        month: 1,
        '3months': 3,
        '6months': 6,
        year: 12,
        '2years': 24,
      }
      
      const months = planDurations[planId] || 1
      const endDate = new Date()
      endDate.setMonth(endDate.getMonth() + months)
      
      const res = await fetch('/api/subscription/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          plan: planId,
          endDate: endDate.toISOString(),
        }),
      })
      
      const data = await res.json()
      
      if (data.success) {
        toast.success('Подписка активирована!')
        router.push('/profile?tab=products')
      } else {
        toast.error('Ошибка: ' + data.error)
      }
    } catch (error) {
      console.error('Payment error:', error)
      toast.error('Не удалось активировать подписку')
    } finally {
      setLoading(false)
    }
  }
  
  if (!planId || !plans[planId as keyof typeof plans]) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">Тариф не найден</p>
            <Link href="/partnership">
              <Button>Выбрать тариф</Button>
            </Link>
          </div>
        </main>
        <Footer /><MobileNav />
      </div>
    )
  }
  
  const plan = plans[planId as keyof typeof plans]
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 pb-20">
        <div className="container mx-auto px-4 py-6">
          <Link 
            href="/partnership" 
            className="inline-flex items-center gap-2 text-sm text-muted-foreground mb-6 hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" /> Назад к тарифам
          </Link>
          
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle className="font-serif text-2xl">Оплата подписки</CardTitle>
                <CardDescription>
                  Вы выбрали тариф "{plan.name}"
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-6">
                <div className="bg-muted/50 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-muted-foreground">Тариф:</span>
                    <span className="font-medium">{plan.name}</span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-muted-foreground">Период:</span>
                    <span className="font-medium">{plan.period}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t">
                    <span className="font-medium">Итого:</span>
                    <span className="text-2xl font-bold text-primary">
                      {plan.price === 0 ? 'Бесплатно' : `${plan.price} ₽`}
                    </span>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h3 className="font-medium mb-3">Что входит:</h3>
                  <ul className="space-y-2">
                    {[
                      'Безлимитные товары и курсы',
                      'Расширенная статистика',
                      'Приоритетная поддержка',
                      'Продвижение в каталоге',
                      planId === 'year' || planId === '2years' ? 'VIP-значок мастера' : null,
                      planId === '2years' ? 'Персональный менеджер' : null,
                    ].filter(Boolean).map((feature, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        <Check className="h-4 w-4 text-green-600 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
                  <CreditCard className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-800">Демо-режим оплаты</p>
                    <p className="text-sm text-blue-700">
                      В реальном проекте здесь будет интеграция с платёжной системой
                    </p>
                  </div>
                </div>
                
                <Button 
                  onClick={handlePayment} 
                  disabled={loading}
                  className="w-full bg-primary hover:bg-primary/90"
                  size="lg"
                >
                  {loading ? 'Активация...' : plan.price === 0 ? 'Активировать пробную подписку' : `Оплатить ${plan.price} ₽`}
                </Button>
                
                <p className="text-xs text-center text-muted-foreground">
                  Нажимая кнопку, вы соглашаетесь с условиями использования
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      
      <Footer />
      <MobileNav />
    </div>
  )
}