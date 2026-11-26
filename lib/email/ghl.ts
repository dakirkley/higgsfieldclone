import "server-only"

import { z } from "zod"

/**
 * GoHighLevel (LeadConnector API v2) as an email transport that also syncs
 * every recipient into the CRM. The sub-account is whichever one
 * GHL_LOCATION_ID names and GHL_API_TOKEN (a Private Integration token from
 * that same sub-account) can write to — nothing here is tied to an account.
 *
 * Docs: https://highlevel.stoplight.io/docs/integrations
 *   Contacts → Upsert Contact   POST /contacts/upsert            (contacts.write)
 *   Contacts → Add Tags         POST /contacts/{contactId}/tags  (contacts.write)
 *   Conversations → Send a new message  POST /conversations/messages
 *                                        (conversations/message.write)
 */
const CONTACTS_VERSION = "2021-07-28"
const CONVERSATIONS_VERSION = "2021-04-15"
const TIMEOUT_MS = 8_000

export interface GhlConfig {
  token: string
  locationId: string
  baseUrl: string
  /** Added to every contact we email (e.g. "Agent Hero user"). */
  tag?: string
  /** Sender address; omitted to use the sub-account's default sender. */
  emailFrom?: string
  /** Contact source shown in GHL. */
  source: string
}

export class GhlError extends Error {
  constructor(
    message: string,
    readonly status?: number
  ) {
    super(message)
    this.name = "GhlError"
  }
}

const upsertResponse = z.object({ contact: z.object({ id: z.string() }) })

async function post(
  config: GhlConfig,
  path: string,
  version: string,
  body: Record<string, unknown>
): Promise<unknown> {
  let response: Response
  try {
    response = await fetch(`${config.baseUrl.replace(/\/$/, "")}${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.token}`,
        Version: version,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
  } catch (error) {
    throw new GhlError(
      `GoHighLevel ${path} unreachable: ${error instanceof Error ? error.message : String(error)}`
    )
  }
  if (!response.ok) {
    const detail = (await response.text().catch(() => "")).slice(0, 200)
    throw new GhlError(
      `GoHighLevel ${path} answered ${response.status}${detail ? `: ${detail}` : ""}`,
      response.status
    )
  }
  return response.json().catch(() => ({}))
}

/**
 * Upsert the recipient as a contact, send the email through Conversations,
 * then tag the contact. Tagging is best effort: a failed tag never fails a
 * delivered email (it's logged and retried on the next email).
 */
export async function sendGhlEmail(
  config: GhlConfig,
  input: { to: string; subject: string; html: string; text: string }
): Promise<{ contactId: string }> {
  const upserted = upsertResponse.safeParse(
    await post(config, "/contacts/upsert", CONTACTS_VERSION, {
      locationId: config.locationId,
      email: input.to,
      source: config.source,
    })
  )
  if (!upserted.success)
    throw new GhlError("GoHighLevel upsert returned no contact id")
  const contactId = upserted.data.contact.id

  await post(config, "/conversations/messages", CONVERSATIONS_VERSION, {
    type: "Email",
    contactId,
    emailTo: input.to,
    subject: input.subject,
    html: input.html,
    message: input.text,
    ...(config.emailFrom ? { emailFrom: config.emailFrom } : {}),
  })

  if (config.tag) {
    try {
      await post(
        config,
        `/contacts/${encodeURIComponent(contactId)}/tags`,
        CONTACTS_VERSION,
        { tags: [config.tag] }
      )
    } catch (error) {
      console.error(
        "[email:ghl] tag failed",
        error instanceof Error ? error.message : error
      )
    }
  }
  return { contactId }
}
