'use client'

import { useState } from 'react'
import { Home, ChevronRight, Upload, X, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { MobileNav } from '@/components/layout/mobile-nav'
import { cn } from '@/lib/utils'

export default function ReturnFormPage() {
  const [orderNumber, setOrderNumber] = useState('')
  const [reason, setReason] = useState('')
  const [address, setAddress] = useState('')
  const [photos, setPhotos] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return
    
    const newPhotos = Array.from(files).map(file => URL.createObjectURL(file))
    setPhotos(prev => [...prev, ...newPhotos].slice(0, 5))
  }

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index))
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!orderNumber.trim()) {
      newErrors.orderNumber = 'Введите номер заказа'
    }
    if (!reason.trim()) {
      newErrors.reason = 'Укажите причину возврата'
    }
    if (!address.trim()) {
      newErrors.address = 'Укажите адрес для отправки'
    }
    if (photos.length === 0) {
      newErrors.photos = 'Прикрепите хотя бы одно фото'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    setIsSubmitting(true)
    await new Promise(resolve => setTimeout(resolve, 1500))
    setIsSubmitting(false)
    setIsSuccess(true)
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center pb-20 md:pb-0">
          <div className="max-w-md mx-auto text-center px-4">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h1 className="font-serif text-2xl font-bold mb-4">
              Заявка отправлена!
            </h1>
            <p className="text-muted-foreground mb-6">
              Мы получили вашу заявку на возврат. Наш администратор свяжется с вами в течение 24 часов.
            </p>
            <Link href="/">
              <Button>Вернуться на главную</Button>
            </Link>
          </div>
        </main>
        <Footer />
        <MobileNav />
      </div>
    )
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
            <Link href="/returns" className="hover:text-primary">
              Возврат
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-foreground">Форма возврата</span>
          </nav>

          <div className="max-w-xl mx-auto">
            <h1 className="font-serif text-3xl font-bold text-foreground text-center mb-4">
              Форма возврата
            </h1>
            <p className="text-muted-foreground text-center mb-8">
              Заполните форму для оформления возврата товара
            </p>

            <form onSubmit={handleSubmit} className="bg-card rounded-xl p-6 shadow-warm space-y-6">
              {/* Order Number */}
              <div className="space-y-2">
                <Label htmlFor="orderNumber">Номер заказа</Label>
                <Input
                  id="orderNumber"
                  value={orderNumber}
                  onChange={(e) => {
                    setOrderNumber(e.target.value)
                    if (errors.orderNumber) setErrors({ ...errors, orderNumber: '' })
                  }}
                  placeholder="Например: TH-2024-00123"
                  className={cn(errors.orderNumber && 'border-destructive')}
                />
                {errors.orderNumber && (
                  <p className="text-sm text-destructive">{errors.orderNumber}</p>
                )}
              </div>

              {/* Reason */}
              <div className="space-y-2">
                <Label htmlFor="reason">Причина возврата</Label>
                <Textarea
                  id="reason"
                  value={reason}
                  onChange={(e) => {
                    setReason(e.target.value)
                    if (errors.reason) setErrors({ ...errors, reason: '' })
                  }}
                  placeholder="Опишите причину возврата товара"
                  rows={4}
                  className={cn(errors.reason && 'border-destructive')}
                />
                {errors.reason && (
                  <p className="text-sm text-destructive">{errors.reason}</p>
                )}
              </div>

              {/* Photos */}
              <div className="space-y-2">
                <Label>Фото товара</Label>
                <div className="grid grid-cols-3 gap-3">
                  {photos.map((photo, index) => (
                    <div key={index} className="relative aspect-square rounded-lg overflow-hidden bg-muted">
                      <img src={photo} alt={`Фото ${index + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removePhoto(index)}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-background/80 flex items-center justify-center hover:bg-background"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  {photos.length < 5 && (
                    <label className="aspect-square rounded-lg border-2 border-dashed border-border hover:border-primary/50 flex flex-col items-center justify-center cursor-pointer transition-colors">
                      <Upload className="h-6 w-6 text-muted-foreground mb-1" />
                      <span className="text-xs text-muted-foreground">Добавить</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
                {errors.photos && (
                  <p className="text-sm text-destructive">{errors.photos}</p>
                )}
                <p className="text-xs text-muted-foreground">Максимум 5 фотографий</p>
              </div>

              {/* Address */}
              <div className="space-y-2">
                <Label htmlFor="address">Адрес для отправки</Label>
                <Textarea
                  id="address"
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value)
                    if (errors.address) setErrors({ ...errors, address: '' })
                  }}
                  placeholder="Укажите полный адрес, куда будет отправлен товар"
                  rows={3}
                  className={cn(errors.address && 'border-destructive')}
                />
                {errors.address && (
                  <p className="text-sm text-destructive">{errors.address}</p>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? 'Отправка...' : 'Отправить заявку'}
              </Button>
            </form>
          </div>
        </div>
      </main>

      <Footer />
      <MobileNav />
    </div>
  )
}
