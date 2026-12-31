const { chromium } = require('playwright');

(async () => {
  const out = { consoleErrors: [], pageErrors: [], checks: [], popups: [] };
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
  } catch (e) {
    console.log('bundled chromium failed, fallback to system chrome:', e.message.split('\n')[0]);
    browser = await chromium.launch({ headless: true, channel: 'chrome' });
  }
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on('console', m => { if (m.type() === 'error') out.consoleErrors.push(m.text()); });
  page.on('pageerror', e => out.pageErrors.push(String(e)));

  await page.goto('file:///Users/poyaowang/projects/2027-taiwan-nye-calendar/index.html', { waitUntil: 'load' });
  await page.waitForTimeout(800);

  const dom = await page.evaluate(() => ({
    items: document.querySelectorAll('.item').length,
    cols: document.querySelectorAll('.col').length,
    ticks: document.querySelectorAll('.tick').length,
    nowlineVisible: [...document.querySelectorAll('.nowline')].some(l => l.style.display !== 'none'),
    headlines: [...document.querySelectorAll('.cname')].map(e => e.textContent),
  }));
  out.dom = dom;

  async function hrefOf(text) {
    return page.evaluate((t) => {
      const el = [...document.querySelectorAll('a.item')].find(a => a.textContent.includes(t));
      return el ? el.href : null;
    }, text);
  }
  const samples = [
    ['A-Lin', '&t=15900'],        // 台北 23:15 − 18:50 = 265min
    ['圭賢', '&t=24300'],          // 台東 00:10 − 17:25 = 405min
    ['跨河煙火 13分14秒', '&t=120'],// 淡水 20:27 − 20:25 = 2min
    ['FLOW', '&t=16800'],          // 高雄 23:20 − 18:40 = 280min
    ['Solar 頌樂', '&t=19020'],    // 台南 23:15 − 17:58 = 317min
    ['溫流', '&t=14700'],          // 花蓮 23:00 − 18:55 = 245min
    ['柯南無人機', '&t=240'],      // 劍湖山 23:54 − 23:50 = 4min
  ];
  for (const [name, expect] of samples) {
    const href = await hrefOf(name);
    out.checks.push({ name, href, ok: !!href && href.includes(expect) });
  }
  out.preClass = await page.evaluate(() => {
    const el = [...document.querySelectorAll('a.item')].find(a => a.textContent.includes('YOYO'));
    return el ? el.className : null;
  });

  // 點擊行為：攔截彈出視窗，驗證 URL 帶時間參數
  const [popup] = await Promise.all([
    page.waitForEvent('popup', { timeout: 8000 }),
    page.locator('a.item', { hasText: 'A-Lin' }).first().click(),
  ]).catch(() => [null, null]);
  if (popup) out.popups.push({ url: popup.url(), ok: popup.url().includes('&t=15900') });
  else out.popups.push({ url: null, ok: false, note: 'no popup event (headless may block popups)' });

  // 對齊檢查：18:00 刻度中心要貼齊 18:00 開始的方塊（淡水紙風車 18:00–19:10）
  out.align = await page.evaluate(() => {
    const tick = [...document.querySelectorAll('.tick')].find(t => t.textContent.startsWith('18:00'));
    const block = [...document.querySelectorAll('a.item')].find(a => a.textContent.includes('紙風車'));
    if (!tick || !block) return { ok: false, note: 'element missing' };
    const tr = tick.getBoundingClientRect(), br = block.getBoundingClientRect();
    const diff = Math.abs(tr.top + tr.height / 2 - br.top);
    return { tickCenterY: Math.round(tr.top + tr.height / 2), blockTopY: Math.round(br.top), diff: +diff.toFixed(1), ok: diff < 3 };
  });

  await page.screenshot({ path: '/tmp/nye-top.png' });
  await page.screenshot({ path: '/tmp/nye-full.png', fullPage: true });

  // 手機視角
  const m = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await m.goto('file:///Users/poyaowang/projects/2027-taiwan-nye-calendar/index.html', { waitUntil: 'load' });
  await m.waitForTimeout(500);
  await m.screenshot({ path: '/tmp/nye-mobile.png' });

  await browser.close();
  console.log(JSON.stringify(out, null, 2));
})().catch(e => { console.error('TEST CRASH:', e); process.exit(1); });
