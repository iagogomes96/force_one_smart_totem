import { test, expect } from '@playwright/test';
import siteConfig from '../../config.json';

test('blocos acompanham a rolagem nos dois sentidos e respeitam movimento reduzido', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const hero = page.locator('#hero');
  const problem = page.locator('#problema');
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const scroll = (fraction: number) =>
      problem.evaluate((section, f) => {
        window.scrollTo({
          top: (section as HTMLElement).offsetTop - innerHeight * f,
          behavior: 'instant',
        });
      }, fraction);
    await scroll(0.5);
    const native = await page.evaluate(
      () =>
        CSS.supports('animation-timeline: view()') &&
        CSS.supports('animation-range: exit-crossing calc(100% - 90svh) exit-crossing 100%'),
    );
    for (const section of [hero, problem]) {
      await expect(section).toHaveCSS('border-top-left-radius', '0px');
      await expect(section).toHaveCSS('opacity', '1');
      expect(await section.evaluate((el) => el.getBoundingClientRect().width)).toBe(width);
    }
    await expect(hero).toHaveCSS('pointer-events', 'auto');
    const bottom = () => hero.evaluate((el) => el.getBoundingClientRect().bottom);
    if (native) await expect.poll(bottom).toBeGreaterThan(470);
    else await expect(hero).toHaveCSS('transform', 'none');
    const halfway = await bottom();
    await scroll(0);
    await expect.poll(bottom).toBeLessThan(390);
    await scroll(0.5);
    await expect.poll(async () => Math.abs((await bottom()) - halfway)).toBeLessThan(2);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(hero).toHaveCSS('transform', 'none');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  }
});

test('12 seções, um h1 e nenhum overflow nos viewports da especificação', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('main>section')).toHaveCount(12);
  await expect(page.locator('h1')).toHaveCount(1);
  for (const [width, height] of [
    [320, 568],
    [360, 800],
    [390, 844],
    [412, 915],
    [768, 1024],
    [1024, 768],
    [1280, 720],
    [1366, 768],
    [1440, 900],
    [1600, 900],
    [1920, 1080],
    [2560, 1440],
  ]) {
    await page.setViewportSize({ width, height });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      `overflow em ${width}`,
    ).toBe(true);
  }
});

test('quebras editoriais preservam os espaços no mobile', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const ecosystemText = await page.locator('#ecossistema .section-intro .lead').innerText();
  const appText = await page.locator('#aplicativo .app-access-lead').innerText();

  expect(ecosystemText.replace(/\s+/g, ' ').trim()).toBe(
    'Quando tecnicamente compatível, homologada e autorizada, uma infraestrutura privada pode contribuir com programas públicos de videomonitoramento e segurança, ampliando a conexão entre cidade, tecnologia e colaboração.',
  );
  expect(appText.replace(/\s+/g, ' ').trim()).toBe(
    'Acompanhe os pontos vinculados ao seu projeto, consulte imagens ao vivo e acesse gravações através do aplicativo disponibilizado pela Force One. Segurança e controle na palma da sua mão.',
  );
});

test('explorador, mapa, formulário, Bastian e app no mobile', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  await page.locator('.pins button').last().click();
  await expect(page.locator('.explorer p')).toContainText('Force One');
  await page.locator('.atlas button').nth(1).click();
  await page.locator('.switches button').filter({ hasText: 'Ponto isolado' }).click();
  await expect(page.locator('.explain')).toContainText('entrada da loja');
  await page.locator('.sticky-cta button').click();
  await expect(page.locator('#lead-projectType')).toHaveValue('Comércio');
  await page.keyboard.press('Escape');
  await page.locator('.orbit-label.west').click();
  await expect(page.locator('.role-info')).toContainText('homologação');
  await page.locator('.tour').scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: 'Gravação em nuvem', exact: true }).click();
  await expect(page.getByRole('slider')).toBeVisible();
});

test('mapa permite escolher pelos ícones e mantém o cenário ao alternar o modo', async ({
  page,
}) => {
  await page.goto('/#colaborativa');
  const street = page.locator('#colaborativa');
  await street.locator('.atlas').scrollIntoViewIfNeeded();
  await expect(street.locator('.atlas')).toBeInViewport({ ratio: 0.35 });
  // Aguarda além dos 540 ms da antiga ativação automática.
  await page.waitForTimeout(900);
  await expect(street.getByRole('button', { name: 'Ponto isolado' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await street.getByRole('button', { name: 'Vizinhança' }).click();
  await expect(street.locator('.explain')).toContainText('calçada');
  await expect(street.locator('[data-active="true"]')).toHaveCount(0);
  await street.getByRole('button', { name: 'Rede colaborativa' }).click();
  await expect(street.locator('.explain')).toContainText('cruzamentos');
  await expect(street.locator('[data-active="true"] .route')).toHaveCount(2);
  await street.getByRole('button', { name: 'Condomínio' }).click();
  await expect(street.locator('.atlas button[aria-pressed="true"]')).toHaveText('Condomínio');
});

test('indicadores começam em zero e contam até os valores configurados', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');

  const counters = page.locator('[data-count]');
  await expect(counters).toHaveText(['0', '0', '0']);
  const city = page.locator('#numeros .city-lights');
  const lights = page.locator('#numeros .city-node');
  await expect(city).toHaveCSS('filter', /grayscale\(1\)/);
  await expect(lights.first()).toHaveCSS('opacity', '0');

  await page.locator('.stats').scrollIntoViewIfNeeded();
  await expect(counters).toHaveText(
    siteConfig.indicators.map((indicator) => indicator.value.toLocaleString('pt-BR')),
    { timeout: 6000 },
  );
  await expect(city).toHaveCSS('filter', /grayscale\(0\)/);
  await expect(lights.last()).toHaveCSS('opacity', '1');
});

test('mapa e indicadores aparecem completos com movimento reduzido', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#numeros');
  await expect(page.locator('#numeros .city-node').last()).toHaveCSS('opacity', '1');
  await expect(page.locator('[data-count]')).toHaveText(
    siteConfig.indicators.map((indicator) => indicator.value.toLocaleString('pt-BR')),
  );
});

test('modal valida, prepara o WhatsApp e devolve o foco', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('dialog')).toHaveCount(0);
  const trigger = page
    .locator('#hero-cta')
    .getByRole('button', { name: 'Solicitar projeto', exact: true });
  await trigger.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Preparar mensagem' }).click();
  await expect(page.getByText('Informe seu nome com pelo menos 2 caracteres.')).toBeVisible();
  await page.getByLabel('Nome', { exact: true }).fill('Teste QA');
  await page.getByLabel('WhatsApp', { exact: true }).fill('11999991234');
  await page.getByLabel('Cidade', { exact: true }).fill('Recife');
  await page.getByLabel('Tipo de projeto').selectOption('Empresa');
  await page.getByRole('button', { name: 'Preparar mensagem' }).click();
  await expect(page.getByText('Mensagem preparada')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Continuar no WhatsApp' })).toHaveAttribute(
    'href',
    new RegExp(`wa\\.me/${siteConfig.contact.whatsappNumber.replace(/\D/g, '')}`),
  );
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog')).toHaveCount(0);
  await expect(trigger).toBeFocused();
});
test('conversão dispara no dataLayer sem expor dados pessoais', async ({ page }) => {
  await page.goto('/');
  await page
    .locator('#hero-cta')
    .getByRole('button', { name: 'Solicitar projeto', exact: true })
    .click();
  await page.getByLabel('Nome', { exact: true }).fill('Pessoa de Teste');
  await page.getByLabel('WhatsApp', { exact: true }).fill('21988881234');
  await page.getByLabel('Cidade', { exact: true }).fill('Niterói');
  await page.getByLabel('Tipo de projeto').selectOption('Condomínio');
  await page.getByRole('button', { name: 'Preparar mensagem' }).click();
  await expect(page.getByText('Mensagem preparada')).toBeVisible();
  const events = await page.evaluate(() =>
    JSON.stringify((window as typeof window & { dataLayer: unknown[] }).dataLayer),
  );
  expect(events).toContain('generate_lead');
  expect(events).toContain('lead_submit_success');
  expect(events).not.toContain('Pessoa de Teste');
  expect(events).not.toContain('21988881234');
});
test('FAQ mobile tem somente uma resposta e modal prende o foco', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Uma câmera consegue impedir um crime?' }).click();
  await expect(page.locator('.faq-answer:visible')).toHaveCount(1);
  await expect(
    page.getByRole('heading', { name: 'Nenhuma tecnologia séria deve prometer risco zero.' }),
  ).toBeVisible();
  await page.locator('#duvidas').scrollIntoViewIfNeeded();
  await page
    .getByRole('banner')
    .getByRole('button', { name: 'Solicitar projeto', exact: true })
    .click();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('dialog'))).toBe(true);
  }
});

test('header aparece após a hero e desaparece ao entrar no footer', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.site-header')).toHaveCount(0);
  await page.locator('#problema').scrollIntoViewIfNeeded();
  await expect(page.locator('.site-header')).toBeVisible();
  await page.locator('#footer').scrollIntoViewIfNeeded();
  await expect(page.locator('.site-header')).toHaveCount(0);
});
test('motion preserva o tamanho do produto e o CTA fixo restaura o foco', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.waitForTimeout(1800);
  expect(await page.locator('.hero-image').evaluate((el) => getComputedStyle(el).position)).toBe(
    'absolute',
  );
  await page.locator('#numeros').scrollIntoViewIfNeeded();
  const sticky = page.locator('.sticky-cta button');
  await expect(sticky).toBeVisible();
  await sticky.click();
  await expect(page.locator('.sticky-cta')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(sticky).toBeFocused();
});

test('texto dos cards expandidos cabe no tablet', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Saiba mais: Casas e residências' }).click();
  const card = await page.locator('.application-2').boundingBox();
  const content = await page.locator('#application-detail-2').boundingBox();
  expect(content!.y).toBeGreaterThanOrEqual(card!.y);
  expect(content!.y + content!.height).toBeLessThanOrEqual(card!.y + card!.height);
});

for (const width of [390, 1440]) {
  test(`Campo de visão e pontos cegos na foto em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const photo = page.locator('.gate-photo');
    await photo.scrollIntoViewIfNeeded();
    await expect(photo.locator('img')).toBeVisible();
    await expect(photo.locator('.blind')).toHaveCSS('opacity', '0.89');
    await page.getByRole('button', { name: 'Visão do entorno' }).click();
    await expect(photo.locator('.blind')).toHaveCSS('opacity', '0');
    await expect(photo.locator('.blind-marks')).toHaveCSS('opacity', '1');
    await expect(photo.locator('.gate-stage')).toHaveCSS('transition-duration', '0s');
    await page.getByRole('button', { name: 'Visão do portão' }).click();
    await expect(photo.locator('.blind-marks')).toHaveCSS('opacity', '0');
  });
}

test('Rolagem rápida no celular mantém as interações e a gravação em nuvem', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.waitForSelector('#hero.entered');
  for (const panel of ['.explorer', '.atlas', '.tour', '.closing-title']) {
    await page
      .locator(panel)
      .evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
    await page.waitForTimeout(100);
  }
  await expect(page.locator('.closing-title')).toHaveCSS('opacity', '1');
  for (const panel of ['.atlas', '.tour'])
    await expect(page.locator(panel)).toHaveCSS('opacity', '1');
  await expect(page.locator('main')).not.toContainText(/(7|sete) dias/i);
  await expect(
    page.locator('.app-features').getByRole('button', { name: 'Gravação em nuvem' }),
  ).toBeAttached();
  await expect(page.locator('.explorer p')).toContainText(/gravação em nuvem/i);
  expect(errors).toEqual([]);
});

test('CTA desde a hero, hidratação e seleção de programas', async ({ page }) => {
  const warnings: string[] = [];
  page.on('console', (m) => {
    if (/hydration|hydrated|did not match/i.test(m.text())) warnings.push(m.text());
  });
  await page.addInitScript(() => {
    const observer = new MutationObserver(() => {
      if (document.body) {
        document.body.setAttribute('cz-shortcut-listen', 'true');
        observer.disconnect();
      }
    });
    observer.observe(document, { childList: true, subtree: true });
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const button = page.locator('.sticky-cta button');
  await expect(button).toBeEnabled();
  await expect(button).toHaveText('Solicitar projeto');
  await expect(page.locator('#hero-cta')).toBeHidden();
  await expect(page.locator('body')).toHaveAttribute('cz-shortcut-listen', 'true');
  for (const name of ['Muralha Paulista', 'Olho de Hórus', 'Smart Sampa']) {
    await page.getByRole('button', { name, exact: true }).click();
    await expect(page.locator('#program-info strong')).toHaveText(name);
  }
  await page.locator('#footer').scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document.querySelector('.sticky-cta')!.getBoundingClientRect().bottom <=
          document.querySelector('#footer')!.getBoundingClientRect().top,
      ),
    )
    .toBe(true);
  expect(warnings).toEqual([]);
});
test('Cases carregam inclusive com falha no WebP', async ({ page }) => {
  await page.route('**/application-*.webp', (route) => route.abort());
  await page.goto('/');
  await page.locator('.application-grid').scrollIntoViewIfNeeded();
  const photos = page.locator('.application-card > img');
  await expect(photos).toHaveCount(5);
  await expect
    .poll(() =>
      photos.evaluateAll((nodes) =>
        nodes.every(
          (n) =>
            n instanceof HTMLImageElement && n.currentSrc.endsWith('.jpg') && n.naturalWidth > 0,
        ),
      ),
    )
    .toBe(true);
});

test('O scanner revela o totem antes dos controles e o produto ocupa a altura da tela', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1843, height: 945 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const explorer = page.locator('.explorer');
  const buttons = explorer.locator('button');
  await expect(explorer.locator('.render')).toBeHidden();
  await page
    .locator('#produto')
    .evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'start' }));
  await expect(explorer).toHaveAttribute('data-scan', 'true');
  await expect(buttons.first()).toBeHidden();
  await expect
    .poll(() => explorer.locator('.render').evaluate((el) => getComputedStyle(el).clipPath))
    .toContain('inset');
  await expect(buttons.last()).toBeVisible();
  await expect(explorer.locator('.render')).toHaveCSS('clip-path', 'none');
  expect(
    await page.locator('#numeros').evaluate((el) => el.getBoundingClientRect().top),
  ).toBeGreaterThanOrEqual(944);
});

test('Bastian conecta os quatro ícones em sequência e destaca a escolha', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const art = page.locator('#bastian .network-art');
  await expect(page.locator('#hero-cta button')).toBeEnabled();
  await art.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(art).toHaveClass(/deployed/);
  const stations = art.locator('.station');
  const times = await stations.evaluateAll((nodes) =>
    nodes.map((node) => {
      const style = getComputedStyle(node);
      return [style.animationDuration, style.animationDelay];
    }),
  );
  expect(times).toEqual(['0.3s', '0.8s', '1.3s', '1.8s'].map((delay) => ['0.5s', delay]));
  await expect(stations.last()).toHaveCSS('opacity', '1');
  await stations.nth(1).hover();
  await expect(art.locator('g').nth(1)).toHaveClass('powered');
  await stations.nth(1).click();
  await page.mouse.move(1, 1);
  await expect(page.locator('#role-info strong')).toHaveText('App');
  await expect(art.locator('g').nth(1)).toHaveClass('powered');
});

test('ecossistema destaca a rota sem trocar a seleção até o clique', async ({ page }) => {
  await page.goto('/');
  const art = page.locator('.city .network-art');
  await art.scrollIntoViewIfNeeded();
  await expect(art).toHaveClass(/deployed/);
  const station = art.getByRole('button', { name: 'Olho de Hórus' });
  await expect(station).toHaveCSS('opacity', '1');
  await station.hover();
  await expect(art.locator('g').nth(2)).toHaveClass('powered');
  await expect(page.locator('#program-info strong')).toHaveText('Smart Sampa');
  await station.click();
  await page.mouse.move(0, 0);
  await expect(art.locator('g').nth(2)).toHaveClass('powered');
  await expect(page.locator('#program-info strong')).toHaveText('Olho de Hórus');
});

test('a base do totem aparece antes de ficar atrás dos cards', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const section = page.locator('#aplicacoes');
    await section.evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
    await expect(section).toHaveClass(/cards-visible/);
    const image = section.locator('.applications-showcase > img');
    const bottom = () =>
      image.evaluate((el) => {
        const box = el.getBoundingClientRect();
        const stage = el.parentElement!;
        const grid = stage.closest('section')!.querySelector('.application-grid')!;
        return box.bottom - grid.getBoundingClientRect().top;
      });
    // Sample the short interval between the slide-in and the first card,
    // independently of polling delays on slower browsers.
    await image.evaluate((el) => {
      for (const animation of el.getAnimations()) {
        animation.pause();
        animation.currentTime = 1400;
      }
    });
    await expect(image).toHaveCSS('opacity', '1');
    await expect(image.locator('..')).toHaveCSS('clip-path', 'none');
    expect(await bottom()).toBeLessThanOrEqual(1);
    await image.evaluate((el) => el.getAnimations().forEach((animation) => animation.play()));
    await expect.poll(bottom).toBeGreaterThan(100);
  }
});

test('rodapé disponível ao entrar pelo link direto e voltar ao fim no celular', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#footer');
  const footer = page.locator('#footer');
  await expect(footer).toBeInViewport();
  const credit = footer.getByRole('link', { name: 'Desenvolvido por Nebulabs' });
  await expect(credit).toHaveAttribute('href', siteConfig.links.nebulabsUrl);
  await expect(credit.locator('img')).toHaveJSProperty('complete', true);
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.setViewportSize({ width: 390, height: 745 });
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await expect(credit).toBeInViewport();
  for (const node of await footer.locator('.footer-brand, nav > *, .footer-bottom').all()) {
    await expect(node).toHaveCSS('opacity', '1');
  }
  await footer.getByRole('button', { name: 'Contato' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
});

test('aplicações sincronizam as luzes com os cards e destacam o cenário selecionado', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const section = page.locator('#aplicacoes');
  await section.evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
  await expect(section).toHaveClass(/entered/);
  const cards = section.locator('.application-card');
  const lights = section.locator('.site-marker[data-site] .site-node');
  await expect(section.locator('.site-marker svg')).toHaveCount(11);
  const boxes = await cards.evaluateAll((nodes) =>
    nodes.map((node) => node.getBoundingClientRect().toJSON()),
  );
  expect(boxes[0].top).toBe(boxes[1].top);
  expect(boxes[0].bottom).toBe(boxes[4].bottom);
  expect(boxes[1].left).toBe(boxes[3].left);
  expect(boxes[2].left).toBe(boxes[4].left);
  expect(boxes[3].top).toBeGreaterThan(boxes[1].bottom);
  await expect(section.locator('.site-branch')).toHaveCount(6);
  await expect(lights).toHaveCount(5);
  const delays = await cards.evaluateAll((nodes) =>
    nodes.map((n) => getComputedStyle(n).animationDelay),
  );
  expect(
    await lights.evaluateAll((nodes) => nodes.map((n) => getComputedStyle(n).animationDelay)),
  ).toEqual(delays);
  await expect(cards.last()).toHaveCSS('opacity', '1', { timeout: 6500 });
  await cards.nth(3).getByRole('button').click();
  await page.mouse.move(1, 1);
  await expect(section.locator('svg [data-site="3"]')).toHaveAttribute('data-lit', 'true');
  await expect(section.locator('#application-detail-3')).toBeVisible();
});

test('aplicações no celular mantêm os cinco cards em coluna e o sinal solto do totem', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const section = page.locator('#aplicacoes');
  await section.evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
  await expect(section.locator('.site-marker svg')).toHaveCount(11);
  await expect(section).toHaveClass(/entered/);
  await expect(section.locator('.site-node').last()).toHaveCSS('opacity', '1', { timeout: 6000 });
  await expect(section.locator('.launch-signal')).toHaveCSS('opacity', '0');
  const cards = section.locator('.application-card');
  await expect(cards.first()).toHaveCSS('opacity', '1');
  await expect(cards.last()).toHaveCSS('opacity', '0');
  await cards.nth(1).scrollIntoViewIfNeeded();
  await expect(cards.nth(1)).toHaveCSS('opacity', '1');
  await expect(cards.last()).toHaveCSS('opacity', '0');
  const boxes = await cards.evaluateAll((nodes) =>
    nodes.map((n) => n.getBoundingClientRect().toJSON()),
  );
  expect(boxes).toHaveLength(5);
  for (let i = 1; i < boxes.length; i++) {
    expect(boxes[i].left).toBe(boxes[0].left);
    expect(boxes[i].top).toBeGreaterThan(boxes[i - 1].bottom);
  }
  await cards.last().getByRole('button').click();
  await expect(cards.last().locator('.application-detail')).toBeVisible();
});

test('app ilustrativo conecta mapa, câmeras, gravações e lupa sem buscar o mockup antigo', async ({
  page,
}) => {
  const urls: string[] = [];
  page.on('request', (request) => urls.push(request.url()));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const tour = page.locator('.tour');
  await tour.scrollIntoViewIfNeeded();
  const click = (name: string) => tour.getByRole('button', { name, exact: true }).click();
  await click('Mapa');
  await click('Localizar Praça');
  await tour.locator('.demo-row').click();
  await click('Ver gravações');
  await click('19:00');
  await click('Salvar trecho');
  await expect(tour).toContainText('Praça · 19:00');
  await click('Voltar à linha do tempo');
  await click('Full HD');
  await click('Aumentar zoom');
  await expect(tour).toContainText('3×');
  await click('Ao vivo');
  await tour.getByRole('textbox').fill('Galeria');
  await expect(tour.locator('.demo-row')).toHaveCount(1);
  expect(urls.some((url) => url.includes('app-screens.webp'))).toBe(false);
});

test('gravação avança em quadros intermediários e respeita pausa e busca', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const tour = page.locator('.tour');
  await tour.scrollIntoViewIfNeeded();
  const button = (name: string) => tour.getByRole('button', { name, exact: true });
  await button('Gravação em nuvem').click();
  await button('Reproduzir').click();
  const positions = await tour.locator('.demo-vehicle').evaluate(async (car) => {
    const frames = new Set<string | null>();
    for (let i = 0; i < 20; i++) {
      await new Promise(requestAnimationFrame);
      frames.add(car.getAttribute('transform'));
    }
    return frames.size;
  });
  expect(positions).toBeGreaterThan(5);
  await button('Pausar').click();
  const bar = tour.getByRole('slider');
  const paused = await bar.inputValue();
  await page.waitForTimeout(400);
  expect(await bar.inputValue()).toBe(paused);
  await button('Reproduzir').click();
  await bar.click();
  await expect(button('Reproduzir')).toBeVisible();
  await bar.press('End');
  await expect(bar).toHaveAttribute('aria-valuetext', '19:59');
  await button('Reproduzir').click();
  await expect(bar).toHaveAttribute('aria-valuetext', /^17:/);
});

test('tipo de projeto acompanha a avaliação e a rede se conecta automaticamente', async ({
  page,
}) => {
  await page.goto('/');
  const project = page.locator('#projeto');
  await page.getByRole('button', { name: 'Saiba mais: Empresas' }).click();
  await expect(project.locator('fieldset')).toHaveCount(0);
  await expect(project.locator('.region-art path')).toHaveCount(24);
  await project.locator('.button').click();
  await expect(page.locator('#lead-projectType')).toHaveValue('Empresa');
  await page.keyboard.press('Escape');
  const signal = page.locator('#conexao .signal');
  await signal.scrollIntoViewIfNeeded();
  await expect(page.locator('#conexao .skyline')).toHaveClass(/transmitting/);
  await expect(signal).toBeVisible();
  await expect(page.locator('#conexao .product-tag')).toHaveCount(0);
  await page.locator('#footer').getByRole('button', { name: 'Contato' }).click();
  await expect(page.locator('#lead-projectType')).toHaveValue('Empresa');
});
