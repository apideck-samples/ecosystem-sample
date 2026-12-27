import { PREVIEW_ECOSYSTEMS } from '@/constants/preview-ecosystems'
import { NextResponse } from 'next/server'

const API_BASE = 'https://api.apideck.com/ecosystems'

// This app serves only the preview ecosystems and the ones you add in
// ALLOWED_ECOSYSTEM_IDS. Without this list, the routes are an open proxy.
const allowedIds = new Set([
  ...PREVIEW_ECOSYSTEMS.map((ecosystem) => ecosystem.ecosystemId),
  ...(process.env.ALLOWED_ECOSYSTEM_IDS ?? '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean)
])

// The API returns more than a marketplace page needs, such as partner contacts.
// Send only the fields that the pages show.
const ECOSYSTEM_FIELDS = [
  'id',
  'name',
  'slug',
  'about',
  'is_published',
  'primary_color',
  'body_background_color',
  'navigation_background_color',
  'navigation_color',
  'attribution',
  'masthead_settings',
  'card_settings',
  'listing_settings',
  'total_published_listings',
  'website',
  'custom_domain',
  'custom_settings',
  'navigation_sticky'
]
const LISTING_FIELDS = [
  'id',
  'name',
  'slug',
  'description',
  'tag_line',
  'features',
  'pricing',
  'logo',
  'categories',
  'collections',
  'media',
  'screenshots',
  'native_integration_link',
  'third_party_integration_link',
  'published',
  'published_at'
]

type Json = Record<string, any>

const pick = (source: Json, fields: string[]): Json =>
  Object.fromEntries(fields.filter((field) => field in source).map((f) => [f, source[f]]))

export const toPublicEcosystem = (ecosystem: Json): Json => pick(ecosystem, ECOSYSTEM_FIELDS)

export const toPublicListing = (listing: Json): Json => ({
  ...pick(listing, LISTING_FIELDS),
  ...(listing.partner ? { partner: pick(listing.partner, ['company', 'website']) } : {})
})

export const errorResponse = (error: string, status: number) =>
  NextResponse.json({ error }, { status })

export const isAllowedEcosystem = (id: string | null): id is string =>
  id !== null && allowedIds.has(id)

export const notAllowedResponse = () =>
  errorResponse(
    'This ecosystem is not available here. Add its ID to ALLOWED_ECOSYSTEM_IDS to show it.',
    404
  )

/** Fetches from the Ecosystem API. The parts are encoded, so an ID cannot change the path. */
export async function fetchEcosystemApi(
  parts: string[],
  query?: URLSearchParams
): Promise<{ status: number; json: Json }> {
  const search = query?.size ? `?${query}` : ''
  const response = await fetch(
    `${API_BASE}/${parts.map((part) => encodeURIComponent(part)).join('/')}${search}`,
    { headers: { 'Content-Type': 'application/json' } }
  )
  return { status: response.status, json: await response.json().catch(() => ({})) }
}
