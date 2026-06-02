'use client'

import { useState, useEffect } from 'react'
import { Star, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'

type Review = {
  _id: string
  authorName: string
  rating: number
  comment: string
  createdAt: string
}

interface ReviewsListProps {
  itemId: string
  type: 'product' | 'course'
}

export function ReviewsList({ itemId, type }: ReviewsListProps) {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  
  // Состояние формы
  const [authorName, setAuthorName] = useState('')
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Загрузка отзывов
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await fetch(`/api/reviews?itemId=${itemId}&type=${type}`)
        const data = await res.json()
        if (data.success) setReviews(data.reviews)
      } catch (error) {
        console.error('Error loading reviews:', error)
      } finally {
        setLoading(false)
      }
    }
    if (itemId) fetchReviews()
  }, [itemId, type])

  // Отправка отзыва
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!authorName || !comment) return

    setSubmitting(true)
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId, type, authorName, rating, comment }),
      })
      const data = await res.json()
      
      if (data.success) {
        setReviews([data.review, ...reviews]) // Добавляем новый отзыв в начало
        setComment('')
        setAuthorName('')
      }
    } catch (error) {
      console.error('Error sending review:', error)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="text-center py-4 text-muted-foreground">Загрузка отзывов...</div>

  return (
    <div className="mt-8 pt-8 border-t border-[#E8D5C4]">
      <h3 className="font-serif text-xl font-bold mb-6">Отзывы ({reviews.length})</h3>

      {/* Форма отправки */}
      <form onSubmit={handleSubmit} className="bg-[#FFFBF5] p-4 rounded-xl mb-8 border border-[#E8D5C4]">
        <h4 className="font-medium mb-4">Оставить отзыв</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <Input
            placeholder="Ваше имя"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            required
          />
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Оценка:</span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="focus:outline-none"
                >
                  <Star
                    className={`h-6 w-6 ${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
        
        <Textarea
          placeholder="Напишите ваш отзыв..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="mb-4"
          required
        />
        
        <Button type="submit" disabled={submitting} className="bg-[#8B6F47] hover:bg-[#7a613f]">
          {submitting ? 'Отправка...' : 'Отправить отзыв'}
          <Send className="ml-2 h-4 w-4" />
        </Button>
      </form>

      {/* Список отзывов */}
      <div className="space-y-6">
        {reviews.length === 0 ? (
          <p className="text-center text-muted-foreground py-4">Отзывов пока нет. Будьте первым!</p>
        ) : (
          reviews.map((review) => (
            <div key={review._id} className="flex gap-4">
              <div className="h-10 w-10 rounded-full bg-[#E8D5C4] flex items-center justify-center font-bold text-[#8B6F47] shrink-0">
                {review.authorName.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium">{review.authorName}</span>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm text-[#7D6B5D]">{review.comment}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}