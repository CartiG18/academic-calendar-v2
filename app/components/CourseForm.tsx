'use client'

import { useFormStatus } from 'react-dom'

// This component contains the button and its pending state logic.
function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button type="submit" disabled={pending} style={{ padding: '10px 20px' }}>
      {pending ? 'Saving...' : 'Add Course'}
    </button>
  )
}

// This is our main form component.
export default function CourseForm({ addCourseAction }: { addCourseAction: (formData: FormData) => void }) {
  return (
    <form action={addCourseAction}>
      <div>
        <label htmlFor="courseName">Course Name</label>
        <input
          id="courseName"
          name="courseName"
          type="text"
          required
          style={{ width: '100%', padding: '8px', marginBottom: '10px' }}
        />
      </div>
      <div>
        <label htmlFor="courseCode">Course Code (e.g., CMSI 281)</label>
        <input
          id="courseCode"
          name="courseCode"
          type="text"
          style={{ width: '100%', padding: '8px', marginBottom: '20px' }}
        />
      </div>
      <SubmitButton />
    </form>
  )
}