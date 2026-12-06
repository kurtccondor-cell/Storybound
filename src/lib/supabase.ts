import 'server-only'

import { createClient } from '@supabase/supabase-js'

// Supabase is used ONLY to email and check the one-time code.
// Accounts, passwords, sessions and roles stay in Payload.
function supabase() {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_ANON_KEY
  if (!url || !key) throw new Error('Supabase is not configured.')
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

/** Supabase emails a 6-digit code to this address. */
export async function sendEmailCode(email: string) {
  const { error } = await supabase().auth.signInWithOtp({
    email,
    options: { shouldCreateUser: true },
  })
  if (error) throw error
}

/** True only if the code is correct and not expired. */
export async function checkEmailCode(email: string, token: string) {
  const { data, error } = await supabase().auth.verifyOtp({
    email,
    token,
    type: 'email',
  })
  return !error && Boolean(data.user)
}
