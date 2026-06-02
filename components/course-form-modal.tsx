'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, Trash2, Save, Upload, X, Image as ImageIcon, Video } from 'lucide-react'
import { toast } from 'sonner'

interface Lesson {
  id: number
  title: string
  videoUrl: string
  videoFile?: File
}

interface CourseFormModalProps {
  open: boolean
  onClose: () => void
  course?: any
  onSubmit: (courseData: any) => void
  user?: any
}

export function CourseFormModal({ open, onClose, course, onSubmit, user }: CourseFormModalProps) {
  const [title, setTitle] = useState(course?.title || '')
  const [description, setDescription] = useState(course?.description || '')
  const [price, setPrice] = useState(course?.price?.toString() || '')
  const [level, setLevel] = useState(course?.level || 'beginner')
  const [lessons, setLessons] = useState<Lesson[]>(
    course?.lessons?.length > 0 
      ? course.lessons.map((l: any, i: number) => ({ ...l, id: l.id || i })) 
      : [{ id: Date.now(), title: '', videoUrl: '' }]
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const [courseImage, setCourseImage] = useState<string | null>(course?.image || null)
  const [courseImageFile, setCourseImageFile] = useState<File | null>(null)

  useEffect(() => {
    return () => {
      if (courseImage?.startsWith('blob:')) URL.revokeObjectURL(courseImage)
      lessons.forEach(l => { if (l.videoUrl?.startsWith('blob:')) URL.revokeObjectURL(l.videoUrl) })
    }
  }, [courseImage, lessons])

  const addLesson = () => setLessons([...lessons, { id: Date.now(), title: '', videoUrl: '' }])
  const removeLesson = (id: number) => { if (lessons.length > 1) setLessons(lessons.filter(l => l.id !== id)) }
  const updateLesson = (id: number, field: keyof Lesson, value: string) => setLessons(lessons.map(l => l.id === id ? { ...l, [field]: value } : l))

  const handleCourseImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) { toast.error('Можно загрузить только изображение'); return }
    if (file.size > 5 * 1024 * 1024) { toast.error('Файл слишком большой (макс. 5 МБ)'); return }
    
    if (courseImage?.startsWith('blob:')) URL.revokeObjectURL(courseImage)
    setCourseImage(URL.createObjectURL(file))
    setCourseImageFile(file)
    toast.success('Обложка загружена!')
  }

  const removeCourseImage = () => {
    if (courseImage?.startsWith('blob:')) URL.revokeObjectURL(courseImage)
    setCourseImage(null)
    setCourseImageFile(null)
  }

  const handleLessonVideoChange = (lessonId: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('video/')) { toast.error('Можно загрузить только видео'); return }
    if (file.size > 50 * 1024 * 1024) { toast.error('Видео слишком большое (макс. 50 МБ)'); return }
    
    const current = lessons.find(l => l.id === lessonId)
    if (current?.videoUrl?.startsWith('blob:')) URL.revokeObjectURL(current.videoUrl)
    
    updateLesson(lessonId, 'videoUrl', URL.createObjectURL(file))
    updateLesson(lessonId, 'videoFile' as keyof Lesson, file as any)
    toast.success('Видео добавлено!')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    try {
      let imageUrl = '/course-placeholder.jpg'
      if (courseImageFile) {
        imageUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader()
          reader.onloadend = () => resolve(reader.result as string)
          reader.readAsDataURL(courseImageFile)
        })
      } else if (courseImage) {
        imageUrl = courseImage
      }

      const lessonsWithVideos = await Promise.all(lessons.map(async (lesson) => {
        if (lesson.videoFile) {
          const videoBase64 = await new Promise<string>((resolve) => {
            const reader = new FileReader()
            reader.onloadend = () => resolve(reader.result as string)
            reader.readAsDataURL(lesson.videoFile!)
          })
          return { ...lesson, videoUrl: videoBase64 }
        }
        return lesson
      }))

      const courseData = {
        id: course?.id || Date.now(),
        title,
        description,
        price: Number(price),
        level,
        image: imageUrl,
        lessons: lessonsWithVideos.map(l => ({
          id: l.id,
          title: l.title,
          videoUrl: l.videoUrl,
        })),
        author: course?.author || { name: 'Мастер', avatar: 'https://ui-avatars.com/api/?name=Пользователь&background=8B6F47&color=fff&size=128' },
        rating: course?.rating || 0,
        reviewCount: course?.reviewCount || 0,
        studentsCount: course?.studentsCount || 0,
        lessonsCount: lessons.length,
        seller: user?.id || user?._id,
      }
      
      await onSubmit(courseData)
      
      toast.success(course ? 'Курс обновлён!' : 'Курс создан!')
      setIsSubmitting(false)
      
      setTimeout(() => {
        onClose()
      }, 300)
      
    } catch (error) {
      console.error('Ошибка при сохранении курса:', error)
      toast.error('Ошибка: ' + (error as Error).message)
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-[#FFFBF5] border-[#E8D5C4]">
        <DialogHeader className="pb-4 border-b border-[#E8D5C4]">
          <DialogTitle className="font-serif text-2xl text-[#3D3229]">{course ? 'Редактировать курс' : 'Создать новый курс'}</DialogTitle>
          <DialogDescription className="sr-only">Форма добавления или редактирования курса</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          <div>
            <Label className="text-sm font-medium text-[#3D3229] mb-2 block">Название курса *</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Например: Вязание для начинающих" required className="border-[#E8D5C4] focus:border-[#8B6F47] bg-white h-11" />
          </div>
          <div>
            <Label className="text-sm font-medium text-[#3D3229] mb-2 block">Описание *</Label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border border-[#E8D5C4] rounded-md p-3 min-h-[100px] focus:outline-none focus:border-[#8B6F47] bg-white" placeholder="Чему научатся студенты..." required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium text-[#3D3229] mb-2 block">Цена (₽) *</Label>
              <Input type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="2990" required className="border-[#E8D5C4] focus:border-[#8B6F47] bg-white h-11" />
            </div>
            <div>
              <Label className="text-sm font-medium text-[#3D3229] mb-2 block">Уровень *</Label>
              <select value={level} onChange={(e) => setLevel(e.target.value)} className="w-full border border-[#E8D5C4] rounded-md p-2.5 bg-white focus:outline-none focus:border-[#8B6F47] h-11">
                <option value="beginner">Начинающий</option>
                <option value="intermediate">Средний</option>
                <option value="advanced">Продвинутый</option>
              </select>
            </div>
          </div>

          <div>
            <Label className="text-sm font-medium text-[#3D3229] mb-2 block">Обложка курса</Label>
            <div className="flex items-start gap-4">
              <div className="relative w-[160px] h-[100px] rounded-lg border-2 border-dashed border-[#E8D5C4] flex items-center justify-center overflow-hidden bg-[#E8D5C4]/20 flex-shrink-0">
                {courseImage ? (
                  <>
                    <img src={courseImage} alt="Course cover" className="w-full h-full object-cover" />
                    <button type="button" onClick={removeCourseImage} className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 transition-colors">
                      <X className="h-3 w-3" />
                    </button>
                  </>
                ) : (
                  <div className="text-center p-2">
                    <ImageIcon className="h-5 w-5 text-[#7D6B5D] mx-auto mb-1" />
                    <span className="text-xs text-[#7D6B5D]">Нет обложки</span>
                  </div>
                )}
              </div>
              <div className="flex-1">
                <label className="cursor-pointer inline-block">
                  <input type="file" accept="image/*" className="hidden" onChange={handleCourseImageChange} id="course-image-upload" />
                  <Button type="button" variant="outline" className="border-[#E8D5C4] hover:bg-[#E8D5C4]/30" onClick={() => document.getElementById('course-image-upload')?.click()}>
                    <Upload className="h-4 w-4 mr-2" /> 
                    {courseImage ? 'Заменить обложку' : 'Загрузить обложку'}
                  </Button>
                </label>
                <p className="text-xs text-[#7D6B5D] mt-2">JPG, PNG до 5 МБ</p>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <div className="flex items-center justify-between mb-3">
              <Label className="text-sm font-medium text-[#3D3229]">Уроки курса</Label>
              <Button type="button" onClick={addLesson} variant="outline" size="sm" className="h-9 border-[#E8D5C4] hover:bg-[#E8D5C4]/30 text-[#8B6F47]">
                <Plus className="h-4 w-4 mr-1" /> Добавить урок
              </Button>
            </div>
            <div className="space-y-3">
              {lessons.map((lesson, index) => (
                <div key={lesson.id} className="p-4 border border-[#E8D5C4] rounded-lg bg-white/50 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#7D6B5D] uppercase tracking-wide">Урок {index + 1}</span>
                    {lessons.length > 1 && <Button type="button" onClick={() => removeLesson(lesson.id)} variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:text-red-700 hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" /></Button>}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Input value={lesson.title} onChange={(e) => updateLesson(lesson.id, 'title', e.target.value)} placeholder="Название урока" required className="border-[#E8D5C4] focus:border-[#8B6F47] bg-white h-10" />
                    
                    <div className="flex gap-2">
                      <Input 
                        value={lesson.videoUrl && !lesson.videoUrl.startsWith('blob:') ? lesson.videoUrl : ''} 
                        onChange={(e) => updateLesson(lesson.id, 'videoUrl', e.target.value)} 
                        placeholder="Ссылка или файл" 
                        className="border-[#E8D5C4] focus:border-[#8B6F47] bg-white h-10" 
                      />
                      <label className="cursor-pointer flex-shrink-0">
                        <input type="file" accept="video/*" className="hidden" onChange={(e) => handleLessonVideoChange(lesson.id, e)} id={`lesson-video-${lesson.id}`} />
                        <Button type="button" variant="outline" size="icon" className="border-[#E8D5C4] hover:bg-[#E8D5C4]/30 h-10 w-10" onClick={() => document.getElementById(`lesson-video-${lesson.id}`)?.click()}>
                          <Video className="h-4 w-4" />
                        </Button>
                      </label>
                    </div>
                  </div>
                  {lesson.videoUrl?.startsWith('blob:') && (
                    <p className="text-xs text-green-600 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-green-500"></span> 
                      Видео загружено: {lessons.find(l => l.id === lesson.id)?.videoFile?.name || 'файл'}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
          <DialogFooter className="pt-6 border-t border-[#E8D5C4] gap-3">
            <Button type="button" onClick={onClose} variant="outline" className="border-[#E8D5C4] px-6">Отмена</Button>
            <Button type="submit" disabled={isSubmitting} className="bg-[#8B6F47] hover:bg-[#7a613f] text-white px-6">
              <Save className="h-4 w-4 mr-2" />
              {isSubmitting ? 'Сохранение...' : (course ? 'Обновить курс' : 'Создать курс')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}