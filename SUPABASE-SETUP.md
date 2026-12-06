# Supabase email-code verification

1. Install:  pnpm add @supabase/supabase-js
2. Copy these files over your project (same paths).
3. Add to your .env (and .env.example):  SUPABASE_URL=...  SUPABASE_ANON_KEY=...   (Supabase > Project Settings > API)
4. Supabase dashboard > Authentication > Emails > Templates > "Magic Link":
   put {{ .Token }} in the body so the email shows the 6-digit code, e.g.
       <h2>Your verification code</h2><p style="font-size:28px;letter-spacing:6px">{{ .Token }}</p>
   (Also edit the "Confirm signup" template the same way.)
5. Supabase > Authentication > Providers > Email: make sure Email is enabled.
6. For real use: Authentication > Emails > SMTP Settings > set your own SMTP
   (Resend, Brevo, Gmail app password...). The built-in sender is only for testing
   and allows just a few emails per hour, and only to your team's addresses.
7. Run pnpm dev, register, check your inbox, enter the code.
