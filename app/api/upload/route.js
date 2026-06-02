import { NextResponse } from 'next/server'
import { v2 as cloudinary } from 'cloudinary'

export async function POST(req) {
  // Отладка: выводим переменные в консоль сервера
  console.log('=== Cloudinary Config Debug ===')
  console.log('Cloud Name:', process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME)
  console.log('API Key:', process.env.CLOUDINARY_API_KEY)
  console.log('API Secret exists:', !!process.env.CLOUDINARY_API_SECRET)
  console.log('=================================')

  // Настройка Cloudinary
  cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  })

  try {
    const formData = await req.formData()
    const file = formData.get('file')
    
    if (!file) {
      return NextResponse.json({ 
        success: false, 
        error: 'Файл не найден' 
      }, { status: 400 })
    }
    
    // Конвертируем файл в буфер
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    
    // Загружаем в Cloudinary
    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        { 
          folder: 'threadhub-products',
          resource_type: 'auto',
        },
        (error, result) => {
          if (error) reject(error)
          else resolve(result)
        }
      ).end(buffer)
    })
    
    return NextResponse.json({ 
      success: true, 
      url: result.secure_url,
      public_id: result.public_id
    })
    
  } catch (error) {
    console.error('Upload error details:', {
      message: error.message,
      http_code: error.http_code,
      name: error.name
    })
    
    return NextResponse.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 })
  }
}