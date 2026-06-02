'use client'

import Link from 'next/link'
import { Heart, ShoppingCart, Star } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useCart } from '@/lib/cart-context'
import { formatPrice, type Product } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

interface ProductCardProps {
  product: Product
  className?: string
}

export function ProductCard({ product, className }: ProductCardProps) {
  const { addItem } = useCart()
  const [isLiked, setIsLiked] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    addItem({
      id: product.id,
      name: product.name || product.title,
      price: product.price,
      image: product.image,
      type: 'product',
    })
  }

  const handleLike = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsLiked(!isLiked)
  }

  return (
    <Link href={`/products/${product.id}`} className={cn('block group', className)}>
      <div
        className="relative bg-card rounded-xl overflow-hidden shadow-warm transition-all duration-300 hover:shadow-warm-lg hover:-translate-y-1"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="relative aspect-square overflow-hidden bg-muted">
          <img
            src={product.image || 'https://placehold.co/400x300/E8D5C4/8B6F47?text=Нет+фото'}
            alt={product.name || product.title || 'Товар'}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {(product as any).isNew && (
              <Badge className="bg-secondary text-secondary-foreground">Новинка</Badge>
            )}
            {!product.inStock && (
              <Badge variant="destructive">Нет в наличии</Badge>
            )}
          </div>

          <button
            onClick={handleLike}
            className={cn(
              'absolute top-3 right-3 h-9 w-9 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center transition-all',
              isHovered || isLiked ? 'opacity-100' : 'opacity-0',
              isLiked && 'text-destructive'
            )}
          >
            <Heart className={cn('h-5 w-5', isLiked && 'fill-current')} />
          </button>

          <div
            className={cn(
              'absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/50 to-transparent transition-all',
              isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
            )}
          >
            <Button
              onClick={handleAddToCart}
              disabled={!product.inStock}
              className="w-full"
              size="sm"
            >
              <ShoppingCart className="mr-2 h-4 w-4" />
              В корзину
            </Button>
          </div>
        </div>

        <div className="p-4">
          <h3 className="font-medium text-foreground line-clamp-2 mb-2 min-h-[2.5rem]">
            {product.name || product.title}
          </h3>

          <div className="flex items-center gap-1 mb-2">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    'h-4 w-4',
                    i < Math.floor(product.rating || 0)
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-muted-foreground/30'
                  )}
                />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">
              {product.rating || 0} ({product.reviewCount || 0})
            </span>
          </div>

          <p className="text-lg font-bold text-primary">
            {formatPrice(product.price)}
          </p>
        </div>
      </div>
    </Link>
  )
}