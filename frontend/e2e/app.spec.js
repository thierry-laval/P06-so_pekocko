const { expect, test } = require('@playwright/test');

const sauce = {
  _id: 'demo-sauce',
  name: 'Sauce de test',
  manufacturer: 'So Pekocko',
  description: 'Une sauce utilisée par le test.',
  heat: 3,
  imageUrl: 'http://localhost:3000/images/sauce1_1600791972033.jpg',
  mainPepper: 'Piment de test',
  userId: 'demo-user',
  likes: 1,
  dislikes: 0,
  usersLiked: [],
  usersDisliked: []
};

test.beforeEach(async ({ page }) => {
  await page.route('**/api/auth/login', (route) => route.fulfill({
    json: { userId: 'demo-user', token: 'demo-token' }
  }));
  await page.route('**/api/sauces', (route) => {
    if (route.request().method() === 'POST') {
      return route.fulfill({ json: { message: 'Sauce enregistrée !' } });
    }
    return route.fulfill({ json: [sauce] });
  });
  await page.route('**/api/sauces/demo-sauce', (route) => {
    if (route.request().method() === 'DELETE') {
      return route.fulfill({ json: { message: 'Sauce supprimée !' } });
    }
    if (route.request().method() === 'PUT') {
      return route.fulfill({ json: { message: 'Sauce modifiée !' } });
    }
    return route.fulfill({ json: sauce });
  });
  await page.route('**/api/sauces/demo-sauce/like', (route) => route.fulfill({
    json: { message: 'Vote enregistré !' }
  }));

  await page.goto('/login');
  await expect(page).toHaveTitle('TheHottestReviews');
  await page.locator('#email').fill('demo@example.test');
  await page.locator('#password').fill('Demo1234');
  await page.getByRole('button', { name: 'LOGIN' }).click();
  await expect(page).toHaveURL(/\/sauces$/);
  await expect(page.getByText('SAUCE DE TEST')).toBeVisible();
});

test('opens a sauce and updates like and dislike votes', async ({ page }) => {
  await page.getByText('SAUCE DE TEST').click();
  await expect(page).toHaveURL(/\/sauce\/demo-sauce$/);
  await expect(page.getByText('Une sauce utilisée par le test.')).toBeVisible();

  await page.locator('.like').click();
  await expect(page.locator('.likes span')).toHaveText('2');
  await page.locator('.like').click();
  await expect(page.locator('.likes span')).toHaveText('1');
  await page.locator('.dislike').click();
  await expect(page.locator('.dislikes span')).toHaveText('1');
});

test('loads and submits the edit form', async ({ page }) => {
  await page.getByText('SAUCE DE TEST').click();
  await page.getByRole('button', { name: 'MODIFY' }).click();
  await expect(page.getByLabel('Name')).toHaveValue('Sauce de test');

  await page.getByLabel('Description').fill('Description mise à jour');
  const putRequest = page.waitForRequest((request) =>
    request.url().endsWith('/api/sauces/demo-sauce') && request.method() === 'PUT'
  );
  await page.getByRole('button', { name: 'SUBMIT' }).click();
  const request = await putRequest;
  expect(request.postDataJSON().description).toBe('Description mise à jour');
  await expect(page).toHaveURL(/\/sauces$/);
});

test('shows an error instead of spinning when saving an edit fails', async ({ page }) => {
  await page.route('**/api/sauces/demo-sauce', (route) => {
    if (route.request().method() === 'PUT') {
      return route.fulfill({ status: 400, json: { error: 'Modification refusée.' } });
    }
    return route.fallback();
  });

  await page.getByText('SAUCE DE TEST').click();
  await page.getByRole('button', { name: 'MODIFY' }).click();
  await expect(page.getByLabel('Name')).toHaveValue('Sauce de test');
  await page.getByLabel('Description').fill('Description modifiée');
  await page.getByRole('button', { name: 'SUBMIT' }).click();

  await expect(page.getByRole('alert')).toHaveText('Modification refusée.');
  await expect(page.getByRole('progressbar')).toHaveCount(0);
});

test('creates a sauce and returns to the list', async ({ page }) => {
  await page.getByRole('link', { name: 'Ajouter une sauce' }).click();
  await page.getByLabel('Name').fill('Nouvelle sauce');
  await page.getByLabel('Manufacturer').fill('So Pekocko');
  await page.getByLabel('Description').fill('Sauce créée pendant le test.');
  await page.getByLabel('Main Pepper Ingredient').fill('Piment de test');
  await page.locator('input[type="file"]').setInputFiles({
    name: 'sauce.png',
    mimeType: 'image/png',
    buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lWQAAAAASUVORK5CYII=', 'base64')
  });

  const postRequest = page.waitForRequest((request) =>
    request.url().endsWith('/api/sauces') && request.method() === 'POST'
  );
  await page.getByRole('button', { name: 'SUBMIT' }).click();
  await postRequest;
  await expect(page).toHaveURL(/\/sauces$/);
  await expect(page.getByText('SAUCE DE TEST')).toBeVisible();
});

test('deletes an owned sauce and returns to the list', async ({ page }) => {
  await page.getByText('SAUCE DE TEST').click();
  const deleteRequest = page.waitForRequest((request) =>
    request.url().endsWith('/api/sauces/demo-sauce') && request.method() === 'DELETE'
  );
  await page.getByRole('button', { name: 'DELETE' }).click();
  await deleteRequest;
  await expect(page).toHaveURL(/\/sauces$/);
  await expect(page.getByText('SAUCE DE TEST')).toBeVisible();
});
