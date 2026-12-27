import {
  errorResponse,
  fetchEcosystemApi,
  isAllowedEcosystem,
  notAllowedResponse,
  toPublicListing
} from '@/lib/ecosystem-api'
import { NextRequest, NextResponse } from 'next/server'

const MAX_LIMIT = 50

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const ecosystemId = searchParams.get('ecosystemId')
  if (!ecosystemId) return errorResponse('Missing ecosystemId parameter', 400)
  if (!isAllowedEcosystem(ecosystemId)) return notAllowedResponse()

  const limit = Number(searchParams.get('limit') ?? MAX_LIMIT)
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
    return errorResponse(`limit must be a number from 1 to ${MAX_LIMIT}`, 400)
  }
  const query = new URLSearchParams({ limit: String(limit) })
  const cursor = searchParams.get('cursor')
  if (cursor) query.set('cursor', cursor)

  try {
    const { status, json } = await fetchEcosystemApi([ecosystemId, 'listings'], query)
    if (status === 404) return errorResponse('Ecosystem not found', 404)
    if (status !== 200) return errorResponse('Failed to fetch listings', status)

    // The API also returns drafts, so a page can hold fewer items than the limit.
    const listings = (json.data ?? []).filter((listing: any) => listing.published === true)
    return NextResponse.json({ data: listings.map(toPublicListing), meta: json.meta })
  } catch (error) {
    console.error('Failed to fetch listings:', error)
    return errorResponse('Failed to fetch listings', 500)
  }
}
