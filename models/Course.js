import mongoose from 'mongoose'

const CourseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  image: { type: String },
  seller: { type: String, required: true, ref: 'User' },
  author: {
  name: { type: String, default: 'Мастер' },
  avatar: { type: String, default: 'https://ui-avatars.com/api/?name=Пользователь&background=8B6F47&color=fff&size=128' }
},
  
  // Массив уроков
  lessons: [{
    title: { type: String, required: true },
    description: { type: String },
    videoUrl: { type: String },
    duration: { type: String },
    order: { type: Number, default: 0 },
  }],
  
  studentsCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
})

//  считает уроки из массива
CourseSchema.virtual('lessonsCount').get(function() {
  return this.lessons?.length || 0
})

// Включаем виртуальные поля при toObject() и toJSON()
CourseSchema.set('toObject', { virtuals: true })
CourseSchema.set('toJSON', { virtuals: true })

export default mongoose.models.Course || mongoose.model('Course', CourseSchema)