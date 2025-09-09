import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import Link from 'next/link'

// This tells Next.js not to cache this page
export const dynamic = 'force-dynamic'

export default async function Dashboard() {
  const supabase = createServerComponentClient({ cookies })

  const { data: { session } } = await supabase.auth.getSession()

  // Only fetch courses if a session exists
  let courses = []
  if (session) {
    const { data } = await supabase
      .from('courses')
      .select('*')
    courses = data || []
  }

  return (
    <div style={{ maxWidth: '700px', margin: '50px auto' }}>
      <h1>My Courses</h1>
      
      {/* If user is not logged in, show a login link */}
      {!session && (
        <p>
          Please <Link href="/login">log in</Link> to see your courses.
        </p>
      )}

      {/* If user is logged in but has no courses */}
      {session && courses.length === 0 && (
        <p>
          You haven't added any courses yet. 
          <Link href="/add-course" style={{ marginLeft: '10px' }}>Add a Course</Link>
        </p>
      )}

      {/* If user is logged in and has courses, display them */}
      {session && courses.length > 0 && (
        <div>
          {courses.map((course) => (
            <Link key={course.id} href={`/courses/${course.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div style={{ border: '1px solid #333', padding: '15px', margin: '10px 0', borderRadius: '8px', cursor: 'pointer' }}>
                <h2>{course.name}</h2>
                <p>{course.code}</p>
              </div>
            </Link>
          ))}
          <Link href="/add-course" style={{ marginTop: '20px', display: 'inline-block' }}>
            + Add Another Course
          </Link>
        </div>
      )}
    </div>
  )
}