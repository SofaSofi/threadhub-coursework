import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Product from '@/models/Product'
import Course from '@/models/Course'

export async function GET() {
  try {
    await dbConnect()

    // Добавляем товары, если их нет
    const existingProducts = await Product.countDocuments()
    if (existingProducts === 0) {
      await Product.insertMany([
        {
          title: 'Шерстяной шарф ручной вязки',
          description: 'Тёплый шарф из мериносовой шерсти. Идеально для зимы.',
          price: 2500,
          category: 'Аксессуары',
          image: 'https://placehold.co/400x300/E8D5C4/8B6F47?text=Нет+фото',
          inStock: true
        },
        {
          title: 'Набор спиц для начинающих',
          description: 'Бамбуковые спицы разных размеров в удобном чехле.',
          price: 1200,
          category: 'Для дома',
          image: 'https://placehold.co/400x300/E8D5C4/8B6F47?text=Нет+фото',
          inStock: true
        }
      ])
    }

    // Добавляем курсы, если их нет
    const existingCourses = await Course.countDocuments()
    if (existingCourses === 0) {
      await Course.insertMany([
        {
          title: 'Вязание для начинающих: первые шаги',
          description: 'Научитесь набирать петли, вязать лицевые и изнаночные.',
          price: 1500,
          level: 'beginner',
          image: '/course-placeholder.jpg',
          lessons: [{ title: 'Введение', videoUrl: '' }]
        },
        {
          title: 'Ажурные узоры: продвинутый уровень',
          description: 'Сложные схемы для опытных мастеров. Создание воздушных полотен.',
          price: 3500,
          level: 'advanced',
          image: '/course-placeholder.jpg',
          lessons: [{ title: 'Подбор пряжи', videoUrl: '' }]
        }
      ])
    }

    return NextResponse.json({ 
      success: true, 
      message: '✅ Тестовые данные добавлены в базу!' 
    })
  } catch (error) {
    return NextResponse.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 })
  }
}