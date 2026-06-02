import mongoose from 'mongoose'

const LessonProgressSchema = new mongoose.Schema({
  lessonIndex: { type: Number, required: true },
  completed: { type: Boolean, default: false },
  completedAt: { type: Date },
  lastWatchedPosition: { type: Number, default: 0 }, // секунды
})

const CourseProgressSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  courseId: { type: String, required: true },
  courseTitle: { type: String, required: true },
  courseImage: { type: String },
  lessonsProgress: [LessonProgressSchema],
  currentLessonIndex: { type: Number, default: 0 },
  completedAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
})

// Вычисляем процент выполнения
CourseProgressSchema.virtual('progressPercent').get(function() {
  if (!this.lessonsProgress || this.lessonsProgress.length === 0) return 0
  const completed = this.lessonsProgress.filter(l => l.completed).length
  return Math.round((completed / this.lessonsProgress.length) * 100)
})

export default mongoose.models.CourseProgress || mongoose.model('CourseProgress', CourseProgressSchema)