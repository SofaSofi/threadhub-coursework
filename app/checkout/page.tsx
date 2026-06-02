'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Home, ChevronRight, Check, CreditCard, Building2, Truck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { MobileNav } from '@/components/layout/mobile-nav'
import { useCart } from '@/lib/cart-context'
import { useAuth } from '@/lib/auth-context'
import { formatPrice } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

type Step = 1 | 2 | 3

const steps = [
  { number: 1, title: 'Данные' },
  { number: 2, title: 'Оплата' },
  { number: 3, title: 'Подтверждение' },
]

export default function CheckoutPage() {
  const router = useRouter()
  const { items, totalPrice, clearCart } = useCart()
  const { isAuthenticated, user } = useAuth()
  
  const [currentStep, setCurrentStep] = useState<Step>(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [orderNumber, setOrderNumber] = useState('')
  
  // Form data
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: '',
    address: '',
    paymentMethod: 'card',
    agreeToTerms: false,
  })
  
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Redirect if cart is empty (except on confirmation step)
  if (items.length === 0 && currentStep !== 3) {
    router.push('/cart')
    return null
  }

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {}
    
    if (!formData.name.trim()) {
      newErrors.name = 'Введите имя'
    }
    
    if (!formData.phone.trim()) {
      newErrors.phone = 'Введите телефон'
    } else if (!/^[\d\s+()-]{10,}$/.test(formData.phone)) {
      newErrors.phone = 'Неверный формат телефона'
    }
    
    if (!formData.address.trim()) {
      newErrors.address = 'Введите адрес доставки'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const validateStep2 = () => {
    return true
  }

  const handleNextStep = () => {
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2)
    } else if (currentStep === 2 && validateStep2()) {
      handleSubmitOrder()
    }
  }

  const handleSubmitOrder = async () => {
    setIsSubmitting(true)
    
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))
    
    // Generate order number
    const newOrderNumber = `TH-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 100000)).padStart(5, '0')}`
    setOrderNumber(newOrderNumber)
    
    // Clear cart
    clearCart()
    
    setIsSubmitting(false)
    setCurrentStep(3)
  }

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 pb-20 md:pb-0">
        <div className="container mx-auto px-4 py-6">
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
            <Link href="/" className="hover:text-primary flex items-center gap-1">
              <Home className="h-4 w-4" />
              Главная
            </Link>
            <ChevronRight className="h-4 w-4" />
            <Link href="/cart" className="hover:text-primary">
              Корзина
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-foreground">Оформление заказа</span>
          </nav>

          <h1 className="font-serif text-3xl font-bold text-foreground mb-8">
            Оформление заказа
          </h1>

          {/* Steps Indicator */}
          <div className="flex items-center justify-center mb-8">
            {steps.map((step, index) => (
              <div key={step.number} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-full text-sm font-medium transition-colors',
                      currentStep >= step.number
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {currentStep > step.number ? (
                      <Check className="h-5 w-5" />
                    ) : (
                      step.number
                    )}
                  </div>
                  <span
                    className={cn(
                      'mt-2 text-sm',
                      currentStep >= step.number
                        ? 'text-foreground font-medium'
                        : 'text-muted-foreground'
                    )}
                  >
                    {step.title}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={cn(
                      'h-0.5 w-16 md:w-24 mx-2',
                      currentStep > step.number ? 'bg-primary' : 'bg-muted'
                    )}
                  />
                )}
              </div>
            ))}
          </div>

          <div className="max-w-2xl mx-auto">
            {/* Step 1: Contact Info */}
            {currentStep === 1 && (
              <div className="bg-card rounded-xl p-6 shadow-warm">
                <h2 className="font-serif text-xl font-bold mb-6">
                  Контактные данные
                </h2>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name">Имя *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="Ваше имя"
                      className={cn(errors.name && 'border-destructive')}
                    />
                    {errors.name && (
                      <p className="text-sm text-destructive mt-1">{errors.name}</p>
                    )}
                  </div>
                  
                  <div>
                    <Label htmlFor="phone">Телефон *</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      placeholder="+7 (999) 123-45-67"
                      className={cn(errors.phone && 'border-destructive')}
                    />
                    {errors.phone && (
                      <p className="text-sm text-destructive mt-1">{errors.phone}</p>
                    )}
                  </div>
                  
                  <div>
                    <Label htmlFor="address">Адрес доставки *</Label>
                    <Input
                      id="address"
                      value={formData.address}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      placeholder="Город, улица, дом, квартира"
                      className={cn(errors.address && 'border-destructive')}
                    />
                    {errors.address && (
                      <p className="text-sm text-destructive mt-1">{errors.address}</p>
                    )}
                  </div>
                </div>

                <Button onClick={handleNextStep} className="w-full mt-6">
                  Далее
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            )}

            {/* Step 2: Payment */}
            {currentStep === 2 && (
              <div className="bg-card rounded-xl p-6 shadow-warm">
                <h2 className="font-serif text-xl font-bold mb-6">
                  Способ оплаты
                </h2>
                
                <RadioGroup
                  value={formData.paymentMethod}
                  onValueChange={(value) => handleInputChange('paymentMethod', value)}
                  className="space-y-3 mb-6"
                >
                  <label className="flex items-center gap-4 p-4 border border-border rounded-lg cursor-pointer hover:border-primary transition-colors">
                    <RadioGroupItem value="card" id="card" />
                    <CreditCard className="h-5 w-5 text-primary" />
                    <div className="flex-1">
                      <p className="font-medium">Банковская карта</p>
                      <p className="text-sm text-muted-foreground">Visa, Mastercard, Мир</p>
                    </div>
                  </label>
                  
                  <label className="flex items-center gap-4 p-4 border border-border rounded-lg cursor-pointer hover:border-primary transition-colors">
                    <RadioGroupItem value="online" id="online" />
                    <Building2 className="h-5 w-5 text-primary" />
                    <div className="flex-1">
                      <p className="font-medium">Онлайн-оплата</p>
                      <p className="text-sm text-muted-foreground">СБП, интернет-банк</p>
                    </div>
                  </label>
                  
                  <label className="flex items-center gap-4 p-4 border border-border rounded-lg cursor-pointer hover:border-primary transition-colors">
                    <RadioGroupItem value="cash" id="cash" />
                    <Truck className="h-5 w-5 text-primary" />
                    <div className="flex-1">
                      <p className="font-medium">При получении</p>
                      <p className="text-sm text-muted-foreground">Наличными или картой курьеру</p>
                    </div>
                  </label>
                </RadioGroup>

                {/* Order Summary */}
                <div className="bg-muted/50 rounded-lg p-4 mb-6">
                  <h3 className="font-medium mb-3">Ваш заказ</h3>
                  <div className="space-y-2 text-sm">
                    {items.map((item) => (
                      <div key={item.id} className="flex justify-between">
                        <span className="text-muted-foreground">
                          {item.name} x {item.quantity}
                        </span>
                        <span>{formatPrice(item.price * item.quantity)}</span>
                      </div>
                    ))}
                    <div className="border-t border-border pt-2 mt-2 flex justify-between font-bold">
                      <span>Итого</span>
                      <span className="text-primary">{formatPrice(totalPrice)}</span>
                    </div>
                  </div>
                </div>

                

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentStep(1)}
                    className="flex-1"
                  >
                    Назад
                  </Button>
                  <Button
                    onClick={handleNextStep}
                    disabled={isSubmitting}
                    className="flex-1"
                  >
                    {isSubmitting ? 'Обработка...' : 'Оплатить'}
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Confirmation */}
            {currentStep === 3 && (
              <div className="bg-card rounded-xl p-8 shadow-warm text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600 mx-auto mb-6">
                  <Check className="h-8 w-8" />
                </div>
                
                <h2 className="font-serif text-2xl font-bold mb-2">
                  Заказ оформлен!
                </h2>
                <p className="text-muted-foreground mb-6">
                  Подтверждение отправлено на ваш email
                </p>
                
                <div className="bg-muted/50 rounded-lg p-4 mb-6">
                  <p className="text-sm text-muted-foreground mb-1">Номер заказа</p>
                  <p className="text-xl font-bold text-primary">{orderNumber}</p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3">
                  {isAuthenticated && (
                    <Link href="/profile" className="flex-1">
                      <Button className="w-full">В личный кабинет</Button>
                    </Link>
                  )}
                  <Link href="/products" className="flex-1">
                    <Button variant="outline" className="w-full">
                      Продолжить покупки
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
      <MobileNav />
    </div>
  )
}
