// The miniature LCD mirrors the finder. It is inert and cannot receive taps.
export const controls = (page) => (selector) =>
  page.locator(selector).and(page.locator(':not(.mini-lcd *)'))

export const poseValue = (q, field) => q('[data-pose="' + field + '"]').getAttribute('value')

export async function pickPose(q, field, value) {
  await q('[data-pose="' + field + '"]').click()
  const wheel = q('[data-wheel="' + field + '"]')
  const choice =
    value === undefined
      ? '[data-choice][aria-selected=false]'
      : '[data-choice="' + value + '"],[data-right="' + value + '"]'
  await wheel.locator(choice).first().click()
  if (field === 'hands' && value && (await wheel.locator('.hand-side').count())) {
    await wheel.locator('[data-side="' + value.at(-1) + '"]').click()
  }
  await wheel.locator('.use-pose').click()
}
