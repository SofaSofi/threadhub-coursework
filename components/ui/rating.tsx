'use client'

import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

interface RatingProps {
  value: number
  max?: number
  size?: 'sm' | 'md' | 'lg'
  showValue?: boolean
  reviewCount?: number
  interactive?: boolean
  onChange?: (value: number) => void
  className?: string
}

export function Rating({
  value,
  max = 5,
  size = 'md',
  showValue = false,
  reviewCount,
  interactive = false,
  onChange,
  className,
}: RatingProps) {
  const sizeClasses = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5',
  }

  const handleClick = (index: number) => {
    if (interactive && onChange) {
      onChange(index + 1)
    }
  }

  return (
    <div className={cn('flex items-center gap-1', className)}>
      <div className="flex">
        {[...Array(max)].map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => handleClick(i)}
            disabled={!interactive}
            className={cn(
              'p-0.5 transition-colors',
              interactive && 'hover:scale-110 cursor-pointer'
            )}
          >
            <Star
              className={cn(
                sizeClasses[size],
                i < Math.floor(value)
                  ? 'fill-yellow-400 text-yellow-400'
                  : i < value
                  ? 'fill-yellow-400/50 text-yellow-400'
                  : 'text-muted-foreground/30'
              )}
            />
          </button>
        ))}
      </div>
      {(showValue || reviewCount !== undefined) && (
        <span className="text-sm text-muted-foreground">
          {showValue && value.toFixed(1)}
          {reviewCount !== undefined && ` (${reviewCount})`}
        </span>
      )}
    </div>
  )
}
