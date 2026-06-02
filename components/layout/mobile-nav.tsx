'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Grid3X3, BookOpen } from 'lucide-react'
import { useCart } from '@/lib/cart-context'
import { cn } from '@/lib/utils'

// Yarn basket icon for cart
function YarnBasketIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <ellipse cx="12" cy="8" rx="7" ry="3" />
      <path d="M5 8v8a7 3 0 0 0 14 0V8" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 9v6" />
      <path d="M9 12h6" />
    </svg>
  )
}

const navItems = [
  { href: '/', label: 'Главная', icon: Home },
  { href: '/products', label: 'Товары', icon: Grid3X3 },
  { href: '/courses', label: 'Курсы', icon: BookOpen },
]

export function MobileNav() {
  const pathname = usePathname()
  const { totalItems } = useCart()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-background border-t border-border safe-area-inset-bottom">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center gap-1 w-full h-full transition-colors',
                isActive ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          )
        })}
        <Link
          href="/cart"
          className={cn(
            'flex flex-col items-center justify-center gap-1 w-full h-full transition-colors relative',
            pathname === '/cart' ? 'text-primary' : 'text-muted-foreground'
          )}
        >
          <div className="relative">
            <YarnBasketIcon className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground">
                {totalItems > 9 ? '9+' : totalItems}
              </span>
            )}
          </div>
          <span className="text-[10px] font-medium">Корзина</span>
        </Link>
      </div>
    </nav>
  )
}
