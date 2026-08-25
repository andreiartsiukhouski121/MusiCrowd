import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session'

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value
  const session = token ? await verifySessionToken(token) : null

  const isAdminRoute = pathname.startsWith('/admin')
  const isPanelRoute = pathname.startsWith('/panel')

  if ((isAdminRoute || isPanelRoute) && !session) {
    const url = new URL('/login', request.url)
    url.searchParams.set('next', pathname)
    return NextResponse.redirect(url)
  }

  if (isAdminRoute && session && session.role !== 'ADMIN') {
    return NextResponse.redirect(new URL('/panel/dashboard', request.url))
  }

  if (isPanelRoute && session && session.role !== 'CLIENT') {
    return NextResponse.redirect(new URL('/admin/clients', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/panel/:path*'],
}
