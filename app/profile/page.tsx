'use client'

import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  Home, ChevronRight, ShoppingBag, BookOpen, Settings, LogOut,
  Play, Eye, Package, CheckCircle, Clock, Plus, Trash2, Save, Upload, Shield, Crown, AlertCircle
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { MobileNav } from '@/components/layout/mobile-nav'
import { useAuth } from '@/lib/auth-context'
import { formatPrice, getStatusColor, getStatusLabel } from '@/lib/mock-data'
import { cn } from '@/lib/utils'  // ← Убрали лишние импорты
import { toast } from 'sonner'
import { ProductFormModal } from '@/components/product-form-modal'
import { CourseFormModal } from '@/components/course-form-modal'

type Tab = 'orders' | 'courses' | 'products' | 'settings' | 'admin'

type OrderItem = {
  id: string
  name: string
  price: number
  image: string
  quantity: number
  type?: 'product' | 'course'
}

type Order = {
  id: string
  date: string
  total: number
  status: 'processing' | 'paid' | 'shipped' | 'delivered'
  items: OrderItem[]
}

type CourseData = {
  id?: string
  title: string
  description: string
  price: number
  level?: string
  image?: string
  lessons?: any[]
  studentsCount?: number
  lessonsCount?: number
  earnings?: number
  author?: string  // ← Добавили поле author
  [key: string]: any
}

type ProductData = {
  id?: string
  title: string
  description: string
  price: number
  category: string
  image?: string
  inStock?: boolean
  seller?: string
  [key: string]: any
}

type SubscriptionStatus = {
  active: boolean
  plan?: 'trial' | 'month' | '3months' | '6months' | 'year' | '2years'
  daysLeft?: number
  endDate?: string
}

const orderTimeline: { [key: string]: string[] } = {
  processing: ['Заказ оформлен', 'Ожидает оплаты'],
  paid: ['Заказ оформлен', 'Оплачен', 'Готовится к отправке'],
  shipped: ['Заказ оформлен', 'Оплачен', 'Отправлен', 'В пути'],
  delivered: ['Заказ оформлен', 'Оплачен', 'Отправлен', 'Доставлен'],
}

function OrderDetailsModal({ order, isOpen, onClose }: { order: Order | null; isOpen: boolean; onClose: () => void }) {
  if (!order) return null
  const timeline = orderTimeline[order.status] || []
  const statusIndex: { [key: string]: number } = { processing: 1, paid: 2, shipped: 3, delivered: 4 }
  const currentIndex = statusIndex[order.status] || 1

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle className="font-serif">Заказ #{order.id}</DialogTitle></DialogHeader>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">{new Date(order.date).toLocaleDateString('ru-RU', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            <Badge className={getStatusColor(order.status)}>{getStatusLabel(order.status)}</Badge>
          </div>
          <div className="space-y-3">
            <h4 className="font-medium">Статус доставки</h4>
            <div className="space-y-2">
              {timeline.map((step, index) => {
                const isCompleted = index < currentIndex
                const isCurrent = index === currentIndex - 1
                return (
                  <div key={index} className="flex items-center gap-3">
                    <div className={cn('w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0', isCompleted ? 'bg-green-100 text-green-600' : 'bg-muted text-muted-foreground')}>
                      {isCompleted ? <CheckCircle className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                    </div>
                    <span className={cn('text-sm', isCurrent && 'font-medium text-foreground', !isCompleted && !isCurrent && 'text-muted-foreground')}>{step}</span>
                  </div>
                )
              })}
            </div>
          </div>
          <div className="space-y-3">
            <h4 className="font-medium">Товары</h4>
            <div className="space-y-2">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-4">
                  <img src={item.image || 'https://placehold.co/400x300/E8D5C4/8B6F47?text=Нет+фото'} alt={item.name} className="h-12 w-12 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.name}</p>
                    <p className="text-sm text-muted-foreground">{item.quantity} x {formatPrice(item.price)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between pt-4 border-t border-border">
            <span className="font-medium">Итого</span>
            <span className="text-xl font-bold text-[#8B6F47]">{formatPrice(order.total)}</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ✅ Вспомогательная функция для склонения (локально в файле)
function pluralize(count: number, one: string, few: string, many: string): string {
  const lastDigit = count % 10
  const lastTwoDigits = count % 100
  
  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) return `${count} ${many}`
  if (lastDigit === 1) return `${count} ${one}`
  if (lastDigit >= 2 && lastDigit <= 4) return `${count} ${few}`
  return `${count} ${many}`
}

function ProfileContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, isAuthenticated, isLoading, logout } = useAuth()
  
  const [activeTab, setActiveTab] = useState<Tab>('orders')
  const [coursesTab, setCoursesTab] = useState<'purchased' | 'published'>('purchased')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false)
  
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false)
  const [editingCourse, setEditingCourse] = useState<CourseData | null>(null)
  const [publishedCourses, setPublishedCourses] = useState<CourseData[]>([])
  const [purchasedCourses, setPurchasedCourses] = useState<any[]>([])

  const [isProductModalOpen, setIsProductModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<ProductData | null>(null)
  const [userProducts, setUserProducts] = useState<ProductData[]>([])

  const [orders, setOrders] = useState<Order[]>([])
  const [ordersLoading, setOrdersLoading] = useState(true)

  // ✅ Для админ-панели
  const [allProducts, setAllProducts] = useState<any[]>([])
  const [allCourses, setAllCourses] = useState<any[]>([])
  const [allMasters, setAllMasters] = useState<any[]>([])

  // ✅ Для подписки
  const [subscription, setSubscription] = useState<SubscriptionStatus>({ active: false })
  const [subscriptionLoading, setSubscriptionLoading] = useState(false)

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => { if (user) setName(user.name) }, [user])
  useEffect(() => { if (!isLoading && !isAuthenticated) router.push('/login') }, [isLoading, isAuthenticated, router])

  // ✅ ПРОВЕРКА ПОДПИСКИ — теперь для ВСЕХ вкладок (кроме админа)
  useEffect(() => {
    const userId = user?.id || user?._id
    if (!userId || user?.role === 'admin') return
    
    const checkSubscription = async () => {
      setSubscriptionLoading(true)
      try {
        const res = await fetch(`/api/subscription/status?userId=${userId}`)
        const data = await res.json()
        
        if (data.success && data.subscription) {
          setSubscription({
            active: true,
            plan: data.subscription.plan,
            daysLeft: data.subscription.daysLeft,
            endDate: data.subscription.endDate,
          })
        } else {
          setSubscription({ active: false })
        }
      } catch (err) {
        console.error('Error checking subscription:', err)
        setSubscription({ active: false })
      } finally {
        setSubscriptionLoading(false)
      }
    }
    
    checkSubscription()
  }, [user?.id, user?._id, user?.role])

  // Загрузка заказов пользователя
  useEffect(() => {
    const userId = user?.id || user?._id
    if (!userId || activeTab !== 'orders') return

    const loadOrders = async () => {
      setOrdersLoading(true)
      try {
        const res = await fetch(`/api/orders?userId=${userId}`)
        const data = await res.json()
        if (data.success) {
          setOrders(data.orders.map((o: any) => ({
            id: o.id || o._id,
            date: o.createdAt,
            total: o.total,
            status: o.status,
            items: o.items,
          })))
        }
      } catch (err) {
        console.error('Ошибка загрузки заказов:', err)
      } finally {
        setOrdersLoading(false)
      }
    }
    loadOrders()
  }, [activeTab, user?.id, user?._id])

  // Загрузка купленных курсов с прогрессом
  useEffect(() => {
    const userId = user?.id || user?._id
    if (!userId || activeTab !== 'courses' || coursesTab !== 'purchased') return

    const loadPurchasedCourses = async () => {
      try {
        const ordersRes = await fetch(`/api/orders?userId=${userId}`)
        const ordersData = await ordersRes.json()
        if (!ordersData.success) return
        
        const purchasedCourseIds = new Set<string>()
        ordersData.orders.forEach((order: any) => {
          order.items?.forEach((item: any) => {
            if (item.type === 'course') purchasedCourseIds.add(item.itemId)
          })
        })
        
        if (purchasedCourseIds.size === 0) {
          setPurchasedCourses([])
          return
        }
        
        const coursesRes = await fetch('/api/courses')
        const coursesData = await coursesRes.json()
        if (!coursesData.success) return
        
        const purchased = await Promise.all(
          coursesData.courses
            .filter((c: any) => purchasedCourseIds.has(c.id))
            .map(async (course: any) => {
              try {
                const progressRes = await fetch(`/api/courses/${course.id}/progress?userId=${userId}`)
                const progressData = await progressRes.json()
                return {
                  ...course,
                  progress: progressData.success && progressData.progress ? progressData.progress.progressPercent : 0,
                  completedLessons: progressData.success && progressData.progress ? progressData.progress.lessonsProgress?.filter((l: any) => l.completed).length || 0 : 0,
                  totalLessons: course.lessonsCount || course.lessons?.length || 0,
                }
              } catch (err) {
                console.error(`Error loading progress for course ${course.id}:`, err)
                return { ...course, progress: 0, completedLessons: 0, totalLessons: course.lessonsCount || 0 }
              }
            })
        )
        setPurchasedCourses(purchased)
      } catch (err) {
        console.error('Ошибка загрузки купленных курсов:', err)
      }
    }
    loadPurchasedCourses()
  }, [activeTab, coursesTab, user?.id, user?._id])

  // Загрузка товаров текущего продавца
  useEffect(() => {
    const userId = user?.id || user?._id
    if (!userId || activeTab !== 'products') return
    const loadProducts = async () => {
      try {
        const res = await fetch(`/api/products?sellerId=${userId}`)
        const data = await res.json()
        if (data.success) setUserProducts(data.products)
      } catch (err) { console.error('Ошибка загрузки товаров:', err) }
    }
    loadProducts()
  }, [activeTab, user?.id, user?._id])

  // Загрузка опубликованных курсов текущего продавца
  useEffect(() => {
    const userId = user?.id || user?._id
    if (!userId || activeTab !== 'courses' || coursesTab !== 'published') return
    const loadCourses = async () => {
      try {
        const res = await fetch(`/api/courses?sellerId=${userId}`)
        const data = await res.json()
        if (data.success) setPublishedCourses(data.courses)
      } catch (err) { console.error('Ошибка загрузки курсов:', err) }
    }
    loadCourses()
  }, [activeTab, coursesTab, user?.id, user?._id])

  // Загрузка всех данных для админ-панели
  useEffect(() => {
    if (user?.role !== 'admin' || activeTab !== 'admin') return

    const loadAllData = async () => {
      try {
        const [pRes, cRes, uRes] = await Promise.all([
          fetch('/api/products'),
          fetch('/api/courses'),
          fetch('/api/admin/users')
        ])
        
        const pData = await pRes.json()
        const cData = await cRes.json()
        const uData = await uRes.json()
        
        if (pData.success) setAllProducts(pData.products)
        if (cData.success) setAllCourses(cData.courses)
        if (uData.success) setAllMasters(uData.users)
      } catch (err) { console.error('Error loading admin data:', err) }
    }
    loadAllData()
  }, [activeTab, user?.role])

  if (isLoading || !isAuthenticated || !user) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-pulse text-muted-foreground">Загрузка...</div></div>
  }

  // Формируем вкладки динамически
  const tabs = [
    { id: 'orders' as const, label: 'Мои заказы', icon: ShoppingBag },
    { id: 'courses' as const, label: 'Мои курсы', icon: BookOpen },
    { id: 'products' as const, label: 'Мои товары', icon: Package },
    { id: 'settings' as const, label: 'Настройки', icon: Settings },
    ...(user?.role === 'admin' ? [{ id: 'admin' as const, label: 'Админ-панель', icon: Shield }] : []),
  ]

  const handleTabChange = (tab: Tab) => { setActiveTab(tab); router.push(`/profile?tab=${tab}`, { scroll: false }) }
  
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault(); setIsSaving(true); await new Promise((r) => setTimeout(r, 1000)); setIsSaving(false); toast.success('Настройки сохранены!')
  }

  // ЗАГРУЗКА АВАТАРА
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user?.id) return
    if (file.size > 5 * 1024 * 1024) { toast.error('Файл слишком большой (макс. 5 МБ)'); return }
    toast.info('Загрузка аватара...')
    try {
      const reader = new FileReader()
      reader.onloadend = async () => {
        const base64 = reader.result as string
        const res = await fetch('/api/user/avatar', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: user.id, userEmail: user.email, avatar: base64 }),
        })
        const data = await res.json()
        if (data.success) {
          const updatedUser = { ...user, avatar: data.user.avatar }
          localStorage.setItem('threadhub_auth', JSON.stringify(updatedUser))
          window.location.reload()
          toast.success('Аватар успешно обновлён!')
        } else {
          toast.error('Ошибка: ' + data.error)
        }
      }
      reader.readAsDataURL(file)
    } catch (error) {
      console.error('Error uploading avatar:', error)
      toast.error('Не удалось загрузить аватар')
    }
  }

  // УДАЛЕНИЕ ДЛЯ АДМИНА
  const handleAdminDelete = async (type: string, id: string) => {
    if (!confirm('Вы уверены? Это действие нельзя отменить.')) return
    try {
      const res = await fetch('/api/admin/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, id }),
      })
      const data = await res.json()
      if (data.success) {
        toast.success('Удалено')
        if (type === 'product') setAllProducts(prev => prev.filter(i => i.id !== id))
        else if (type === 'course') setAllCourses(prev => prev.filter(i => i.id !== id))
        else if (type === 'user') setAllMasters(prev => prev.filter(i => i.id !== id))
      } else {
        toast.error('Ошибка: ' + data.error)
      }
    } catch (err) {
      toast.error('Ошибка удаления')
    }
  }

  // ✅ Проверка подписки перед созданием
  const checkSubscriptionBeforeCreate = (type: 'product' | 'course'): boolean => {
    if (!subscription.active) {
      toast.error(`Для создания ${type === 'product' ? 'товаров' : 'курсов'} нужна активная подписка`)
      router.push('/partnership')
      return false
    }
    return true
  }

  const openOrderDetails = (order: Order) => { setSelectedOrder(order); setIsOrderModalOpen(true) }
  
  // Логика курсов
  const openCreateCourse = () => {
    if (!checkSubscriptionBeforeCreate('course')) return
    setEditingCourse(null); setIsCourseModalOpen(true)
  }
  const openEditCourse = (course: CourseData) => { setEditingCourse(course); setIsCourseModalOpen(true) }
  const handleDeleteCourse = async (id: string) => { 
    if (confirm('Удалить курс?')) { 
      try {
        await fetch(`/api/courses/${id}`, { method: 'DELETE' })
        const userId = user?.id || user?._id
        const res = await fetch(`/api/courses?sellerId=${userId}`)
        const data = await res.json()
        if (data.success) setPublishedCourses(data.courses)
        toast.success('Курс удалён')
      } catch (err) { toast.error('Ошибка при удалении') }
    } 
  }
  
const handleCourseSubmit = async (data: CourseData) => {
  const userId = user?.id || user?._id
  if (!userId) { toast.error('Ошибка: не определен пользователь'); return }
  
  const userName = user?.name?.trim() || user?.email?.split('@')[0] || 'Мастер'
  const userAvatar = user?.avatar?.trim() 
    ? user.avatar 
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=8B6F47&color=fff&size=128`
  
  const payload = {
    ...data,
    seller: userId,
    author: {
      name: userName,
      avatar: userAvatar
    }
  }

  try {
    const response = await fetch('/api/courses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const result = await response.json()
    if (!response.ok) {
      if (result.code === 'SUBSCRIPTION_REQUIRED') {
        toast.error('Требуется активная подписка')
        router.push('/partnership')
      } else if (result.code === 'LIMIT_EXCEEDED') {
        toast.error(`Превышен лимит курсов (${result.limit}). Обновите подписку.`)
      } else {
        throw new Error(result.error || 'Ошибка сохранения')
      }
      return
    }
    const res = await fetch(`/api/courses?sellerId=${userId}`)
    const listData = await res.json()
    if (listData.success) setPublishedCourses(listData.courses)
    toast.success('Курс сохранён!')
    setIsCourseModalOpen(false)
    setEditingCourse(null)
  } catch (error) {
    console.error('Ошибка сохранения курса:', error)
    toast.error('Ошибка: ' + (error as Error).message)
  }
}

  // Логика товаров
  const openCreateProduct = () => {
    if (!checkSubscriptionBeforeCreate('product')) return
    setEditingProduct(null); setIsProductModalOpen(true)
  }
  const openEditProduct = (product: ProductData) => { setEditingProduct(product); setIsProductModalOpen(true) }
  const handleDeleteProduct = async (id: string) => { 
    if (confirm('Удалить товар?')) { 
      try {
        await fetch(`/api/products/${id}`, { method: 'DELETE' })
        const userId = user?.id || user?._id
        const res = await fetch(`/api/products?sellerId=${userId}`)
        const data = await res.json()
        if (data.success) setUserProducts(data.products)
        toast.success('Товар удалён')
      } catch (err) { toast.error('Ошибка при удалении') }
    } 
  }
  
  const handleProductSubmit = async (data: any) => {
    if (!data) { toast.error('Ошибка: нет данных формы'); return }
    const userId = user?.id || user?._id
    if (!userId) { toast.error('Ошибка: не определен пользователь'); return }
    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, seller: userId }),
      })
      const result = await response.json()
      if (!response.ok) {
        if (result.code === 'SUBSCRIPTION_REQUIRED') {
          toast.error('Требуется активная подписка')
          router.push('/partnership')
        } else if (result.code === 'LIMIT_EXCEEDED') {
          toast.error(`Превышен лимит товаров (${result.limit}). Обновите подписку.`)
        } else {
          throw new Error(result.error || 'Ошибка сохранения')
        }
        return
      }
      const res = await fetch(`/api/products?sellerId=${userId}`)
      const listData = await res.json()
      if (listData.success) setUserProducts(listData.products)
      toast.success('Товар сохранён в базу!')
      setIsProductModalOpen(false)
      setEditingProduct(null)
    } catch (error) {
      console.error('Ошибка сохранения:', error)
      toast.error('Ошибка: ' + (error as Error).message)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pb-20 md:pb-0">
        <div className="container mx-auto px-4 py-6">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
            <Link href="/" className="hover:text-[#8B6F47] flex items-center gap-1"><Home className="h-4 w-4" /> Главная</Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-foreground">Личный кабинет</span>
          </nav>
          <h1 className="font-serif text-3xl font-bold text-[#3D3229] mb-8">Личный кабинет</h1>

          <div className="grid lg:grid-cols-4 gap-8">
            <aside className="lg:col-span-1">
              <div className="bg-[#FFFBF5] rounded-xl p-6 shadow-sm border border-[#E8D5C4] mb-6">
                <div className="flex items-center gap-4 mb-6">
                  <img src={user.avatar || 'https://ui-avatars.com/api/?name=Пользователь&background=8B6F47&color=fff&size=128'} alt={user.name} className="h-14 w-14 rounded-full object-cover" />
                  <div className="min-w-0">
                    <p className="font-medium truncate">{user.name}</p>
                    <p className="text-sm text-[#7D6B5D] truncate">{user.email}</p>
                  </div>
                </div>
                
                {/* ✅ Статус подписки — ОТОБРАЖАЕТСЯ ВСЕГДА (кроме админа) */}
                {user?.role !== 'admin' && (
                  <div className="mb-4 p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Crown className={cn("h-4 w-4", subscription.active ? "text-yellow-600" : "text-muted-foreground")} />
                      <span className="text-sm font-medium">
                        {subscription.active ? `Подписка: ${subscription.plan}` : 'Нет подписки'}
                      </span>
                    </div>
                    {subscription.active && subscription.daysLeft !== undefined && (
                      <p className="text-xs text-muted-foreground">
                        Осталось дней: <span className="font-medium">{subscription.daysLeft}</span>
                      </p>
                    )}
                    {!subscription.active && (
                      <Link href="/partnership" className="text-xs text-primary hover:underline">
                        Оформить подписку →
                      </Link>
                    )}
                  </div>
                )}
                
                <nav className="space-y-1">
                  {tabs.map((tab) => {
                    const Icon = tab.icon
                    return (
                      <button key={tab.id} onClick={() => handleTabChange(tab.id)}
                        className={cn('flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                          activeTab === tab.id ? 'bg-[#8B6F47]/10 text-[#8B6F47]' : 'text-[#7D6B5D] hover:bg-[#E8D5C4]/30')}>
                        <Icon className="h-4 w-4" /> {tab.label}
                      </button>
                    )
                  })}
                  <button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors">
                    <LogOut className="h-4 w-4" /> Выйти
                  </button>
                </nav>
              </div>
            </aside>

            <div className="lg:col-span-3">
              {activeTab === 'orders' && (
                <div>
                  <h2 className="font-serif text-xl font-bold mb-4">Мои заказы</h2>
                  {ordersLoading ? (
                    <div className="text-center py-8 text-muted-foreground">Загрузка заказов...</div>
                  ) : orders.length === 0 ? (
                    <div className="bg-[#FFFBF5] rounded-xl p-8 shadow-sm border border-[#E8D5C4] text-center">
                      <ShoppingBag className="h-12 w-12 text-[#7D6B5D] mx-auto mb-4" />
                      <p className="text-[#7D6B5D] mb-4">У вас пока нет заказов</p>
                      <Link href="/products"><Button className="bg-[#8B6F47] hover:bg-[#7a613f]">Перейти в каталог</Button></Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {orders.map((order) => (
                        <div key={order.id} className="bg-[#FFFBF5] rounded-xl p-6 shadow-sm border border-[#E8D5C4]">
                          <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                            <div>
                              <p className="font-medium">Заказ #{order.id}</p>
                              <p className="text-sm text-[#7D6B5D]">{new Date(order.date).toLocaleDateString('ru-RU')}</p>
                            </div>
                            <div className="flex items-center gap-4">
                              <Badge className={getStatusColor(order.status)}>{getStatusLabel(order.status)}</Badge>
                              <p className="font-bold text-[#8B6F47]">{formatPrice(order.total)}</p>
                            </div>
                          </div>
                          <div className="space-y-2">
                            {order.items.map((item: any) => (
                              <div key={item.itemId || item.id} className="flex items-center gap-4">
                                <img src={item.image || 'https://placehold.co/400x300/E8D5C4/8B6F47?text=Нет+фото'} alt={item.name} className="h-12 w-12 rounded-lg object-cover" />
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium truncate">{item.name}</p>
                                  <p className="text-sm text-muted-foreground">{item.quantity} x {formatPrice(item.price)}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="flex gap-2 mt-4 pt-4 border-t border-[#E8D5C4]">
                            <Button variant="outline" size="sm" onClick={() => openOrderDetails(order)} className="border-[#E8D5C4] hover:bg-[#E8D5C4]/30">
                              <Eye className="h-4 w-4 mr-2" /> Подробнее
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'courses' && (
                <div>
                  <h2 className="font-serif text-xl font-bold mb-4">Мои курсы</h2>
                  <Tabs value={coursesTab} onValueChange={(v) => setCoursesTab(v as 'purchased' | 'published')} className="mb-6">
                    <TabsList className="bg-[#E8D5C4]/30">
                      <TabsTrigger value="purchased" className="data-[state=active]:bg-[#8B6F47] data-[state=active]:text-white">Мои купленные курсы</TabsTrigger>
                      <TabsTrigger value="published" className="data-[state=active]:bg-[#8B6F47] data-[state=active]:text-white">Мои опубликованные курсы</TabsTrigger>
                    </TabsList>
                  </Tabs>

                  {coursesTab === 'purchased' && (
                    <div className="grid sm:grid-cols-2 gap-6">
                      {purchasedCourses.length === 0 ? (
                        <div className="col-span-2 text-center py-8 text-muted-foreground">У вас пока нет купленных курсов</div>
                      ) : (
                        purchasedCourses.map((course) => {
                          const isCompleted = course.progress === 100
                          const totalLessons = course.totalLessons || course.lessonsCount || 0
                          return (
                            <div key={course.id} className={cn(
                              "bg-[#FFFBF5] rounded-xl overflow-hidden shadow-sm border transition-all",
                              isCompleted ? "border-green-300 bg-green-50/30" : "border-[#E8D5C4]"
                            )}>
                              <div className="aspect-video bg-[#E8D5C4]/20 relative">
                                <img src={course.image || '/course-placeholder.jpg'} alt={course.title} className="h-full w-full object-cover" />
                                {isCompleted && (
                                  <div className="absolute top-3 right-3">
                                    <Badge className="bg-green-600 hover:bg-green-700 text-white">
                                      <CheckCircle className="h-3 w-3 mr-1" /> Пройден
                                    </Badge>
                                  </div>
                                )}
                                <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/10">
                                  <div className={cn("h-full transition-all", isCompleted ? "bg-green-600" : "bg-[#8B6F47]")} style={{ width: `${course.progress || 0}%` }} />
                                </div>
                              </div>
                              <div className="p-4">
                                <h3 className={cn("font-medium mb-2 line-clamp-2", isCompleted && "text-green-700")}>{course.title}</h3>
                                <div className="mb-3">
                                  <div className="flex items-center justify-between text-sm mb-1">
                                    <span className={cn("text-[#7D6B5D]", isCompleted && "text-green-600 font-medium")}>
                                      {isCompleted ? 'Все уроки пройдены' : `${course.completedLessons || 0} из ${pluralize(totalLessons, 'урок', 'урока', 'уроков')}`}
                                    </span>
                                    <span className={cn("font-bold", isCompleted ? "text-green-600" : "text-primary")}>{course.progress || 0}%</span>
                                  </div>
                                  <Progress value={course.progress || 0} className={cn("h-2", isCompleted ? "[&>div]:bg-green-600" : "[&>div]:bg-[#8B6F47]")} />
                                </div>
                                <Link href={`/courses/${course.id}/lesson/1`}>
                                  <Button className={cn("w-full transition-colors", isCompleted ? "bg-green-600 hover:bg-green-700 text-white" : "bg-[#8B6F47] hover:bg-[#7a613f]")} size="sm">
                                    {isCompleted ? <><CheckCircle className="h-4 w-4 mr-2" /> Повторить курс</> : <><Play className="h-4 w-4 mr-2" /> {course.progress! > 0 ? 'Продолжить' : 'Начать курс'}</>}
                                  </Button>
                                </Link>
                              </div>
                            </div>
                          )
                        })
                      )}
                    </div>
                  )}

                  {coursesTab === 'published' && (
                    <div>
                      <div className="flex justify-between items-center mb-6">
                        <div>
                          <h3 className="font-medium text-lg">Мои опубликованные курсы</h3>
                          {/* Склонение курсов */}
                          <p className="text-sm text-[#7D6B5D]">{pluralize(publishedCourses.length, 'курс', 'курса', 'курсов')}</p>
                        </div>
                        <Button onClick={openCreateCourse} className="bg-[#8B6F47] hover:bg-[#7a613f]">
                          <Plus className="h-4 w-4 mr-2" /> Создать курс
                        </Button>
                      </div>
                      
                      {/*  Сообщение если нет подписки */}
                      {!subscription.active && subscriptionLoading === false && (
                        <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-3">
                          <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium text-yellow-800">Требуется подписка</p>
                            <p className="text-sm text-yellow-700">Для публикации курсов оформите подписку мастера.</p>
                            <Link href="/partnership" className="text-sm text-yellow-800 hover:underline font-medium mt-1 inline-block">
                              Выбрать тариф →
                            </Link>
                          </div>
                        </div>
                      )}
                      
                      {subscriptionLoading ? (
                        <div className="text-center py-8 text-muted-foreground">Проверка подписки...</div>
                      ) : publishedCourses.length === 0 ? (
                        <div className="bg-[#FFFBF5] rounded-xl p-8 shadow-sm border border-[#E8D5C4] text-center">
                          <BookOpen className="h-12 w-12 text-[#7D6B5D] mx-auto mb-4" />
                          <p className="text-[#7D6B5D] mb-4">У вас пока нет опубликованных курсов</p>
                          <Button onClick={openCreateCourse} className="bg-[#8B6F47] hover:bg-[#7a613f]" disabled={!subscription.active}>
                            Создать первый курс
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {publishedCourses.map((course) => (
                            <div key={course.id} className="bg-[#FFFBF5] rounded-xl p-4 shadow-sm border border-[#E8D5C4] flex gap-4">
                              <img src={course.image || '/course-placeholder.jpg'} alt={course.title} className="h-24 w-32 rounded-lg object-cover flex-shrink-0" />
                              <div className="flex-1 min-w-0">
                                <h3 className="font-medium mb-1 truncate">{course.title}</h3>
                                <div className="flex flex-wrap gap-4 text-sm text-[#7D6B5D] mb-3">
                                  {/* ✅ Склонение уроков и учеников */}
                                  <span>{pluralize(course.lessonsCount || 0, 'урок', 'урока', 'уроков')}</span>
                                  <span>{pluralize(course.studentsCount || 0, 'ученик', 'ученика', 'учеников')}</span>
                                  <span>Цена: {formatPrice(course.price)}</span>
                                </div>
                                <div className="flex gap-2">
                                  <Button variant="outline" size="sm" onClick={() => openEditCourse(course)} className="border-[#E8D5C4] hover:bg-[#E8D5C4]/30">Редактировать</Button>
                                  <Button variant="ghost" size="sm" onClick={() => handleDeleteCourse(course.id)} className="text-red-500 hover:text-red-700 hover:bg-red-50">Удалить</Button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'products' && (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h3 className="font-medium text-lg">Мои товары</h3>
                      {/* ✅ Склонение товаров */}
                      <p className="text-sm text-[#7D6B5D]">{pluralize(userProducts.length, 'товар', 'товара', 'товаров')}</p>
                    </div>
                    <Button onClick={openCreateProduct} className="bg-[#8B6F47] hover:bg-[#7a613f]" disabled={!subscription.active}>
                      <Plus className="h-4 w-4 mr-2" /> Добавить товар
                    </Button>
                  </div>

                  {/* ✅ Сообщение если нет подписки */}
                  {!subscription.active && subscriptionLoading === false && (
                    <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-3">
                      <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-yellow-800">Требуется подписка</p>
                        <p className="text-sm text-yellow-700">Для размещения товаров оформите подписку мастера.</p>
                        <Link href="/partnership" className="text-sm text-yellow-800 hover:underline font-medium mt-1 inline-block">
                          Выбрать тариф →
                        </Link>
                      </div>
                    </div>
                  )}

                  {subscriptionLoading ? (
                    <div className="text-center py-8 text-muted-foreground">Проверка подписки...</div>
                  ) : userProducts.length === 0 ? (
                    <div className="bg-[#FFFBF5] rounded-xl p-8 shadow-sm border border-[#E8D5C4] text-center">
                      <Package className="h-12 w-12 text-[#7D6B5D] mx-auto mb-4" />
                      <p className="text-[#7D6B5D] mb-4">У вас пока нет добавленных товаров</p>
                      <Button onClick={openCreateProduct} className="bg-[#8B6F47] hover:bg-[#7a613f]" disabled={!subscription.active}>
                        <Plus className="h-4 w-4 mr-2" /> Добавить первый товар
                      </Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {userProducts.map((product) => (
                        <div key={product.id} className="bg-[#FFFBF5] rounded-xl p-4 shadow-sm border border-[#E8D5C4]">
                          <div className="flex gap-4">
                            <img src={product.image || 'https://placehold.co/400x300/E8D5C4/8B6F47?text=Нет+фото'} alt={product.title} className="h-24 w-24 rounded-lg object-cover flex-shrink-0 bg-[#E8D5C4]/20" />
                            <div className="flex-1 min-w-0">
                              <h3 className="font-medium mb-1 truncate">{product.title}</h3>
                              <div className="flex flex-wrap gap-2 text-sm text-[#7D6B5D] mb-3">
                                <Badge variant="outline" className="text-xs border-[#E8D5C4]">{product.category}</Badge>
                                <span className="font-bold text-[#8B6F47]">{formatPrice(product.price)}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2 mt-3 pt-3 border-t border-[#E8D5C4]/50">
                            <Button variant="outline" size="sm" onClick={() => openEditProduct(product)} className="flex-1 border-[#E8D5C4] hover:bg-[#E8D5C4]/30 text-xs sm:text-sm">
                              Редактировать
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDeleteProduct(product.id)} className="flex-1 text-red-500 hover:text-red-700 hover:bg-red-50 text-xs sm:text-sm">
                              Удалить
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'settings' && (
                <div>
                  <h2 className="font-serif text-xl font-bold mb-4">Настройки</h2>
                  <form onSubmit={handleSaveSettings} className="bg-[#FFFBF5] rounded-xl p-6 shadow-sm border border-[#E8D5C4]">
                    <div className="space-y-6">
                      <div>
                        <Label className="mb-2 block text-[#3D3229]">Аватар</Label>
                        <div className="flex items-center gap-4 mt-3">
                          <img src={user.avatar || 'https://ui-avatars.com/api/?name=Пользователь&background=8B6F47&color=fff&size=128'} alt={user.name} className="h-16 w-16 rounded-full object-cover border-2 border-[#E8D5C4]" />
                          <input type="file" id="avatar-upload-profile" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                          <Button type="button" variant="outline" size="sm" className="border-[#E8D5C4] hover:bg-[#E8D5C4]/30" onClick={() => document.getElementById('avatar-upload-profile')?.click()}>
                            <Upload className="h-4 w-4 mr-2" /> Изменить
                          </Button>
                        </div>
                        <p className="text-xs text-[#7D6B5D] mt-2">JPG, PNG до 5 МБ</p>
                      </div>
                      <div>
                        <Label htmlFor="name" className="mb-2 block">Имя</Label>
                        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ваше имя" className="border-[#E8D5C4] focus:border-[#8B6F47]" />
                      </div>
                      <div>
                        <Label htmlFor="email" className="mb-2 block">Email</Label>
                        <Input id="email" type="email" value={user.email} disabled className="bg-[#E8D5C4]/20 border-[#E8D5C4]" />
                        <p className="text-xs text-[#7D6B5D] mt-2">Email нельзя изменить</p>
                      </div>
                      <div>
                        <Label htmlFor="phone" className="mb-2 block">Телефон</Label>
                        <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+7 (999) 123-45-67" className="border-[#E8D5C4] focus:border-[#8B6F47]" />
                      </div>
                      <div className="pt-6 border-t border-[#E8D5C4] mt-6">
                        <h3 className="font-medium mb-4 text-lg">Смена пароля</h3>
                        <div className="space-y-4">
                          <div><Label htmlFor="currentPassword" className="mb-2 block">Текущий пароль</Label><Input id="currentPassword" type="password" placeholder="Введите текущий пароль" className="border-[#E8D5C4]" /></div>
                          <div><Label htmlFor="newPassword" className="mb-2 block">Новый пароль</Label><Input id="newPassword" type="password" placeholder="Введите новый пароль" className="border-[#E8D5C4]" /></div>
                          <div><Label htmlFor="confirmNewPassword" className="mb-2 block">Подтвердите новый пароль</Label><Input id="confirmNewPassword" type="password" placeholder="Повторите новый пароль" className="border-[#E8D5C4]" /></div>
                        </div>
                      </div>
                    </div>
                    <Button type="submit" className="mt-8 bg-[#8B6F47] hover:bg-[#7a613f]" disabled={isSaving}>
                      {isSaving ? 'Сохранение...' : 'Сохранить изменения'}
                    </Button>
                  </form>
                </div>
              )}

              {/* ✅ АДМИН-ПАНЕЛЬ */}
              {activeTab === 'admin' && user?.role === 'admin' && (
                <div className="space-y-8">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-medium text-lg">Все товары на платформе</h3>
                      {/* ✅ Склонение */}
                      <Badge variant="outline" className="text-xs">{pluralize(allProducts.length, 'товар', 'товара', 'товаров')}</Badge>
                    </div>
                    {allProducts.length === 0 ? (
                      <p className="text-muted-foreground text-sm">Нет товаров</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {allProducts.map((p) => (
                          <div key={p.id} className="flex justify-between items-center p-3 border rounded-lg bg-card">
                            <div className="min-w-0">
                              <p className="font-medium truncate">{p.title}</p>
                              <p className="text-xs text-muted-foreground">{p.category} • {formatPrice(p.price)}</p>
                            </div>
                            <Button variant="ghost" size="sm" onClick={() => handleAdminDelete('product', p.id)} className="text-red-500 hover:text-red-700 hover:bg-red-50">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-medium text-lg">Все курсы на платформе</h3>
                      {/* ✅ Склонение */}
                      <Badge variant="outline" className="text-xs">{pluralize(allCourses.length, 'курс', 'курса', 'курсов')}</Badge>
                    </div>
                    {allCourses.length === 0 ? (
                      <p className="text-muted-foreground text-sm">Нет курсов</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {allCourses.map((c) => (
                          <div key={c.id} className="flex justify-between items-center p-3 border rounded-lg bg-card">
                            <div className="min-w-0">
                              <p className="font-medium truncate">{c.title}</p>
                              <p className="text-xs text-muted-foreground">{c.level} • {formatPrice(c.price)}</p>
                            </div>
                            <Button variant="ghost" size="sm" onClick={() => handleAdminDelete('course', c.id)} className="text-red-500 hover:text-red-700 hover:bg-red-50">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-medium text-lg">Мастера и пользователи</h3>
                      {/* ✅ Склонение */}
                      <Badge variant="outline" className="text-xs">{pluralize(allMasters.length, 'мастер', 'мастера', 'мастеров')}</Badge>
                    </div>
                    
                    {allMasters.length === 0 ? (
                      <p className="text-muted-foreground text-sm">Нет зарегистрированных мастеров</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {allMasters.map((m) => (
                          <div key={m.id} className="flex justify-between items-center p-3 border rounded-lg bg-card hover:bg-muted/50 transition-colors">
                            <div className="flex items-center gap-3 min-w-0">
                              <img src={m.avatar || 'https://ui-avatars.com/api/?name=Пользователь&background=8B6F47&color=fff&size=128'} alt="" className="w-10 h-10 rounded-full object-cover" />
                              <div className="min-w-0">
                                <p className="font-medium truncate">{m.name}</p>
                                <p className="text-xs text-muted-foreground">{m.email}</p>
                                <span className="text-[10px] uppercase font-bold text-[#8B6F47] bg-[#8B6F47]/10 px-1.5 rounded mt-0.5 inline-block">
                                  {m.role === 'master' ? 'Мастер' : 'Пользователь'}
                                </span>
                              </div>
                            </div>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => handleAdminDelete('user', m.id)} 
                              className="text-red-500 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <MobileNav />
      
      <OrderDetailsModal order={selectedOrder} isOpen={isOrderModalOpen} onClose={() => setIsOrderModalOpen(false)} />
      <CourseFormModal open={isCourseModalOpen} onClose={() => { setIsCourseModalOpen(false); setEditingCourse(null) }} course={editingCourse} onSubmit={handleCourseSubmit} user={user} />
      <ProductFormModal open={isProductModalOpen} onClose={() => { setIsProductModalOpen(false); setEditingProduct(null) }} product={editingProduct} onSubmit={handleProductSubmit} user={user} />
    </div>
  )
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-pulse text-muted-foreground">Загрузка...</div></div>}>
      <ProfileContent />
    </Suspense>
  )
}