import QRCode from 'qrcode'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get('slug')
  if (!slug) return NextResponse.json({ error: 'Missing slug' }, { status: 400 })

  const base = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3100'
  const url = `${base}/vote/${slug}`
  const png = await QRCode.toBuffer(url, { type: 'png', width: 240, margin: 1 })

  return new NextResponse(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=3600',
    },
  })
}
