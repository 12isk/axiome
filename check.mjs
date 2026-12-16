import { chromium } from "playwright";
import next from "next";
import http from "node:http";
import assert from "node:assert/strict";
const app = next({ dev: false });
await app.prepare();
const server = http
  .createServer(app.getRequestHandler())
  .listen(3987, "127.0.0.1");
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  p.setDefaultTimeout(4500);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("http://127.0.0.1:3987", { waitUntil: "networkidle" });
  await p.screenshot({ path: "desktop.png" });
  const guide = p.locator("dialog.guide");
  const advance = () => guide.getByText("Suivant", { exact: true }).click();
  await p.locator(".guideButton").click();
  await advance();
  await guide.locator("input").fill("10");
  await advance();
  assert.match(await guide.innerText(), /50 %/);
  await guide.screenshot({ path: "tour.png" });
  await advance();
  await guide.getByLabel("Réponse du guide").fill("2/5");
  await guide.getByRole("button", { name: "Vérifier" }).click();
  await guide.getByText(/Exact/).waitFor();
  await advance();
  await advance();
  await guide.getByRole("button", { name: "Terminer" }).click();
  assert.equal(await guide.isVisible(), false);
  async function checkFigure() {
    const graph = p.locator(".practice .conceptPlot svg");
    assert.equal(await graph.count(), 1);
    assert(
      !/NaN|undefined|Infinity/.test(
        await graph.evaluate((el) => el.outerHTML),
      ),
    );
    assert.equal(
      await p.evaluate(() => document.body.scrollWidth),
      p.viewportSize().width,
    );
  }
  assert(await p.locator("html.lenis").count());
  await p.locator(".practice input").press("ArrowRight");
  await p.getByText("Appliquer en finance").click();
  assert.match(await p.locator(".paper > output").innerText(), /86,64/);
  await p.getByText("Essayer sans aide").click();
  await p.getByLabel("Réponse à l’atelier").fill("40");
  await p.getByRole("button", { name: "Vérifier", exact: true }).click();
  await p.getByText(/Exact\. 30/).waitFor();
  await p.locator("nav").getByText("Mes cours").click();
  await p.waitForTimeout(600);
  await p.screenshot({ path: "cours.png" });
  for (let i = 0; i < 7; i++) {
    await p.getByLabel("Choisir un atelier").selectOption(String(i));
    await checkFigure();
    await p.locator(".phases button").nth(1).click();
    await checkFigure();
    assert(!/NaN|undefined/.test(await p.locator(".course").innerText()));
  }
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.locator("html.lenis").waitFor({ state: "detached" });
  await p.reload({ waitUntil: "networkidle" });
  assert.match(await p.locator(".result").innerText(), /68,27/);
  await p.getByTitle("Favori", { exact: true }).click();
  await p.reload({ waitUntil: "networkidle" });
  assert.equal(
    await p
      .getByTitle("Favori", { exact: true })
      .locator("svg")
      .getAttribute("fill"),
    "currentColor",
  );
  await p.locator(".tabs button").last().click();
  for (const x of ["2", "0", "50%"]) {
    await p.getByPlaceholder("Ta réponse").fill(x);
    await p.getByRole("button", { name: "Vérifier", exact: true }).click();
    await p.getByText("Continuer", { exact: true }).click();
  }
  await p.getByText("Maîtrise vérifiée.", { exact: true }).waitFor();
  await p.locator("nav").getByText("Explorer").click();
  await p.locator(".allLessons summary").click();
  await p.locator(".allLessons .entry").nth(1).click();
  await p.setViewportSize({ width: 390, height: 844 });
  await p.locator(".guideButton").click();
  await advance();
  await p.keyboard.press("Escape");
  await guide.waitFor({ state: "hidden" });
  await p.screenshot({ path: "phone.png" });
  for (let i = 0; i < 7; i++) {
    await p.getByTitle("Menu", { exact: true }).click();
    await p.locator("nav").getByText("Explorer").click();
    await p.locator(".allLessons summary").click();
    await p.locator(".allLessons .entry").nth(i).click();
    await checkFigure();
    await p.locator(".phases button").nth(1).click();
    await checkFigure();
  }
  assert.equal(await p.evaluate(() => document.body.scrollWidth), 390);
  await p.getByTitle("Menu", { exact: true }).click();
  await p.locator("nav").getByText("Laboratoires").click();
  await p.getByRole("button", { name: "Comparer", exact: true }).click();
  assert.equal(await p.locator(".graph").count(), 2);
  assert.deepEqual(errors, []);
  console.log("OK");
} catch (e) {
  console.error(e);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
  await app.close();
}
