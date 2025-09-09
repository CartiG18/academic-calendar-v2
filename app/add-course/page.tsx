import { createServerActionClient } from '@supabase/auth-helpers-nextjs'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import CourseForm from '../components/CourseForm'

// This is the server action that handles form submission
async function addCourse(formData: FormData) {
  'use server'

  const courseName = formData.get('courseName') as string
  const courseCode = formData.get('courseCode') as string

  // This client is for securely getting the user's session
  const supabase = createServerActionClient({ cookies })
  const { data: { session } } = await supabase.auth.getSession()
  const user = session?.user

  if (!user) {
    console.error('User is not authenticated.')
    redirect('/login')
  }

  // This is a privileged client for performing database actions
  const { createClient } = await import('@supabase/supabase-js')
  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  )

  const { error } = await supabaseAdmin.from('courses').insert({
    name: courseName,
    code: courseCode,
    user_id: user.id,
  })
    
  if (error) {
    console.error('Error inserting course:', error.message)
    redirect(`/add-course?error=Could not save course to the database.`)
  }

  // This line clears the cache for the dashboard, ensuring the new course is visible
  revalidatePath('/')

  // This line sends the user back to the updated dashboard
  redirect('/')
}

// This is the page component that the user sees
export default function AddCoursePage() {
  return (
    <div style={{ maxWidth: '500px', margin: '50px auto' }}>
      <h1>Add a New Course</h1>
      <CourseForm addCourseAction={addCourse} />
    </div>
  )
}