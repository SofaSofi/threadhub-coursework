'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Upload, X, Save, Image as ImageIcon } from 'lucide-react'
import { toast } from 'sonner'

interface ProductFormModalProps {
  open: boolean
  onClose: () => void
  product?: any
  onSubmit: (productData: any) => void
  user?: any  
}

export function ProductFormModal({ open, onClose, product, onSubmit, user }: ProductFormModalProps) {
  const [title, setTitle] = useState(product?.title || '')
  const [description, setDescription] = useState(product?.description || '')
  const [price, setPrice] = useState(product?.price?.toString() || '')
  const [category, setCategory] = useState(product?.category || '')
  const [inStock, setInStock] = useState(product?.inStock ?? true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [productImage, setProductImage] = useState<string | null>(product?.image || null)
  const [productImageFile, setProductImageFile] = useState<File | null>(null)

  const categories = ['Для дома', 'Аксессуары', 'Подарки', 'Одежда']

  // Очистка URL объекта при размонтировании
  useEffect(() => {
    return () => {
      if (productImage?.startsWith('blob:')) URL.revokeObjectURL(productImage)
    }
  }, [productImage])

  // Обработка загрузки изображения
  const handleProductImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) { toast.error('Можно загрузить только изображение'); return }
    if (file.size > 5 * 1024 * 1024) { toast.error('Файл слишком большой (макс. 5 МБ)'); return }
    
    if (productImage?.startsWith('blob:')) URL.revokeObjectURL(productImage)
    setProductImage(URL.createObjectURL(file))
    setProductImageFile(file)
    toast.success('Фото загружено!')
  }

  // Удаление изображения
  const removeProductImage = () => {
    if (productImage?.startsWith('blob:')) URL.revokeObjectURL(productImage)
    setProductImage(null)
    setProductImageFile(null)
  }

  // Отправка формы
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    try {
      // 1. Сначала конвертируем фото в строку (Base64)
      let imageUrl = 'https://placehold.co/400x300/E8D5C4/8B6F47?text=Нет+фото'
      
      if (productImageFile) {
        imageUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader()
          reader.onloadend = () => resolve(reader.result as string)
          reader.readAsDataURL(productImageFile)
        })
      }
      
      // 2. Собираем данные товара
     const productData = {
  title, 
  description, 
  price: Number(price), 
  category, 
  inStock,
  image: imageUrl,
  seller: user?.id || user?._id,  
}
      
      console.log('Отправка данных на сервер:', productData.title)
      
      // 3. Отправляем в базу MongoDB
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData),
      })
      
      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.error || 'Ошибка при сохранении')
      }

      const productFromResponse = result.newProduct || result.data || result.product || result

      if (onSubmit) {
        onSubmit(productFromResponse)
      }

      toast.success('Товар сохранён в базу!')
      setIsSubmitting(false)
      
      setTimeout(() => {
        onClose()
      }, 300)
      
    } catch (error) {
      console.error('Ошибка при сохранении товара:', error)
      toast.error('Ошибка: ' + (error as Error).message)
      setIsSubmitting(false)
    }
  }
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FFFBF5] border-[#E8D5C4]">
        <DialogHeader className="pb-4 border-b border-[#E8D5C4]">
          <DialogTitle className="font-serif text-2xl text-[#3D3229]">
            {product ? 'Редактировать товар' : 'Добавить новый товар'}
          </DialogTitle>
          <DialogDescription className="sr-only">Форма добавления или редактирования товара</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 pt-4">
          <div>
            <Label className="text-sm font-medium text-[#3D3229] mb-2 block">Название товара *</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Например: Шерстяной шарф" required className="border-[#E8D5C4] focus:border-[#8B6F47] bg-white h-11" />
          </div>
          <div>
            <Label className="text-sm font-medium text-[#3D3229] mb-2 block">Описание *</Label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border border-[#E8D5C4] rounded-md p-3 min-h-[100px] focus:outline-none focus:border-[#8B6F47] bg-white" placeholder="Опишите материал, размер..." required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium text-[#3D3229] mb-2 block">Цена (₽) *</Label>
              <Input type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="1500" required className="border-[#E8D5C4] focus:border-[#8B6F47] bg-white h-11" />
            </div>
            <div>
              <Label className="text-sm font-medium text-[#3D3229] mb-2 block">Категория *</Label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border border-[#E8D5C4] rounded-md p-2.5 bg-white focus:outline-none focus:border-[#8B6F47] h-11" required>
                <option value="">Выберите...</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {/* Загрузка фото товара */}
          <div>
            <Label className="text-sm font-medium text-[#3D3229] mb-2 block">Фото товара</Label>
            <div className="flex items-start gap-4">
              <div className="relative w-[120px] h-[120px] rounded-lg border-2 border-dashed border-[#E8D5C4] flex items-center justify-center overflow-hidden bg-[#FFFBF5] flex-shrink-0">
                {productImage ? (
                  <>
                    <img src={productImage} alt="Preview" className="w-full h-full object-cover" />
                    <button type="button" onClick={removeProductImage} className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 transition-colors">
                      <X className="h-3 w-3" />
                    </button>
                  </>
                ) : (
                  <div className="text-center p-2">
                    <ImageIcon className="h-6 w-6 text-[#7D6B5D] mx-auto mb-1" />
                    <span className="text-xs text-[#7D6B5D]">Нет фото</span>
                  </div>
                )}
              </div>
              <div className="flex-1">
                <label className="cursor-pointer inline-block">
                  <input type="file" accept="image/*" className="hidden" onChange={handleProductImageChange} id="product-image-upload" />
                  <Button type="button" variant="outline" className="border-[#E8D5C4] hover:bg-[#E8D5C4]/30" onClick={() => document.getElementById('product-image-upload')?.click()}>
                    <Upload className="h-4 w-4 mr-2" /> 
                    {productImage ? 'Заменить фото' : 'Загрузить фото'}
                  </Button>
                </label>
                <p className="text-xs text-[#7D6B5D] mt-2">JPG, PNG до 5 МБ</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-[#E8D5C4]">
            <input type="checkbox" id="inStock" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="w-4 h-4 text-[#8B6F47] border-[#E8D5C4] rounded focus:ring-[#8B6F47]" />
            <Label htmlFor="inStock" className="text-sm font-medium text-[#3D3229] cursor-pointer m-0">Товар в наличии</Label>
          </div>
          <DialogFooter className="pt-4 border-t border-[#E8D5C4] gap-3">
            <Button type="button" onClick={onClose} variant="outline" className="border-[#E8D5C4] px-6">Отмена</Button>
            <Button type="submit" disabled={isSubmitting} className="bg-[#8B6F47] hover:bg-[#7a613f] text-white px-6">
              <Save className="h-4 w-4 mr-2" />
              {isSubmitting ? 'Сохранение...' : (product ? 'Обновить' : 'Добавить')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}