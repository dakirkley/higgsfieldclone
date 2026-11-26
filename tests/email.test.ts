import { createElement } from "react"

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const resendSend = vi.fn(async () => ({ data: { id: "re_1" }, error: null }))
vi.mock("resend", () => ({
  Resend: class {
    emails = { send: resendSend }
  },
}))

type Call = { url: string; init: RequestInit; body: Record<string, unknown> }

function fakeGhl(status: Partial<Record<"upsert" | "send" | "tags", number>>) {
  const calls: Call[] = []
  const fetch = vi.fn(async (input: string | URL, init?: RequestInit) => {
    const url = String(input)
    calls.push({
      url,
      init: init ?? {},
      body: JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>,
    })
    const step = url.endsWith("/contacts/upsert")
      ? "upsert"
      : url.endsWith("/conversations/messages")
        ? "send"
        : "tags"
    const code = status[step] ?? 200
    const payload =
      step === "upsert"
        ? { contact: { id: "contact_123" }, new: true }
        : step === "send"
          ? { conversationId: "conv_1", messageId: "msg_1" }
          : { tags: ["Agent Hero user"] }
    return new Response(code < 300 ? JSON.stringify(payload) : "boom", {
      status: code,
      headers: { "Content-Type": "application/json" },
    })
  })
  return { calls, fetch }
}

async function send() {
  const { sendEmail } = await import("@/lib/email/send")
  await sendEmail({
    to: "agent@example.com",
    subject: "Sign in to Agent Hero",
    react: createElement("p", null, "Hello agent"),
    text: "Hello agent",
  })
}

async function resetEnv() {
  const { resetEnvForTests } = await import("@/lib/env")
  resetEnvForTests()
}

beforeEach(async () => {
  resendSend.mockClear()
  vi.stubEnv("GHL_API_TOKEN", "pit-test-token")
  vi.stubEnv("GHL_LOCATION_ID", "loc_rha")
  vi.stubEnv("GHL_CONTACT_TAG", "Agent Hero user")
  vi.stubEnv("AUTH_RESEND_KEY", "re_test_key")
  await resetEnv()
})

afterEach(async () => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  await resetEnv()
})

describe("email through GoHighLevel", () => {
  it("upserts the contact, sends the email, then tags it", async () => {
    const ghl = fakeGhl({})
    vi.stubGlobal("fetch", ghl.fetch)
    await send()

    expect(ghl.calls.map((call) => new URL(call.url).pathname)).toEqual([
      "/contacts/upsert",
      "/conversations/messages",
      "/contacts/contact_123/tags",
    ])
    const [upsert, message, tags] = ghl.calls
    const headers = (call: Call) => call.init.headers as Record<string, string>
    expect(headers(upsert!).Authorization).toBe("Bearer pit-test-token")
    expect(headers(upsert!).Version).toBe("2021-07-28")
    expect(headers(message!).Version).toBe("2021-04-15")
    expect(upsert!.body).toMatchObject({
      locationId: "loc_rha",
      email: "agent@example.com",
    })
    expect(message!.body).toMatchObject({
      type: "Email",
      contactId: "contact_123",
      emailTo: "agent@example.com",
      subject: "Sign in to Agent Hero",
      message: "Hello agent",
    })
    expect(String(message!.body.html)).toContain("Hello agent")
    expect(tags!.body).toEqual({ tags: ["Agent Hero user"] })
    expect(resendSend).not.toHaveBeenCalled()
  })

  it("still counts the email as sent when only tagging fails", async () => {
    const ghl = fakeGhl({ tags: 500 })
    vi.stubGlobal("fetch", ghl.fetch)
    vi.spyOn(console, "error").mockImplementation(() => undefined)
    await expect(send()).resolves.toBeUndefined()
    expect(resendSend).not.toHaveBeenCalled()
  })

  it("falls back to Resend when GoHighLevel fails", async () => {
    const ghl = fakeGhl({ upsert: 503 })
    vi.stubGlobal("fetch", ghl.fetch)
    vi.spyOn(console, "error").mockImplementation(() => undefined)
    await send()
    expect(resendSend).toHaveBeenCalledTimes(1)
    expect(resendSend).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "agent@example.com",
        subject: "Sign in to Agent Hero",
      })
    )
  })

  it("falls back to Resend when the message send fails", async () => {
    const ghl = fakeGhl({ send: 401 })
    vi.stubGlobal("fetch", ghl.fetch)
    vi.spyOn(console, "error").mockImplementation(() => undefined)
    await send()
    expect(resendSend).toHaveBeenCalledTimes(1)
  })

  it("fails loudly when GoHighLevel fails and there is no Resend fallback", async () => {
    vi.stubEnv("AUTH_RESEND_KEY", "")
    await resetEnv()
    vi.stubGlobal("fetch", fakeGhl({ upsert: 500 }).fetch)
    await expect(send()).rejects.toThrow(/Email delivery failed/)
    expect(resendSend).not.toHaveBeenCalled()
  })

  it("uses only Resend when GoHighLevel is not configured", async () => {
    vi.stubEnv("GHL_API_TOKEN", "")
    await resetEnv()
    const ghl = fakeGhl({})
    vi.stubGlobal("fetch", ghl.fetch)
    await send()
    expect(ghl.calls).toEqual([])
    expect(resendSend).toHaveBeenCalledTimes(1)
  })
})

describe("production email requirement", () => {
  const required = {
    AUTH_SECRET: "s",
    MONGODB_URI: "mongodb://example.test/?replicaSet=rs",
    HF_CREDENTIALS: "a:b",
    HF_WEBHOOK_SECRET: "w",
    HF_WEBHOOK_BASE_URL: "https://example.test",
    STRIPE_SECRET_KEY: "sk_test_x",
    STRIPE_WEBHOOK_SECRET: "whsec_x",
    R2_ACCOUNT_ID: "a",
    R2_ACCESS_KEY_ID: "b",
    R2_SECRET_ACCESS_KEY: "c",
    R2_BUCKET: "d",
    R2_PUBLIC_BASE_URL: "https://media.example.test",
    CRON_SECRET: "e",
  }

  async function bootProduction(extra: Record<string, string>) {
    vi.stubEnv("NODE_ENV", "production")
    for (const [key, value] of Object.entries({ ...required, ...extra }))
      vi.stubEnv(key, value)
    await resetEnv()
    const { env } = await import("@/lib/env")
    return () => env()
  }

  it("accepts GoHighLevel instead of Resend", async () => {
    const boot = await bootProduction({ AUTH_RESEND_KEY: "" })
    expect(boot).not.toThrow()
  })

  it("requires one of Resend or GoHighLevel", async () => {
    const boot = await bootProduction({
      AUTH_RESEND_KEY: "",
      GHL_API_TOKEN: "",
    })
    expect(boot).toThrow(
      /AUTH_RESEND_KEY \(or GHL_API_TOKEN \+ GHL_LOCATION_ID\)/
    )
  })
})
