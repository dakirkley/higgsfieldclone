import { NextResponse } from "next/server"

import { callbackForCode } from "@/lib/auth/email-link"

export const runtime = "nodejs"

/**
 * Sign-in link from email (no session yet, so no requireUser): decode the
 * single-parameter code and forward to this site's Auth.js callback. Anything
 * else goes to the "link expired" page, so this can't redirect off-site.
 */
export function GET(request: Request) {
  const url = new URL(request.url)
  const target = callbackForCode(url.searchParams.get("k"), url.origin)
  return NextResponse.redirect(
    target ?? new URL("/login/error?error=Verification", url.origin),
    302
  )
}
