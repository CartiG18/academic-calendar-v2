# AI Academic Calendar

An intelligent, AI-powered academic calendar designed to help students manage their coursework, assignments, and schedules with ease. This application leverages the power of Large Language Models (LLMs) to automate tedious tasks like data entry, allowing students to focus more on their studies.

## ✨ Core Features

This application is designed to be a central hub for a student's academic life.

- **Course Management**: Add and manage all your courses for the semester, including details like course codes, professors, and locations.
- **Assignment Tracking**: Keep track of all your assignments, labs, projects, quizzes, and exams for each course.
- **🤖 AI Syllabus Ingestion**: The standout feature. Upload a course syllabus (PDF, TXT), and the application uses the Google Gemini API to automatically read the document, extract all assignments and their due dates, and populate your calendar in seconds.
- **Secure User Accounts**: Built with Supabase for secure authentication and data storage, ensuring each user can only access their own private academic data.

## 🔮 Future Features (Roadmap)

- **Smart Scheduling Engine**: An AI-powered recommendation system to prioritize tasks based on due dates, assignment type, and personal priority settings.
- **Natural Language Input**: Add events and assignments by typing simple commands like "Schedule study session for CMSI 281 this Sunday from 2-5pm".
- **Full Calendar Views**: Implement traditional month, week, and agenda views for long-term planning.

## 🚀 Tech Stack

This project is built with a modern, scalable, and serverless tech stack.

- **Framework**: Next.js (App Router)
- **Language**: TypeScript
- **UI Library**: React
- **Backend & Database**: Supabase (PostgreSQL, Auth, Storage)
- **AI / LLM**: Google Gemini API
- **Deployment**: Vercel

## ⚙ Getting Started

Follow these instructions to set up and run the project locally on your machine.

### 1. Prerequisites

- Node.js (v18.0 or later)
- npm or yarn
- A Supabase account
- A Google AI API Key

### 2. Clone the Repository

First, clone this repository to your local machine.

```bash
git clone <your-repository-url>
cd <repository-folder>
```

### 3. Install Dependencies

Install all the required packages using npm.

```bash
npm install
```

### 4. Set Up Supabase

1. Go to the [Supabase Dashboard](https://supabase.com/dashboard) and create a new project.
2. Navigate to the SQL Editor.
3. Run the schema script located at `path/to/your/schema.sql` to create the courses and assignments tables and enable Row Level Security (RLS).
4. Navigate to Project Settings > API. You will need the Project URL and the anon public API Key for your environment variables.

### 5. Set Up Environment Variables

1. In the root of the project, create a new file named `.env.local`.
2. Copy the contents of `.env.example` (if provided) or use the template below.
3. Fill in your keys from Supabase and Google AI Studio.

`.env.local` template:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL="YOUR_SUPABASE_PROJECT_URL"
NEXT_PUBLIC_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_PUBLIC_KEY"
SUPABASE_SERVICE_ROLE_KEY="YOUR_SUPABASE_SERVICE_ROLE_SECRET_KEY" # Found in Project Settings > API

# Google AI
GOOGLE_API_KEY="YOUR_GOOGLE_AI_API_KEY"
```

### 6. Run the Development Server

Start the Next.js development server.

```bash
npm run dev
```

Your application should now be running at [http://localhost:3000](http://localhost:3000).

## 📁 Project Structure

The project uses the Next.js App Router, with the following key directories:

- `/app/api/`: Contains all server-side API routes (e.g., for syllabus processing).
- `/app/components/`: Contains reusable React components (e.g., forms, buttons).
- `/app/(pages)/`: Each folder represents a route in the application (e.g., `/app/dashboard/`, `/app/courses/[id]/`).
- `/lib/`: Contains utility functions and the Supabase client initialization.
