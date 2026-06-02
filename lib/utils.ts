import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCount(count: number, titles: [string, string, string]): string {
  const [one, few, many] = titles
  const lastDigit = count % 10
  const lastTwoDigits = count % 100
  
  // Исключения: 11-14 всегда "множественное"
  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) {
    return `${count} ${many}`
  }
  
  if (lastDigit === 1) {
    return `${count} ${one}`
  }
  
  if (lastDigit >= 2 && lastDigit <= 4) {
    return `${count} ${few}`
  }
  
  return `${count} ${many}`
}

export function formatStudentsCount(count: number): string {
  return formatCount(count, ['ученик', 'ученика', 'учеников'])
}

export function formatItemsCount(count: number, item: 'товар' | 'мастер' | 'заказ'): string {
  const variants: Record<string, [string, string, string]> = {
    товар: ['товар', 'товара', 'товаров'],
    мастер: ['мастер', 'мастера', 'мастеров'],
    заказ: ['заказ', 'заказа', 'заказов'],
  }
  return formatCount(count, variants[item] || [item, `${item}а`, `${item}ов`])
}