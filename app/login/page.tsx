'use client'
import { Auth } from '@supabase/auth-ui-react'
import { ThemeSupa } from '@supabase/auth-ui-shared'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { useRouter } from 'next/navigation' // Import the router
import { useEffect } from 'react' // Import useEffect

export default function LoginPage() {
  const supabase = createClientComponentClient()
  const router = useRouter()

  // This is the new part
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN') {
        // Redirect to the home page after sign-in
        router.push('/')
      }
    })

    return () => {
      // Clean up the subscription when the component unmounts
      subscription?.unsubscribe()
    }
  }, [supabase, router])

  return (
    <div style={{ maxWidth: '400px', margin: '50px auto' }}>
      <Auth
        supabaseClient={supabase}
        appearance={{ theme: ThemeSupa }}
        theme="dark"
        providers={['google']}
      />
    </div>
  )
}