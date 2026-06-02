import mongoose from 'mongoose'
import dotenv from 'dotenv'
import Product from '../models/Product.js'
import Course from '../models/Course.js'
import User from '../models/User.js'
import Review from '../models/Review.js'
import bcrypt from 'bcryptjs'

dotenv.config({ path: '.env.local' })
const MONGODB_URI = process.env.MONGODB_URI

const courseImages = {
  basics: '/images/courses/course-basics.png',
  amigurumi: '/images/courses/course-amigurumi.png',
  crochet: '/images/courses/course-crochet.png',
  advanced: '/images/courses/course-advanced.png',
}

// ✅ ОДНО ВИДЕО ДЛЯ ВСЕХ УРОКОВ
const VIDEO_FILE = '/videos/lesson-demo.mp4'

async function seed() {
  try {
    // Подключение к базе данных
    await mongoose.connect(MONGODB_URI)
    console.log('Подключение к MongoDB')

    // Очистка коллекций
    await Product.deleteMany({})
    await Course.deleteMany({})
    await Review.deleteMany({})
    console.log('Коллекции очищены')

    // Создание мастеров
    const createMaster = async (name, email, avatar) => {
      let user = await User.findOne({ email })
      if (!user) {
        user = await User.create({ 
          name, 
          email, 
          password: '123456', 
          avatar, 
          role: 'master',
          createdAt: new Date() 
        })
        console.log(`Создан мастер: ${name}`)
      } else {
        console.log(`Найден мастер: ${name}`)
      }
      return user
    }

    // Создание администратора
const adminEmail = 'admin@threadhub.ru'
const adminPassword = 'admin12345'

let admin = await User.findOne({ email: adminEmail })
if (!admin) {
  const hashedPass = await bcrypt.hash(adminPassword, 10)
  admin = await User.create({
    name: 'Главный Админ',
    email: adminEmail,
    password: hashedPass,
    role: 'admin', 
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop'
  })
  console.log('✅ Создан Администратор: admin@threadhub.ru / admin12345')
} else {
  console.log('ℹ️ Администратор уже есть в базе')
}

    const anna = await createMaster('Анна Петрова', 'anna@threadhub.ru', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop')
    const maria = await createMaster('Мария Иванова', 'maria@threadhub.ru', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop')
    const elena = await createMaster('Елена Смирнова', 'elena@threadhub.ru', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop')

    // Создание товаров
    const products = [
      { title: 'Шерстяной шарф с косами', description: 'Тёплый шарф из мериноса.', price: 2890, category: 'Аксессуары', image: '/images/products/scarf.png', inStock: true, seller: anna._id },
      { title: 'Шапка бини с помпоном', description: 'Стильная шапка из альпаки.', price: 2190, category: 'Одежда', image: '/images/products/hat.png', inStock: true, seller: anna._id },
      { title: 'Детский плед "Облачко"', description: 'Нежный плед для малышей.', price: 3900, category: 'Для дома', image: '/images/products/blanket.png', inStock: true, seller: anna._id },
      { title: 'Сумка-шоппер вязаная', description: 'Вместительная сумка крючком.', price: 2490, category: 'Аксессуары', image: '/images/products/yarn.png', inStock: true, seller: maria._id },
      { title: 'Плед крупной вязки', description: 'Трендовый плед из ленты.', price: 8900, category: 'Для дома', image: '/images/products/blanket.png', inStock: true, seller: maria._id },
      { title: 'Носки ручной вязки', description: 'Тёплые носки с узором.', price: 1590, category: 'Одежда', image: '/images/products/socks.png', inStock: true, seller: elena._id },
      { title: 'Варежки с узором', description: 'Норвежский узор, шерсть 80%.', price: 1690, category: 'Аксессуары', image: '/images/products/socks.png', inStock: true, seller: elena._id },
      { title: 'Набор пряжи "Меринос"', description: '5 мотков нежной пряжи.', price: 2790, category: 'Материалы', image: '/images/products/yarn.png', inStock: true, seller: elena._id },
    ]
    await Product.insertMany(products)
    console.log(`Загружено ${products.length} товаров`)

    // Создание курсов
    const courses = [
      {
        title: 'Вязание спицами: с нуля',
        description: 'Полный курс для новичков от Анны.',
        price: 2990, level: 'beginner', image: courseImages.basics,
        seller: anna._id,
        author: { name: anna.name, avatar: anna.avatar },
        lessonsCount: 8, studentsCount: 124, rating: 4.9, reviewCount: 42,
        lessons: [
          { title: 'Введение', videoUrl: VIDEO_FILE, duration: '15:00' }, 
          { title: 'Набор петель', videoUrl: VIDEO_FILE, duration: '20:00' },
          { title: 'Лицевые петли', videoUrl: VIDEO_FILE, duration: '18:00' },
          { title: 'Изнаночные петли', videoUrl: VIDEO_FILE, duration: '17:00' }
        ]
      },
      {
        title: 'Амигуруми: вязаные игрушки',
        description: 'Создаем милых зайчиков и мишек.',
        price: 4500, level: 'intermediate', image: courseImages.amigurumi,
        seller: anna._id,
        author: { name: anna.name, avatar: anna.avatar },
        lessonsCount: 12, studentsCount: 89, rating: 4.8, reviewCount: 31,
        lessons: [
          { title: 'Волшебное кольцо', videoUrl: VIDEO_FILE, duration: '18:00' }, 
          { title: 'Сборка игрушки', videoUrl: VIDEO_FILE, duration: '25:00' },
          { title: 'Оформление мордочки', videoUrl: VIDEO_FILE, duration: '22:00' }
        ]
      },
      {
        title: 'Вязание крючком: салфетки',
        description: 'Изящные узоры и мотивы с Марией.',
        price: 3900, level: 'intermediate', image: courseImages.crochet,
        seller: maria._id,
        author: { name: maria.name, avatar: maria.avatar },
        lessonsCount: 9, studentsCount: 67, rating: 4.8, reviewCount: 24,
        lessons: [
          { title: 'Основы филейного вязания', videoUrl: VIDEO_FILE, duration: '20:00' }, 
          { title: 'Круглая салфетка', videoUrl: VIDEO_FILE, duration: '35:00' },
          { title: 'Квадратный мотив', videoUrl: VIDEO_FILE, duration: '28:00' }
        ]
      },
      {
        title: 'Вязание носков: от А до Я',
        description: 'Идеальные носки с Еленой.',
        price: 3490, level: 'beginner', image: courseImages.advanced,
        seller: elena._id,
        author: { name: elena.name, avatar: elena.avatar },
        lessonsCount: 11, studentsCount: 156, rating: 4.9, reviewCount: 53,
        lessons: [
          { title: 'Расчет петель', videoUrl: VIDEO_FILE, duration: '16:00' }, 
          { title: 'Пятка бумеранг', videoUrl: VIDEO_FILE, duration: '28:00' },
          { title: 'Мысок и завершение', videoUrl: VIDEO_FILE, duration: '24:00' }
        ]
      }
    ]
    await Course.insertMany(courses)
    console.log(`Загружено ${courses.length} курсов`)

    // Шаблоны отзывов для товаров
    const productReviewTemplates = [
      { authorName: 'Ольга', rating: 5, comment: 'Шарф просто волшебный! Тёплый и красивый.' },
      { authorName: 'Мария', rating: 4, comment: 'Качество отличное, доставка быстрая.' },
      { authorName: 'Анна', rating: 5, comment: 'Заказала в подарок — все в восторге!' },
      { authorName: 'Екатерина', rating: 5, comment: 'Руки мастера чувствуются в каждой петельке.' },
    ]

    // Шаблоны отзывов для курсов
    const courseReviewTemplates = [
      { authorName: 'Анна', rating: 5, comment: 'Курс очень понятный, всё разложено по полочкам!' },
      { authorName: 'Екатерина', rating: 5, comment: 'Научилась вязать за неделю, спасибо!' },
      { authorName: 'Ольга', rating: 4, comment: 'Хорошая подача, но хотелось бы больше практики.' },
      { authorName: 'Мария', rating: 5, comment: 'Лучший курс по амигуруми, который я нашла!' },
    ]

    // Добавление отзывов ко всем товарам (1-2 на каждый)
    const allProducts = await Product.find()
    for (const product of allProducts) {
      const count = Math.floor(Math.random() * 2) + 1
      for (let i = 0; i < count; i++) {
        const template = productReviewTemplates[Math.floor(Math.random() * productReviewTemplates.length)]
        await Review.create({
          itemId: product._id.toString(),
          type: 'product',
          ...template,
          createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)
        })
      }
    }
    console.log(`Добавлены отзывы к ${allProducts.length} товарам`)

    // Добавление отзывов ко всем курсам (1-2 на каждый)
    const allCourses = await Course.find()
    for (const course of allCourses) {
      const count = Math.floor(Math.random() * 2) + 1
      for (let i = 0; i < count; i++) {
        const template = courseReviewTemplates[Math.floor(Math.random() * courseReviewTemplates.length)]
        await Review.create({
          itemId: course._id.toString(),
          type: 'course',
          ...template,
          createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)
        })
      }
    }
    console.log(`Добавлены отзывы к ${allCourses.length} курсам`)

    console.log('База успешно обновлена')
    process.exit(0)
  } catch (err) {
    console.error('Ошибка:', err)
    process.exit(1)
  }
}

seed()