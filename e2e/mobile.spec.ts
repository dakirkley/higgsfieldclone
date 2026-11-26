import { expect, test } from "./fixtures"

import { dismissCookies, signIn, uniqueEmail } from "./helpers"

for (const path of [
  "/",
  "/image",
  "/video",
  "/effects",
  "/community",
  "/pricing",
  "/login",
]) {
  test(`no horizontal scroll at 390px: ${path}`, async ({ page }) => {
    await page.goto(path)
    await dismissCookies(page)
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    )
    expect(overflow).toBeLessThanOrEqual(0)
  })
}

test("Generate stays reachable on the video generator at 390px", async ({
  page,
}) => {
  await page.goto("/video")
  await dismissCookies(page)
  await expect(
    page.getByRole("button", { name: /^Generate/ }).last()
  ).toBeInViewport()
})

test("a listing tool takes its photo from one big button at 390px", async ({
  page,
}) => {
  // Photo tools live in niche packs (Agent Hero's staging); skip elsewhere.
  const tool = await page.request.get("/effects/staging-modern")
  test.skip(!tool.ok(), "this niche has no photo tools")
  await signIn(page, uniqueEmail("phone-photo"), "/image?preset=staging-modern")
  await dismissCookies(page)
  const add = page.getByRole("button", {
    name: /^Add a photo of the empty room/,
  })
  await expect(add).toBeInViewport()
  const [chooser] = await Promise.all([
    page.waitForEvent("filechooser"),
    add.click(),
  ])
  expect(chooser.isMultiple()).toBe(false)
  await chooser.setFiles("public/niches/real-estate/before/empty-living.jpg")
  await expect(add).toBeHidden()
  await expect(
    page.getByRole("button", { name: /^Generate/ }).last()
  ).toBeEnabled()
})
