// Mock data for ThreadHub

export interface Product {
  id: string
  name: string
  description: string
  price: number
  category: 'clothing' | 'accessories' | 'home' | 'gifts'
  image: string
  rating: number
  reviewCount: number
  inStock: boolean
  isNew: boolean
  material: string
  size: string
  weight: string
}

export interface Course {
  id: string
  title: string
  description: string
  author: {
    name: string
    avatar: string
  }
  price: number
  image: string
  rating: number
  reviewCount: number
  studentsCount: number
  lessonsCount: number
  level: 'beginner' | 'intermediate' | 'advanced'
  lessons: {
    id: string
    title: string
    duration: string
    isFree: boolean
  }[]
}

export interface User {
  id: string
  name: string
  email: string
  avatar: string
}

export interface Order {
  id: string
  date: string
  status: 'processing' | 'paid' | 'shipped' | 'delivered'
  items: {
    id: string
    name: string
    price: number
    quantity: number
    image: string
  }[]
  total: number
}

export interface Review {
  id: string
  userId: string
  userName: string
  userAvatar: string
  rating: number
  comment: string
  date: string
}

// Products
export const products: Product[] = [
  {
    id: 'prod-1',
    name: 'Уютный свитер «Зимняя сказка»',
    description: 'Мягкий свитер крупной вязки из натуральной шерсти мериноса. Идеально подходит для холодных зимних вечеров.',
    price: 4500,
    category: 'clothing',
    image: 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=400&h=400&fit=crop',
    rating: 4.8,
    reviewCount: 24,
    inStock: true,
    isNew: true,
    material: 'Шерсть мериноса 100%',
    size: 'S-XL',
    weight: '450 г',
  },
  {
    id: 'prod-2',
    name: 'Шапка с помпоном «Снежинка»',
    description: 'Тёплая шапка с натуральным меховым помпоном. Подходит для морозной погоды.',
    price: 1500,
    category: 'accessories',
    image: 'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?w=400&h=400&fit=crop',
    rating: 4.9,
    reviewCount: 56,
    inStock: true,
    isNew: false,
    material: 'Шерсть альпака',
    size: 'Универсальный',
    weight: '120 г',
  },
  {
    id: 'prod-3',
    name: 'Плед «Домашний уют»',
    description: 'Большой вязаный плед для всей семьи. Создаёт атмосферу тепла и уюта.',
    price: 6500,
    category: 'home',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=400&fit=crop',
    rating: 5.0,
    reviewCount: 18,
    inStock: true,
    isNew: true,
    material: 'Хлопок + акрил',
    size: '150x200 см',
    weight: '1200 г',
  },
  {
    id: 'prod-4',
    name: 'Варежки «Морозко»',
    description: 'Пушистые варежки с узором из снежинок. Двойная вязка для максимального тепла.',
    price: 890,
    category: 'accessories',
    image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop',
    rating: 4.7,
    reviewCount: 34,
    inStock: true,
    isNew: false,
    material: 'Шерсть + ангора',
    size: 'S-L',
    weight: '80 г',
  },
  {
    id: 'prod-5',
    name: 'Кардиган «Осенний лист»',
    description: 'Элегантный кардиган с узором в виде листьев. Идеален для офиса и прогулок.',
    price: 5200,
    category: 'clothing',
    image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400&h=400&fit=crop',
    rating: 4.6,
    reviewCount: 12,
    inStock: true,
    isNew: false,
    material: 'Мохер + шерсть',
    size: 'XS-L',
    weight: '380 г',
  },
  {
    id: 'prod-6',
    name: 'Подушка «Скандинавия»',
    description: 'Декоративная подушка в скандинавском стиле. Отлично впишется в любой интерьер.',
    price: 1800,
    category: 'home',
    image: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=400&h=400&fit=crop',
    rating: 4.8,
    reviewCount: 28,
    inStock: true,
    isNew: true,
    material: 'Хлопок 100%',
    size: '45x45 см',
    weight: '350 г',
  },
  {
    id: 'prod-7',
    name: 'Шарф «Бесконечность»',
    description: 'Снуд-трансформер, который можно носить разными способами.',
    price: 2100,
    category: 'accessories',
    image: 'https://images.unsplash.com/photo-1457545195570-67f207084966?w=400&h=400&fit=crop',
    rating: 4.9,
    reviewCount: 45,
    inStock: true,
    isNew: false,
    material: 'Кашемир + шерсть',
    size: '30x180 см',
    weight: '200 г',
  },
  {
    id: 'prod-8',
    name: 'Набор для новорождённого',
    description: 'Милый комплект: шапочка, пинетки и комбинезон. Идеальный подарок!',
    price: 3500,
    category: 'gifts',
    image: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=400&h=400&fit=crop',
    rating: 5.0,
    reviewCount: 67,
    inStock: true,
    isNew: true,
    material: 'Детская шерсть (гипоаллергенная)',
    size: '0-6 мес',
    weight: '250 г',
  },
]

// Courses
export const courses: Course[] = [
  {
    id: 'course-1',
    title: 'Вязание для начинающих',
    description: 'Полный курс для тех, кто никогда не держал спицы в руках. Научитесь основам и свяжите свой первый шарф!',
    author: {
      name: 'Анна Петрова',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    },
    price: 2990,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&h=400&fit=crop',
    rating: 4.9,
    reviewCount: 156,
    studentsCount: 1234,
    lessonsCount: 12,
    level: 'beginner',
    lessons: [
      { id: 'l1', title: 'Введение в вязание', duration: '15 мин', isFree: true },
      { id: 'l2', title: 'Выбор пряжи и спиц', duration: '20 мин', isFree: true },
      { id: 'l3', title: 'Набор петель', duration: '25 мин', isFree: false },
      { id: 'l4', title: 'Лицевые петли', duration: '30 мин', isFree: false },
      { id: 'l5', title: 'Изнаночные петли', duration: '30 мин', isFree: false },
      { id: 'l6', title: 'Резинка 1x1 и 2x2', duration: '35 мин', isFree: false },
      { id: 'l7', title: 'Закрытие петель', duration: '20 мин', isFree: false },
      { id: 'l8', title: 'Вяжем первый шарф', duration: '45 мин', isFree: false },
      { id: 'l9', title: 'Исправление ошибок', duration: '25 мин', isFree: false },
      { id: 'l10', title: 'Уход за изделиями', duration: '15 мин', isFree: false },
      { id: 'l11', title: 'Советы по выбору узоров', duration: '20 мин', isFree: false },
      { id: 'l12', title: 'Ваш первый проект', duration: '40 мин', isFree: false },
    ],
  },
  {
    id: 'course-2',
    title: 'Узоры и косы',
    description: 'Освойте технику вязания сложных узоров и кос. Создавайте уникальные изделия!',
    author: {
      name: 'Мария Иванова',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
    },
    price: 3990,
    image: 'https://images.unsplash.com/photo-1544967082-d9d25d867d66?w=600&h=400&fit=crop',
    rating: 4.8,
    reviewCount: 89,
    studentsCount: 567,
    lessonsCount: 15,
    level: 'intermediate',
    lessons: [
      { id: 'l1', title: 'Введение в узоры', duration: '20 мин', isFree: true },
      { id: 'l2', title: 'Простые косы', duration: '30 мин', isFree: false },
      { id: 'l3', title: 'Двойные косы', duration: '35 мин', isFree: false },
      { id: 'l4', title: 'Ажурные узоры', duration: '40 мин', isFree: false },
      { id: 'l5', title: 'Комбинирование узоров', duration: '45 мин', isFree: false },
    ],
  },
  {
    id: 'course-3',
    title: 'Вязание игрушек амигуруми',
    description: 'Научитесь создавать очаровательные вязаные игрушки в японской технике амигуруми.',
    author: {
      name: 'Елена Сидорова',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop',
    },
    price: 2490,
    image: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=600&h=400&fit=crop',
    rating: 4.9,
    reviewCount: 203,
    studentsCount: 890,
    lessonsCount: 10,
    level: 'beginner',
    lessons: [
      { id: 'l1', title: 'Что такое амигуруми', duration: '15 мин', isFree: true },
      { id: 'l2', title: 'Магическое кольцо', duration: '25 мин', isFree: true },
      { id: 'l3', title: 'Вяжем мишку', duration: '60 мин', isFree: false },
    ],
  },
  {
    id: 'course-4',
    title: 'Мастер-класс: Свитер с нуля',
    description: 'Продвинутый курс по созданию идеально сидящего свитера. Расчёт петель, реглан, отделка.',
    author: {
      name: 'Анна Петрова',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    },
    price: 4990,
    image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600&h=400&fit=crop',
    rating: 4.7,
    reviewCount: 45,
    studentsCount: 234,
    lessonsCount: 18,
    level: 'advanced',
    lessons: [
      { id: 'l1', title: 'Снятие мерок', duration: '30 мин', isFree: true },
      { id: 'l2', title: 'Расчёт петель', duration: '40 мин', isFree: false },
      { id: 'l3', title: 'Реглан сверху', duration: '50 мин', isFree: false },
    ],
  },
  {
    id: 'course-5',
    title: 'Вязание крючком: основы',
    description: 'Освойте технику вязания крючком с нуля. Салфетки, цветы, корзинки и многое другое.',
    author: {
      name: 'Ольга Козлова',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop',
    },
    price: 2790,
    image: 'https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=600&h=400&fit=crop',
    rating: 4.8,
    reviewCount: 112,
    studentsCount: 678,
    lessonsCount: 14,
    level: 'beginner',
    lessons: [
      { id: 'l1', title: 'Знакомство с крючком', duration: '20 мин', isFree: true },
      { id: 'l2', title: 'Воздушные петли', duration: '15 мин', isFree: true },
      { id: 'l3', title: 'Столбики без накида', duration: '25 мин', isFree: false },
    ],
  },
  {
    id: 'course-6',
    title: 'Цветовые сочетания в вязании',
    description: 'Научитесь подбирать пряжу и создавать гармоничные цветовые комбинации.',
    author: {
      name: 'Мария Иванова',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
    },
    price: 1990,
    image: 'https://images.unsplash.com/photo-1558171813-4c088753af8f?w=600&h=400&fit=crop',
    rating: 4.6,
    reviewCount: 34,
    studentsCount: 189,
    lessonsCount: 8,
    level: 'intermediate',
    lessons: [
      { id: 'l1', title: 'Теория цвета', duration: '25 мин', isFree: true },
      { id: 'l2', title: 'Цветовой круг', duration: '20 мин', isFree: false },
    ],
  },
]

// Reviews
export const reviews: Review[] = [
  {
    id: 'rev-1',
    userId: 'user-1',
    userName: 'Екатерина',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    rating: 5,
    comment: 'Прекрасный курс! Наконец-то научилась вязать. Анна объясняет очень понятно.',
    date: '2024-01-15',
  },
  {
    id: 'rev-2',
    userId: 'user-2',
    userName: 'Ольга',
    userAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
    rating: 4,
    comment: 'Хороший курс, но хотелось бы больше практических заданий.',
    date: '2024-01-10',
  },
  {
    id: 'rev-3',
    userId: 'user-3',
    userName: 'Наталья',
    userAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop',
    rating: 5,
    comment: 'Свитер получился идеальный! Спасибо за подробные объяснения расчётов.',
    date: '2024-01-08',
  },
  {
    id: 'rev-4',
    userId: 'user-4',
    userName: 'Анастасия',
    userAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop',
    rating: 5,
    comment: 'Плед просто восхитительный! Очень тёплый и уютный. Заказала ещё один в подарок.',
    date: '2024-01-05',
  },
]

// Orders
export const orders: Order[] = [
  {
    id: 'TH-2024-00123',
    date: '2024-01-15',
    status: 'delivered',
    items: [
      { id: 'prod-1', name: 'Уютный свитер «Зимняя сказка»', price: 4500, quantity: 1, image: 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=100&h=100&fit=crop' },
    ],
    total: 4500,
  },
  {
    id: 'TH-2024-00124',
    date: '2024-01-18',
    status: 'paid',
    items: [
      { id: 'prod-2', name: 'Шапка с помпоном «Снежинка»', price: 1500, quantity: 1, image: 'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?w=100&h=100&fit=crop' },
      { id: 'prod-4', name: 'Варежки «Морозко»', price: 890, quantity: 2, image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=100&h=100&fit=crop' },
    ],
    total: 3280,
  },
  {
    id: 'TH-2024-00125',
    date: '2024-01-20',
    status: 'processing',
    items: [
      { id: 'prod-3', name: 'Плед «Домашний уют»', price: 6500, quantity: 1, image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=100&h=100&fit=crop' },
    ],
    total: 6500,
  },
]

// Test users
export const testUsers: User[] = [
  {
    id: 'user-1',
    name: 'Екатерина Смирнова',
    email: 'test@example.com',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
  },
]

// Categories
export const categories = [
  { id: 'clothing', name: 'Одежда', icon: '👔' },
  { id: 'accessories', name: 'Аксессуары', icon: '🧣' },
  { id: 'home', name: 'Дом', icon: '🏠' },
  { id: 'gifts', name: 'Подарки', icon: '🎁' },
]

// Levels
export const levels = [
  { id: 'beginner', name: 'Начинающий' },
  { id: 'intermediate', name: 'Средний' },
  { id: 'advanced', name: 'Продвинутый' },
]

// Format price in rubles
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

// Get status badge color
export function getStatusColor(status: Order['status']): string {
  switch (status) {
    case 'processing':
      return 'bg-yellow-100 text-yellow-800'
    case 'paid':
      return 'bg-green-100 text-green-800'
    case 'shipped':
      return 'bg-blue-100 text-blue-800'
    case 'delivered':
      return 'bg-primary/10 text-primary'
    default:
      return 'bg-muted text-muted-foreground'
  }
}

// Get status label
export function getStatusLabel(status: Order['status']): string {
  switch (status) {
    case 'processing':
      return 'В обработке'
    case 'paid':
      return 'Оплачен'
    case 'shipped':
      return 'Отправлен'
    case 'delivered':
      return 'Доставлен'
    default:
      return status
  }
}

// Get level label
export function getLevelLabel(level: Course['level']): string {
  switch (level) {
    case 'beginner':
      return 'Начинающий'
    case 'intermediate':
      return 'Средний'
    case 'advanced':
      return 'Продвинутый'
    default:
      return level
  }
}

// Get level color
export function getLevelColor(level: Course['level']): string {
  switch (level) {
    case 'beginner':
      return 'bg-green-100 text-green-800'
    case 'intermediate':
      return 'bg-yellow-100 text-yellow-800'
    case 'advanced':
      return 'bg-red-100 text-red-800'
    default:
      return 'bg-muted text-muted-foreground'
  }
}
