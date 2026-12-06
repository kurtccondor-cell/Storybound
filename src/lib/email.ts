import 'server-only'

import nodemailer from 'nodemailer'

const from = process.env.SMTP_FROM || 'Storybound Books <hello@storybound.local>'

function verificationURL(token: string) {
  const base =
    process.env.APP_BASE_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    'http://localhost:3000'
  return `${base.replace(/\/$/, '')}/verify-email?token=${encodeURIComponent(token)}`
}

async function sendWithEmailJS(email: string, url: string) {
  const { EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY, EMAILJS_PRIVATE_KEY } =
    process.env

  const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      service_id: EMAILJS_SERVICE_ID,
      template_id: EMAILJS_TEMPLATE_ID,
      user_id: EMAILJS_PUBLIC_KEY,
      accessToken: EMAILJS_PRIVATE_KEY,
      template_params: {
        to_email: email,
        app_name: 'Storybound Books',
        verification_link: url,
      },
    }),
  })

  if (!response.ok) {
    throw new Error(`EmailJS responded ${response.status}: ${await response.text()}`)
  }
}

export async function sendVerificationEmail(email: string, token: string) {
  const url = verificationURL(token)

  if (
    process.env.EMAILJS_SERVICE_ID &&
    process.env.EMAILJS_TEMPLATE_ID &&
    process.env.EMAILJS_PUBLIC_KEY &&
    process.env.EMAILJS_PRIVATE_KEY
  ) {
    try {
      await sendWithEmailJS(email, url)
      return
    } catch (error) {
      if (process.env.NODE_ENV === 'production') throw error
      console.error('[Storybound] EmailJS send failed:', error)
      console.info(`[Storybound] Verification link for ${email}: ${url}`)
      return
    }
  }

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    if (process.env.NODE_ENV !== 'production') {
      console.info(`[Storybound] Verification link for ${email}: ${url}`)
      return
    }
    throw new Error('Email delivery is not configured.')
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 587),
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  })

  await transporter.sendMail({
    from,
    to: email,
    subject: 'Verify your Storybound account',
    text: `Welcome to Storybound. Verify your email within 24 hours: ${url}`,
    html: `
      <div style="font-family:Georgia,serif;max-width:560px;margin:auto;color:#132238">
        <h1 style="font-size:30px">Welcome to Storybound</h1>
        <p style="font-family:Arial,sans-serif;line-height:1.6">Confirm your email to start building your reading list. This link expires in 24 hours.</p>
        <p><a href="${url}" style="display:inline-block;background:#132238;color:#fff7e8;padding:13px 20px;border-radius:999px;text-decoration:none;font-family:Arial,sans-serif;font-weight:700">Verify email</a></p>
        <p style="font-family:Arial,sans-serif;font-size:12px;color:#667085">If you did not create this account, you can ignore this email.</p>
      </div>
    `,
  })
}
