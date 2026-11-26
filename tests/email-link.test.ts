import { describe, expect, it } from "vitest"

import { callbackForCode, emailLinkFor } from "@/lib/auth/email-link"

const ORIGIN = "https://agent-hero.example.test"
const CALLBACK = `${ORIGIN}/api/auth/callback/resend?callbackUrl=${encodeURIComponent(
  `${ORIGIN}/image`
)}&token=abc123def456&email=agent%40example.com`

function code(path: string): string {
  return Buffer.from(path, "utf8").toString("base64url")
}

describe("rewrite-proof sign-in links", () => {
  it("encodes the callback into one parameter with no & or =", () => {
    const link = new URL(emailLinkFor(CALLBACK))
    expect(link.origin).toBe(ORIGIN)
    expect(link.pathname).toBe("/api/auth/email-link")
    expect([...link.searchParams.keys()]).toEqual(["k"])
    expect(link.searchParams.get("k")).toMatch(/^[A-Za-z0-9_-]+$/)
  })

  it("round-trips to the exact callback URL, token and all", () => {
    const k = new URL(emailLinkFor(CALLBACK)).searchParams.get("k")
    const target = new URL(callbackForCode(k, ORIGIN)!)
    expect(target.toString()).toBe(CALLBACK)
    expect(target.searchParams.get("token")).toBe("abc123def456")
    expect(target.searchParams.get("email")).toBe("agent@example.com")
  })

  it("only ever forwards to this site's Auth.js callback", () => {
    expect(callbackForCode(null, ORIGIN)).toBeNull()
    expect(callbackForCode("", ORIGIN)).toBeNull()
    expect(callbackForCode("not valid!", ORIGIN)).toBeNull()
    expect(callbackForCode(code("/account"), ORIGIN)).toBeNull()
    expect(
      callbackForCode(code("//evil.example/api/auth/callback/x"), ORIGIN)
    ).toBeNull()
    expect(
      callbackForCode(code("https://evil.example/api/auth/callback/x"), ORIGIN)
    ).toBeNull()
    expect(
      callbackForCode(code("/api/auth/callback/../../admin"), ORIGIN)
    ).toBeNull()
  })
})
