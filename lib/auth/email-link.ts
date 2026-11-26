import "server-only"

/**
 * Sign-in links that survive email link rewriting. Auth.js callback URLs
 * carry three query parameters joined by `&`; email tools that track or
 * rewrite links (GoHighLevel among them) can mangle those separators and drop
 * the token. The email therefore links to /api/auth/email-link?k=<code>, a
 * single parameter in the base64url alphabet ([A-Za-z0-9_-]), which forwards
 * to the real callback — only ever to this site's own Auth.js callback path.
 */
const CALLBACK_PREFIX = "/api/auth/callback/"
export const EMAIL_LINK_PATH = "/api/auth/email-link"
const CODE = /^[A-Za-z0-9_-]{1,4096}$/

/** The link to put in the email for an Auth.js callback URL. */
export function emailLinkFor(callbackUrl: string): string {
  const url = new URL(callbackUrl)
  const code = Buffer.from(`${url.pathname}${url.search}`, "utf8").toString(
    "base64url"
  )
  return `${url.origin}${EMAIL_LINK_PATH}?k=${code}`
}

/**
 * The callback URL a code stands for, on `origin` (the site the link was
 * opened on), or null for anything that isn't this site's Auth.js callback.
 */
export function callbackForCode(
  code: string | null,
  origin: string
): string | null {
  if (!code || !CODE.test(code)) return null
  const decoded = Buffer.from(code, "base64url").toString("utf8")
  if (!decoded.startsWith(CALLBACK_PREFIX)) return null
  const target = new URL(decoded, origin)
  if (target.origin !== origin) return null
  if (!target.pathname.startsWith(CALLBACK_PREFIX)) return null
  return target.toString()
}
