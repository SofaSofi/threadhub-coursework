'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Lock, Eye, EyeOff, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

export default function ResetPasswordPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    const verified = sessionStorage.getItem('resetVerified')
    if (!verified) {
      router.push('/forgot-password')
    }
  }, [router])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!password) {
      newErrors.password = 'Введите пароль'
    } else if (password.length < 8) {
      newErrors.password = 'Пароль должен быть не менее 8 символов'
    }
    
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Подтвердите пароль'
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Пароли не совпадают'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    setIsLoading(true)
    await new Promise(resolve => setTimeout(resolve, 1500))
    setIsLoading(false)
    
    // Clear session storage
    sessionStorage.removeItem('resetEmail')
    sessionStorage.removeItem('resetVerified')
    
    setIsSuccess(true)
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-muted/50 px-4 py-12">
        <div className="w-full max-w-md">
          <div className="bg-card rounded-2xl p-8 shadow-warm-lg text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h1 className="font-serif text-2xl font-bold mb-2">
              Пароль изменён!
            </h1>
            <p className="text-muted-foreground mb-6">
              Теперь вы можете войти с новым паролем
            </p>
            <Link href="/login">
              <Button className="w-full">Войти</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-muted/50 px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <Link href="/" className="flex items-center justify-center gap-2 mb-8">
          <svg
            viewBox="0 0 40 40"
            className="h-10 w-10 text-primary"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="20" cy="22" r="10" />
            <path d="M12 18 Q20 14, 28 18" />
            <path d="M12 22 Q20 26, 28 22" />
            <path d="M14 26 Q20 22, 26 26" />
            <line x1="6" y1="6" x2="18" y2="18" strokeWidth="2" />
            <circle cx="5" cy="5" r="1.5" fill="currentColor" />
            <line x1="34" y1="6" x2="22" y2="18" strokeWidth="2" />
            <circle cx="35" cy="5" r="1.5" fill="currentColor" />
          </svg>
          <span className="font-serif text-2xl font-bold text-foreground">ThreadHub</span>
        </Link>

        {/* Card */}
        <div className="bg-card rounded-2xl p-8 shadow-warm-lg">
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Lock className="h-6 w-6 text-primary" />
            </div>
            <h1 className="font-serif text-2xl font-bold mb-2">
              Новый пароль
            </h1>
            <p className="text-muted-foreground">
              Придумайте надёжный пароль для вашего аккаунта
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">Новый пароль</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (errors.password) setErrors({ ...errors, password: '' })
                  }}
                  placeholder="Минимум 8 символов"
                  className={cn('pr-10', errors.password && 'border-destructive')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-sm text-destructive">{errors.password}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Повторите пароль</Label>
              <Input
                id="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value)
                  if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' })
                }}
                placeholder="Повторите пароль"
                className={cn(errors.confirmPassword && 'border-destructive')}
              />
              {errors.confirmPassword && (
                <p className="text-sm text-destructive">{errors.confirmPassword}</p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Сохранение...' : 'Сменить пароль'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
