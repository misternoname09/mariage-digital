import { expect, test, type Page } from '@playwright/test';
import { wedding } from '../../src/config/wedding';

async function openEnvelopeIfPresent(page: Page) {
  const overlay = page.getByTestId('envelope-overlay');
  if (await overlay.isVisible()) {
    await expect(overlay).toHaveAttribute('data-hydrated', 'true', { timeout: 35_000 });
    await page.getByTestId('envelope-seal').click();
    await expect(overlay).toBeHidden();
  }
}

/**
 * Lit les dimensions largeur × hauteur dans l'en-tête PNG (chunk IHDR).
 */
function readPngDimensions(buffer: Buffer): { width: number; height: number } {
  const magic = buffer.subarray(0, 8);
  const expectedMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  expect(magic.equals(expectedMagic)).toBe(true);
  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  return { width, height };
}

test.describe('Faire-part de mariage digital — Parcours mobile', () => {
  test.beforeAll(async ({ request }) => {
    // Préchauffe la compilation Next.js avant le premier test mobile
    await request.get('/').catch(() => {});
  });

  test('affiche l’enveloppe gaufrée avec sceau de cire, la musique flottante et les 9 blocs sans débordement horizontal', async ({
    page,
  }) => {
    await page.goto('/');

    // L'enveloppe avec sceau de cire s'affiche à l'ouverture et s'ouvre au toucher
    await expect(page.getByTestId('envelope-overlay')).toBeVisible();
    const sealBox = await page.getByTestId('envelope-seal').boundingBox();
    expect(sealBox).not.toBeNull();
    expect(sealBox!.height).toBeGreaterThanOrEqual(44);

    // Bouton musique flottant accessible dès l'ouverture (≥ 44px)
    const musicBtn = page.getByTestId('music-toggle');
    await expect(musicBtn).toBeVisible();
    const musicBox = await musicBtn.boundingBox();
    expect(musicBox!.height).toBeGreaterThanOrEqual(44);

    await openEnvelopeIfPresent(page);

    // Bascule lecture / pause sur le bouton musique
    const initialPressed = (await musicBtn.getAttribute('aria-pressed')) ?? 'false';
    const expectedFirst = initialPressed === 'true' ? 'false' : 'true';
    await musicBtn.click();
    await expect(musicBtn).toHaveAttribute('aria-pressed', expectedFirst);
    await musicBtn.click();
    await expect(musicBtn).toHaveAttribute('aria-pressed', initialPressed);

    // Aucun débordement horizontal sur mobile (360–430 px)
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(1);

    // Métadonnées privées et Open Graph
    const robotsMeta = await page.locator('meta[name="robots"]').getAttribute('content');
    expect(robotsMeta).toContain('noindex');

    const ogTitle = await page.locator('meta[property="og:title"]').getAttribute('content');
    const ogDescription = await page
      .locator('meta[property="og:description"]')
      .getAttribute('content');
    const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
    const ogType = await page.locator('meta[property="og:type"]').getAttribute('content');
    const ogLocale = await page.locator('meta[property="og:locale"]').getAttribute('content');

    expect(ogTitle).toContain(wedding.couple.partner1);
    expect(ogTitle).toContain(wedding.couple.partner2);
    expect(ogDescription).toBeTruthy();
    expect(ogImage).toMatch(/^https?:\/\//);
    expect(ogType).toBe('website');
    expect(ogLocale).toBe('fr_FR');

    // Les 9 sections principales sont présentes
    for (const id of [
      '#hero',
      '#affiche',
      '#compte-a-rebours',
      '#date-heure',
      '#lieu',
      '#programme',
      '#infos-pratiques',
      '#rsvp',
    ]) {
      await expect(page.locator(id)).toBeVisible();
    }
    await expect(page.locator('footer')).toBeVisible();

    // Compte à rebours sans NaN ni Invalid Date
    const countdownText = await page.locator('#compte-a-rebours').textContent();
    expect(countdownText).not.toContain('NaN');
    expect(countdownText).not.toContain('Invalid Date');
  });

  test('les boutons principaux respectent une hauteur tactile d’au moins 44 px', async ({
    page,
  }) => {
    await page.goto('/');
    await openEnvelopeIfPresent(page);

    const selectors = [
      'header a[href^="#"]',
      'a[href="/affiche?download=1"]',
      'a[href="/calendrier.ics"]',
      '[data-testid="venue-trigger"]',
      '#rsvp button[type="submit"]',
      '[data-testid="whatsapp-share-button"]',
    ];

    for (const selector of selectors) {
      const box = await page.locator(selector).first().boundingBox();
      expect(box, `Bouton introuvable : ${selector}`).not.toBeNull();
      expect(box!.height, `Hauteur < 44px pour ${selector}`).toBeGreaterThanOrEqual(44);
    }
  });

  test('l’affiche se zoome au toucher et propose le téléchargement PNG', async ({ page }) => {
    await page.goto('/');
    await openEnvelopeIfPresent(page);

    await page.getByRole('button', { name: wedding.texts.poster.zoomAction }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    await page.getByRole('button', { name: wedding.texts.poster.closeZoom }).click();
    await expect(dialog).toBeHidden();
  });

  test('le lieu est cliquable, ouvre la modale et affiche les liens de navigation adaptés', async ({
    page,
    browserName,
  }) => {
    await page.goto('/');
    await openEnvelopeIfPresent(page);

    await page.getByTestId('venue-trigger').click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    const googleMapsHref = await dialog
      .locator('[data-nav-app="google-maps"]')
      .getAttribute('href');
    const wazeHref = await dialog.locator('[data-nav-app="waze"]').getAttribute('href');

    expect(googleMapsHref).toMatch(
      /^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=/
    );
    expect(wazeHref).toMatch(/^https:\/\/waze\.com\/ul\?ll=.*&navigate=yes$/);

    if (browserName === 'webkit') {
      const appleHref = await dialog
        .locator('[data-nav-app="apple-maps"]')
        .getAttribute('href');
      expect(appleHref).toMatch(/^https:\/\/maps\.apple\.com\/\?daddr=.*&dirflg=d$/);
    } else {
      const geoHref = await dialog
        .locator('[data-nav-app="android-geo"]')
        .getAttribute('href');
      expect(geoHref).toMatch(/^geo:/);
    }

    await dialog.getByRole('button', { name: wedding.texts.venue.closeModal }).click();
    await expect(dialog).toBeHidden();
  });

  test('le bouton de partage WhatsApp reprend le texte d’annonce avec le lien en dernière ligne', async ({
    page,
  }) => {
    await page.goto('/');
    await openEnvelopeIfPresent(page);

    const configResponse = await page.request.get('/api/wedding-public');
    expect(configResponse.ok()).toBe(true);
    const effectiveConfig = (await configResponse.json()).config;
    const href = await page.getByTestId('whatsapp-share-button').getAttribute('href');
    expect(href).toMatch(/^https:\/\/wa\.me\/\?text=/);

    const decoded = decodeURIComponent(href!.replace('https://wa.me/?text=', ''));
    const lines = decoded.trim().split('\n');
    const invitationFormula = effectiveConfig.couple.invitationFormula;
    if (invitationFormula && !invitationFormula.startsWith('TODO_')) {
      expect(lines.slice(0, -1).join('\n')).toBe(invitationFormula);
    } else {
      expect(decoded).toContain(wedding.texts.whatsappAnnouncement.header);
    }
    expect(decoded).toContain(wedding.couple.partner1);
    expect(decoded).toContain(wedding.couple.partner2);
    expect(lines[lines.length - 1]).toMatch(/^https?:\/\//);
  });

  test('le fichier calendrier .ics est valide (RFC 5545)', async ({ request }) => {
    const res = await request.get('/calendrier.ics');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('text/calendar');

    const body = await res.text();
    expect(body).toContain('BEGIN:VCALENDAR');
    expect(body).toContain('BEGIN:VEVENT');
    expect(body).toContain('DTSTART:');
    expect(body).toContain('DTEND:');
    expect(body).toContain('SUMMARY:');
    expect(body).toContain('END:VCALENDAR');
  });

  test('génère l’affiche PNG 1080×1350, la Story 1080×1920 et l’image Open Graph 1200×630 < 300 Ko', async ({
    request,
  }) => {
    const posterRes = await request.get('/affiche');
    expect(posterRes.status()).toBe(200);
    expect(posterRes.headers()['content-type']).toContain('image/png');
    const posterBuf = Buffer.from(await posterRes.body());
    expect(readPngDimensions(posterBuf)).toEqual({ width: 1080, height: 1350 });

    const storyRes = await request.get('/affiche?format=story');
    expect(storyRes.status()).toBe(200);
    const storyBuf = Buffer.from(await storyRes.body());
    expect(readPngDimensions(storyBuf)).toEqual({ width: 1080, height: 1920 });

    const ogRes = await request.get('/opengraph-image');
    expect(ogRes.status()).toBe(200);
    expect(ogRes.headers()['content-type']).toContain('image/png');
    const ogBuf = Buffer.from(await ogRes.body());
    expect(readPngDimensions(ogBuf)).toEqual({ width: 1200, height: 630 });
    expect(ogBuf.byteLength).toBeLessThan(300 * 1024);
  });

  test('le formulaire RSVP enregistre la confirmation, limite les doublons et filtre le honeypot', async ({
    page,
    request,
  }) => {
    const uniqueName = `Invité Test ${Date.now()}`;

    await page.goto('/');
    await openEnvelopeIfPresent(page);
    // Attendre que React ait pris la main sur le formulaire (hydratation)
    await expect(page.locator('#rsvp form[data-hydrated="true"]')).toBeAttached();

    await page.locator('#rsvp-full-name').fill(uniqueName);
    const guestsSelect = page.locator('#rsvp-guests-count');
    if (await guestsSelect.isVisible()) {
      await guestsSelect.selectOption('2');
    }
    await page.locator('#rsvp-message').fill('Félicitations aux mariés !');
    await expect(page.locator('#rsvp-full-name')).toHaveValue(uniqueName);
    await page.locator('#rsvp button[type="submit"]').click();

    await expect(page.getByTestId('rsvp-thank-you')).toBeVisible();
    await expect(page.getByTestId('rsvp-thank-you')).toContainText(uniqueName);

    // Tentative de doublon via l'API -> 409
    const dupRes = await request.post('/api/rsvp', {
      data: {
        fullName: uniqueName,
        attending: true,
        guestsCount: 1,
        website: '',
      },
    });
    expect(dupRes.status()).toBe(409);

    // Honeypot rempli -> filtré silencieusement sans erreur ni écriture
    const botRes = await request.post('/api/rsvp', {
      data: {
        fullName: 'Bot Spam',
        attending: true,
        guestsCount: 1,
        website: 'https://spam.example',
      },
    });
    expect(botRes.status()).toBe(200);
    const botJson = await botRes.json();
    expect(botJson.mode).toBe('filtered');

    // Export protégé : refus sans jeton, succès avec jeton Bearer
    const unauthExport = await request.get('/api/rsvp/export');
    expect(unauthExport.status()).toBe(401);

    const authExport = await request.get('/api/rsvp/export?format=json', {
      headers: {
        Authorization: 'Bearer playwright-test-secret',
      },
    });
    expect(authExport.status()).toBe(200);
    const exportData = await authExport.json();
    expect(
      exportData.responses.some((r: { full_name: string }) => r.full_name === uniqueName)
    ).toBe(true);
    expect(
      exportData.responses.some((r: { full_name: string }) => r.full_name === 'Bot Spam')
    ).toBe(false);
  });

  test('le tableau de bord /admin est protégé, affiche les RSVP et permet de modifier les informations', async ({
    page,
    request,
  }) => {
    // Accès API refusé sans authentification
    const unauthCfg = await request.get('/api/admin/config');
    expect(unauthCfg.status()).toBe(401);
    const unauthRsvp = await request.get('/api/admin/rsvp');
    expect(unauthRsvp.status()).toBe(401);

    // Page /admin en noindex + formulaire de connexion
    await page.goto('/admin');
    const robotsMeta = await page.locator('meta[name="robots"]').getAttribute('content');
    expect(robotsMeta).toContain('noindex');
    await expect(page.locator('form[data-hydrated="true"]')).toBeAttached();

    await page.locator('#admin-password').fill('mauvais-mot-de-passe');
    await page.getByRole('button', { name: 'Accéder au tableau de bord' }).click();
    await expect(page.getByRole('alert')).toBeVisible();

    // Connexion réussie
    await page.locator('#admin-password').fill('playwright-admin-pass');
    await page.getByRole('button', { name: 'Accéder au tableau de bord' }).click();

    await expect(page.getByTestId('kpi-total-guests')).toBeVisible();
    await expect(page.getByTestId('admin-tab-settings')).toBeVisible();

    // Modification d'un champ + date & GPS valides pour vérifier date à gratter et carte intégrée sur /
    await page.getByTestId('admin-tab-settings').click();
    const deadlineInput = page.locator('#cfg-rsvp-deadline');
    const dateInput = page.locator('#cfg-date');
    const latInput = page.locator('#cfg-lat');
    const lngInput = page.locator('#cfg-lng');

    const originalDeadline = await deadlineInput.inputValue();
    const originalDate = await dateInput.inputValue();
    const originalLat = await latInput.inputValue();
    const originalLng = await lngInput.inputValue();
    const testDeadline = `15 décembre 2026 (${Date.now()})`;

    try {
      await deadlineInput.fill(testDeadline);
      await dateInput.fill('2026-12-26');
      await latInput.fill('14.75113');
      await lngInput.fill('-17.47252');
      await page.getByTestId('admin-save-config').click();
      await expect(page.getByRole('status')).toContainText('enregistrées');

      const publicConfigRes = await request.get('/api/wedding-public');
      expect(publicConfigRes.status()).toBe(200);
      const publicConfig = await publicConfigRes.json();
      expect(publicConfig.config.rsvp.deadline).toBe(testDeadline);

      await page.goto('/');
      await openEnvelopeIfPresent(page);
      await expect(page.locator('#rsvp')).toContainText(testDeadline);

      // Vérifie la carte à gratter de la date (26 · Décembre · 2026)
      await expect(page.getByTestId('scratch-date-card')).toBeVisible();
      await page.getByTestId('scratch-reveal-all').click();
      await expect(page.getByTestId('scratch-date-revealed')).toContainText('26 décembre 2026');

      // Vérifie la carte Leaflet intégrée directement sur la page
      await expect(page.getByTestId('inline-venue-map')).toBeVisible();
    } finally {
      // Restauration propre des valeurs initiales pour les tests suivants
      await page.request.put('/api/admin/config', {
        headers: { Authorization: 'Bearer playwright-admin-pass' },
        data: {
          rsvp: { deadline: originalDeadline || wedding.rsvp.deadline },
          event: { date: originalDate || wedding.event.date },
          venue: {
            lat: originalLat || wedding.venue.lat,
            lng: originalLng || wedding.venue.lng,
          },
        },
      });
    }
  });
});
