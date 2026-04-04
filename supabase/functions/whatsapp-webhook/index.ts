// Edge Function: WhatsApp Webhook Handler
// Receives WhatsApp messages from Meta Cloud API
// Parses property details and creates pending listings

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const WHATSAPP_VERIFY_TOKEN = Deno.env.get('WHATSAPP_VERIFY_TOKEN') ?? ''
const WHATSAPP_TOKEN = Deno.env.get('WHATSAPP_TOKEN') ?? ''

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const url = new URL(req.url)

    // Webhook verification (GET request from Meta)
    if (req.method === 'GET') {
      const mode = url.searchParams.get('hub.mode')
      const token = url.searchParams.get('hub.verify_token')
      const challenge = url.searchParams.get('hub.challenge')

      if (mode === 'subscribe' && token === WHATSAPP_VERIFY_TOKEN) {
        return new Response(challenge, { status: 200 })
      }
      return new Response('Forbidden', { status: 403 })
    }

    // Webhook event (POST request from Meta)
    if (req.method === 'POST') {
      const body = await req.json()

      // Extract message
      const entry = body.entry?.[0]
      const changes = entry?.changes?.[0]
      const message = changes?.value?.messages?.[0]

      if (!message || message.type !== 'text') {
        return new Response(JSON.stringify({ status: 'ignored' }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      const from = message.from
      const text = message.text?.body ?? ''

      // Save to whatsapp_listings table
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
      )

      await supabase.from('whatsapp_listings').insert({
        whatsapp_number: from,
        raw_message: text,
        status: 'received',
      })

      // Parse property details from message
      const parsed = parsePropertyMessage(text)

      // Send confirmation back to sender
      await sendWhatsAppMessage(from, generateConfirmation(parsed))

      return new Response(JSON.stringify({ status: 'success' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    return new Response('Method not allowed', { status: 405 })
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

function parsePropertyMessage(text: string) {
  const result: Record<string, string> = {}

  const patterns = [
    { key: 'property_type', regex: /property\s*type\s*[:\s]+(.+?)(?:\n|$)/i },
    { key: 'location', regex: /location\s*[:\s]+(.+?)(?:\n|$)/i },
    { key: 'area', regex: /area\s*[:\s]+(.+?)(?:\n|$)/i },
    { key: 'price', regex: /price\s*[:\s]+(.+?)(?:\n|$)/i },
    { key: 'google_maps_link', regex: /(https?:\/\/(?:maps\.)?google\.com\/[^\s]+)/i },
    { key: 'name', regex: /(?:my\s*)?name\s*[:\s]+(.+?)(?:\n|$)/i },
    { key: 'phone', regex: /phone\s*[:\s]+(.+?)(?:\n|$)/i },
  ]

  for (const pattern of patterns) {
    const match = text.match(pattern.regex)
    if (match) {
      result[pattern.key] = match[1].trim()
    }
  }

  return result
}

function generateConfirmation(parsed: Record<string, string>): string {
  return `Thank you for your interest in listing on TN Nillam! 🏡

We've received your message and our team will review it shortly.

${parsed.name ? `Name: ${parsed.name}` : ''}
${parsed.property_type ? `Type: ${parsed.property_type}` : ''}
${parsed.location ? `Location: ${parsed.location}` : ''}

Our admin team will verify your details and create the listing. You'll be notified once it's live!

For quick support, call us or visit tnnillam.com`
}

async function sendWhatsAppMessage(to: string, message: string) {
  const phoneNumberId = Deno.env.get('WHATSAPP_PHONE_NUMBER_ID')
  if (!phoneNumberId) return

  await fetch(
    `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: { body: message },
      }),
    }
  )
}
