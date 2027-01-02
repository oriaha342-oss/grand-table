// בדיקות זרימה בדפדפן אמיתי מול הגדרת "גמור" בסעיף 9
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

const server = await preview({ preview: { port: Number(process.env.PORT ?? 4179) } });
const URL_ = process.env.SITE ?? `http://localhost:${process.env.PORT ?? 4179}/`; // SITE=כתובת בודק את האתר החי
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, channel: process.env.CHROMIUM ? undefined : 'chrome' });
const SHOTS = 'tests/shots';
mkdirSync(SHOTS, { recursive: true });

const only = process.argv.slice(2);
let failed = 0;
// SHARD=1/4 מריץ רבע מהבדיקות, כדי להריץ כמה תהליכים במקביל, כל אחד ב-PORT משלו
const [shard, shards] = (process.env.SHARD ?? '1/1').split('/').map(Number);
let count = 0;
async function test(name, fn, { weekday, at, ...opts } = {}) {
  if (only.length && !only.some((o) => name.includes(o))) return;
  if (count++ % shards !== shard - 1) return;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, permissions: ['clipboard-read', 'clipboard-write'], ...opts });
  // העסקיות תלויות ביום בשבוע: בבדיקות היום הוא תמיד יום ראשון, אלא אם נאמר אחרת
  // at קובע את השעה, ו-window.jump מקפיץ את השעון קדימה
  await ctx.addInitScript(([weekday, at]) => {
    const Real = Date;
    const start = new Real(Real.now() + ((weekday - new Real().getDay() + 7) % 7) * 864e5);
    if (at) start.setHours(...at.split(':').map(Number));
    const KEY = 'flow:shift';
    let shift = Number(localStorage.getItem(KEY) ?? start.getTime() - Real.now());
    window.jump = (ms) => {
      shift += ms;
      localStorage.setItem(KEY, shift);
      document.dispatchEvent(new Event('visibilitychange'));
    };
    window.Date = class extends Real {
      constructor(...a) { if (a.length) super(...a); else super(Real.now() + shift); }
      static now() { return Real.now() + shift; }
    };
  }, [weekday ?? 0, at]);
  const page = await ctx.newPage();
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errors.push(m.text()));
  try {
    await fn(page, ctx);
    assert.deepEqual(errors, []);
    console.log(`✓ ${name}`);
  } catch (e) {
    failed++;
    console.log(`✗ ${name}\n  ${e.message.split('\n').slice(0, 8).join('\n  ')}`);
    await page.screenshot({ path: `${SHOTS}/FAIL-${failed}.png` }).catch(() => {});
  }
  await ctx.close();
}

const ui = (page) => {
  const live = page.locator('main:not([inert])');
  const btn = (name, exact = true) => live.getByRole('button', { name, exact });
  const settle = () => page.waitForFunction(() => document.querySelectorAll('.screen-layer').length === 1);
  return {
    live, btn, settle,
    title: async (t) => { await live.getByRole('heading', { level: 1, name: t }).waitFor(); await settle(); },
    pick: (name) => live.getByRole('radio', { name }).click(),
    shot: async (n) => { await page.waitForTimeout(700); await page.screenshot({ path: `${SHOTS}/${n}.png` }); },
    async toTable() { await page.goto(this.url ?? URL_); await btn('בואו נתחיל').click(); await this.title('לאיזה סניף?'); await this.pick(/רמת אביב/); await btn('להמשך').click(); await this.title('מתי מגיעים?'); },
    async toDishes(time = '14:00') { await this.toTable(); await this.pick(/^מחר/); await this.pick(new RegExp(`^${time}`)); await btn('להמשך').click(); await this.title('מה תרצו להזמין?'); },
    add: (dish) => btn(`להוסיף ${dish}`).click(),
    // שליחה מרחוק עוברת בחלונית הערבות. במצב מבחן ובשולחן אין ערבות
    async send() { await btn('שלחו למטבח').click(); if (!page.url().includes('test=1')) { await live.getByRole('dialog').waitFor(); await page.waitForTimeout(700); await btn('Apple Pay').click(); } },
    async toSummary() { await btn('לסיכום').click(); await this.title('בדקו שהכול נכון'); },
  };
};

await test('זרימה מלאה עד הסטטוס, עם צילומי מסך', async (page) => {
  const u = ui(page);
  await page.goto(`${URL_}?test=1`);
  await u.shot('0-home');
  await u.btn('בואו נתחיל').click();
  await u.title('לאיזה סניף?');
  assert.equal(await u.btn('בחרו סניף').isDisabled(), true);
  await u.pick(/רמת אביב/);
  await u.shot('1-branch');
  await u.btn('להמשך').click();
  await u.title('מתי מגיעים?');
  assert.equal(await u.btn('בחרו תאריך ושעה').isDisabled(), true);
  await u.pick(/^מחר/);
  assert.equal(await u.btn('בחרו שעה').isDisabled(), true);
  assert.deepEqual(await u.live.locator('.slots__title').allInnerTexts(), ['צהריים · עסקיות', 'אחר הצהריים וערב']);
  assert.equal(await u.live.getByRole('radio', { name: /^12:30/ }).isDisabled(), true);
  await u.pick(/^14:00/);
  await u.live.getByText('עסקיות זמינות בשעה הזאת!').waitFor();
  await u.shot('2-table');
  await u.btn('להמשך').click();
  await u.title('מה תרצו להזמין?');
  assert.equal(await u.live.locator('.tabs [aria-current="true"]').innerText().then((t) => t.startsWith('סושי')), true);
  assert.match(await u.live.locator('[data-category="sushi"] li').first().innerText(), /גרנד רול/);
  await u.shot('3-dishes');
  await u.live.getByRole('navigation').getByRole('button', { name: 'עסקיות' }).click();
  await page.waitForTimeout(900);
  assert.equal(await u.live.locator('.tabs [aria-current="true"]').innerText(), 'עסקיות');
  await u.add('עסקית שניצל עוף קינג סייז');
  await u.shot('3-dishes-cart');
  await u.toSummary();
  await u.live.getByText('משלים את העסקית').waitFor();
  await u.shot('4-summary');
  await u.btn('להוסיף').click();
  const shift = await page.evaluate(async () => {
    let far = 0;
    for (let i = 0; i < 12; i++) { await new Promise(requestAnimationFrame); const m = new DOMMatrix(getComputedStyle(document.querySelector('[data-dish="su-maki-salmon"]')).transform); far = Math.max(far, m.m42); }
    return far;
  });
  assert.ok(shift > 40, `השורה לא זזה: ${shift}`);
  await u.live.getByText('נוסף: מאקי סלמון').waitFor();
  assert.match(await u.live.locator('.total').innerText(), /₪157/);
  await u.shot('4-summary-added');
  await u.btn('אישור הזמנה').click();
  await u.title('השולחן שמור');
  await u.live.getByText(/הזמן תלוי במנות ובעומס במטבח/).waitFor();
  assert.match(await u.btn('אשלח אחר כך').getAttribute('class'), /button--primary/, 'למחר ההמתנה ראשית');
  assert.match(await u.btn('שלחו למטבח').getAttribute('class'), /button--secondary/);
  assert.doesNotMatch(await u.live.innerText(), /כשהגעתם|כשאגיע|בדרך|במרחק/, 'הנוסח לא מגלה מתי לשלוח');
  await u.shot('5-confirm');
  await page.goBack();
  await page.waitForTimeout(400);
  await u.title('השולחן שמור');
  await u.btn('אשלח אחר כך').click();
  await u.btn('שלחו למטבח').click(); // לחיצה מיידית נחסמת
  await u.title('ההזמנה שמורה');
  assert.doesNotMatch(await u.live.innerText(), /כשתגיעו|הגעתי|כשאגיע|בדרך/, 'הנוסח לא מגלה מתי לשלוח');
  assert.deepEqual(await u.live.getByRole('button').allInnerTexts(), ['שלחו למטבח', 'שינוי ההזמנה', 'ביטול ההזמנה']);
  await u.live.getByText('בחרתם לשלוח אחר כך').waitFor();
  // הבחירה נקלטה: השליחה רגועה, בתוך כרטיס ההזמנה, ונראית בלי גלילה גם בחלון נמוך
  assert.match(await u.live.locator('.waiting__card').getByRole('button').getAttribute('class'), /button--secondary/);
  await page.setViewportSize({ width: 360, height: 480 });
  const sendBox = await u.btn('שלחו למטבח').boundingBox();
  assert.ok(sendBox.height >= 44 && sendBox.y + sendBox.height <= 480, JSON.stringify(sendBox));
  await page.screenshot({ path: `${SHOTS}/waiting-low.png` });
  await page.setViewportSize({ width: 390, height: 844 });
  await u.shot('5-waiting');
  await page.goBack();
  await page.waitForTimeout(300);
  await u.send();
  await u.title('המטבח קיבל את ההזמנה');
  await page.waitForTimeout(8200);
  await u.title('המטבח מכין');
  await u.shot('6-status');
  await page.waitForTimeout(8200);
  await u.title('מוכן להגשה');
  await u.live.getByText('מוכן להגשה בשולחן 12').waitFor();
  await u.shot('6-ready');
});

await test('הזמנה להיום: אפשר לשלוח מיד למטבח', async (page) => {
  const u = ui(page);
  u.url = `${URL_}?test=1`;
  await u.toTable();
  await u.pick(/^היום/);
  await u.pick(/^14:00/);
  await u.btn('להמשך').click();
  await u.title('מה תרצו להזמין?');
  await u.add('עסקית המבורגר 250 גרם');
  await u.toSummary();
  await u.live.getByText('את הראשונה בוחרים בשולחן').waitFor();
  await u.btn('אישור הזמנה').click();
  await u.title('השולחן שמור');
  await u.live.getByText(/הזמן תלוי במנות ובעומס במטבח/).waitFor();
  assert.match(await u.btn('שלחו למטבח').getAttribute('class'), /button--primary/, 'להיום השליחה ראשית');
  await u.btn('אשלח אחר כך').waitFor();
  await page.waitForTimeout(700);
  await u.send();
  await u.title('המטבח קיבל את ההזמנה');
});

await test('הזמנה למחר: גם שליחה מיידית זמינה', async (page) => {
  const u = ui(page);
  u.url = `${URL_}?test=1`;
  await u.toDishes();
  await u.add('מאקי סלמון');
  await u.toSummary();
  await u.btn('אישור הזמנה').click();
  await u.title('השולחן שמור');
  await page.waitForTimeout(700);
  await u.send();
  await u.title('המטבח קיבל את ההזמנה');
});

await test('סועדים: נראים בלי גלילה, והבחירה מגיעה לסיכום ולמחקר', async (page) => {
  const u = ui(page);
  await page.goto(`${URL_}?test=1`);
  await u.btn('בואו נתחיל').click();
  await u.title('לאיזה סניף?');
  await u.pick(/רמת אביב/);
  await u.btn('להמשך').click();
  await u.title('מתי מגיעים?');
  const box = await u.btn('סועד אחד יותר').boundingBox();
  const bar = await u.live.locator('.bottombar').boundingBox();
  assert.ok(box.y + box.height <= bar.y, JSON.stringify({ box, bar }));
  await u.btn('סועד אחד יותר').click();
  await u.pick(/^מחר/);
  await u.pick(/^14:00/);
  await u.btn('להמשך').click();
  await u.title('מה תרצו להזמין?');
  await u.live.getByText(/3 סועדים/).waitFor();
  await u.add('מאקי סלמון');
  await u.toSummary();
  await u.live.getByText('3 סועדים').waitFor();
  await u.btn('אישור הזמנה').click();
  await u.title('השולחן שמור');
  await page.goto(`${URL_}?test=1&results=1`);
  const rows = await page.locator('.results').first().locator('tr').allInnerTexts();
  assert.match(rows.join('|'), /\d/, 'זמנים נרשמו');
}, { viewport: { width: 375, height: 600 } });

await test('לשוניות: סדר קבוע, תנועה רציפה, והנבחרת גדלה', async (page) => {
  const u = ui(page);
  await u.toDishes('14:00');
  const tab = (n) => u.live.locator('.tabs').getByRole('button', { name: n });
  const order = () => u.live.locator('.tabs__tab').evaluateAll((els) => els.map((e) => [e.innerText.split('\n')[0].trim(), e.getBoundingClientRect().x]));
  const names = (await order()).map(([n]) => n);
  for (const name of ['ראשונות', 'עסקיות', 'קינוחים', 'סושי']) {
    await tab(name).scrollIntoViewIfNeeded(); // כמו גרירה באצבע לפני הלחיצה
    const before = (await tab(name).boundingBox()).width;
    await page.evaluate(() => {
      window.trace = [];
      const row = document.querySelector('.tabs');
      const until = performance.now() + 900;
      const step = () => {
        window.trace.push({ at: performance.now(), x: row.scrollLeft, on: row.querySelector('[aria-current]').innerText.split('\n')[0].trim() });
        if (performance.now() < until) requestAnimationFrame(step);
      };
      step();
    });
    await tab(name).tap();
    await page.waitForTimeout(1000);
    const trace = await page.evaluate(() => window.trace);
    const range = Math.max(...trace.map((s) => s.x)) - Math.min(...trace.map((s) => s.x));
    const leap = Math.max(...trace.slice(1).map((s, i) => (s.at - trace[i].at < 25 ? Math.abs(s.x - trace[i].x) : 0)));
    assert.ok(range < 20 || leap < range * 0.6, `${name}: קפיצה של ${leap} מתוך ${range}`);
    const seen = trace.map((s) => s.on).filter((n, i, all) => n !== all[i - 1]);
    assert.ok(seen.length <= 2 && seen.at(-1) === name, `${name}: ${seen}`);
    const now = await order();
    assert.deepEqual(now.map(([n]) => n), names);
    assert.ok(now.every(([, x], i) => i === 0 || x < now[i - 1][1]), 'הסדר על המסך');
    assert.ok((await tab(name).boundingBox()).width > before + 8, `${name} לא גדלה`);
    assert.equal(await tab(name).getAttribute('aria-current'), 'true');
  }
});

await test('החלקה בין קטגוריות, בלי להוסיף מנה ובלי להיספר כחזרה', async (page, ctx) => {
  const u = ui(page);
  u.url = `${URL_}?test=1`;
  await u.toDishes('14:00');
  const cdp = await ctx.newCDPSession(page);
  const swipe = async (x0, x1, y0 = 420, y1 = y0) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
    for (let i = 1; i <= 6; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + ((x1 - x0) * i) / 6, y: y0 + ((y1 - y0) * i) / 6 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(700);
  };
  const on = () => u.live.locator('.tabs [aria-current]').evaluate((e) => e.innerText.split('\n')[0].trim());
  await swipe(280, 100);
  assert.equal(await on(), 'עסקיות');
  await swipe(280, 100);
  assert.equal(await on(), 'ראשונות');
  await swipe(100, 280);
  assert.equal(await on(), 'עסקיות', 'ימינה: מראשונות לעסקיות');
  await swipe(8, 200);
  assert.equal(await on(), 'עסקיות', 'קצה המסך שמור לחזרה');
  await swipe(100, 280);
  await swipe(100, 280);
  assert.equal(await on(), 'סושי', 'אין לאן להמשיך');
  const plus = await u.btn('להוסיף גרנד רול').boundingBox();
  await swipe(plus.x + 22, plus.x + 200, plus.y + 22);
  assert.equal(await u.live.locator('.cartbar').count(), 0);
  const top = () => u.live.locator('.body').evaluate((e) => e.scrollTop);
  const from = await top();
  await swipe(200, 215, 600, 300);
  assert.ok((await top()) > from + 100, 'גלילה אנכית עובדת');
  const data = await page.evaluate(() => JSON.parse(localStorage.getItem('grand-table:research')));
  assert.equal(data.backs, 0);
  assert.equal(data.sushiAt, null);
});

await test('נגישות: בתצוגה מוגדלת האצבע מזיזה את המסך ולא מחליפה קטגוריה', async (page, ctx) => {
  const u = ui(page);
  await u.toDishes('14:00');
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: 2 });
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => visualViewport.scale), 2);
  assert.equal(await u.live.locator('.menu-section').first().evaluate((e) => getComputedStyle(e).touchAction), 'auto');
}, {});

await test('לשונית עסקיות רק בצהריים', async (page) => {
  const u = ui(page);
  const tab = () => u.live.getByRole('navigation').getByRole('button', { name: 'עסקיות' }).count();
  for (const [time, n] of [['13:00', 1], ['16:00', 1], ['16:30', 0], ['22:00', 0]]) {
    await u.toDishes(time);
    assert.equal(await tab(), n, time);
  }
});

await test('המלצה: הבית, דילוג וביטול, ולא מוצגת עם סושי', async (page) => {
  const u = ui(page);
  await u.toDishes('18:00');
  await u.add('שניצל עוף קינג סייז');
  await u.toSummary();
  await u.live.getByText('ההמלצה שלנו לשולחן').waitFor();
  const [a, b] = [await u.btn('להוסיף').boundingBox(), await u.btn('לא תודה').boundingBox()];
  assert.equal(Math.round(a.width), Math.round(b.width));
  assert.equal(Math.round(a.height), Math.round(b.height));
  await u.btn('לא תודה').click();
  await u.live.getByText('דילגתם על ההמלצה', { exact: true }).waitFor();
  await u.btn('ביטול').click();
  await u.btn('להוסיף').click();
  await u.live.getByText('נוסף: גרנד רול').waitFor();
  await u.btn('ביטול').click();
  await u.btn('להוסיף').waitFor();
  assert.match(await u.live.locator('.total').innerText(), /₪115/);
  await u.btn('חזרה').click();
  await u.title('מה תרצו להזמין?');
  await u.add('ספייסי טונה');
  await u.toSummary();
  assert.equal(await u.live.locator('.rec').count(), 0);
});

await test('חזרה אחורה שומרת בחירות, גם במחוות הדפדפן', async (page) => {
  const u = ui(page);
  await u.toDishes('14:00');
  await u.add('גרנד רול');
  await u.btn('חזרה').click();
  await u.title('מתי מגיעים?');
  assert.equal(await u.live.getByRole('radio', { name: /^14:00/ }).getAttribute('aria-checked'), 'true');
  await page.goBack();
  await u.title('לאיזה סניף?');
  assert.equal(await u.live.getByRole('radio', { name: /רמת אביב/ }).getAttribute('aria-checked'), 'true');
  await u.btn('להמשך').click();
  await u.title('מתי מגיעים?');
  await u.btn('להמשך').click();
  await u.title('מה תרצו להזמין?');
  await u.live.getByText('מנה אחת').waitFor();
});

await test('מעבר לערב מסיר עסקיות, וביטול מחזיר', async (page) => {
  const u = ui(page);
  await u.toDishes('14:00');
  await u.add('עסקית שניצל עוף קינג סייז');
  await u.toSummary();
  await u.btn('שינוי שעה').click();
  await u.title('מתי מגיעים?');
  await u.pick(/^18:00/);
  await u.live.getByText(/מנה אחת הוסרה מההזמנה/).waitFor();
  await u.shot('2-lunch-removed');
  await u.btn('חזרה ל-14:00').click();
  await u.btn('להמשך').click();
  await u.title('בדקו שהכול נכון');
  await u.live.getByText('עסקית שניצל עוף קינג סייז').waitFor();
  await u.btn('שינוי שעה').click();
  await u.title('מתי מגיעים?');
  await u.pick(/^18:00/);
  await u.btn('להמשך').click();
  await u.title('בדקו שהכול נכון');
  await u.live.getByText('אין מנות בהזמנה').waitFor();
  assert.equal(await u.btn('בחרו לפחות מנה אחת').isDisabled(), true);
  await u.shot('4-empty');
});

await test('שינוי סניף כשהשעה מלאה בסניף החדש', async (page) => {
  const u = ui(page);
  await u.toDishes('19:30');
  await u.add('גרנד רול');
  await u.toSummary();
  await u.btn('שינוי סניף').click();
  await u.title('לאיזה סניף?');
  await u.pick(/ביג גלילות/);
  await u.btn('להמשך').click();
  await u.title('מתי מגיעים?');
  await u.live.getByText(/לא פנויה בסניף או בתאריך החדש/).waitFor();
  await u.pick(/^20:30/);
  await u.btn('להמשך').click();
  await u.title('בדקו שהכול נכון');
  await u.live.getByText('20:30').waitFor();
});

await test('מצב מחקר: רישום, תוצאות, העתקה ואיפוס', async (page, ctx) => {
  const u = ui(page);
  u.url = `${URL_}?test=1`;
  await u.toDishes('14:00');
  await page.waitForTimeout(2000);
  await u.add('גרנד רול');
  await u.btn('להפחית גרנד רול').click();
  await u.add('עסקית שניצל עוף קינג סייז');
  await u.btn('חזרה').click();
  await u.title('מתי מגיעים?');
  await u.btn('להמשך').click();
  await u.title('מה תרצו להזמין?');
  await u.toSummary();
  await page.waitForTimeout(1500);
  await u.btn('להוסיף').click();
  await u.btn('אישור הזמנה').click();
  await u.title('השולחן שמור');
  // המנחה: אחרי שליחה, רענון ולחיצה ארוכה על שם המקום
  await page.waitForTimeout(700);
  await u.send();
  await u.title('המטבח קיבל את ההזמנה');
  await page.goto(`${URL_}?test=1`);
  const brand = await u.live.getByRole('heading', { level: 1 }).boundingBox();
  await page.mouse.move(brand.x + brand.width / 2, brand.y + 10);
  await page.mouse.down();
  await page.waitForTimeout(2200);
  await page.mouse.up();
  await u.title('תוצאות');
  await u.shot('7-results');
  await u.btn('העתקה').click();
  await u.btn('הועתק').waitFor();
  const text = await page.evaluate(() => navigator.clipboard.readText());
  const rows = text.replace(/\r/g, '').split('\n');
  assert.equal(rows.length, 6, JSON.stringify(text));
  assert.ok(Number(rows[0]) >= 4 && Number(rows[0]) < 20, rows[0]);
  assert.ok(Number(rows[1]) >= 2 && Number(rows[1]) <= 4, rows[1]);
  assert.deepEqual(rows.slice(2), ['', 'TRUE', '', '']);
  assert.match(await u.live.getByTestId('extra').innerText(), /לחיצות על חזרה\s+1/);
  // לשונית חדשה רואה את אותם נתונים
  const second = await ctx.newPage();
  await second.goto(`${URL_}?test=1&results=1`);
  assert.match(await second.getByTestId('scorecard').innerText(), /TRUE/);
  await second.close();
  await u.btn('משתתף חדש').click();
  await u.btn('בואו נתחיל').waitFor();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('grand-table:research')));
  assert.equal(stored.approvedAt, null);
  assert.equal(stored.branchAt, null);
});

const shape = async (u, name) => [await u.btn(name).getAttribute('aria-disabled'), /button--primary/.test(await u.btn(name).getAttribute('class'))];
const HINT = 'אפשר לשלוח החל משעה לפני ההזמנה';
const orderKey = (page, key = 'grand-table:order') => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
await test('תוצאות: מה הוזמן ואם נשלח, גם בהרצה מלפני העדכון, ובלי לגעת בשש השורות', async (page) => {
  const u = ui(page);
  u.url = `${URL_}?test=1`;
  const results = async () => { await page.goto(`${URL_}?test=1&results=1`); await u.title('תוצאות'); };
  const order = () => u.live.getByTestId('order').innerText();
  const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('grand-table:research')));
  const copied = async () => { await u.btn('העתקה').click(); await u.btn('הועתק').waitFor(); return (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r/g, ''); };
  await results();
  await u.live.getByText('אין עדיין הקלטה').waitFor();
  await u.toDishes();
  await u.add('עסקית שניצל עוף קינג סייז');
  await u.btn('להוסיף עוד עסקית שניצל עוף קינג סייז').click();
  await u.toSummary();
  await u.btn('להוסיף').click();
  await u.btn('אישור הזמנה').click();
  await u.title('השולחן שמור');
  assert.equal(await page.getByTestId('order').count(), 0);
  await results();
  let text = await order();
  assert.match(text, /רמת אביב · יום שני, .+ · 14:00 · 2 סועדים/);
  assert.match(text, /2\s+עסקית שניצל עוף קינג סייז\s+₪230/);
  assert.match(text, /1\s+מאקי סלמון\s+₪42/);
  assert.match(text, /סה״כ\s+₪272/);
  assert.match(text, /נשלחה למטבח\s+לא/);
  await page.goto(u.url);
  await u.title('השולחן שמור');
  await page.waitForTimeout(700);
  await u.btn('שלחו למטבח').click();
  await u.title('המטבח קיבל את ההזמנה');
  await page.waitForTimeout(700);
  await u.btn('חזרה למסך הראשי').click();
  await u.btn('בואו נתחיל').waitFor();
  await results();
  text = await order();
  assert.match(text, /₪272/);
  assert.match(text, /נשלחה למטבח\s+כן, בשעה \d\d:\d\d/);
  const data = await stored();
  assert.deepEqual(Object.keys(data.order).sort(), ['branch', 'cart', 'date', 'guests', 'time']);
  await u.live.locator('.body').evaluate((e) => e.scrollTo(0, 9999));
  await u.shot('7-order');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 430);
  const rows = await copied();
  assert.equal(rows.split('\n').length, 6);
  assert.doesNotMatch(rows, /₪|מאקי|עסקית/);
  // הרצה שנשמרה לפני העדכון: אותן שש שורות, ובמקום המנות הסבר
  await page.evaluate(() => { const k = 'grand-table:research'; const o = JSON.parse(localStorage.getItem(k)); delete o.order; localStorage.setItem(k, JSON.stringify(o)); });
  await results();
  text = await order();
  assert.match(text, /ההרצה הזאת נעשתה לפני/);
  assert.match(text, /כן, בשעה/);
  assert.equal(await copied(), rows);
  await u.shot('7-order-old');
  await u.btn('משתתף חדש').click();
  await u.btn('בואו נתחיל').waitFor();
  assert.ok(!(await stored())?.order);
  // ההרצה נשארה ברשימה, ורק מחיקה מפורשת מוציאה אותה
  await results();
  assert.match(await order(), /ההרצה הזאת נעשתה לפני/);
  await u.btn('מחיקת כל ההרצות').click();
  await u.btn('כן, למחוק הכול').click();
  await u.btn('בואו נתחיל').waitFor();
  await results();
  await u.live.getByText('אין עדיין הקלטה').waitFor();
}, { viewport: { width: 430, height: 739 } });

// ההרצה כפי שגרסה 90c2827 כתבה אותה באתר החי
const LIVE_RUN = '{"startedAt":1798734442944,"screens":[{"screen":"home","enter":1798734442944,"exit":1798734443054},{"screen":"branch","enter":1798734443054,"exit":1798734443957},{"screen":"table","enter":1798734443957,"exit":1798734444931},{"screen":"dishes","enter":1798734444931,"exit":1798734446624},{"screen":"summary","enter":1798734446624,"exit":1798734447464},{"screen":"confirm","enter":1798734447464,"exit":1798734448709},{"screen":"status","enter":1798734448709,"exit":1798734450040}],"clicks":{"home":1,"branch":2,"table":3,"dishes":2,"summary":1,"confirm":1,"status":1},"branchAt":1798734443893,"approvedAt":1798734447464,"dishesAt":1798734444931,"sushiAt":1798734445769,"rec":{"shownAt":null,"firstDecisionAt":null,"decision":null},"backs":0,"finished":true}';

await test('כמה משתתפים ברצף בלי "משתתף חדש": אף הרצה לא נדרסת, והישנה ראשונה', async (page) => {
  const u = ui(page);
  u.url = `${URL_}?test=1`;
  const run = async (dish, { send = true, reload = false } = {}) => {
    await u.btn('בואו נתחיל').click();
    await u.title('לאיזה סניף?');
    await u.pick(/רמת אביב/);
    await u.btn('להמשך').click();
    await u.title('מתי מגיעים?');
    await u.pick(/^מחר/);
    await u.pick(/^14:00/);
    await u.btn('להמשך').click();
    await u.title('מה תרצו להזמין?');
    await u.add(dish);
    await u.toSummary();
    await u.btn('אישור הזמנה').click();
    await u.title('השולחן שמור');
    if (reload) { await page.reload(); await u.title('השולחן שמור'); }
    if (!send) return;
    await page.waitForTimeout(700);
    await u.btn('שלחו למטבח').click();
    await u.title('המטבח קיבל את ההזמנה');
    await page.waitForTimeout(700);
  };
  const home = async () => { await u.btn('חזרה למסך הראשי').click(); await u.btn('בואו נתחיל').waitFor(); await u.settle(); };
  const results = async () => { await page.goto(`${URL_}?test=1&results=1`); await u.title('תוצאות'); };
  const runs = () => u.live.getByTestId('run');
  const list = async () => { const out = []; for (const r of await runs().all()) out.push(await r.evaluate((e) => { const was = e.open; e.open = true; const t = e.innerText; e.open = was; return t; })); return out; };
  await page.goto(URL_);
  await page.evaluate((v) => localStorage.setItem('grand-table:research', v), LIVE_RUN);
  await results();
  assert.equal(await runs().count(), 1);
  const legacy = (await list())[0];
  assert.match(legacy, /22\s+זמן עד אישור הזמנה, בשניות\s+4/);
  assert.match(legacy, /23\s+זמן עד שמנת סושי נכנסה לסל, בשניות\s+1/);
  assert.match(legacy, /ההרצה הזאת נעשתה לפני/);
  // שני: שולח ויוצא בכפתור. שלישי: מרענן באמצע, שולח, והמנחה טוען מחדש. רביעי: לא שולח
  await page.goto(u.url);
  await run('גרנד רול');
  await home();
  await run('מאקי סלמון', { reload: true });
  await page.reload();
  await u.btn('בואו נתחיל').waitFor();
  await run('מרק יומי', { send: false });
  await u.btn('אשלח אחר כך').click();
  await u.title('ההזמנה שמורה');
  await results();
  let all = await list();
  assert.equal(all.length, 4);
  assert.equal(all[0], legacy, 'ההרצה מהגרסה החיה לא השתנתה');
  for (const [i, dish, sent] of [[1, 'גרנד רול', 'כן'], [2, 'מאקי סלמון', 'כן'], [3, 'מרק יומי', 'לא']]) {
    assert.match(all[i], new RegExp(`הרצה ${i + 1}`));
    assert.match(all[i], new RegExp(`1\\s+${dish}`));
    assert.match(all[i], new RegExp(`נשלחה למטבח\\s+${sent}`));
  }
  assert.deepEqual(await runs().evaluateAll((e) => e.map((x) => x.open)), [false, false, false, true]);
  await u.shot('7-runs');
  // לכל הרצה העתקה משלה
  for (const [i, sushi] of [[1, /^\d+\n\d+\n/], [3, /^\d+\n\n/]]) {
    if (!(await runs().nth(i).evaluate((e) => e.open))) await runs().nth(i).locator('.run__title').click();
    await runs().nth(i).getByRole('button', { name: /^(העתקה|הועתק)$/ }).click();
    await page.waitForTimeout(200);
    const text = (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r/g, '');
    assert.equal(text.split('\n').length, 6);
    assert.match(text, sushi);
  }
  // הבא אחרי מי שלא שלח: "משתתף חדש" שומר את ההרצה ומנקה את ההזמנה
  await u.btn('משתתף חדש').click();
  await u.btn('בואו נתחיל').waitFor();
  await u.settle();
  await run('טבעות קלמרי מטוגן');
  // לשונית שנטענה מחדש אחרי השליחה לא פותחת הרצה עד שמתחילים
  await page.reload();
  await u.btn('בואו נתחיל').waitFor();
  await results();
  all = await list();
  assert.equal(all.length, 5);
  assert.equal(all[0], legacy);
  assert.match(all[4], /קלמרי/);
  // ביטול לא מוחק, ורק אישור מוחק הכול
  await u.btn('מחיקת כל ההרצות').click();
  await u.btn('ביטול').click();
  assert.equal(await runs().count(), 5);
  await u.btn('מחיקת כל ההרצות').click();
  await u.btn('כן, למחוק הכול').click();
  await u.btn('בואו נתחיל').waitFor();
  await results();
  assert.equal(await runs().count(), 0);
}, { viewport: { width: 430, height: 739 } });

// מה שהגרסה החיה 669693d שמרה בטלפון, והטקסט שהיא הציגה: ארבע הרצות, הראשונה מגרסה מוקדמת יותר
await test('תוצאות שהוקלטו בגרסה החיה נפתחות במלואן אחרי העדכון', async (page) => {
  const u = ui(page);
  const { storage, text } = JSON.parse(readFileSync('tests/fixtures/live-669693d.json', 'utf8'));
  await page.goto(URL_);
  await page.evaluate((all) => Object.entries(all).forEach(([k, v]) => localStorage.setItem(k, v)), storage);
  const read = async () => {
    await page.goto(`${URL_}?test=1&results=1`);
    await u.title('תוצאות');
    return u.live.getByTestId('run').evaluateAll((e) => e.map((x) => { x.open = true; return [...x.querySelectorAll('[data-testid=scorecard],[data-testid=order]')].map((y) => y.innerText); }));
  };
  // השעה מוצגת לפי אזור הזמן של המכשיר
  const plain = (runs) => JSON.stringify(runs).replace(/בשעה \d\d:\d\d/g, '');
  assert.equal(plain(await read()), plain(text));
  // גם אחרי שמישהו מתחיל הזמנה חדשה
  await u.btn('משתתף חדש').click();
  await u.btn('בואו נתחיל').click();
  await u.title('לאיזה סניף?');
  assert.equal(plain((await read()).slice(0, 4)), plain(text));
});

await test('הרצה אחת לא מתפצלת בחזרה וברענון, ומי שנטש באמצע לא מתערבב בבא אחריו', async (page) => {
  const u = ui(page);
  u.url = `${URL_}?test=1`;
  const count = () => page.evaluate(() => JSON.parse(localStorage.getItem('grand-table:research:runs') ?? '[]').length);
  await u.toDishes();
  await u.add('גרנד רול');
  for (const t of ['מתי מגיעים?', 'לאיזה סניף?']) { await page.goBack(); await u.title(t); }
  await page.goBack();
  await u.btn('בואו נתחיל').waitFor();
  await u.settle();
  await u.btn('בואו נתחיל').click();
  await u.title('לאיזה סניף?');
  await page.reload();
  await u.toDishes();
  assert.equal(await count(), 0);
  // עזב לפני האישור. אחרי יותר מחמש דקות מתחיל אדם אחר
  await page.reload();
  await u.btn('בואו נתחיל').waitFor();
  await page.evaluate(() => { const k = 'grand-table:research'; const o = JSON.parse(localStorage.getItem(k)); const back = 6 * 60000; o.lastAt -= back; o.startedAt -= back; localStorage.setItem(k, JSON.stringify(o)); });
  const aged = await page.evaluate(() => localStorage.getItem('grand-table:research'));
  await page.goto(URL_);
  await page.evaluate((v) => { localStorage.setItem('grand-table:research', v); localStorage.removeItem('grand-table:research:runs'); }, aged);
  await page.goto(u.url);
  await u.btn('בואו נתחיל').click();
  await u.title('לאיזה סניף?');
  assert.equal(await count(), 1);
  const now = await page.evaluate(() => JSON.parse(localStorage.getItem('grand-table:research')));
  assert.deepEqual(now.screens.map((s) => s.screen), ['branch']);
  assert.equal(now.sushiAt, null);
});

for (const club of [false, true]) {
  await test(`הזמנה קרובה: מחכה עד המועד, נפתחת שעה לפני ונשלחת${club ? ', מהמועדון' : ', מהפתיחה'}`, async (page) => {
    const u = ui(page);
    const login = async () => {
      await u.btn('חברי מועדון: הזמנה מהירה').click();
      await u.live.getByRole('textbox').fill('0500000001');
      await u.btn('כניסה').click();
      await u.title('שלום, שליו');
    };
    if (club) {
      await page.goto(URL_);
      await login();
      await u.btn('להזמין שוב: צהריים ברגוע').click();
      await u.title('בדקו שהכול נכון');
      await u.live.getByRole('button', { name: /שינוי תאריך/ }).click();
      await u.title('מתי מגיעים?');
      await u.pick(/^מחר/);
      await u.btn('להמשך').click();
      await u.title('בדקו שהכול נכון');
    } else {
      await u.toDishes();
      await u.add('מאקי סלמון');
      await u.toSummary();
    }
    await u.btn('אישור הזמנה').click();
    await u.title('השולחן שמור');
    await u.live.getByText(HINT).waitFor();
    assert.deepEqual(await shape(u, 'שלחו למטבח'), ['true', false]);
    assert.deepEqual(await shape(u, 'אשלח אחר כך'), [null, true]);
    assert.doesNotMatch(await u.live.innerText(), /תזכורת/);
    await page.waitForTimeout(700);
    await u.btn('שלחו למטבח').click({ force: true });
    await page.waitForTimeout(600);
    await u.title('השולחן שמור');
    await u.shot('9-confirm-early');
    await u.btn('אשלח אחר כך').click();
    await u.title('ההזמנה שמורה');
    await u.live.getByText('ההזמנה תחכה לכם במסך הפתיחה, בטלפון הזה.').waitFor();
    assert.deepEqual(await shape(u, 'שלחו למטבח'), ['true', false]);
    await u.shot('9-waiting-early');
    await u.btn('למסך הראשי').click();
    await u.btn('להזמנה חדשה').waitFor();
    assert.doesNotMatch(JSON.stringify(await orderKey(page)), /0500000001|shalev|שליו/);
    await page.reload();
    const card = u.live.locator('.upcoming');
    await card.getByText('מחר, 14:00').waitFor();
    assert.match(await card.innerText(), new RegExp(`רמת אביב · ${club ? '2 מנות' : 'מנה אחת'}`));
    await u.shot('9-home-early');
    // פתיחה מהכרטיס, וחזרה גם בדפדפן
    await u.btn('פרטים ושינוי ההזמנה').click();
    await u.title('ההזמנה שמורה');
    await page.goBack();
    await u.btn('להזמנה חדשה').waitFor();
    await u.settle();
    await u.btn('פרטים ושינוי ההזמנה').click();
    await u.title('ההזמנה שמורה');
    await u.btn('חזרה').click();
    await u.btn('להזמנה חדשה').waitFor();
    await u.settle();
    if (club) {
      await login();
      await card.waitFor();
      await u.shot('9-club-early');
    }
    // למחרת, 12:59:57: הלשונית שנשארה פתוחה מתעדכנת ל"היום", והשליחה נפתחת לבד
    await page.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(12, 59, 55, 0); window.jump(d.getTime() - Date.now()); });
    await page.waitForTimeout(700);
    if (club) await login();
    await card.getByText('היום, 14:00').waitFor();
    assert.deepEqual(await shape(u, 'שלחו למטבח'), ['true', false]);
    await page.waitForFunction(() => document.querySelector('main:not([inert]) .upcoming .button').className.includes('button--primary'), null, { timeout: 9000 });
    assert.deepEqual(await shape(u, 'שלחו למטבח'), [null, true]);
    assert.equal(await u.live.getByText(HINT).count(), 0);
    if (!club) assert.deepEqual(await shape(u, 'להזמנה חדשה'), [null, false]);
    await u.shot(club ? '9-club-open' : '9-home-open');
    await page.waitForTimeout(700);
    await u.send();
    await u.title('המטבח קיבל את ההזמנה');
    assert.ok((await orderKey(page)).sentAt > 0);
    await u.btn('ביטול השליחה').click();
    await u.title('ההזמנה שמורה');
    assert.deepEqual(await shape(u, 'שלחו למטבח'), [null, true]);
    assert.equal((await orderKey(page)).time, '14:00');
    await page.waitForTimeout(700);
    await u.send();
    await u.title('המטבח קיבל את ההזמנה');
    await page.waitForTimeout(700);
    // הכרטיס מלווה את ההזמנה גם אחרי יציאה ורענון, ומתעדכן לבד
    await u.btn('חזרה למסך הראשי').click();
    await card.getByText('המטבח קיבל את ההזמנה').waitFor();
    assert.equal(await u.btn('שלחו למטבח').count(), 0);
    assert.deepEqual(await shape(u, 'להזמנה חדשה'), [null, true]);
    await page.reload();
    await card.getByText('המטבח מכין').waitFor({ timeout: 9000 });
    await u.settle();
    await u.shot(club ? '10-home-making-club' : '10-home-making');
    if (club) await login();
    await u.btn('מעקב אחרי ההזמנה').click();
    await u.title('המטבח מכין');
    // המאקי לא מתגלגל שוב, וההזמנה מופיעה במלואה
    const maki = async () => (await u.live.locator('.maki__piece').boundingBox()).x;
    const x = await maki();
    await page.waitForTimeout(300);
    assert.equal(await maki(), x);
    assert.equal(await u.btn('ביטול השליחה').count(), 0);
    await u.live.locator('.bon').getByText('רמת אביב, ').waitFor();
    await page.waitForTimeout(400);
    await u.btn('חזרה למסך הראשי').click();
    await card.getByText('מוכן להגשה בשולחן 12').waitFor({ timeout: 9000 });
    await u.settle();
    if (!club) await u.shot('10-home-ready');
    await u.btn('מעקב אחרי ההזמנה').click();
    await u.title('מוכן להגשה');
    await page.waitForTimeout(700);
    await u.btn('חזרה למסך הראשי').click();
    await u.btn('בואו נתחיל').waitFor();
    assert.equal(await orderKey(page), null);
    await page.reload();
    await u.btn('בואו נתחיל').waitFor();
    assert.equal(await card.count(), 0);
  }, { at: '10:00', viewport: { width: 430, height: 739 } });
}

await test('שליחה: נפתחת לבד במסך האישור, בלי להזיז כפתורים', async (page) => {
  const u = ui(page);
  await u.toTable();
  await u.pick(/^היום/);
  await u.pick(/^14:00/);
  await u.btn('להמשך').click();
  await u.title('מה תרצו להזמין?');
  await u.add('מאקי סלמון');
  await u.toSummary();
  await u.btn('אישור הזמנה').click();
  await u.title('השולחן שמור');
  assert.deepEqual(await shape(u, 'שלחו למטבח'), ['true', false]);
  const y = async (n) => Math.round((await u.btn(n).boundingBox()).y);
  assert.ok(await y('אשלח אחר כך') < await y('שלחו למטבח'));
  await u.btn('אשלח אחר כך').focus();
  await page.evaluate(() => { const d = new Date(); d.setHours(12, 59, 58, 0); window.jump(d.getTime() - Date.now()); });
  assert.deepEqual(await shape(u, 'שלחו למטבח'), ['true', false]);
  await page.waitForFunction(() => /button--primary/.test([...document.querySelectorAll('main:not([inert]) button')].find((b) => b.innerText === 'שלחו למטבח').className), null, { timeout: 6000 });
  assert.deepEqual(await shape(u, 'אשלח אחר כך'), [null, false]);
  assert.ok(await y('אשלח אחר כך') < await y('שלחו למטבח'), 'הסדר לא מתחלף מתחת לאצבע');
  assert.equal(await page.evaluate(() => document.activeElement.innerText), 'אשלח אחר כך');
  await page.locator('[role=status], [aria-live]').getByText('אפשר לשלוח למטבח').first().waitFor({ state: 'attached' });
  await page.waitForTimeout(700);
  await u.send();
  await u.title('המטבח קיבל את ההזמנה');
}, { at: '11:00' });

await test('שליחה: הזמנה לעוד פחות משעה פתוחה מיד, ופגה שעתיים אחרי המועד', async (page) => {
  const u = ui(page);
  const order = async () => {
    await u.pick(/^היום/);
    await u.pick(/^14:00/);
    await u.btn('להמשך').click();
    await u.title('מה תרצו להזמין?');
    await u.add('מאקי סלמון');
    await u.toSummary();
    await u.btn('אישור הזמנה').click();
    await u.title('השולחן שמור');
  };
  await u.toTable();
  await order();
  assert.deepEqual(await shape(u, 'שלחו למטבח'), [null, true]);
  await u.shot('9-confirm-open');
  await u.btn('אשלח אחר כך').click();
  await u.title('ההזמנה שמורה');
  await u.shot('9-waiting-open');
  // 15:59 עוד אפשר, 16:00 כבר לא
  const to = (h, m) => page.evaluate(([h, m]) => { const d = new Date(); d.setHours(h, m, 0, 0); window.jump(d.getTime() - Date.now()); }, [h, m]);
  await to(15, 59);
  await page.waitForTimeout(200);
  assert.deepEqual(await shape(u, 'שלחו למטבח'), [null, true]);
  await to(16, 1);
  await u.live.getByText('מועד ההזמנה עבר').waitFor();
  assert.deepEqual(await shape(u, 'שלחו למטבח'), ['true', false]);
  await u.btn('למסך הראשי').click();
  await u.btn('בואו נתחיל').waitFor();
  await page.reload();
  await u.btn('בואו נתחיל').waitFor();
  assert.equal(await orderKey(page), null);
  // שעה שכבר עברה היום לא ניתנת להזמנה, ומחר אותה שעה פתוחה
  await u.toTable();
  await u.pick(/^היום/);
  const slot = (name) => u.live.getByRole('radio', { name });
  assert.equal(await slot(/^14:00 ?עבר/).isDisabled(), true);
  assert.equal(await slot(/^16:30/).isDisabled(), false);
  await u.pick(/^מחר/);
  await u.pick(/^14:00/);
  await u.pick(/^היום/);
  await u.live.getByText('השעה 14:00 לא פנויה').first().waitFor();
  await u.btn('בחרו שעה').waitFor();
}, { at: '13:20' });

await test('הזמנה קרובה: הזמנה חדשה לא נתקעת בישנה, והחלפה וביטול אומרים מה קורה', async (page) => {
  const u = ui(page);
  await u.toDishes();
  await u.add('מאקי סלמון');
  await u.toSummary();
  assert.equal(await u.live.getByText('יש לכם כבר הזמנה שמורה').count(), 0);
  await u.btn('אישור הזמנה').click();
  await u.title('השולחן שמור');
  await page.reload();
  // הזמנה חדשה מתחילה ריקה, והטיוטה שלה שורדת הצצה בשמורה
  await u.btn('להזמנה חדשה').click();
  await u.title('לאיזה סניף?');
  await u.btn('בחרו סניף').waitFor();
  await u.pick(/רמת אביב/);
  await u.btn('להמשך').click();
  await u.title('מתי מגיעים?');
  await u.pick(/^מחר/);
  await u.pick(/^18:00/);
  await u.btn('להמשך').click();
  await u.title('מה תרצו להזמין?');
  await u.add('גרנד רול');
  for (const t of ['מתי מגיעים?', 'לאיזה סניף?']) { await page.goBack(); await u.title(t); }
  await page.goBack();
  await u.btn('להזמנה חדשה').waitFor();
  await u.settle();
  await u.btn('פרטים ושינוי ההזמנה').click();
  await u.title('ההזמנה שמורה');
  await u.live.getByText('מאקי סלמון').waitFor();
  await u.btn('חזרה').click();
  await u.btn('להזמנה חדשה').waitFor();
  await u.settle();
  assert.equal((await orderKey(page)).time, '14:00');
  await u.btn('להזמנה חדשה').click();
  for (const t of ['לאיזה סניף?', 'מתי מגיעים?']) { await u.title(t); await u.btn('להמשך').click(); }
  await u.title('מה תרצו להזמין?');
  await u.toSummary();
  await u.live.getByText('גרנד רול').first().waitFor();
  await u.live.getByText('יש לכם כבר הזמנה שמורה: מחר, 14:00, רמת אביב. האישור יחליף אותה בהזמנה הזאת.').waitFor();
  await u.live.locator('.body').evaluate((e) => e.scrollTo(0, 9999));
  await u.shot('9-replace');
  await u.btn('אישור הזמנה').click();
  await u.title('השולחן שמור');
  assert.equal((await orderKey(page)).time, '18:00');
  await page.reload();
  // שינוי וביטול מהכרטיס
  await u.btn('פרטים ושינוי ההזמנה').click();
  await u.title('ההזמנה שמורה');
  await u.btn('שינוי ההזמנה').click();
  await u.title('שינוי ההזמנה');
  assert.equal(await u.live.getByText('יש לכם כבר הזמנה שמורה').count(), 0);
  await u.live.getByLabel('הערה למטבח, לא חובה').fill('בלי שרימפס');
  await u.btn('שמירת השינויים').click();
  await u.title('ההזמנה שמורה');
  await u.btn('חזרה').click();
  await u.btn('להזמנה חדשה').waitFor();
  await u.settle();
  assert.equal((await orderKey(page)).note, 'בלי שרימפס');
  await u.btn('פרטים ושינוי ההזמנה').click();
  await u.title('ההזמנה שמורה');
  await u.btn('ביטול ההזמנה').click();
  await u.btn('כן, לבטל').click();
  await u.btn('בואו נתחיל').waitFor();
  assert.equal(await orderKey(page), null);
}, { at: '10:00' });

await test('שליחה מרחוק באיחור: זמן ההגעה שמבטיחים עוד לא עבר', async (page) => {
  const u = ui(page);
  await u.toTable();
  await u.pick(/^היום/);
  await u.pick(/^14:00/);
  await u.btn('להמשך').click();
  await u.title('מה תרצו להזמין?');
  await u.add('מאקי סלמון');
  await u.toSummary();
  await u.btn('אישור הזמנה').click();
  await u.title('השולחן שמור');
  const until = async (text) => {
    await page.waitForTimeout(700);
    await u.btn('שלחו למטבח').click();
    await page.getByRole('dialog').getByText(`לא הגעתם עד ${text}`).waitFor();
    await page.waitForTimeout(700);
    await page.getByRole('dialog').getByRole('button', { name: 'לא עכשיו' }).click();
    await page.getByRole('dialog').waitFor({ state: 'detached' });
  };
  await until('14:30');
  await page.evaluate(() => { const d = new Date(); d.setHours(14, 42, 0, 0); window.jump(d.getTime() - Date.now()); });
  await until('15:15');
}, { at: '13:20' });

await test('הזמנה שנשלחה: הזמנה חדשה לא מבטלת אותה, והכרטיס פג אחרי שעתיים', async (page) => {
  const u = ui(page);
  u.url = `${URL_}?demo=1`;
  await u.toDishes();
  await u.add('מאקי סלמון');
  await u.toSummary();
  await u.btn('אישור הזמנה').click();
  await u.title('השולחן שמור');
  await page.waitForTimeout(700);
  await u.btn('שלחו למטבח').click();
  await page.waitForTimeout(700);
  await page.getByRole('dialog').getByRole('button', { name: 'Apple Pay' }).click();
  await u.title('המטבח קיבל את ההזמנה');
  await page.waitForTimeout(700);
  await u.btn('חזרה למסך הראשי').click();
  await u.btn('להזמנה חדשה').click();
  await u.title('לאיזה סניף?');
  await u.btn('בחרו סניף').waitFor();
  await u.pick(/רמת אביב/);
  await u.btn('להמשך').click();
  await u.title('מתי מגיעים?');
  await u.pick(/^מחר/);
  await u.pick(/^18:00/);
  await u.btn('להמשך').click();
  await u.title('מה תרצו להזמין?');
  await u.add('גרנד רול');
  await u.toSummary();
  await u.live.getByText('ההזמנה הקודמת כבר אצל המטבח ותוגש כרגיל.').waitFor();
  assert.equal(await u.live.getByText('האישור יחליף אותה').count(), 0);
  await page.reload();
  await u.live.locator('.upcoming').waitFor();
  await page.evaluate(() => window.jump(121 * 60000));
  await u.btn('בואו נתחיל').waitFor();
  assert.equal(await u.live.locator('.upcoming').count(), 0);
}, { at: '10:00' });

await test('הדגמה: השליחה פתוחה בכל שעה, והזמנה לא עוברת בין המצבים', async (page) => {
  const u = ui(page);
  u.url = `${URL_}?demo=1`;
  await u.toDishes();
  await u.add('מאקי סלמון');
  await u.toSummary();
  await u.btn('אישור הזמנה').click();
  await u.title('השולחן שמור');
  assert.deepEqual(await shape(u, 'שלחו למטבח'), [null, true]);
  for (const q of ['', '?test=1']) {
    await page.goto(URL_ + q);
    await u.btn('בואו נתחיל').waitFor();
    assert.equal(await u.live.locator('.upcoming').count(), 0);
  }
  await page.goto(u.url);
  await u.live.locator('.upcoming').waitFor();
  await page.waitForTimeout(700);
  await u.send();
  await u.live.locator('.maki__piece').waitFor();
  await u.title('המטבח קיבל את ההזמנה');
  // רק הביקור במצב מבחן נרשם, ולא ההדגמה
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('grand-table:research')).screens.map((x) => x.screen)), ['home']);
}, { at: '03:00' });

for (const [width, height] of [[430, 932], [390, 664], [375, 553], [360, 640]]) {
  await test(`הזמנה קרובה: הכול נגיש במסך ${width} על ${height}`, async (page) => {
    const u = ui(page);
    await u.toDishes();
    await u.add('מאקי סלמון');
    await u.toSummary();
    await u.btn('אישור הזמנה').click();
    await u.title('השולחן שמור');
    const send = await u.btn('שלחו למטבח').boundingBox();
    assert.ok(send.y + send.height <= height);
    await page.reload();
    await u.live.locator('.upcoming').waitFor();
    await u.shot(`9-home-${width}-${height}`);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    for (const b of await u.live.getByRole('button').all()) {
      await b.scrollIntoViewIfNeeded();
      const r = await b.boundingBox();
      assert.ok(r.height >= 44 && r.width >= 44 && r.y >= 0 && r.y + r.height <= height, JSON.stringify(r));
    }
    // שום דבר לא נערם על הלוגו או על הסיסמה
    const boxes = await u.live.evaluate((l) => ['.home__brand', '.home__tagline', '.home__actions'].map((q) => l.querySelector(q).getBoundingClientRect()).map((r) => [r.top, r.bottom]));
    assert.ok(boxes[0][1] <= boxes[1][0] && boxes[1][1] + 12 <= boxes[2][0], JSON.stringify(boxes));
  }, { at: '10:00', viewport: { width, height } });
}

await test('רענון: מדידות המבחן נשמרות, ומשתתף חדש מתחיל ריק', async (page) => {
  const u = ui(page);
  u.url = `${URL_}?test=1`;
  const data = () => page.evaluate(() => JSON.parse(localStorage.getItem('grand-table:research')));
  await u.toDishes();
  await u.add('עסקית שניצל עוף קינג סייז');
  await u.toSummary();
  await u.btn('להוסיף').click();
  await u.btn('אישור הזמנה').click();
  await u.title('השולחן שמור');
  await u.btn('אשלח אחר כך').click();
  await u.title('ההזמנה שמורה');
  const a = await data();
  await page.reload();
  await u.title('ההזמנה שמורה');
  await page.waitForTimeout(1200);
  await page.goBack();
  await page.waitForTimeout(400);
  await u.title('ההזמנה שמורה');
  const b = await data();
  for (const k of ['startedAt', 'branchAt', 'approvedAt', 'dishesAt', 'sushiAt', 'rec', 'backs']) assert.deepEqual(b[k], a[k], k);
  // תוצאות תמיד נפתחות, ולא מוחקות את ההזמנה הממתינה
  await page.goto(`${URL_}?test=1&results=1`);
  await u.title('תוצאות');
  assert.match(await u.live.getByTestId('scorecard').innerText(), /TRUE/);
  await page.goto(u.url);
  await u.title('ההזמנה שמורה');
  await page.waitForTimeout(700);
  await u.send();
  await u.title('המטבח קיבל את ההזמנה');
  const c = await data();
  assert.equal(c.screens.at(-1).screen, 'status', 'רגע השליחה נרשם גם אחרי רענון');
  assert.equal(c.approvedAt, a.approvedAt);
  await page.goto(u.url);
  await u.btn('בואו נתחיל').waitFor();
  assert.deepEqual((await data()).screens.length, c.screens.length, 'אחרי השליחה הרישום נעול');
  // משתתף חדש, גם כשההזמנה לא נשלחה
  await page.goto(`${URL_}?test=1&results=1`);
  await u.btn('משתתף חדש').click();
  await u.toDishes();
  await u.add('מאקי סלמון');
  await u.toSummary();
  await u.btn('אישור הזמנה').click();
  await u.title('השולחן שמור');
  await page.goto(`${URL_}?test=1&results=1`);
  await u.btn('משתתף חדש').click();
  await u.btn('בואו נתחיל').waitFor();
  assert.equal(await page.evaluate(() => localStorage.getItem('grand-table:order:test')), null);
  await page.reload();
  await u.btn('בואו נתחיל').click();
  await u.title('לאיזה סניף?');
  await u.btn('בחרו סניף').waitFor();
});

await test('בלי test=1 אין רישום ואין לחיצה ארוכה', async (page) => {
  const u = ui(page);
  await page.goto(`${URL_}?results=1`);
  const brand = await u.live.getByRole('heading', { level: 1 }).boundingBox();
  await page.mouse.move(brand.x + brand.width / 2, brand.y + 10);
  await page.mouse.down();
  await page.waitForTimeout(2300);
  await page.mouse.up();
  await u.btn('בואו נתחיל').click();
  await u.title('לאיזה סניף?');
  assert.equal(await page.evaluate(() => localStorage.length), 0);
});

await test('רוחב 360: אין גלילה אופקית, ואזורי לחיצה של 44', async (page) => {
  const u = ui(page);
  const check = async (where) => {
    const r = await page.evaluate(() => {
      const root = document.querySelector('main:not([inert])');
      const wide = [document.documentElement, ...root.querySelectorAll('.body')].some((e) => e.scrollWidth > e.clientWidth + 1);
      const title = root.querySelector('.appbar__title');
      const small = [...root.querySelectorAll('button, summary')].filter((b) => { const x = b.getBoundingClientRect(); return x.width < 43.5 || x.height < 43.5; }).map((b) => b.outerHTML.slice(0, 90));
      const tiny = [...root.querySelectorAll('*')].filter((e) => e.childNodes.length && parseFloat(getComputedStyle(e).fontSize) < 13).length;
      return { wide, small, tiny, clipped: title ? title.scrollWidth > title.clientWidth : false };
    });
    assert.deepEqual(r, { wide: false, small: [], tiny: 0, clipped: false }, where);
  };
  await u.toTable();
  await check('table');
  await u.shot('360-table');
  await u.toDishes('14:00');
  await u.add('עסקית סטייק פרגית');
  await page.waitForTimeout(400);
  await check('dishes');
  await u.shot('360-dishes');
  await u.toSummary();
  await page.waitForTimeout(500);
  await check('summary');
  await u.shot('360-summary');
  await u.btn('אישור הזמנה').click();
  await u.title('השולחן שמור');
  await page.waitForTimeout(500);
  await check('confirm');
}, { viewport: { width: 360, height: 640 } });

for (const [w, h] of [[390, 844], [390, 664], [360, 560]]) {
  await test(`תאריך נבחר ראשון, גובה ${h}`, async (page) => {
    const u = ui(page);
    await u.toTable();
    const chip = u.live.getByRole('radio', { name: /^מחר/ });
    // כל שטח הצ'יפ חייב להיות גלוי וניתן ללחיצה, לא רק פס דק ממנו
    const visible = () => chip.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return [0.15, 0.5, 0.85].every((k) => el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height * k)));
    });
    assert.equal(await visible(), true, 'לפני בחירה');
    const b = await chip.boundingBox();
    await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
    await u.btn('בחרו שעה').waitFor();
    await u.pick(/^14:00/);
    await page.waitForTimeout(300);
    await u.live.locator('.body').evaluate((el) => el.scrollTo(0, 0));
    assert.equal(await visible(), true, 'אחרי הבאנר');
  }, { viewport: { width: w, height: h } });
}

await test('מחשב: שורת התאריכים נגררת בעכבר', async (page) => {
  const u = ui(page);
  await u.toTable();
  const box = await u.live.locator('.dates').boundingBox();
  await page.mouse.move(box.x + 40, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(box.x + 260, box.y + 20, { steps: 8 });
  await page.mouse.up();
  assert.equal(await u.btn('בחרו תאריך ושעה').count(), 1, 'גרירה לא בוחרת');
  const last = u.live.locator('.dates__chip').last();
  const l = await last.boundingBox();
  assert.ok(l.x >= box.x - 2, JSON.stringify(l));
  await page.mouse.click(l.x + l.width / 2, l.y + l.height / 2);
  await u.btn('בחרו שעה').waitFor();
}, { viewport: { width: 1440, height: 780 }, isMobile: false, hasTouch: false });

await test('מועדון: כניסה בטלפון ועד הזמנה מאושרת', async (page) => {
  const u = ui(page);
  await page.goto(URL_);
  await u.btn('חברי מועדון: הזמנה מהירה').click();
  await u.title('כניסה למועדון');
  assert.equal(await u.btn('הזינו 10 ספרות').isDisabled(), true);
  await u.shot('8-login');
  // מסך נקי: המספרים והשמות להדגמה לא מופיעים בשום מקום
  assert.doesNotMatch(await u.live.evaluate((l) => l.innerHTML), /0500000|050-|שליו|איריס|תאיר/);
  await u.live.getByText('אל תזינו מספר אמיתי').waitFor();
  assert.equal(await u.live.getByRole('textbox').getAttribute('inputmode'), 'numeric');
  await u.live.getByLabel('מספר הטלפון במועדון').pressSequentially('0500000001');
  assert.equal(await u.live.getByRole('textbox').inputValue(), '050-0000001');
  await page.keyboard.press('Enter');
  await u.title('שלום, שליו');
  await u.shot('8-club');
  await u.btn('להזמין שוב: צהריים ברגוע').click();
  await u.title('בדקו שהכול נכון');
  await u.live.getByText('משלים את העסקית').waitFor();
  await u.live.getByText('עסקית שניצל עוף קינג סייז').waitFor();
  await u.btn('הוספת מנות').click();
  await u.title('מה תרצו להזמין?');
  await u.add('עוגת גזר');
  await u.btn('לסיכום').click();
  await u.title('בדקו שהכול נכון');
  await u.live.getByText('עוגת גזר').waitFor();
  await u.btn('אישור הזמנה').click();
  await u.title('השולחן שמור');
  await u.btn('אשלח אחר כך').waitFor();
});

await test('מועדון: הזמנה שנזנחה לא זולגת להזמנה רגילה', async (page) => {
  const u = ui(page);
  await page.goto(URL_);
  await u.btn('חברי מועדון: הזמנה מהירה').click();
  await u.title('כניסה למועדון');
  await u.live.getByRole('textbox').pressSequentially('050-0000002'); // עם מקף
  await u.btn('כניסה').click();
  await u.title('שלום, איריס');
  await u.shot('8-iris');
  await u.btn('להזמין שוב: ערב סושי לשניים').click();
  await u.title('בדקו שהכול נכון');
  await u.btn('חזרה').click();
  await u.title('שלום, איריס');
  await u.btn('חזרה').click();
  await u.title('כניסה למועדון');
  await u.btn('חזרה').click();
  await u.settle();
  await u.btn('בואו נתחיל').click();
  await u.title('לאיזה סניף?');
  await u.btn('בחרו סניף').waitFor();
});

await test('מועדון: מספר לא מוכר, בלי שמירה, ומעבר להזמנה רגילה', async (page) => {
  const u = ui(page);
  await page.goto(`${URL_}?test=1&club=1`);
  await u.btn('חברי מועדון: הזמנה מהירה').click();
  await u.title('כניסה למועדון');
  await u.live.getByRole('textbox').fill('0509999999');
  await u.btn('כניסה').click();
  await u.live.getByText(/עוד לא במועדון/).waitFor();
  assert.doesNotMatch(await u.live.innerText(), /050|שליו|איריס|תאיר/);
  await u.shot('8-unknown');
  assert.equal(await page.evaluate(() => /509999999/.test(JSON.stringify(localStorage) + JSON.stringify(sessionStorage) + location.href)), false);
  await u.btn('להזמנה רגילה').click();
  await u.title('לאיזה סניף?');
});

const focused = (page) => page.evaluate(() => document.activeElement.getAttribute('aria-label') ?? document.activeElement.innerText);
const announced = (page) => page.locator('[aria-live]').innerText();

await test('נגישות: הזמנה במקלדת, הפוקוס לא הולך לאיבוד', async (page) => {
  const u = ui(page);
  const key = async (k) => { await page.keyboard.press(k); await page.waitForTimeout(350); };
  await page.goto(URL_);
  await u.btn('בואו נתחיל').click();
  await u.title('לאיזה סניף?');
  await key('Tab');
  await key('Space');
  await key('ArrowDown');
  assert.equal(await u.live.getByRole('radio', { name: /ביג גלילות/ }).getAttribute('aria-checked'), 'true');
  await key('ArrowUp');
  await key('Tab'); await key('Enter');
  await u.title('מתי מגיעים?');
  await key('Tab');
  assert.equal(await focused(page), 'סועד אחד פחות', 'הסועדים ראשונים, כמו על המסך');
  await key('Tab');
  await key('Tab');
  assert.match(await focused(page), /^היום/);
  await key('ArrowLeft');
  assert.equal(await u.live.getByRole('radio', { name: /^מחר/ }).getAttribute('aria-checked'), 'true');
  await key('Tab');
  assert.match(await focused(page), /^13:00/);
  await key('Space');
  assert.equal(await announced(page), 'עסקיות זמינות בשעה הזאת!');
  await key('ArrowLeft');
  assert.match(await focused(page), /^13:30/);
  const more = u.live.getByRole('button', { name: 'סועד אחד יותר' });
  await more.focus();
  for (let i = 0; i < 8; i++) await page.keyboard.press('Enter');
  assert.equal(await focused(page), 'סועד אחד יותר');
  assert.equal(await announced(page), '8 סועדים');
  await u.btn('להמשך').press('Enter');
  await u.title('מה תרצו להזמין?');
  await u.live.getByRole('navigation').getByRole('button', { name: 'קינוחים' }).press('Enter');
  await page.waitForTimeout(700);
  assert.equal(await focused(page), 'קינוחים');
  assert.equal(await page.evaluate(() => document.activeElement.tagName), 'H2');
  assert.equal(await u.live.locator('.tabs [aria-current]').innerText(), 'קינוחים');
  await key('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.closest('[data-category]').dataset.category), 'desserts');
  await u.btn('להוסיף עסקית שניצל עוף קינג סייז').press('Enter');
  await page.waitForTimeout(350);
  assert.equal(await focused(page), 'להוסיף עוד עסקית שניצל עוף קינג סייז');
  await u.btn('להפחית עסקית שניצל עוף קינג סייז').press('Enter');
  await page.waitForTimeout(350);
  assert.equal(await focused(page), 'להוסיף עסקית שניצל עוף קינג סייז');
  await key('Enter');
  await u.toSummary();
  await u.btn('להוסיף').press('Enter');
  await page.waitForTimeout(600);
  assert.equal(await focused(page), 'ביטול');
  await key('Enter'); await page.waitForTimeout(300);
  assert.equal(await focused(page), 'להוסיף');
  await u.btn('להפחית עסקית שניצל עוף קינג סייז').press('Enter');
  await page.waitForTimeout(350);
  assert.equal(await focused(page), 'המנות בהזמנה');
  assert.equal(await u.live.locator('dl > div > button').count(), 0);
  assert.match(await page.title(), /^סיכום/);
});

await test('נגישות: פוקוס והכרזה במעקב, במגבלת המנות ובקיצור לעסקיות', async (page) => {
  const u = ui(page);
  u.url = `${URL_}?test=1`;
  await u.toTable();
  await u.pick(/^מחר/);
  await u.pick(/^14:00/);
  // הקיצור מכרטיס הצהריים נוחת בכותרת העסקיות
  await u.live.getByRole('button', { name: /^לכל \d+ העסקיות/ }).press('Enter');
  await u.title('מה תרצו להזמין?');
  assert.equal(await focused(page), 'עסקיות');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.closest('[data-category]').dataset.category), 'business');
  // אותו מחיר, עם ראשונה: במקלדת הפוקוס עובר, במגע לא
  const same = u.live.getByRole('button', { name: /^באותו מחיר, עם ראשונה/ }).first();
  await same.press('Enter');
  await page.waitForTimeout(700);
  assert.equal(await focused(page), 'עסקיות');
  await same.click();
  await page.waitForTimeout(700);
  assert.notEqual(await focused(page), 'עסקיות');
  await u.add('מאקי סלמון');
  await u.toSummary();
  const more = u.btn('להוסיף עוד מאקי סלמון');
  await more.focus();
  for (let i = 0; i < 7; i++) await page.keyboard.press('Enter');
  assert.match(await announced(page), /כמות 8/);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(100);
  assert.match(await announced(page), /^בחרתם 9 מנות ל/);
  assert.match(await announced(page), /עד 8/);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(100);
  assert.match(await announced(page), /כמות 10/);
  for (let i = 0; i < 9; i++) await u.btn('להפחית מאקי סלמון').click();
  await u.btn('אישור הזמנה').click();
  await u.title('השולחן שמור');
  // האזור שלפני הכותרת
  await page.keyboard.press('Shift+Tab');
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'אישור ההזמנה');
  await page.waitForTimeout(700);
  await u.btn('שלחו למטבח').click();
  await u.title('המטבח קיבל את ההזמנה');
  await u.btn('ביטול השליחה').focus();
  await u.live.getByRole('heading', { level: 1, name: 'המטבח מכין' }).waitFor({ timeout: 9000 });
  await page.waitForTimeout(100);
  assert.equal(await page.evaluate(() => document.activeElement.tagName), 'H1');
  // מי שעל כפתור אחר נשאר בו
  await u.btn('חזרה למסך הראשי').focus();
  await u.live.getByRole('heading', { level: 1, name: 'מוכן להגשה' }).waitFor({ timeout: 9000 });
  await page.waitForTimeout(100);
  assert.equal(await focused(page), 'חזרה למסך הראשי');
  await page.goto(`${URL_}?test=1&results=1`);
  await u.title('תוצאות');
  await u.btn('מחיקת כל ההרצות').press('Enter');
  assert.match(await focused(page), /ההרצה תימחק/);
  await u.btn('ביטול').press('Enter');
  assert.equal(await focused(page), 'מחיקת כל ההרצות');
});

await test('נגישות: בהגדלה של 400% כפתורי האישור נגללים עם ההזמנה', async (page) => {
  const u = ui(page);
  u.url = `${URL_}?demo=1`;
  await u.toDishes();
  await u.add('מאקי סלמון');
  await u.toSummary();
  await u.btn('אישור הזמנה').click();
  await u.title('השולחן שמור');
  assert.equal(await u.live.locator('.body .confirm-actions').count(), 0);
  await page.setViewportSize({ width: 320, height: 256 });
  await u.live.locator('.body .confirm-actions').waitFor();
  assert.equal(await u.live.locator('.body').evaluate((e) => e.clientHeight), 256);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  await page.waitForTimeout(700);
  await u.btn('שלחו למטבח').scrollIntoViewIfNeeded();
  await u.shot('11-zoom');
  await u.btn('שלחו למטבח').click();
  await page.getByRole('dialog').waitFor();
  await page.waitForTimeout(700);
  const box = await page.getByRole('dialog').boundingBox();
  assert.ok(box.y >= -1 && box.y + box.height <= 257, JSON.stringify(box));
  await page.getByRole('dialog').getByRole('button', { name: 'Apple Pay' }).click();
  await u.title('המטבח קיבל את ההזמנה');
});

for (const [w, h] of [[1366, 650], [960, 540], [720, 450]]) {
  await test(`נגישות: טקסט לא מוקטן בחלון מחשב ${w} על ${h}`, async (page) => {
    const u = ui(page);
    await u.toTable();
    const r = await page.evaluate(() => {
      const t = document.querySelector('.guests__label');
      const f = document.querySelector('.frame').getBoundingClientRect();
      return { zoom: t.getBoundingClientRect().width / t.offsetWidth, inside: f.top >= 0 && f.bottom <= innerHeight + 1 };
    });
    assert.ok(r.zoom > 0.98 && r.inside, JSON.stringify(r));
    await u.shot(`frame-${w}`);
  }, { viewport: { width: w, height: h }, isMobile: false, hasTouch: false });
}

await test('מועדון: כל מספר פותח מסך משלו', async (page) => {
  const u = ui(page);
  await page.goto(URL_);
  await u.btn('חברי מועדון: הזמנה מהירה').click();
  for (const [phone, name] of [['0500000001', 'שליו'], ['0500000002', 'איריס'], ['0500000003', 'תאיר']]) {
    await u.title('כניסה למועדון');
    await u.live.getByRole('textbox').fill(phone);
    await u.btn('כניסה').click();
    await u.title(`שלום, ${name}`);
    await u.btn('חזרה').click();
  }
});

await test('מועדון: להזמין משהו אחר, עם פרטים מוכנים ובלי לאבד כלום', async (page) => {
  const u = ui(page);
  await page.goto(URL_);
  await u.btn('חברי מועדון: הזמנה מהירה').click();
  await u.title('כניסה למועדון');
  await u.live.getByRole('textbox').fill('0500000003');
  await u.btn('כניסה').click();
  await u.title('שלום, תאיר');
  const other = u.btn('להזמין משהו אחר');
  const box = await other.boundingBox();
  assert.ok(box.y + box.height <= 664 && box.height >= 44, JSON.stringify(box));
  const row = u.btn(/^קליל אחרי אימון/);
  assert.equal(await u.live.getByText('רול טבעוני').isVisible().catch(() => false), false);
  await row.click();
  assert.equal(await row.getAttribute('aria-expanded'), 'true');
  assert.equal(await u.live.locator('.saved__more:visible li').count(), 3);
  await u.shot('8-member-open');
  await row.click();
  await other.click();
  await u.title('לאיזה סניף?');
  assert.equal(await u.live.getByRole('radio', { name: /ביג גלילות/ }).getAttribute('aria-checked'), 'true');
  await u.btn('להמשך').click();
  await u.title('מתי מגיעים?');
  await u.live.getByText('סועד אחד', { exact: true }).waitFor();
  await u.pick(/^מחר/);
  await u.pick(/^18:30/);
  await u.btn('להמשך').click();
  await u.title('מה תרצו להזמין?');
  await u.add('עוגת גזר');
  for (const t of ['מתי מגיעים?', 'לאיזה סניף?', 'שלום, תאיר']) { await u.btn('חזרה').click(); await u.title(t); }
  await other.click();
  await u.btn('להמשך').click();
  await u.title('מתי מגיעים?');
  await u.btn('להמשך').click();
  await u.title('מה תרצו להזמין?');
  await u.toSummary();
  await u.live.getByText('עוגת גזר').waitFor();
  await u.btn('אישור הזמנה').click();
  await u.title('השולחן שמור');
}, { viewport: { width: 390, height: 664 } });

await test('מועדון: כל ההזמנות השמורות תקינות', async () => {
  const { MEMBERS } = await import('../src/data/club.js');
  const { DISHES } = await import('../src/data/menu.js');
  const { isLunch, nextDayFor, TIMES } = await import('../src/state/selectors.js');
  for (const { name, orders } of MEMBERS) {
    for (const o of orders) {
      assert.ok(TIMES.includes(o.time) && nextDayFor(o) !== null, `${name}: ${o.title}`);
      const dishes = Object.keys(o.cart).map((id) => DISHES.find((d) => d.id === id));
      assert.ok(dishes.every(Boolean), `${name}: ${o.title}, מנה חסרה`);
      if (dishes.some((d) => d.category === 'business')) assert.ok(isLunch(nextDayFor(o), o.time), `${name}: ${o.title}, עסקית מחוץ לצהריים`);
    }
  }
});

await test('מועדון: מוסתר במבחן, אלא אם ביקשו club=1', async (page) => {
  const u = ui(page);
  await page.goto(`${URL_}?test=1`);
  await u.btn('בואו נתחיל').waitFor();
  assert.equal(await u.btn('חברי מועדון: הזמנה מהירה').count(), 0);
  await page.goto(`${URL_}?test=1&club=1`);
  await u.btn('חברי מועדון: הזמנה מהירה').waitFor();
});

for (const [w, h] of [[390, 844], [390, 664], [360, 560], [430, 932]]) {
  await test(`פתיחה עם תמונה ${w} על ${h}`, async (page) => {
    const u = ui(page);
    await page.goto(URL_);
    await page.waitForFunction(() => [...document.images].length === 2 && [...document.images].every((i) => i.complete && i.naturalWidth));
    await u.shot(`home-${w}-${h}`);
    const gap = await page.evaluate(() => {
      const r = (s) => document.querySelector(s).getBoundingClientRect();
      return { text: r('.home__actions').top - r('.home__tagline').bottom, end: innerHeight - r('.home__fine').bottom };
    });
    assert.ok(gap.text >= 8 && gap.end >= 0, JSON.stringify(gap));
  }, { viewport: { width: w, height: h } });
}

await test('צילומי סושי: ברקע מסך הסניף, וכרטיסים שווים', async (page) => {
  const u = ui(page);
  await page.goto(URL_);
  await u.btn('בואו נתחיל').click();
  await u.title('לאיזה סניף?');
  const loaded = (sel) => page.waitForFunction((q) => { const a = [...document.querySelectorAll(q)]; return a.length > 0 && a.every((i) => i.complete && i.naturalWidth > 0); }, sel);
  await loaded('.backdrop img');
  assert.equal(await u.live.locator('.branch img').count(), 0);
  const size = await u.live.locator('.branch').evaluateAll((els) => els.map((e) => [e.offsetHeight, e.offsetWidth]));
  assert.deepEqual(size[0], size[1]);
  // הכותרת והשלבים נגמרים לפני שהצילום מתחיל
  const y = await u.live.evaluate((l) => [l.querySelector('.steps__dot').getBoundingClientRect().bottom, l.querySelector('.backdrop').getBoundingClientRect().top]);
  assert.ok(y[0] <= y[1], String(y));
  await u.shot('photos-branch');
  await u.toDishes('14:00');
  await loaded('.menu-photo');
  assert.equal(await u.live.locator('.menu-photo').count(), 2);
  const first = await u.btn('להוסיף גרנד רול').boundingBox();
  assert.ok(first.y + first.height <= 664, 'המנה הראשונה נראית בלי גלילה');
  await u.shot('photos-dishes');
}, { viewport: { width: 390, height: 664 } });

await test('תנועה מופחתת', async (page) => {
  const u = ui(page);
  await page.goto(URL_);
  await u.btn('בואו נתחיל').click();
  const seen = await page.evaluate(async () => {
    const out = [];
    for (let i = 0; i < 8; i++) { await new Promise(requestAnimationFrame); out.push(...[...document.querySelectorAll('.screen-layer')].map((e) => getComputedStyle(e).transform)); }
    return [...new Set(out)];
  });
  assert.deepEqual(seen.filter((x) => x !== 'none' && x !== 'matrix(1, 0, 0, 1, 0, 0)'), []);
  u.url = `${URL_}?demo=1`;
  await u.toDishes();
  await u.add('גרנד רול');
  await u.toSummary();
  await u.btn('אישור הזמנה').click();
  await u.btn('אשלח אחר כך').click();
  await u.title('ההזמנה שמורה');
  await page.waitForTimeout(700);
  await u.send();
  await u.title('המטבח קיבל את ההזמנה');
}, { reducedMotion: 'reduce' });

await test('כיוון המעבר: קדימה נכנס משמאל', async (page) => {
  const u = ui(page);
  await page.goto(URL_);
  await u.btn('בואו נתחיל').click();
  const min = await page.evaluate(async () => {
    let lowest = 0;
    for (let i = 0; i < 12; i++) { await new Promise(requestAnimationFrame); const l = document.querySelector('.screen-layer:not([inert])'); lowest = Math.min(lowest, l.getBoundingClientRect().left); }
    return lowest;
  });
  assert.ok(min < -20, String(min));
});

await test('מחשב: מסגרת טלפון שנכנסת בחלון', async (page) => {
  const u = ui(page);
  await u.toDishes();
  await u.add('גרנד רול');
  await u.shot('desktop');
  const b = await page.locator('.frame').boundingBox();
  assert.ok(b.y >= 0 && b.y + b.height <= 720, JSON.stringify(b));
}, { viewport: { width: 1280, height: 720 }, isMobile: false, hasTouch: false });

for (const at of ['08:00', '15:10', '21:50', '22:40']) {
  await test(`הדגמה בשעה ${at}: תמיד יש שעה פנויה היום`, async (page) => {
    const u = ui(page);
    for (const q of ['?demo=1', '']) {
      u.url = URL_ + q;
      await u.toTable();
      await u.pick(/^היום/);
      const free = u.live.locator('.slots__slot:not([disabled])');
      if (!q && at === '22:40') { assert.equal(await free.count(), 0); continue; }
      assert.ok(await free.count() > 0);
      await free.first().click();
      await u.btn('להמשך').click();
      await u.title('מה תרצו להזמין?');
      await u.add('מאקי סלמון');
      await u.toSummary();
      await u.btn('אישור הזמנה').click();
      await u.title('השולחן שמור');
    }
  }, { weekday: 4, at });
}

await test('סוף שבוע: בלי עסקיות, והמטבח נפתח ב-13:00', async (page) => {
  const u = ui(page);
  await u.toTable();
  await u.live.getByText("צהריים · עסקיות בימים א'-ה'").waitFor();
  await u.pick(/^היום/); // חמישי
  await u.live.getByRole('radio', { name: /^12:30/ }).waitFor();
  await u.pick(/^14:30/);
  await u.live.getByText('עסקיות זמינות בשעה הזאת!').waitFor();
  await u.btn('להמשך').click();
  await u.title('מה תרצו להזמין?');
  await u.add('עסקית שניצל עוף קינג סייז');
  await u.live.getByText('כל המוצרים שלנו עלולים להכיל אלרגנים').first().waitFor();
  await u.toSummary();
  await u.btn('שינוי תאריך').click();
  await u.title('מתי מגיעים?');
  await u.pick(/^מחר/); // שישי, 14:30 פנויה
  await u.live.getByText(/בימים א'-ה' עד 16:00, ולכן מנה אחת הוסרה/).waitFor();
  assert.equal(await u.live.getByRole('radio', { name: /^12:30/ }).count(), 0);
  await u.shot('2-weekend');
  await u.btn('חזרה ליום הקודם').click();
  await u.live.getByText('עסקיות זמינות בשעה הזאת!').waitFor();
  await u.pick(/^מחר/);
  await u.btn('להמשך').click();
  await u.title('בדקו שהכול נכון');
  await u.btn('חזרה לתפריט').click();
  await u.title('מה תרצו להזמין?');
  assert.equal(await u.live.getByRole('navigation').getByRole('button', { name: 'עסקיות' }).count(), 0);
  assert.equal(await u.live.getByText('באותו מחיר, עם ראשונה').count(), 0);
}, { weekday: 4, at: '10:00' });

await test('עיקרית באותו מחיר מפנה לעסקית', async (page) => {
  const u = ui(page);
  await u.toDishes();
  assert.equal(await u.live.getByText('באותו מחיר, עם ראשונה').count(), 2);
  await u.live.getByRole('navigation').getByRole('button', { name: 'עיקריות' }).click();
  await page.waitForTimeout(900);
  await u.shot('3-same-price');
  await u.btn('באותו מחיר, עם ראשונה: עסקית המבורגר 250 גרם').click();
  await page.waitForTimeout(900);
  assert.equal(await u.live.locator('.tabs [aria-current="true"]').innerText(), 'עסקיות');
});

await test('הזמנה שמורה: הערה, שינוי, ביטול שליחה, סיום וביטול, והמדידות לא זזות', async (page) => {
  const u = ui(page);
  u.url = `${URL_}?test=1`;
  const data = () => page.evaluate(() => JSON.parse(localStorage.getItem('grand-table:research')));
  await u.toDishes();
  await u.add('מרק יומי');
  await u.toSummary();
  await u.live.getByLabel('הערה למטבח, לא חובה').fill('בלי שרימפס');
  await u.shot('4-note');
  await u.btn('אישור הזמנה').click();
  await u.title('השולחן שמור');
  await u.live.getByText('הערה: בלי שרימפס').waitFor();
  const first = await data();
  await u.btn('אשלח אחר כך').click();
  await u.title('ההזמנה שמורה');
  await page.waitForTimeout(700);
  // שינוי: מוסיפים סושי ומשנים שעה, והחזרה של הדפדפן לא מאבדת כלום
  await u.btn('שינוי ההזמנה').click();
  await u.title('שינוי ההזמנה');
  await page.goBack();
  await page.waitForTimeout(400);
  await u.title('שינוי ההזמנה');
  await u.btn('הוספת מנות').click();
  await u.title('מה תרצו להזמין?');
  await u.add('מאקי סלמון');
  await u.btn('לסיכום').click();
  await u.title('שינוי ההזמנה');
  await u.btn('שינוי שעה').click();
  await u.title('מתי מגיעים?');
  await u.pick(/^18:00/);
  await u.btn('להמשך').click();
  await u.title('שינוי ההזמנה');
  await u.shot('5-change');
  await u.btn('שמירת השינויים').click();
  await u.title('ההזמנה שמורה');
  await u.live.getByText('מאקי סלמון').waitFor();
  await u.live.getByText('מחר, 18:00').waitFor();
  await page.reload();
  await u.title('ההזמנה שמורה');
  await u.live.getByText('הערה: בלי שרימפס').waitFor();
  // שליחה שהתחרטו עליה לפני שהמטבח התחיל
  await page.waitForTimeout(700);
  await u.send();
  await u.title('המטבח קיבל את ההזמנה');
  await u.btn('ביטול השליחה').click();
  await u.title('ההזמנה שמורה');
  await page.waitForTimeout(700);
  // ביטול שהתחרטו עליו
  await u.btn('ביטול ההזמנה').click();
  await u.shot('5-cancel');
  await u.btn('להשאיר את ההזמנה').click();
  assert.equal(await page.evaluate(() => document.activeElement.innerText), 'ביטול ההזמנה');
  const again = await data();
  for (const k of ['approvedAt', 'sushiAt', 'rec', 'backs']) assert.deepEqual(again[k], first[k], k);
  await u.btn('ביטול ההזמנה').click();
  await u.btn('כן, לבטל').click();
  await u.btn('בואו נתחיל').waitFor();
  assert.equal(await page.evaluate(() => localStorage.getItem('grand-table:order:test')), null);
  const end = await data();
  await u.toDishes();
  await u.add('מאקי סלמון');
  await u.toSummary();
  await u.btn('אישור הזמנה').click();
  await u.title('השולחן שמור');
  await page.reload();
  await u.title('השולחן שמור');
  const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('grand-table:research:runs')));
  assert.deepEqual(kept, [end], 'ההרצה שהסתיימה נשמרה כמו שהייתה');
});

for (const height of [932, 739]) {
  await test(`מבחן: ראשון 3 בינואר בצהריים, עד התוצאות אחרי כפתור החזרה (${height})`, async (page) => {
    const u = ui(page);
    const data = () => page.evaluate(() => JSON.parse(localStorage.getItem('grand-table:research')));
    const longPress = async () => {
      const brand = await u.live.getByRole('heading', { level: 1 }).boundingBox();
      await page.mouse.move(brand.x + brand.width / 2, brand.y + 10);
      await page.mouse.down();
      await page.waitForTimeout(2200);
      await page.mouse.up();
      await u.title('תוצאות');
    };
    await page.goto(URL_);
    await u.live.getByText('פרוטוטייפ אקדמי').waitFor();
    await page.goto(`${URL_}?test=1`);
    await u.btn('בואו נתחיל').waitFor();
    assert.equal(await u.live.getByText('פרוטוטייפ אקדמי').count(), 0);
    await u.shot(`study-home-${height}`);
    await u.btn('בואו נתחיל').click();
    await u.title('לאיזה סניף?');
    await u.pick(/רמת אביב/);
    await u.btn('להמשך').click();
    await u.title('מתי מגיעים?');
    await u.pick(/^14:30/);
    for (const [day, n] of [[/^מחר/, 0], [/^שבת/, 0], [/^ראשון/, 1]]) {
      await u.pick(day);
      await page.waitForTimeout(200);
      assert.equal(await u.live.getByText('עסקיות זמינות בשעה הזאת!').count(), n, String(day));
    }
    await u.shot(`study-table-${height}`);
    await u.btn('להמשך').click();
    await u.title('מה תרצו להזמין?');
    await u.live.getByRole('navigation').getByRole('button', { name: 'עסקיות' }).click();
    await page.waitForTimeout(900);
    await u.add('עסקית שניצל עוף קינג סייז');
    await u.toSummary();
    await u.btn('להוסיף').click();
    await u.btn('אישור הזמנה').click();
    await u.title('השולחן שמור');
    await u.btn('אשלח אחר כך').click();
    await u.title('ההזמנה שמורה');
    await page.waitForTimeout(700);
    await u.send();
    await u.title('המטבח קיבל את ההזמנה');
    await page.waitForTimeout(14500);
    await u.title('מוכן להגשה');
    await page.waitForTimeout(2200);
    const box = await u.btn('חזרה למסך הראשי').boundingBox();
    assert.ok(box.y + box.height <= height, JSON.stringify(box));
    await u.shot(`study-end-${height}`);
    const before = await data();
    await u.btn('חזרה למסך הראשי').click();
    await u.btn('בואו נתחיל').waitFor();
    await page.waitForTimeout(500);
    const after = await data();
    for (const k of ['startedAt', 'branchAt', 'approvedAt', 'dishesAt', 'sushiAt', 'rec', 'backs']) assert.deepEqual(after[k], before[k], k);
    assert.deepEqual(after.screens.map((s) => s.screen), before.screens.map((s) => s.screen));
    await longPress();
    const card = await u.live.getByTestId('scorecard').innerText();
    assert.match(card, /TRUE/);
    await page.goto(`${URL_}?test=1&results=1`);
    await u.title('תוצאות');
    assert.equal(await u.live.getByTestId('scorecard').innerText(), card);
    await u.btn('משתתף חדש').click();
    await u.btn('בואו נתחיל').click();
    await u.title('לאיזה סניף?');
    await u.btn('בחרו סניף').waitFor();
    const fresh = await data();
    assert.equal(fresh.approvedAt, null);
    assert.deepEqual(fresh.screens.map((s) => s.screen), ['home', 'branch']);
  }, { weekday: 4, viewport: { width: 430, height } });
}

for (const [reducedMotion, height, query, wait] of [['no-preference', 932, '?test=1', false], ['no-preference', 739, '?demo=1', true], ['reduce', 739, '?test=1', true], ['reduce', 932, '?demo=1', false]]) {
  await test(`אחרי השליחה: מאקי מתגלגל פעם אחת, וכפתור חזרה מיד (${reducedMotion}, ${height}${query}, ${wait ? 'המתנה' : 'מיד'})`, async (page) => {
    const u = ui(page);
    u.url = URL_ + query;
    const data = () => page.evaluate(() => JSON.parse(localStorage.getItem('grand-table:research')));
    await u.toDishes();
    await u.add('מאקי סלמון');
    await u.toSummary();
    await u.btn('אישור הזמנה').click();
    await u.title('השולחן שמור');
    if (wait) {
      await u.btn('אשלח אחר כך').click();
      await u.title('ההזמנה שמורה');
    }
    assert.equal(await u.live.locator('.maki').count(), 0);
    assert.equal(await u.btn('חזרה למסך הראשי').count(), 0);
    await page.waitForTimeout(700);
    // לחיצות חוזרות באותה נקודה לא מסיימות את ההזמנה
    const send = await u.btn('שלחו למטבח').boundingBox();
    const sent = await page.evaluate(() => Date.now());
    for (let i = 0; i < 3; i++) await page.mouse.click(send.x + send.width / 2, send.y + send.height / 2);
    if (!query.includes('test=1')) { await page.waitForTimeout(700); await u.btn('Apple Pay').click(); }
    await u.live.locator('.maki__piece').waitFor();
    const box = () => u.live.locator('.maki__piece').boundingBox();
    const a = await box();
    await u.title('המטבח קיבל את ההזמנה');
    await u.live.locator('.maki__piece').evaluate((e) => { e.mark = true; });
    await page.waitForTimeout(2300);
    const b = await box();
    if (reducedMotion === 'reduce') assert.ok(Math.abs(a.x - b.x) < 1); else assert.ok(a.x - b.x > 20, `${a.x} ${b.x}`);
    assert.ok(Math.abs(b.x + b.width / 2 - 215) < 2, 'נעצר במרכז');
    const home = await u.btn('חזרה למסך הראשי').boundingBox();
    assert.ok(b.y >= 0 && home.y + home.height <= height, JSON.stringify([b, home]));
    assert.equal(await u.live.locator('.maki').getAttribute('aria-hidden'), 'true');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 430);
    await u.shot(`6-maki-${reducedMotion}-${height}`);
    if (wait) {
      // נשאר במקום בכל השלבים, בלי להתגלגל שוב
      for (const name of ['המטבח מכין', 'מוכן להגשה']) {
        await u.live.getByRole('heading', { level: 1, name }).waitFor({ timeout: 9000 });
        for (let i = 0; i < 4; i++) { assert.ok(Math.abs((await box()).x - b.x) < 1); await page.waitForTimeout(100); }
        assert.equal(await u.live.locator('.maki__piece').evaluate((e) => e.mark), true);
      }
    }
    const recorded = query === '?test=1';
    const before = recorded && await data();
    await u.btn('חזרה למסך הראשי').click();
    // מחוץ למבחן הזמנה שעוד בהכנה ממשיכה בכרטיס
    const start = recorded || wait ? 'בואו נתחיל' : 'להזמנה חדשה';
    await u.btn(start).waitFor();
    if (recorded) {
      const after = await data();
      for (const k of ['startedAt', 'branchAt', 'approvedAt', 'dishesAt', 'sushiAt', 'rec', 'backs']) assert.deepEqual(after[k], before[k], k);
      assert.deepEqual(after.screens.map((s) => s.screen), before.screens.map((s) => s.screen));
      const status = after.screens.at(-1);
      assert.equal(status.screen, 'status');
      assert.ok(status.enter - sent < 1200 && status.exit > status.enter, 'רגע השליחה נרשם');
      assert.equal(after.finished, true);
      assert.ok(after.approvedAt && after.sushiAt);
    }
    if (!wait) {
      // יציאה מוקדמת: שום שלב לא ממשיך ברקע
      await page.waitForTimeout(8500);
      if (recorded) assert.doesNotMatch(await page.locator('body').innerText(), /המטבח מכין|מוכן להגשה/);
      else await u.live.locator('.upcoming').getByText('המטבח מכין').waitFor();
      if (recorded) assert.equal((await data()).screens.at(-1).screen, 'status');
    }
    await u.btn(start).click();
    await u.title('לאיזה סניף?');
    await u.btn('בחרו סניף').waitFor();
  }, { reducedMotion, viewport: { width: 430, height } });
}

await test('ערבות: אישור אחד מרחוק, ובשולחן לחיצה אחת', async (page) => {
  const u = ui(page);
  u.url = `${URL_}?demo=1`;
  await u.toDishes();
  await u.add('גרנד רול');
  await u.toSummary();
  await u.btn('אישור הזמנה').click();
  await u.title('השולחן שמור');
  await page.waitForTimeout(700);
  await u.btn('שלחו למטבח').click();
  const sheet = u.live.getByRole('dialog', { name: 'שהאוכל יחכה לכם?' });
  await sheet.getByText('רק אם הכנו ולא הגעתם עד מחר ב-14:30').waitFor();
  assert.match(await sheet.innerText(), /₪86/);
  assert.doesNotMatch(await sheet.innerText(), /ערבות/);
  assert.match(await sheet.innerText(), /הדמיה/);
  assert.equal(await sheet.locator('input, textarea, select').count(), 0, 'אין שדה לפרטי כרטיס');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'sheet-title');
  for (let i = 0; i < 4; i++) { await page.keyboard.press('Tab'); assert.notEqual(await page.evaluate(() => document.activeElement.textContent), 'אשלח אחר כך', 'הפוקוס לא יוצא אל מה שמתחת'); }
  await page.waitForTimeout(400);
  await u.btn('לא עכשיו').click();
  await sheet.waitFor({ state: 'detached' });
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'שלחו למטבח');
  await u.title('השולחן שמור');
  await page.goto(`${URL_}?demo=1&table=12`);
  await u.title('הגעתם לשולחן 12');
  await page.waitForTimeout(700);
  await u.btn('שלחו למטבח').click();
  await u.title('המטבח קיבל את ההזמנה');
  assert.equal(await u.live.getByText('לא חויבתם').count(), 0, 'בשולחן אין ערבות');
});

await test('כרטיס ההזמנה: שינוי שעה מהכרטיס נשמר', async (page) => {
  const u = ui(page);
  u.url = `${URL_}?demo=1`;
  await u.toDishes();
  await u.add('גרנד רול');
  await u.toSummary();
  await u.btn('אישור הזמנה').click();
  await u.title('השולחן שמור');
  await u.btn('אשלח אחר כך').click();
  await u.title('ההזמנה שמורה');
  await u.btn('למסך הראשי').click();
  await u.btn('פרטים ושינוי ההזמנה').click();
  await u.title('ההזמנה שמורה');
  await u.btn('שינוי ההזמנה').click();
  await u.title('שינוי ההזמנה');
  await u.btn('שינוי שעה').click();
  await u.title('מתי מגיעים?');
  await u.pick(/^15:00/);
  await u.btn('להמשך').click();
  await u.title('שינוי ההזמנה');
  await u.btn('שמירת השינויים').click();
  await u.title('ההזמנה שמורה');
  await u.live.getByRole('heading', { name: 'מחר, 15:00' }).waitFor();
  await u.live.getByText('גרנד רול').waitFor();
  await u.btn('חזרה').click();
  await u.live.getByText('מחר, 15:00').waitFor();
});

// שולחן בלבד: מהמסך של השולחן ישר לפיקדון, בלי מנות ובלי מטבח
const tableOnly = async (page, query = '?demo=1') => {
  const u = ui(page);
  u.url = `${URL_}${query}`;
  await u.toTable();
  await u.pick(/^מחר/);
  await u.pick(/^14:00/);
  await u.btn('רק שולחן, בלי אוכל').click();
  const sheet = u.live.getByRole('dialog', { name: 'שומרים לכם שולחן?' });
  await sheet.waitFor();
  await page.waitForTimeout(700);
  return { u, sheet };
};

await test('רק שולחן: פיקדון לפי סועדים, כרטיס במסך הפתיחה, ושום דבר לא נשלח למטבח', async (page) => {
  const { u, sheet } = await tableOnly(page);
  const text = await sheet.innerText();
  for (const part of ['מחר, 14:00', 'רמת אביב', '2 סועדים', '₪100', '₪50 לסועד', 'עד 12:00 באותו יום', 'הדמיה']) assert.ok(text.includes(part), `${part} חסר: ${text}`);
  await u.btn('לא עכשיו').click();
  await sheet.waitFor({ state: 'detached' });
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'רק שולחן, בלי אוכל');
  await u.btn('סועד אחד יותר').click();
  await u.btn('רק שולחן, בלי אוכל').click();
  await sheet.getByText('₪150').waitFor();
  await page.waitForTimeout(700);
  await u.btn('Google Pay').dblclick();
  await u.title('השולחן שמור');
  await u.live.getByText('הדמיה: לא חויבתם ולא נשמר אמצעי תשלום.').waitFor();
  assert.equal(await u.btn('שלחו למטבח').count(), 0);
  await u.shot('table-only-confirm');
  await u.btn('למסך הראשי').click();
  await u.live.getByRole('heading', { name: 'השולחן שלכם' }).waitFor();
  await u.settle();
  assert.equal(await u.btn('שלחו למטבח').count(), 0);
  await page.reload();
  await u.live.getByText('רמת אביב · 3 סועדים · שמור בטלפון הזה').waitFor();
  const saved = await page.evaluate(() => JSON.parse(localStorage['grand-table:order:demo']));
  assert.deepEqual([saved.cart, saved.sentAt, saved.sendId], [{}, null, null]);
  await u.btn('פרטים ושינוי השולחן').click();
  await u.title('השולחן שמור');
  await u.btn('ביטול השולחן').click();
  await u.live.getByText('לבטל את השולחן? זה בחינם.').waitFor();
  await u.btn('כן, לבטל').click();
  await u.btn('בואו נתחיל').waitFor();
});

await test('רק שולחן: שינוי סועדים מעדכן פיקדון, והוספת אוכל מבטלת אותו', async (page) => {
  const { u } = await tableOnly(page);
  await u.btn('Apple Pay').click();
  await u.title('השולחן שמור');
  await u.btn('הוספת אוכל מראש').click();
  await u.title('מה תרצו להזמין?');
  await u.live.getByRole('button', { name: 'חזרה', exact: true }).click();
  await u.title('שינוי השולחן');
  await u.btn('שינוי סועדים').click();
  await u.title('מתי מגיעים?');
  assert.equal(await u.btn('רק שולחן, בלי אוכל').count(), 0);
  await u.btn('סועד אחד יותר').click();
  await u.btn('להמשך').click();
  await u.title('שינוי השולחן');
  await u.live.getByText('נחייב ₪150').waitFor();
  await u.btn('שמירת השינויים').click();
  await u.title('השולחן שמור');
  await u.live.getByText('נחייב ₪150').waitFor();
  await u.btn('למסך הראשי').click();
  // מהכרטיס ישר לתפריט
  await u.btn('הוספת אוכל מראש').click();
  await u.title('מה תרצו להזמין?');
  await u.add('גרנד רול');
  await u.btn('לסיכום').click();
  await u.title('שינוי ההזמנה');
  await u.live.getByText('הוספתם אוכל, אז על השולחן כבר לא נחייב.').waitFor();
  await u.btn('שמירת השינויים').click();
  await u.title('ההזמנה שמורה');
  assert.equal(await u.live.getByText('ביטול בחינם').count(), 0);
  await page.waitForTimeout(700);
  await u.send();
  await u.title('המטבח קיבל את ההזמנה');
});

await test('רק שולחן: מנות שנבחרו קודם לא נכנסות, ונשארות אם מוותרים', async (page) => {
  const u = ui(page);
  u.url = `${URL_}?demo=1`;
  await u.toDishes();
  await u.add('גרנד רול');
  await u.live.getByRole('button', { name: 'חזרה', exact: true }).click();
  await u.title('מתי מגיעים?');
  await u.btn('רק שולחן, בלי אוכל').click();
  await u.live.getByText('המנות שבחרתם לא ייכנסו להזמנה.').waitFor();
  await page.waitForTimeout(700);
  await page.keyboard.press('Escape');
  await u.btn('להמשך').click();
  await u.title('מה תרצו להזמין?');
  await u.live.getByText('מנה אחת · ₪86').waitFor();
  await u.live.getByRole('button', { name: 'חזרה', exact: true }).click();
  await u.title('מתי מגיעים?');
  await u.btn('רק שולחן, בלי אוכל').click();
  await page.waitForTimeout(700);
  await u.btn('Apple Pay').click();
  await u.title('השולחן שמור');
  await u.live.getByText('שולחן בלי הזמנה מראש.').waitFor();
  assert.equal(await u.live.getByText('גרנד רול').count(), 0);
});

await test('רק שולחן: אחרי המועד לביטול כתוב שיש חיוב, ובשולחן אין', async (page) => {
  const { u } = await tableOnly(page);
  await u.btn('Apple Pay').click();
  await u.title('השולחן שמור');
  await u.btn('למסך הראשי').click();
  await u.live.getByRole('heading', { name: 'השולחן שלכם' }).waitFor();
  // מחר ב-13:00. התאריך התחלף, ולכן האתר נטען מחדש לבד
  await Promise.all([page.waitForEvent('load'), page.evaluate(() => window.jump(27 * 36e5)).catch(() => {})]);
  await page.goto(`${URL_}?demo=1`);
  await u.btn('פרטים ושינוי השולחן').click();
  await u.btn('ביטול השולחן').click();
  await u.live.getByText('ביטול עכשיו עולה ₪100').waitFor();
  await page.goto(`${URL_}?demo=1&table=12`);
  await u.title('הגעתם לשולחן 12');
  await u.live.getByText('השולחן שלכם, ואין חיוב.').waitFor();
  assert.equal(await u.btn('שלחו למטבח').count(), 0);
  await u.btn('הוספת אוכל מראש').waitFor();
}, { at: '10:00' });

await test('רק שולחן: לא מופיע במבחן, וחסום עד שיש תאריך ושעה', async (page) => {
  const u = ui(page);
  u.url = `${URL_}?test=1`;
  await u.toTable();
  assert.equal(await u.btn('רק שולחן, בלי אוכל').count(), 0);
  u.url = URL_;
  await u.toTable();
  assert.equal(await u.btn('רק שולחן, בלי אוכל').getAttribute('aria-disabled'), 'true');
});

for (const wallet of ['Apple Pay', 'Google Pay']) {
  await test(`ארנק בהדמיה: ${wallet} שולח בלי שירות תשלום, וההדמיה כתובה לפני ואחרי`, async (page) => {
    const outside = [];
    page.on('request', (r) => { if (/pay\.google|apple\.com|stripe|payment/i.test(new URL(r.url()).host)) outside.push(r.url()); });
    await page.addInitScript(() => { window.paid = 0; for (const name of ['PaymentRequest', 'ApplePaySession']) window[name] = class { constructor() { window.paid += 1; } }; });
    const u = ui(page);
    u.url = `${URL_}?demo=1`;
    await u.toDishes();
    await u.add('גרנד רול');
    await u.toSummary();
    await u.btn('אישור הזמנה').click();
    await u.title('השולחן שמור');
    await page.waitForTimeout(700);
    await u.btn('שלחו למטבח').click();
    await u.live.getByRole('dialog').getByText('הדמיה: לא תחויבו ולא יישמר אמצעי תשלום.').waitFor();
    await page.waitForTimeout(700);
    const [apple, google] = [await u.btn('Apple Pay').boundingBox(), await u.btn('Google Pay').boundingBox()];
    assert.deepEqual([apple.width, apple.height], [google.width, google.height], 'שני הכפתורים באותו גודל');
    assert.ok(apple.height >= 44 && google.y - apple.y - apple.height >= 8);
    await u.btn(wallet).dblclick();
    await u.title('המטבח קיבל את ההזמנה');
    await u.live.getByText('הדמיה: לא חויבתם ולא נשמר אמצעי תשלום.').waitFor();
    assert.equal(await page.evaluate(() => window.paid), 0);
    assert.deepEqual(outside, []);
    assert.doesNotMatch(await page.evaluate(() => JSON.stringify(localStorage)), /apple|google/i);
  });
}

await test('הזמנה גדולה: עד ארבע מנות לסועד, בלי שתייה', async (page) => {
  const u = ui(page);
  await u.toDishes();
  await u.add('גרנד רול');
  await u.toSummary();
  for (let i = 0; i < 8; i++) await u.btn('להוסיף עוד גרנד רול').click();
  await u.live.getByText('בחרתם 9 מנות ל-2 סועדים').waitFor();
  assert.equal(await u.btn('עד 8 מנות מראש').isDisabled(), true);
  await u.btn('להפחית גרנד רול').click();
  assert.equal(await u.btn('אישור הזמנה').isEnabled(), true);
});

await test('עסקיות: הכרטיס נפתח משעת צהריים, מוביל ישר לעסקיות ונסגר בערב', async (page) => {
  const u = ui(page);
  await u.toTable();
  await u.live.getByRole('radio', { name: /^ראשון|^שני|^שלישי|^רביעי|^חמישי/ }).first().click();
  await u.live.locator('.slots__slot:enabled').first().click();
  await u.live.locator('.lunch').waitFor();
  await u.pick(/^21:30/);
  await u.live.locator('.lunch').waitFor({ state: 'detached' });
  await u.live.locator('.slots__slot:enabled').first().click();
  await u.btn('לכל 5 העסקיות').click();
  await u.title('מה תרצו להזמין?');
  assert.equal(await u.live.locator('.tabs [aria-current="true"]').innerText(), 'עסקיות');
  const y = await u.live.locator('[data-category="business"] h2').evaluate((e) => e.getBoundingClientRect().top);
  assert.ok(y > 60 && y < 300, String(y));
});

await test('חריף: הסימן מלווה את המנה, וקורא מסך שומע חריף', async (page) => {
  const u = ui(page);
  await u.toDishes();
  const marks = u.live.getByRole('img', { name: 'חריף' });
  assert.equal(await marks.count(), 3);
  await u.live.getByRole('heading', { level: 3, name: 'ספייסי סלמון חריף' }).waitFor();
  await u.add('ספייסי סלמון');
  await u.toSummary();
  assert.equal(await marks.count(), 1);
  await u.btn('אישור הזמנה').click();
  await u.title('השולחן שמור');
  assert.equal(await u.live.locator('.bon').getByRole('img', { name: 'חריף' }).count(), 1);
});

await test('צילום מנה: רק להמבורגר, והוא פותח את העסקיות והעיקריות', async (page) => {
  const u = ui(page);
  await u.toTable();
  await u.live.getByRole('radio', { name: /^ראשון|^שני|^שלישי|^רביעי|^חמישי/ }).first().click();
  await u.live.locator('.slots__slot:enabled').first().click();
  await u.btn('להמשך').click();
  await u.title('מה תרצו להזמין?');
  const lead = await u.live.locator('.dish:has(.dish__photo) h3').allInnerTexts();
  assert.deepEqual(lead, ['עסקית המבורגר 250 גרם', 'המבורגר 250 גרם']);
  for (const c of ['business', 'mains']) assert.equal(await u.live.locator(`[data-category="${c}"] li`).first().locator('img').count(), 1);
});

await test('טוקנים: אין צבע או מידה כתובים ישירות ברכיב', async () => {
  const bad = [];
  for (const dir of ['src/components', 'src/screens']) {
    for (const f of readdirSync(dir)) {
      readFileSync(`${dir}/${f}`, 'utf8').split('\n').forEach((line, i) => {
        if (/#[0-9a-f]{3,8}\b/i.test(line) || (f.endsWith('.css') && /\d+px/.test(line) && !line.startsWith('@media'))) bad.push(`${f}:${i + 1}`);
      });
    }
  }
  assert.deepEqual(bad, []);
});

await browser.close();
await server.close();
console.log(failed ? `${failed} נכשלו` : 'הכול עבר');
process.exit(failed ? 1 : 0);
