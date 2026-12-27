import {
  errorResponse,
  fetchEcosystemApi,
  isAllowedEcosystem,
  notAllowedResponse,
  toPublicListing
} from '@/lib/ecosystem-api'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const ecosystemId = request.nextUrl.searchParams.get('ecosystemId')
  if (!ecosystemId) return errorResponse('Missing ecosystemId parameter', 400)
  if (!isAllowedEcosystem(ecosystemId)) return notAllowedResponse()

  try {
    const { status, json } = await fetchEcosystemApi([ecosystemId, 'listings', id])
    if (status === 404 || (status === 200 && json.data?.published !== true)) {
      return errorResponse('Listing not found', 404)
    }
    if (status !== 200) return errorResponse('Failed to fetch listing details', status)

    return NextResponse.json({ data: toPublicListing(json.data) })
  } catch (error) {
    console.error('Failed to fetch listing details:', error)
    return errorResponse('Failed to fetch listing details', 500)
  }
}
