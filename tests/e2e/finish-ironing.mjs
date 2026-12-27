export async function finishIroning(page, card) {
  await card.getByRole('button', { name: 'Lanjut setrika' }).click()
  const steps = page.locator('.ironing input[type=checkbox]')
  await steps.first().waitFor()
  for (const step of await steps.all()) await step.check()
  await page.getByRole('button', { name: 'Selesai Setrika' }).click()
  await page.locator('.ironing-result .back').click()
  await card.getByText('Siap diantar').waitFor()
}
