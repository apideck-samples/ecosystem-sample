import {
  errorResponse,
  fetchEcosystemApi,
  isAllowedEcosystem,
  notAllowedResponse,
  toPublicEcosystem
} from '@/lib/ecosystem-api'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!isAllowedEcosystem(id)) return notAllowedResponse()

  try {
    const { status, json } = await fetchEcosystemApi([id])
    if (status === 404 || (status === 200 && !json.data?.is_published)) {
      return errorResponse('Ecosystem not found', 404)
    }
    if (status !== 200) return errorResponse('Failed to fetch ecosystem', status)

    return NextResponse.json({ data: toPublicEcosystem(json.data) })
  } catch (error) {
    console.error('Failed to fetch ecosystem:', error)
    return errorResponse('Failed to fetch ecosystem', 500)
  }
}
