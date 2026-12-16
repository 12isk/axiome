import { chromium } from "playwright";
import next from "next";
import http from "node:http";
import assert from "node:assert/strict";
import { lessons, groups } from "./app/curriculum/index.mjs";
const app = next({ dev: false });
await app.prepare();
const server = http
  .createServer(app.getRequestHandler())
  .listen(3989, "127.0.0.1");
const browser = await chromium.launch({ channel: "chrome" });
const issues = [];
try {
  for (const width of [1440, 390]) {
    const p = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 980 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(4000);
    p.on("pageerror", (e) => issues.push([width, e.message]));
    await p.goto("http://127.0.0.1:3989", { waitUntil: "networkidle" });
    const click = async (selector) =>
      p.evaluate((s) => {
        const el = document.querySelector(s);
        if (!el)
          throw Error(
            "Missing " + s + " on " + document.querySelector("h1")?.textContent,
          );
        el.click();
      }, selector);
    async function check(name) {
      const errors = await p.evaluate(() => {
        const e = [];
        if (document.body.scrollWidth > innerWidth + 1)
          e.push("overflow " + document.body.scrollWidth);
        if (!document.querySelector("h1")) e.push("no heading");
        if (
          /NaN|undefined|Infinity|\bnull\b|\[object Object\]/.test(
            document.querySelector("main").innerText,
          )
        )
          e.push("invalid value");
        if (document.querySelector(".katex-error")) e.push("formula");
        if (
          [...document.querySelectorAll(".practice svg")].some((s) =>
            /NaN|undefined|Infinity/.test(s.outerHTML),
          )
        )
          e.push("graph");
        if (
          [
            ...document.querySelectorAll(
              ".wrap h1,.wrap h2,.wrap p,.wrap h3,.wrap button,.guide[open]",
            ),
          ].some((s) => s.clientWidth && s.scrollWidth > s.clientWidth + 3)
        )
          e.push(
            "text overflow " +
              [
                ...document.querySelectorAll(
                  ".wrap h1,.wrap h2,.wrap p,.wrap h3,.wrap button,.guide[open]",
                ),
              ]
                .find((s) => s.clientWidth && s.scrollWidth > s.clientWidth + 3)
                ?.innerText.slice(0, 55),
          );
        return e;
      });
      if (errors.length) issues.push([width, name, errors]);
    }
    async function nav(i) {
      if (width < 960) await click("header button");
      await click("nav>div:nth-child(" + (i + 2) + ")>button");
    }
    await click('[title="Favori"]');
    await click('[title="Ajouter une note"]');
    await p.locator(".drawer textarea").fill("Exemple de note");
    await click(".drawer button");
    await click(".tabs button:nth-child(3)");
    await p.getByPlaceholder("Ta réponse").fill("999");
    await click("form .black");
    await check("test incorrect");
    for (let n = 0; n < 11; n++) {
      await nav(n);
      await check("navigation " + n);
      if (n === 4) {
        await p.locator(".simOutput").waitFor();
        await click(".case .mixChoices button:nth-child(2)");
        await click("#minimum .mixChoices button:nth-child(3)");
        assert.match(
          await p.locator(".riskSummary output").innerText(),
          /9,08/,
        );
        await check("cas financiers");
        await p
          .locator("#minimum")
          .screenshot({ path: "portfolio" + width + ".png" });
        await click("#minimum summary");
        await check("table");
      }
      if (n === 1) {
        assert.equal(await p.locator(".domainIndex button").count(), 17);
        await p.screenshot({ path: "explorer" + width + ".png" });
        for (let d = 1; d <= 17; d++) {
          await click(".domainIndex button:nth-child(" + d + ")");
          assert.equal(
            await p.locator(".wrap .entry").count(),
            groups[d].length,
          );
          await check("domaine " + d);
          await click(".shelf button");
        }
      }
      if (n === 5) {
        await click(".domainGroup .chip");
        await check("diagnostic");
      }
      if (n === 6) {
        await p
          .locator(".domainGroup details")
          .evaluateAll((ds) => ds.forEach((d) => (d.open = true)));
        await check("références");
      }
      if (n === 10) {
        await click(".readingOption input");
        await check("simplifiée");
        await click(".readingOption input");
      }
    }
    await click("header .search");
    await check("recherche");
    for (let i = 0; i < lessons.length; i++) {
      await nav(1);
      await click(".allLessons summary");
      await click(".allLessons button:nth-of-type(" + (i + 1) + ")");
      assert.equal(await p.locator("h1").innerText(), lessons[i][0]);
      await p.locator('.basicNote summary,.conceptPlot summary,.notation summary').evaluateAll(ds=>ds.forEach(d=>d.click()))
      await check("leçon " + i);
      assert.equal(await p.locator(".conceptPlot > svg").count(), 1);
      if ([14, 18, 47].includes(i))
        await p.screenshot({ path: "lesson" + i + "-" + width + ".png" });
      await click(".phases button:nth-child(2)");
      await check("finance " + i);
      await click(".phases button:nth-child(3)");
      await check("exercice " + i);
      await click(".tabs button:nth-child(2)");
      await check("révision " + i);
      await click(".tabs button:nth-child(3)");
      await check("test " + i);
      if(width===1440){
        for(const q of lessons[i][9]){
          await p.locator('input[name=answer]').fill(String(q[1]).replace('.',',')+(q[4]==='%'?' %':''))
          await click('form .black')
          assert.match(await p.locator('article [role=status]').innerText(),/Réponse correcte/,String(i))
          await click('article > button.black')
        }
        assert.match(await p.locator('article').innerText(),/Maîtrise vérifiée/)
      }
    }
    console.log("Contrôle terminé", width, issues.length);
    await p.close();
  }
  console.log(JSON.stringify(issues.slice(0, 16)));
  assert.equal(issues.length, 0);
  console.log("AUDIT OK");
} catch (e) {
  console.error(e);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
  await app.close();
}
