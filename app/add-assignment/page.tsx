'use client'

import React, { useState } from 'react'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { useRouter, useSearchParams } from 'next/navigation'

export default function AddAssignmentPage() {
  const [title, setTitle] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [message, setMessage] = useState('')
  
  const supabase = createClientComponentClient()
  const router = useRouter()
  const searchParams = useSearchParams()
  const courseId = searchParams.get('courseId')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage('')
    
    if (!courseId) {
      setMessage('Error: No course selected.')
      return
    }

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setMessage('You must be logged in.')
      return
    }

    const { error } = await supabase
      .from('assignments')
      .insert({
        title,
        due_date: dueDate,
        user_id: user.id,
        course_id: courseId,
        type: 'Homework', // We can make this a dropdown later
      })

    if (error) {
      setMessage(`Error: ${error.message}`)
    } else {
      // Redirect back to the course detail page
      router.push(`/courses/${courseId}`)
    }
  }

  if (!courseId) {
    return <p>No course specified. Go back to a course page to add an assignment.</p>
  }

  return (
    <div style={{ maxWidth: '500px', margin: '50px auto' }}>
      <h1>Add New Assignment</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="title">Assignment Title</label>
          <input
            id="title" type="text" value={title}
            onChange={(e) => setTitle(e.target.value)} required
            style={{ width: '100%', padding: '8px', marginBottom: '10px' }}
          />
        </div>
        <div>
          <label htmlFor="dueDate">Due Date</label>
          <input
            id="dueDate" type="date" value={dueDate}
            onChange={(e) => setDueDate(e.target.value)} required
            style={{ width: '100%', padding: '8px', marginBottom: '20px' }}
          />
        </div>
        <button type="submit" style={{ padding: '10px 20px' }}>Add Assignment</button>
      </form>
      {message && <p style={{ color: 'red' }}>{message}</p>}
    </div>
  )
}