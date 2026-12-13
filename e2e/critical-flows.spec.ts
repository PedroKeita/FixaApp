import { expect, test, type Page } from '@playwright/test';

async function firstOpening(page: Page) {
  await page.goto('/');
  await page.getByLabel('Como você quer ser chamado?').fill('Ana');
}

async function goTo(page: Page, name: string) {
  await page
    .getByRole('navigation', { name: 'Navegação principal' })
    .getByRole('button', { name })
    .click();
}

test('primeira abertura, resolução e resultado', async ({ page }) => {
  await firstOpening(page);
  await page
    .getByRole('button', { name: 'Resolver 3 questões de exemplo' })
    .click();
  for (let index = 1; index <= 3; index += 1) {
    await expect(page.getByText(`Questão ${index} de 3`)).toBeVisible();
    await page.locator('.choice-main').first().click();
    await page.getByRole('button', { name: /Certeza/ }).click();
    await expect(page.locator('.feedback-result')).toBeVisible();
    await page.getByRole('button', { name: /Próxima|Ver resultado/ }).click();
  }
  await expect(
    page.getByRole('heading', { name: 'Resultado da sessão' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Concluir' }).click();
  await expect(
    page.getByRole('heading', { name: 'Banca de questões' }),
  ).toBeVisible();
});

// Depende da tela Início, desativada temporariamente.
test.skip('dados e sessão sobrevivem ao recarregar (IndexedDB)', async ({
  page,
}) => {
  await firstOpening(page);
  await page.getByRole('button', { name: 'Ir direto para o início' }).click();
  await page.getByRole('button', { name: 'Começar 10 novas' }).click();
  await page.locator('.choice-main').first().click();
  await page.getByRole('button', { name: /Dúvida/ }).click();
  await page.getByRole('button', { name: 'Próxima' }).click();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Olá, Ana' })).toBeVisible();
  await expect(page.getByText('1 de 20 questões')).toBeVisible();
  await page.getByRole('button', { name: 'Continuar de onde parei' }).click();
  await expect(page.getByText(/Questão 2 de/)).toBeVisible();
});

// Depende da tela Início, desativada temporariamente.
test.skip('backup: baixar e juntar em outro aparelho', async ({
  page,
  browser,
}) => {
  await firstOpening(page);
  await page.getByRole('button', { name: 'Ir direto para o início' }).click();
  await page.getByRole('button', { name: 'Começar 10 novas' }).click();
  await page.locator('.choice-main').first().click();
  await page.getByRole('button', { name: /Chute/ }).click();
  await page.getByRole('button', { name: /Encerrar sessão/ }).click();
  await page.getByRole('button', { name: 'Concluir' }).click();
  await expect(
    page.getByText('Você ainda não fez nenhum backup.'),
  ).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Fazer backup agora' }).click();
  const backupPath = await (await downloadPromise).path();

  const other = await browser.newPage();
  await other.goto('/');
  await other.getByLabel('Como você quer ser chamado?').fill('Ana');
  await other.getByRole('button', { name: 'Ir direto para o início' }).click();
  await goTo(other, 'Cadastro');
  await other.getByLabel('Juntar backup').setInputFiles(backupPath);
  await expect(
    other.getByText(/Backup juntado: 0 questões e 1 respostas/),
  ).toBeVisible();
  await goTo(other, 'Início');
  await expect(other.getByText('1 de 20 questões')).toBeVisible();
});

test('funciona offline depois da primeira visita', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(
    browserName === 'webkit',
    'Playwright não intercepta service worker no WebKit.',
  );
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Bem-vindo ao FixaApp' }),
  ).toBeVisible();
});
