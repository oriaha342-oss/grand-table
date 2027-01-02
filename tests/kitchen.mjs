// טלפונים ומסך מטבח בדפדפנים נפרדים, מול אמולטור Firestore עם firestore.rules, בפורט 8080
// SITE=כתובת בודק את האתר החי, בחדר נפרד
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium, devices } from 'playwright-core';
import { preview } from 'vite';

const server = process.env.SITE ? null : await preview({ preview: { port: 4190 }, build: { outDir: 'dist-kitchen' } });
const SITE = process.env.SITE ?? 'http://localhost:4190/';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, channel: process.env.CHROMIUM ? undefined : 'chrome' });
const SHOTS = 'tests/shots';
mkdirSync(SHOTS, { recursive: true });
let failed = 0;

async function test(name, fn) {
  const room = `t-${Math.random().toString(36).slice(2, 10)}`;
  const contexts = [];
  const errors = [];
  const open = async (query, options, context) => {
    context ??= await browser.newContext(options);
    if (!contexts.includes(context)) contexts.push(context);
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`${SITE}?${query}${query.includes('room=') ? '' : `&room=${room}`}`);
    return page;
  };
  const phone = async (query = 'demo=1', context) => {
    const page = await open(query, { ...devices['iPhone 13'], defaultBrowserType: undefined, reducedMotion: 'reduce' }, context);
    const btn = (label) => page.locator('main:not([inert])').getByRole('button', { name: label, exact: true });
    const pick = (label) => page.locator('main:not([inert])').getByRole('radio', { name: label }).click();
    const title = (text) => page.locator('main:not([inert])').getByRole('heading', { level: 1, name: text, exact: true }).waitFor();
    return {
      page, btn, title,
      async order(dish, note) {
        await btn('בואו נתחיל').click();
        await pick(/רמת אביב/);
        await btn('להמשך').click();
        await pick(/^מחר/);
        await pick(/^18:00/);
        await btn('להמשך').click();
        await btn(`להוסיף ${dish}`).click();
        await btn('לסיכום').click();
        if (note) await page.getByLabel(/הערה למטבח/).fill(note);
        await btn('אישור הזמנה').click();
        await title('השולחן שמור');
      },
      async send() {
        await page.waitForTimeout(700);
        await btn('שלחו למטבח').click();
        if (query.includes('test=1') || query.includes('table=12')) return;
        await page.waitForTimeout(700);
        await btn('Apple Pay').click();
      },
    };
  };
  const kitchen = async (query = 'kitchen=1') => {
    const page = await open(query, { viewport: { width: 1280, height: 800 } });
    await page.getByText('מחובר, הזמנות נכנסות לבד').waitFor();
    return page;
  };
  try {
    await fn({ phone, kitchen });
    assert.deepEqual(errors, []);
    console.log(`✓ ${name}`);
  } catch (e) {
    failed++;
    console.log(`✗ ${name}\n  ${e.message.split('\n').slice(0, 8).join('\n  ')}`);
    for (const [i, c] of contexts.entries()) await c.pages()[0].screenshot({ path: `${SHOTS}/KFAIL-${failed}-${i}.png` }).catch(() => {});
  }
  for (const c of contexts) await c.close();
}

await Promise.all([
  test('הזמנה מגיעה, והטלפון עוקב אחרי המטבח', async ({ phone, kitchen }) => {
    const k = await kitchen();
    await k.getByText('מחכים להזמנה הראשונה').waitFor();
    await k.waitForTimeout(500);
    await k.screenshot({ path: `${SHOTS}/kitchen-empty.png` });
    const a = await phone();
    await a.order('גרנד רול', 'בלי בצל 050-1234567');
    await a.send();
    await a.title('המטבח קיבל את ההזמנה');
    const ticket = k.getByRole('article');
    const text = await ticket.innerText();
    assert.match(text, /גרנד רול/);
    assert.match(text, /בלי בצל/);
    assert.doesNotMatch(text, /1234567/);
    assert.match(text, /עוד לא הגיעו/);
    const number = text.match(/GT-\d{4}/)[0];
    assert.match(await a.page.locator('.bon').last().innerText(), new RegExp(number));
    const b = await phone('test=1');
    await b.order('מאקי סלמון');
    await b.send();
    await b.title('המטבח קיבל את ההזמנה');
    assert.equal(await ticket.count(), 2);
    await k.getByRole('button', { name: `להתחיל להכין, הזמנה ${number}` }).click();
    await a.title('המטבח מכין');
    await b.title('המטבח קיבל את ההזמנה');
    assert.equal(await a.btn('ביטול השליחה').count(), 0);
    await k.screenshot({ path: `${SHOTS}/kitchen-two.png` });
    await a.page.screenshot({ path: `${SHOTS}/kitchen-phone.png` });
    await a.btn('חזרה למסך הראשי').click();
    await a.page.locator('.upcoming').getByText('המטבח מכין').waitFor();
    await k.getByRole('button', { name: `מוכן להגשה, הזמנה ${number}` }).click();
    await a.page.locator('.upcoming').getByText('מוכן להגשה בשולחן 12').waitFor();
    await a.page.reload();
    await a.page.locator('.upcoming').getByText('מוכן להגשה בשולחן 12').waitFor();
    await k.getByRole('button', { name: `הוגש, הזמנה ${number}` }).click();
    await k.waitForFunction(() => document.querySelectorAll('article').length === 1);
    await k.getByRole('button', { name: 'ניקוי המסך' }).click();
    await k.getByRole('button', { name: 'החזרת ההזמנות שנוקו' }).click();
    await ticket.waitFor();
  }),
  test('ביטול, שליחה מחדש, והמטבח שהקדים את הביטול', async ({ phone, kitchen }) => {
    const k = await kitchen();
    const a = await phone();
    await a.order('גרנד רול');
    await a.send();
    await a.title('המטבח קיבל את ההזמנה');
    await a.btn('ביטול השליחה').click();
    await a.title('ההזמנה שמורה');
    await k.getByText('בוטלה על ידי האורחים').waitFor();
    await k.screenshot({ path: `${SHOTS}/kitchen-cancelled.png` });
    await k.getByRole('button', { name: 'הסרה מהמסך' }).click();
    await a.send();
    await a.title('המטבח קיבל את ההזמנה');
    assert.equal(await k.getByRole('article').count(), 1);
    await k.getByRole('button', { name: /להתחיל להכין/ }).click();
    await a.title('המטבח מכין');
  }),
  test('מסך המטבח סגור: הטלפון לא טוען שהתקבלה, ומציע הדמיה', async ({ phone, kitchen }) => {
    const a = await phone();
    await a.order('גרנד רול');
    await a.send();
    await a.title('ההזמנה נשלחה');
    await a.btn('להמשיך בהדמיה, בלי מטבח').click();
    await a.title('המטבח קיבל את ההזמנה');
    await a.page.getByText(/הדמיה: אין מסך מטבח מחובר/).waitFor();
    await a.title('המטבח מכין');
    // מטבח שנפתח אחר כך רואה את ההזמנה, והמצב האמיתי גובר על ההדמיה
    const k = await kitchen();
    await k.getByRole('article').waitFor();
    await a.title('המטבח קיבל את ההזמנה');
    assert.equal(await a.page.getByText(/אין מסך מטבח מחובר/).count(), 0);
  }),
  test('בלי אינטרנט: לא נטען שהגיעה, והיא יוצאת כשהחיבור חוזר', async ({ phone, kitchen }) => {
    const k = await kitchen();
    const a = await phone();
    await a.order('גרנד רול');
    await a.page.waitForTimeout(700);
    await a.page.context().setOffline(true);
    await a.send();
    await a.title('ההזמנה עוד לא הגיעה למטבח');
    await a.page.screenshot({ path: `${SHOTS}/kitchen-offline.png` });
    assert.equal(await k.getByRole('article').count(), 0);
    await a.btn('חזרה למסך הראשי').click();
    await a.page.locator('.upcoming').getByText('ההזמנה עוד לא הגיעה למטבח').waitFor();
    await a.page.context().setOffline(false);
    await k.getByRole('article').waitFor({ timeout: 40000 });
    await a.page.locator('.upcoming').getByText('המטבח קיבל את ההזמנה').waitFor();
    assert.equal(await k.getByRole('article').count(), 1);
  }),
  test('קישור בהערה נעצר בטלפון ובמטבח, והאורח יודע', async ({ phone, kitchen }) => {
    const k = await kitchen();
    const a = await phone();
    await a.order('גרנד רול', 'בלי בצל https://upload.wikimedia.org/a/Clown_Show.jpg תודה');
    assert.doesNotMatch(await a.page.locator('.bon').last().innerText(), /wikimedia|https/);
    await a.send();
    await a.title('המטבח קיבל את ההזמנה');
    const text = await k.getByRole('article').innerText();
    assert.match(text, /הערה: בלי בצל תודה/);
    assert.doesNotMatch(text, /wikimedia|https|jpg/);
  }),
  test('חדר פרטי: הקוד מוביל אליו, והזמנה מחדר אחר לא נכנסת', async ({ phone, kitchen }) => {
    const id = () => `t-${Math.random().toString(36).slice(2, 10)}`;
    const [mine, other] = [id(), id()];
    const k = await kitchen(`kitchen=1&room=${mine}`);
    const o = await kitchen(`kitchen=1&room=${other}`);
    const img = await k.locator('.kitchen__code img').getAttribute('src');
    writeFileSync(`${SHOTS}/qr.png`, Buffer.from(img.split(',')[1], 'base64'));
    writeFileSync(`${SHOTS}/qr.txt`, mine);
    const a = await phone(`demo=1&room=${other}`);
    await a.order('גרנד רול');
    await a.send();
    await a.title('המטבח קיבל את ההזמנה');
    await o.getByRole('article').waitFor();
    // אותו טלפון פותח את החדר השני: ההזמנה הקודמת לא עוברת איתו
    const b = await phone(`demo=1&room=${mine}`, a.page.context());
    await b.page.waitForTimeout(4000);
    assert.equal(await b.page.locator('.upcoming').count(), 0);
    assert.equal(await k.getByRole('article').count(), 0);
    await b.order('מאקי סלמון');
    await b.send();
    await k.getByRole('article').waitFor();
    assert.match(await k.getByRole('article').innerText(), /מאקי סלמון/);
    assert.equal(await o.getByRole('article').count(), 1);
  }),
]);

await browser.close();
await server?.close();
console.log(failed ? `${failed} נכשלו` : 'הכול עבר');
process.exit(failed ? 1 : 0);
