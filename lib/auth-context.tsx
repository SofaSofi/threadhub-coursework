'use client'

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { toast } from 'sonner'

export interface User {
  id: string
  name: string
  email: string
  avatar?: string
  role?: string
}

interface AuthState {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<boolean>
  register: (name: string, email: string, password: string, avatar?: string) => Promise<{ success: boolean; requiresVerification?: boolean }>
}

const AuthContext = createContext<AuthContextType | null>(null)

const AUTH_STORAGE_KEY = 'threadhub_auth'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  })

  // Загрузка состояния при монтировании
  useEffect(() => {
    try {
      const savedAuth = localStorage.getItem(AUTH_STORAGE_KEY)
      if (savedAuth) {
        setState({
          user: JSON.parse(savedAuth),
          isLoading: false,
          isAuthenticated: true,
        })
      } else {
        setState((prev) => ({ ...prev, isLoading: false }))
      }
    } catch {
      setState((prev) => ({ ...prev, isLoading: false }))
    }
  }, [])

const register = async (name: string, email: string, password: string, avatar?: string): Promise<{ success: boolean; requiresVerification?: boolean }> => {
  try {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, avatar }),
    })
    const data = await res.json()

    if (!data.success) {
      toast.error(data.error || 'Ошибка регистрации')
      return { success: false }
    }

    localStorage.setItem('threadhub_pending_email', email)
    
    toast.success('📧 Пользователь создан! Проверьте почту для подтверждения')
    return { success: true, requiresVerification: true }
    
  } catch (error) {
    console.error('Registration error:', error)
    toast.error('Не удалось зарегистрироваться')
    return { success: false }
  }
}

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()

      if (!data.success) {
        toast.error(data.error || 'Неверный email или пароль')
        return false
      }

      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(data.user))
      setState({
        user: data.user,
        isLoading: false,
        isAuthenticated: true,
      })
      toast.success('Добро пожаловать!')
      return true
    } catch (error) {
      console.error('Login error:', error)
      toast.error('Ошибка входа')
      return false
    }
  }

  const logout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY)
    setState({
      user: null,
      isLoading: false,
      isAuthenticated: false,
    })
    toast.info('Вы вышли из аккаунта')
  }

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}