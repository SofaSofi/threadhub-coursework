'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Mail, Lock, User, Eye, EyeOff, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/lib/auth-context'
import { toast } from 'sonner'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { MobileNav } from '@/components/layout/mobile-nav'

export default function RegisterPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { register, login, user, isAuthenticated } = useAuth()
  
  const [step, setStep] = useState<'form' | 'verify'>('form')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [verifying, setVerifying] = useState(false)
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  
  const [verificationCode, setVerificationCode] = useState('')
  const [resendDisabled, setResendDisabled] = useState(false)
  const [resendTimer, setResendTimer] = useState(0)
  const [pendingEmail, setPendingEmail] = useState('')

  // При загрузке проверяем, есть ли ожидание верификации
  useEffect(() => {
    const savedEmail = localStorage.getItem('threadhub_pending_email')
    if (savedEmail) {
      setPendingEmail(savedEmail)
      setFormData(prev => ({ ...prev, email: savedEmail }))
      setStep('verify')
    }
  }, [])

  // Если пользователь уже авторизован — редирект
  useEffect(() => {
    if (isAuthenticated && user?.emailVerified) {
      const redirect = searchParams.get('redirect') || '/profile'
      router.push(redirect)
    }
  }, [isAuthenticated, user, router, searchParams])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name || !formData.email || !formData.password) {
      toast.error('Заполните все поля')
      return
    }
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('Пароли не совпадают')
      return
    }
    
    if (formData.password.length < 6) {
      toast.error('Пароль должен быть не менее 6 символов')
      return
    }
    
    setLoading(true)
    
    try {
      // 1. Создаём пользователя (НО не авторизуем!)
      const result = await register(formData.name, formData.email, formData.password)
      
      if (!result.success) {
        toast.error('Не удалось зарегистрироваться')
        return
      }
      
      // 2. Отправляем код подтверждения
      const verifyRes = await fetch('/api/auth/send-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email }),
      })
      const verifyData = await verifyRes.json()
      
      if (verifyData.success) {
        toast.success('Код подтверждения отправлен на почту!')
        setPendingEmail(formData.email)
        localStorage.setItem('threadhub_pending_email', formData.email)
        setStep('verify')
        
        // Таймер для кнопки "Отправить ещё раз"
        setResendDisabled(true)
        setResendTimer(30)
        const timer = setInterval(() => {
          setResendTimer(prev => {
            if (prev <= 1) {
              clearInterval(timer)
              setResendDisabled(false)
              return 0
            }
            return prev - 1
          })
        }, 1000)
      } else {
        // Даже если отправка кода не удалась — показываем поле ввода
        // (в демо-режиме код будет в консоли)
        setPendingEmail(formData.email)
        setStep('verify')
        toast.info('Введите код (в демо-режиме смотрите консоль сервера)')
      }
    } catch (error) {
      console.error('Registration error:', error)
      toast.error('Произошла ошибка при регистрации')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!verificationCode || verificationCode.length !== 6) {
      toast.error('Введите 6-значный код')
      return
    }
    
    setVerifying(true)
    
    try {
      const res = await fetch('/api/auth/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: pendingEmail || formData.email, 
          code: verificationCode 
        }),
      })
      const data = await res.json()
      
      if (data.success) {
        toast.success('Email подтверждён! Входим...')
        
        // 3. ТОЛЬКО ТЕПЕРЬ авторизуем пользователя
        const loginRes = await login(pendingEmail || formData.email, formData.password)
        
        if (loginRes) {
          // Очищаем временные данные
          localStorage.removeItem('threadhub_pending_email')
          
          // Редирект
          const redirect = searchParams.get('redirect') || '/profile'
          router.push(redirect)
        }
      } else {
        toast.error(data.error || 'Неверный код')
      }
    } catch (error) {
      console.error('Verification error:', error)
      toast.error('Ошибка проверки кода')
    } finally {
      setVerifying(false)
    }
  }

  const handleResendCode = async () => {
    if (resendDisabled) return
    
    try {
      const res = await fetch('/api/auth/send-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: pendingEmail || formData.email }),
      })
      const data = await res.json()
      
      if (data.success) {
        toast.success(' Новый код отправлен!')
        setResendDisabled(true)
        setResendTimer(30)
        const timer = setInterval(() => {
          setResendTimer(prev => {
            if (prev <= 1) {
              clearInterval(timer)
              setResendDisabled(false)
              return 0
            }
            return prev - 1
          })
        }, 1000)
      } else {
        toast.error('Не удалось отправить код')
      }
    } catch (error) {
      toast.error('Ошибка отправки кода')
    }
  }

  // Если уже авторизован и подтверждён — не показываем форму
  if (isAuthenticated && user?.emailVerified) {
    return null
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 flex items-center justify-center py-12 px-4">
        <div className="w-full max-w-md">
          <Link 
            href="/login" 
            className="inline-flex items-center gap-2 text-sm text-muted-foreground mb-6 hover:text-primary transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Назад ко входу
          </Link>

          <Card className="shadow-warm-lg border-[#E8D5C4]">
            <CardHeader className="text-center pb-2">
              <CardTitle className="font-serif text-2xl text-[#3D3229]">
                {step === 'form' ? 'Создать аккаунт' : 'Подтвердите почту'}
              </CardTitle>
              <CardDescription className="text-[#7D6B5D]">
                {step === 'form' 
                  ? 'Присоединяйтесь к сообществу мастеров' 
                  : `Код отправлен на ${pendingEmail || formData.email}`
                }
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              {step === 'form' ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Имя</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="name"
                        name="name"
                        type="text"
                        placeholder="Ваше имя"
                        value={formData.name}
                        onChange={handleChange}
                        className="pl-10 border-[#E8D5C4] focus:border-[#8B6F47]"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="your@email.com"
                        value={formData.email}
                        onChange={handleChange}
                        className="pl-10 border-[#E8D5C4] focus:border-[#8B6F47]"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Пароль</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Минимум 6 символов"
                        value={formData.password}
                        onChange={handleChange}
                        className="pl-10 pr-10 border-[#E8D5C4] focus:border-[#8B6F47]"
                        minLength={6}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Подтвердите пароль</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        placeholder="Повторите пароль"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className="pl-10 border-[#E8D5C4] focus:border-[#8B6F47]"
                        required
                      />
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full bg-[#8B6F47] hover:bg-[#7a613f] mt-2"
                    disabled={loading}
                  >
                    {loading ? 'Создание...' : 'Зарегистрироваться'}
                  </Button>

                  <p className="text-center text-sm text-muted-foreground mt-4">
                    Уже есть аккаунт?{' '}
                    <Link href="/login" className="text-[#8B6F47] hover:underline font-medium">
                      Войти
                    </Link>
                  </p>
                </form>
              ) : (
                <form onSubmit={handleVerifyCode} className="space-y-6">
                  <div className="text-center">
                    <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                      <Mail className="h-8 w-8 text-green-600" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Введите 6-значный код из письма
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="code">Код подтверждения</Label>
                    <Input
                      id="code"
                      type="text"
                      maxLength={6}
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="000000"
                      className="text-center text-2xl tracking-widest border-[#E8D5C4] focus:border-[#8B6F47]"
                      autoFocus
                      pattern="\d{6}"
                      inputMode="numeric"
                    />
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full bg-[#8B6F47] hover:bg-[#7a613f]"
                    disabled={verifying || verificationCode.length !== 6}
                  >
                    {verifying ? 'Проверка...' : 'Подтвердить и войти'}
                  </Button>

                  <div className="text-center space-y-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleResendCode}
                      disabled={resendDisabled}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      {resendDisabled 
                        ? `Отправить ещё раз через ${resendTimer}с` 
                        : 'Отправить код ещё раз'
                      }
                    </Button>
                    
                    <p className="text-xs text-muted-foreground">
                      Не получили письмо? Проверьте папку «Спам»
                    </p>
                  </div>

                  <p className="text-center text-sm text-muted-foreground">
                    <button
                      type="button"
                      onClick={() => {
                        localStorage.removeItem('threadhub_pending_email')
                        setStep('form')
                      }}
                      className="text-[#8B6F47] hover:underline font-medium"
                    >
                      ← Изменить email
                    </button>
                  </p>
                </form>
              )}
            </CardContent>
          </Card>

          {process.env.NODE_ENV === 'development' && step === 'verify' && (
            <p className="text-xs text-muted-foreground text-center mt-4 p-3 bg-muted rounded-lg">
              🔓 <strong>DEV MODE:</strong> код также продублирован в консоли сервера
            </p>
          )}
        </div>
      </main>

      <Footer />
      <MobileNav />
    </div>
  )
}