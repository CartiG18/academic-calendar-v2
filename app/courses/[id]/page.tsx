'use client'

import { useState, useEffect } from 'react'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

// Define types for our data for better code quality
type Course = {
  id: string;
  name: string;
  code: string;
}
type Assignment = {
  id: string;
  title: string;
  due_date: string;
}
// Type for assignments extracted by the AI
type ExtractedAssignment = {
  title: string;
  dueDate: string;
}

export default function CourseDetailPage({ params }: { params: { id: string } }) {
  const [course, setCourse] = useState<Course | null>(null)
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  
  // --- NEW STATE FOR CONFIRMATION ---
  const [extractedAssignments, setExtractedAssignments] = useState<ExtractedAssignment[]>([])

  const supabase = createClientComponentClient()
  const router = useRouter()

  // Function to fetch course data, we'll reuse this
  const fetchCourseData = async () => {
    const { data: courseData } = await supabase.from('courses').select().eq('id', params.id).single()
    setCourse(courseData)

    const { data: assignmentsData } = await supabase.from('assignments').select().eq('course_id', params.id).order('due_date', { ascending: true })
    setAssignments(assignmentsData || [])
  }

  useEffect(() => {
    fetchCourseData()
  }, []) // Empty dependency array means this runs once on load

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setSelectedFile(e.target.files[0])
    }
  }

  const handleSyllabusUpload = async () => {
    if (!selectedFile) return
    setIsLoading(true)
    setMessage('Uploading and processing syllabus... This may take a moment.')
    setExtractedAssignments([])

    const formData = new FormData()
    formData.append('file', selectedFile)

    try {
      const response = await fetch('/api/process-syllabus', { method: 'POST', body: formData })
      if (!response.ok) throw new Error('Server responded with an error.')
      
      const data = await response.json()
      if (data.assignments && data.assignments.length > 0) {
        setExtractedAssignments(data.assignments)
        setMessage(`Success! Found ${data.assignments.length} assignments. Please review and save.`)
      } else {
        setMessage('Could not find any assignments in the syllabus.')
      }
    } catch (error) {
      setMessage('Failed to process the syllabus. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  // --- NEW FUNCTION TO SAVE ASSIGNMENTS ---
  const handleSaveAssignments = async () => {
    if (extractedAssignments.length === 0) return
    setIsLoading(true)
    setMessage('Saving assignments...')

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setMessage('You must be logged in to save.')
      setIsLoading(false)
      return
    }

    // Format the assignments for a batch insert
    const assignmentsToInsert = extractedAssignments.map(asm => ({
      title: asm.title,
      due_date: asm.dueDate,
      course_id: params.id,
      user_id: user.id,
    }))

    // Perform the batch insert
    const { error } = await supabase.from('assignments').insert(assignmentsToInsert)

    if (error) {
      setMessage(`Error saving assignments: ${error.message}`)
    } else {
      setMessage('Assignments saved successfully!')
      setExtractedAssignments([]) // Clear the confirmation list
      await fetchCourseData() // Refresh the main assignment list on the page
      router.refresh() // Tell Next.js to refresh server components
    }
    setIsLoading(false)
  }


  if (!course) {
    return <div>Loading course details...</div>
  }

  return (
    <div style={{ maxWidth: '700px', margin: '50px auto' }}>
      <Link href="/">&larr; Back to Dashboard</Link>
      <h1 style={{ marginTop: '20px' }}>{course.name}</h1>
      <p style={{ color: '#999' }}>{course.code}</p>

      {/* Syllabus Upload Form */}
      <div style={{ border: '1px dashed #555', padding: '20px', margin: '30px 0', borderRadius: '8px' }}>
        <h3>🤖 Upload Syllabus to Auto-Populate Assignments</h3>
        <input type="file" accept=".pdf,.txt,.md" onChange={handleFileChange} />
        <button onClick={handleSyllabusUpload} disabled={!selectedFile || isLoading}>
          {isLoading ? 'Processing...' : 'Process Syllabus'}
        </button>
        {message && <p style={{ marginTop: '10px' }}>{message}</p>}
      </div>

      {/* --- NEW CONFIRMATION SECTION --- */}
      {extractedAssignments.length > 0 && (
        <div style={{ border: '1px solid #0070f3', padding: '20px', margin: '30px 0', borderRadius: '8px' }}>
          <h3>Confirm Assignments</h3>
          <p>The AI found the following items. Review and save them to your calendar.</p>
          <ul>
            {extractedAssignments.map((asm, index) => (
              <li key={index}><strong>{asm.title}</strong> - Due: {asm.dueDate}</li>
            ))}
          </ul>
          <button onClick={handleSaveAssignments} disabled={isLoading}>
            {isLoading ? 'Saving...' : `Save ${extractedAssignments.length} Assignments`}
          </button>
          <button onClick={() => setExtractedAssignments([])} style={{ marginLeft: '10px' }}>Cancel</button>
        </div>
      )}

      {/* Main Assignments List */}
      <div style={{ marginTop: '40px' }}>
        <h2>Assignments</h2>
        <Link href={`/add-assignment?courseId=${course.id}`}>+ Add Assignment Manually</Link>

        {assignments.length === 0 && <p style={{ marginTop: '20px' }}>No assignments added yet.</p>}
        {assignments.length > 0 && (
          <div style={{ marginTop: '20px' }}>
            {assignments.map((assignment) => (
              <div key={assignment.id} style={{ border: '1px solid #333', padding: '15px', margin: '10px 0', borderRadius: '8px' }}>
                <h3>{assignment.title}</h3>
                <p>Due: {new Date(assignment.due_date).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}