'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { KeyRound, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

export default function VerifyCodePage() {
  const router = useRouter()
  const [code, setCode] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [email, setEmail] = useState('')

  useEffect(() => {
    const storedEmail = sessionStorage.getItem('resetEmail')
    if (!storedEmail) {
      router.push('/forgot-password')
    } else {
      setEmail(storedEmail)
    }
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!code.trim()) {
      setError('Введите код')
      return
    }
    
    if (code.length !== 6) {
      setError('Код должен содержать 6 цифр')
      return
    }
    
    setIsLoading(true)
    await new Promise(resolve => setTimeout(resolve, 1500))
    setIsLoading(false)
    
    // For demo, accept any 6-digit code
    sessionStorage.setItem('resetVerified', 'true')
    router.push('/reset-password')
  }

  const handleResend = async () => {
    setIsLoading(true)
    await new Promise(resolve => setTimeout(resolve, 1000))
    setIsLoading(false)
    alert('Код отправлен повторно!')
  }

  const maskEmail = (email: string) => {
    const [localPart, domain] = email.split('@')
    if (localPart.length <= 2) return email
    return `${localPart[0]}${'*'.repeat(localPart.length - 2)}${localPart[localPart.length - 1]}@${domain}`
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
              <KeyRound className="h-6 w-6 text-primary" />
            </div>
            <h1 className="font-serif text-2xl font-bold mb-2">
              Введите код
            </h1>
            <p className="text-muted-foreground">
              Мы отправили код подтверждения на {email ? maskEmail(email) : 'ваш email'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="code">Код подтверждения</Label>
              <Input
                id="code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '')
                  setCode(value)
                  if (error) setError('')
                }}
                placeholder="000000"
                className={cn('text-center text-2xl tracking-widest', error && 'border-destructive')}
              />
              {error && (
                <p className="text-sm text-destructive">{error}</p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Проверка...' : 'Подтвердить'}
            </Button>
          </form>

          <div className="mt-6 text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              Не получили код?{' '}
              <button
                type="button"
                onClick={handleResend}
                disabled={isLoading}
                className="text-primary hover:underline disabled:opacity-50"
              >
                Отправить повторно
              </button>
            </p>
            <Link href="/forgot-password" className="text-sm text-muted-foreground hover:text-primary inline-flex items-center gap-1">
              <ArrowLeft className="h-4 w-4" />
              Изменить email
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
