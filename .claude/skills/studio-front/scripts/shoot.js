// Screenshot a page at several scroll positions, desktop and mobile.
// Usage: copy into the project, edit URL / OUT, then
//   playwright-cli -s=<project> run-code --filename=shoot.js
async page => {
  const URL = 'http://localhost:3000/';
  const OUT = 'screenshots';               // relative to the cwd playwright-cli runs in
  const SIZES = [['desktop', 1440, 900], ['mobile', 390, 844]];
  const STOPS = 10;                        // evenly spaced positions from top to bottom
  const SETTLE = 1800;                     // ms for Lenis / scrubbed animation to settle
  const log = [];
  for (const [name, w, h] of SIZES) {
    await page.goto('about:blank');        // drop restored scroll position
    await page.setViewportSize({ width: w, height: h });
    await page.goto(URL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2500);       // fonts, models, intro animation
    const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (let i = 0; i < STOPS; i++) {
      const y = Math.round((max * i) / (STOPS - 1));
      await page.evaluate(y => window.scrollTo(0, y), y);
      await page.waitForTimeout(SETTLE);
      const actual = await page.evaluate(() => Math.round(scrollY));
      const file = `${OUT}/${name}-${String(i).padStart(2, '0')}.png`;
      await page.screenshot({ path: file });
      log.push(`${file} target=${y} actual=${actual}`);
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    if (overflow) log.push(`WARNING ${name}: horizontal overflow`);
  }
  return log.join('\n');
}
