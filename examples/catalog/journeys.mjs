export async function prepare(page) {
  await page.clock.setFixedTime(new Date('2027-01-10T10:00:00Z'));
}

export const flows = {
  '/catalog': {
    checkpoints: [],
    async run(page) {
      await page.goto('/catalog');
      await page.getByRole('heading').waitFor();
    },
  },
  '/basket': {
    checkpoints: ['subtotal'],
    async run(page, checkpoint) {
      await page.goto('/basket');
      await page.getByRole('heading').waitFor();
      await checkpoint(page, 'subtotal');
      await page.getByRole('button', {name:'Checkout'}).click();
      await page.getByRole('status').waitFor();
    },
  },
};
