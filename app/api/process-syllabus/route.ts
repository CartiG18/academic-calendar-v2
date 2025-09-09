import { NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { GoogleGenerativeAI } from '@google/generative-ai'
import pdf from 'pdf-parse'

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!)

export async function POST(request: Request) {
  const supabase = createRouteHandlerClient({ cookies })
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded.' }, { status: 400 })
    }

    const fileBuffer = Buffer.from(await file.arrayBuffer())
    const pdfData = await pdf(fileBuffer)
    const syllabusText = pdfData.text

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })
    const prompt = `You are an intelligent assistant for a student's academic calendar. Your task is to extract all assignments, quizzes, and exams from the provided syllabus text. The current year is 2025.

    Respond ONLY with a valid JSON object containing a single key "assignments". This key should be an array of objects. Each object must have "title" (string) and "dueDate" ("YYYY-MM-DD" string). If no assignments are found, return an empty array. Do not wrap your response in markdown backticks.

    Syllabus Text:
    ${syllabusText}`

    const result = await model.generateContent(prompt)
    const response = await result.response
    const aiResponseText = response.text()

    if (!aiResponseText) {
      throw new Error('AI returned an empty response.')
    }

    const parsedAssignments = JSON.parse(aiResponseText)
    return NextResponse.json(parsedAssignments)

  } catch (error: any) {
    console.error('Error processing syllabus:', error)
    return NextResponse.json({ error: `Failed to process syllabus. Server error: ${error.message}` }, { status: 500 })
  }
}