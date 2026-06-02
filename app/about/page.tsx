'use client'

import { useState, useEffect } from 'react'
import { Home, ChevronRight, Award, Star, Clock, Crown, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { MobileNav } from '@/components/layout/mobile-nav'
import { cn } from '@/lib/utils'

type MasterUser = {
  id: string
  name: string
  avatar?: string
  email: string
  role: string
  subscription?: {
    plan: 'trial' | 'basic' | 'master' | 'top'
    daysLeft: number
    endDate: string
    status: 'active' | 'expired'
  }
}

type MastersByTier = {
  top: MasterUser[]
  master: MasterUser[]
  beginner: MasterUser[]
}

function getTierBadge(plan: string) {
  switch (plan) {
    case 'top':
      return { 
        label: 'Топ-мастер', 
        icon: Crown,
        className: 'bg-amber-100 text-amber-800 border-amber-300 hover:bg-amber-200' 
      }
    case 'master':
      return { 
        label: 'Мастер', 
        icon: Award,
        className: 'bg-primary/10 text-primary border-primary/30 hover:bg-primary/20' 
      }
    case 'basic':
    case 'trial':
      return { 
        label: 'Новичок', 
        icon: Sparkles,
        className: 'bg-green-100 text-green-800 border-green-300 hover:bg-green-200' 
      }
    default:
      return { label: plan, icon: null, className: 'bg-muted text-muted-foreground' }
  }
}

function MasterCard({ user }: { user: MasterUser }) {
  const badge = getTierBadge(user.subscription?.plan || 'basic')
  const Icon = badge.icon
  
  return (
    <div className="bg-card rounded-xl p-6 shadow-warm flex flex-col items-center text-center hover:shadow-lg transition-shadow">
      <div className="relative mb-4">
        <img
          src={user.avatar || 'https://ui-avatars.com/api/?name=Пользователь&background=8B6F47&color=fff&size=128'}
          alt={user.name}
          className="w-24 h-24 rounded-full object-cover border-4 border-primary/20"
        />
        {user.subscription?.status === 'active' && (
          <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-green-500 border-2 border-card flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-white" />
          </div>
        )}
      </div>
      
      <h3 className="font-serif text-lg font-semibold mb-1 text-foreground">
        {user.name}
      </h3>
      
      <Badge variant="outline" className={cn('mb-2', badge.className)}>
        {Icon && <Icon className="h-3 w-3 mr-1" />}
        {badge.label}
      </Badge>
      
      {user.subscription?.status === 'active' && user.subscription.daysLeft !== undefined && (
        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-3">
          <Clock className="h-3 w-3" />
          <span>Подписка: {user.subscription.daysLeft} дн.</span>
        </div>
      )}
      
      <p className="text-sm text-muted-foreground line-clamp-3">
        {user.email}
      </p>
      
      <Link 
        href={`/profile?userId=${user.id}`}
        className="mt-4 text-sm text-primary hover:underline"
      >
        Посетить профиль →
      </Link>
    </div>
  )
}

export default function AboutPage() {
  const [masters, setMasters] = useState<MastersByTier>({ top: [], master: [], beginner: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadMasters = async () => {
      try {
        const res = await fetch('/api/users/masters')
        const data = await res.json()
        
        if (data.success) {
          // Группируем по уровням подписки
          const grouped: MastersByTier = { top: [], master: [], beginner: [] }
          
          data.users.forEach((user: MasterUser) => {
            if (user.subscription?.status !== 'active') return // Показываем только активных
            
            if (user.subscription?.plan === 'top') {
              grouped.top.push(user)
            } else if (user.subscription?.plan === 'master') {
              grouped.master.push(user)
            } else {
              grouped.beginner.push(user)
            }
          })
          
          setMasters(grouped)
        } else {
          setError(data.error || 'Не удалось загрузить мастеров')
        }
      } catch (err) {
        console.error('Error loading masters:', err)
        setError('Ошибка загрузки данных')
      } finally {
        setLoading(false)
      }
    }
    
    loadMasters()
  }, [])

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 pb-20 md:pb-0">
        <div className="container mx-auto px-4 py-6">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
            <Link href="/" className="hover:text-primary flex items-center gap-1">
              <Home className="h-4 w-4" />
              Главная
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-foreground">О нас</span>
          </nav>

          {/* Hero Section */}
          <section className="max-w-3xl mx-auto text-center mb-16">
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-6">
              О платформе ThreadHub
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              ThreadHub — это творческое сообщество мастеров вязания. Мы объединяем опытных вязальщиц и новичков, помогая делиться знаниями и вдохновением. Платформа поддерживает взаимопомощь: мастера могут продавать свои изделия и курсы, а покупатели — учиться новому и находить уникальные вещи ручной работы.
            </p>
          </section>

          {/* Values Section */}
          <section className="mb-16">
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-card rounded-xl p-6 shadow-warm text-center">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Star className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-serif text-lg font-semibold mb-2">Качество</h3>
                <p className="text-sm text-muted-foreground">
                  Все изделия создаются вручную с любовью и вниманием к деталям
                </p>
              </div>
              <div className="bg-card rounded-xl p-6 shadow-warm text-center">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Award className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-serif text-lg font-semibold mb-2">Сообщество</h3>
                <p className="text-sm text-muted-foreground">
                  Объединяем мастеров со всей страны для обмена опытом
                </p>
              </div>
              <div className="bg-card rounded-xl p-6 shadow-warm text-center">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <svg className="h-6 w-6 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="5" />
                    <path d="M12 7v10M7 12h10" />
                  </svg>
                </div>
                <h3 className="font-serif text-lg font-semibold mb-2">Обучение</h3>
                <p className="text-sm text-muted-foreground">
                  Курсы для всех уровней — от первых петель до сложных узоров
                </p>
              </div>
            </div>
          </section>

          {/* Team Section - Наши мастера */}
          <section id="team" className="mb-16">
            <h2 className="font-serif text-2xl font-bold text-foreground text-center mb-2">
              Наши мастера
            </h2>
            <p className="text-muted-foreground text-center mb-8 max-w-2xl mx-auto">
              Мастера с активной подпиской, которые создают уникальные изделия и делятся знаниями
            </p>

            {loading ? (
              // Скелетон загрузки
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-card rounded-xl p-6 shadow-warm animate-pulse">
                    <div className="w-24 h-24 rounded-full bg-muted mx-auto mb-4" />
                    <div className="h-4 bg-muted rounded w-3/4 mx-auto mb-2" />
                    <div className="h-3 bg-muted rounded w-1/2 mx-auto mb-3" />
                    <div className="h-3 bg-muted rounded w-full mx-auto" />
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>{error}</p>
                <button 
                  onClick={() => window.location.reload()} 
                  className="text-primary hover:underline mt-2"
                >
                  Попробовать ещё раз
                </button>
              </div>
            ) : (
              <div className="space-y-12 max-w-5xl mx-auto">
                {/* 🔹 Топ-мастера */}
                {masters.top.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-6">
                      <Crown className="h-5 w-5 text-amber-600" />
                      <h3 className="font-serif text-xl font-bold text-foreground">
                        Топ-мастера ({masters.top.length})
                      </h3>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {masters.top.map((user) => (
                        <MasterCard key={user.id} user={user} />
                      ))}
                    </div>
                  </div>
                )}

                {/* 🔹 Мастера */}
                {masters.master.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-6">
                      <Award className="h-5 w-5 text-primary" />
                      <h3 className="font-serif text-xl font-bold text-foreground">
                        Мастера ({masters.master.length})
                      </h3>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {masters.master.map((user) => (
                        <MasterCard key={user.id} user={user} />
                      ))}
                    </div>
                  </div>
                )}

                {/* 🔹 Новички */}
                {masters.beginner.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-6">
                      <Sparkles className="h-5 w-5 text-green-600" />
                      <h3 className="font-serif text-xl font-bold text-foreground">
                        Новички ({masters.beginner.length})
                      </h3>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {masters.beginner.map((user) => (
                        <MasterCard key={user.id} user={user} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Если мастеров нет */}
                {masters.top.length === 0 && masters.master.length === 0 && masters.beginner.length === 0 && (
                  <div className="text-center py-12 bg-muted/30 rounded-xl">
                    <Award className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-4">
                      Пока нет мастеров с активной подпиской
                    </p>
                    <Link href="/partnership" className="text-primary hover:underline font-medium">
                      Стать первым мастером →
                    </Link>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* CTA Section */}
          <section className="text-center py-12 bg-gradient-to-r from-primary/5 to-primary/10 rounded-2xl">
            <h3 className="font-serif text-2xl font-bold mb-4">
              Хотите стать частью сообщества?
            </h3>
            <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
              Присоединяйтесь к ThreadHub, размещайте свои работы и делитесь знаниями с единомышленниками
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register">
                <Button className="bg-primary hover:bg-primary/90">
                  Зарегистрироваться
                </Button>
              </Link>
              <Link href="/partnership">
                <Button variant="outline" className="border-primary text-primary hover:bg-primary/10">
                  Стать мастером
                </Button>
              </Link>
            </div>
          </section>
        </div>
      </main>

      <Footer />
      <MobileNav />
    </div>
  )
}