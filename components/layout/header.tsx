'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation' 
import { useState } from 'react'
import { Search, Menu, X, User, LogOut, Settings, ShoppingBag, BookOpen, ShoppingCart, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { YarnIcon } from '@/components/ui/yarn-logo' 
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/lib/auth-context'
import { useCart } from '@/lib/cart-context'
import { cn } from '@/lib/utils'


// Minimalist yarn ball with needles logo (line art)
function YarnLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Yarn ball */}
      <circle cx="20" cy="22" r="10" />
      {/* Yarn threads on ball */}
      <path d="M12 18 Q20 14, 28 18" />
      <path d="M12 22 Q20 26, 28 22" />
      <path d="M14 26 Q20 22, 26 26" />
      {/* Left needle */}
      <line x1="6" y1="6" x2="18" y2="18" strokeWidth="2" />
      <circle cx="5" cy="5" r="1.5" fill="currentColor" />
      {/* Right needle */}
      <line x1="34" y1="6" x2="22" y2="18" strokeWidth="2" />
      <circle cx="35" cy="5" r="1.5" fill="currentColor" />
    </svg>
  )
}

// Small yarn ball icon for cart badge
function SmallYarnIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      className={className}
      fill="currentColor"
    >
      <circle cx="6" cy="6" r="5" />
      <path d="M2 5 Q6 3, 10 5" fill="none" stroke="white" strokeWidth="0.8" />
      <path d="M2 7 Q6 9, 10 7" fill="none" stroke="white" strokeWidth="0.8" />
    </svg>
  )
}

// Logo with text
function Logo() {
  return (
    <Link href="/" className="flex items-center gap-1 group">
      {/* Текст логотипа рукописным шрифтом */}
      <span className="font-yarn text-[#8B6F47] text-3xl leading-none group-hover:opacity-90 transition-opacity">
        ThreadHub
      </span>
      
      {/* Декоративный клубок справа от текста */}
      <svg
        viewBox="0 0 24 24"
        className="h-7 w-7 text-[#D4A574] stroke-[#8B6F47] stroke-[1.5] ml-0.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Клубок */}
        <circle cx="12" cy="12" r="9" fill="#D4A574" />
        
        {/* Нити на клубке */}
        <path d="M5 9 Q12 7, 19 9" />
        <path d="M5 12 Q12 15, 19 12" />
        <path d="M7 15 Q12 13, 17 15" />
        
        {/* Нитка, ведущая от текста к клубку */}
        <path 
          d="M3 12 Q6 10, 9 12" 
          stroke="#8B6F47" 
          strokeWidth="1.5"
          fill="none"
        />
      </svg>
    </Link>
  )
}

const navItems = [
  { href: '/', label: 'Главная' },
  { href: '/products', label: 'Товары' },
  { href: '/courses', label: 'Курсы' },
  { href: '/about', label: 'О нас' },
]

export function Header() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, isAuthenticated, logout } = useAuth()
  const { totalItems } = useCart()
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container mx-auto flex h-16 items-center px-4">
        {/* Logo */}
        <Logo />

        {/* Desktop Navigation - Centered */}
        <nav className="hidden md:flex flex-1 items-center justify-center gap-6">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'text-sm font-medium transition-colors hover:text-primary',
                pathname === item.href
                  ? 'text-primary'
                  : 'text-muted-foreground'
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right Side Actions */}
        <div className="flex items-center gap-2 ml-auto">
          {/* Search */}
<div className="hidden md:flex items-center">
  {isSearchOpen ? (
    <form 
      onSubmit={(e) => {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)
        const query = formData.get('search')?.toString().trim()
        if (query && query.length >= 2) {
          router.push(`/search?q=${encodeURIComponent(query)}`)
          setIsSearchOpen(false)
        }
      }}
      className="flex items-center gap-2 animate-in slide-in-from-right-4"
    >
      <Input
        name="search"
        type="search"
        placeholder="Поиск..."
        className="w-48 lg:w-64"
        autoFocus
      />
      <Button type="submit" variant="ghost" size="icon">
        <Search className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => setIsSearchOpen(false)}
      >
        <X className="h-4 w-4" />
      </Button>
    </form>
  ) : (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setIsSearchOpen(true)}
    >
      <Search className="h-5 w-5" />
    </Button>
  )}
</div>

          {/* Cart - Standard shopping cart icon */}
          <Link href="/cart">
            <Button variant="ghost" size="icon" className="relative">
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 items-center gap-0.5 rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground">
                  <SmallYarnIcon className="h-2.5 w-2.5" />
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </Button>
          </Link>

          {/* User Menu */}
          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="h-8 w-8 rounded-full object-cover"
                    />
                  ) : (
                    <User className="h-5 w-5" />
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-[#FFFBF5] border-[#E8D5C4]">
  <div className="px-2 py-1.5">
    <p className="text-sm font-medium text-[#3D3229]">{user?.name}</p>
    <p className="text-xs text-[#7D6B5D]">{user?.email}</p>
  </div>
  <DropdownMenuSeparator className="bg-[#E8D5C4]" />
  
  <DropdownMenuItem asChild className="hover:bg-[#E8D5C4]/30 cursor-pointer">
    <Link href="/profile?tab=orders" className="cursor-pointer">
      <ShoppingBag className="mr-2 h-4 w-4" />
      Мои заказы
    </Link>
  </DropdownMenuItem>
  
  <DropdownMenuItem asChild className="hover:bg-[#E8D5C4]/30 cursor-pointer">
    <Link href="/profile?tab=courses" className="cursor-pointer">
      <BookOpen className="mr-2 h-4 w-4" />
      Мои курсы
    </Link>
  </DropdownMenuItem>

  <DropdownMenuItem asChild className="hover:bg-[#E8D5C4]/30 cursor-pointer">
    <Link href="/profile?tab=products" className="cursor-pointer">
      <Package className="mr-2 h-4 w-4" />
      Мои товары
    </Link>
  </DropdownMenuItem>

  <DropdownMenuItem asChild className="hover:bg-[#E8D5C4]/30 cursor-pointer">
    <Link href="/profile?tab=settings" className="cursor-pointer">
      <Settings className="mr-2 h-4 w-4" />
      Настройки
    </Link>
  </DropdownMenuItem>
  
  <DropdownMenuSeparator className="bg-[#E8D5C4]" />
  <DropdownMenuItem onClick={logout} className="text-red-600 hover:bg-red-50 cursor-pointer">
    <LogOut className="mr-2 h-4 w-4" />
    Выйти
  </DropdownMenuItem>
</DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Войти
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Регистрация</Button>
              </Link>
            </div>
          )}

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-background animate-in slide-in-from-top-2">
          <div className="container mx-auto px-4 py-4 space-y-4">
            {/* Search */}
<form 
  onSubmit={(e) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const query = formData.get('search')?.toString().trim()
    if (query && query.length >= 2) {
      router.push(`/search?q=${encodeURIComponent(query)}`)
      setIsMobileMenuOpen(false)
    }
  }}
  className="relative"
>
  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7D6B5D]" />
  <Input
    name="search"
    type="search"
    placeholder="Поиск товаров и курсов..."
    className="pl-10 border-[#E8D5C4] focus:border-[#8B6F47]"
  />
</form>

            {/* Nav Items */}
            <nav className="space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    pathname === item.href
                      ? 'bg-primary/10 text-primary'
                      : 'hover:bg-muted'
                  )}
                >
                  <span>{item.label}</span>
                </Link>
              ))}
            </nav>

            {/* Auth Buttons for Mobile */}
            {!isAuthenticated && (
              <div className="flex gap-2 pt-2 border-t border-border">
                <Link href="/login" className="flex-1">
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Войти
                  </Button>
                </Link>
                <Link href="/register" className="flex-1">
                  <Button
                    className="w-full"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Регистрация
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
