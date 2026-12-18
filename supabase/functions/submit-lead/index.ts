import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'authorization, x-client-info, apikey, content-type',
  'access-control-allow-methods': 'POST, OPTIONS',
}

const adminEmail = 'eliasfireplumbing@gmail.com'
const jsonResponse = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'content-type': 'application/json' },
  })

function text(value: unknown, maxLength: number): string | null {
  if (typeof value !== 'string') return null
  const result = value.trim()
  return result.length > 0 && result.length <= maxLength ? result : null
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (request.method !== 'POST') return jsonResponse({ error: 'Method not allowed.' }, 405)

  let payload: Record<string, unknown>
  try {
    payload = await request.json()
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return jsonResponse({ error: 'Invalid request.' }, 400)
    }
  } catch {
    return jsonResponse({ error: 'Invalid request.' }, 400)
  }

  if (typeof payload.companyWebsite === 'string' && payload.companyWebsite.trim()) {
    return jsonResponse({ ok: true })
  }

  const name = text(payload.name, 120)
  const phone = text(payload.phone, 40)
  const service = text(payload.service, 120)
  const message = text(payload.message, 3000)
  const location = typeof payload.location === 'string' ? payload.location.trim().slice(0, 120) : ''
  const rawEmail = typeof payload.email === 'string' ? payload.email.trim() : ''
  const email = rawEmail || null

  if (!name || !phone || !service || !message) {
    return jsonResponse({ error: 'Please complete the required fields.' }, 400)
  }
  if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    return jsonResponse({ error: 'Please enter a valid email address.' }, 400)
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  const resendKey = Deno.env.get('RESEND_API_KEY')
  const fromAddress = Deno.env.get('RESEND_FROM')
  if (!supabaseUrl || !serviceRoleKey || !resendKey || !fromAddress) {
    console.error('Lead function is missing Supabase or Resend configuration.')
    return jsonResponse({ error: 'The contact form is not configured yet. Please call or WhatsApp us.' }, 503)
  }

  const client = createClient(supabaseUrl, serviceRoleKey)
  const { data: lead, error: insertError } = await client
    .from('customer_leads')
    .insert({ name, phone, email, service, location: location || null, message })
    .select('id')
    .single()

  if (insertError || !lead) {
    console.error('Could not save customer request:', insertError?.message ?? 'No lead returned')
    return jsonResponse({ error: 'We could not save your request. Please call or WhatsApp us.' }, 500)
  }

  const emailText = [
    'A new customer request was submitted on the ELIAS FIRE & PLUMBING LTD website.',
    '',
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Email: ${email ?? 'Not provided'}`,
    `Service: ${service}`,
    `Location: ${location || 'Not provided'}`,
    '',
    'Message:',
    message,
    '',
    `Request ID: ${lead.id}`,
  ].join('\n')

  const emailResponse = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${resendKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      from: fromAddress,
      to: [adminEmail],
      subject: `Website ${service.toLowerCase()} request from ${name}`.replace(/[\r\n]/g, ' '),
      text: emailText,
      ...(email ? { reply_to: email } : {}),
    }),
  })

  if (!emailResponse.ok) {
    const providerError = await emailResponse.text()
    console.error('Request saved, but notification email failed:', emailResponse.status, providerError)
    return jsonResponse({ error: 'Your request was saved, but we could not send the email notification. Please call or WhatsApp us to confirm.' }, 502)
  }

  return jsonResponse({ ok: true })
})
