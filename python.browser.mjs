import assert from "node:assert/strict";
import http from "node:http";
import next from "next";
import { chromium } from "playwright";

const externalUrl = process.env.AXIOME_BROWSER_URL;
const app = externalUrl ? null : next({ dev: false, hostname: "127.0.0.1" });
await app?.prepare();
const server = app && http.createServer(app.getRequestHandler());
if (server) await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const url = externalUrl || `http://127.0.0.1:${server.address().port}`;
let browser;

try {
  browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.setDefaultTimeout(7500);
  const pageErrors = [];
  const unexpectedRequests = [];
  const pageOrigin = new URL(url).origin;
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("request", (request) => {
    if (!request.url().startsWith("blob:") &&
        new URL(request.url()).origin !== pageOrigin &&
        !request.url().startsWith("https://cdn.jsdelivr.net/pyodide/v0.29.3/full/")) {
      unexpectedRequests.push(request.url());
    }
  });
  await page.goto(url);
  await page.locator("nav").getByText("Mes cours", { exact: true }).click();
  await page.getByLabel("Choisir un atelier").selectOption("1");
  await page.getByRole("button", { name: "Exercice Python", exact: true }).click();
  const scope = page.getByRole("region", { name: "Exercice Python" });
  const editor = scope.getByLabel("Code Python");
  const verify = scope.getByRole("button", { name: "Vérifier le code", exact: true });
  assert.equal(await scope.locator("iframe").getAttribute("sandbox"), "allow-scripts");

  async function waitForStatus(text) {
    const outcome = scope.getByText(text, { exact: true }).or(
      scope.getByText(/Python n’a pas pu démarrer|Le moteur Python a renvoyé un résultat illisible/),
    );
    await outcome.waitFor({ timeout: 67_000 });
    assert.equal(await outcome.textContent(), text);
  }

  await editor.fill("import js\nassert not hasattr(js, 'localStorage')\n\ndef calculer(quantites, prix):\n    print('Calcul du panier')\n    return sum(a * b for a, b in zip(quantites, prix))");
  await scope.getByRole("button", { name: "Exécuter le code", exact: true }).click();
  await waitForStatus("Exécution terminée.");
  await scope.getByText("Calcul du panier", { exact: true }).waitFor();
  assert.equal(await scope.locator("li").count(), 1);
  await verify.click();
  await waitForStatus("3 cas réussis sur 3.");

  await editor.fill("import numpy as np\n\ndef calculer(quantites, prix):\n    return np.dot(quantites, prix) + 1e-8");
  await verify.click();
  await waitForStatus("3 cas réussis sur 3.");

  await editor.fill("def calculer(quantites, prix):\n    return quantites * prix");
  await verify.click();
  await waitForStatus("0 cas réussis sur 3.");
  await scope.getByText(/La fonction renvoie un vecteur de longueur 2/).waitFor();

  await editor.fill("def calculer(quantites, prix)\n    return 0");
  await verify.click();
  await waitForStatus("Une erreur s’est produite dans le code.");
  await scope.getByText(/SyntaxError/).waitFor();

  await editor.fill("def calculer(quantites, prix):\n    while True:\n        pass");
  await verify.click();
  await waitForStatus("Calcul en cours…");
  await scope.getByRole("button", { name: "Arrêter", exact: true }).click();
  await waitForStatus("Exécution arrêtée.");
  await verify.click();
  await waitForStatus("Calcul arrêté après 5 secondes. Vérifie que tes boucles se terminent.");
  await scope.getByRole("button", { name: "Réinitialiser le code", exact: true }).click();
  assert.match(await editor.inputValue(), /return None/);

  const solutions = {
    0: "def calculer(w, c):\n    return np.sqrt(w @ c @ w)",
    2: "def calculer(a, b):\n    return np.mean((a - np.mean(a)) * (b - np.mean(b)))",
    3: "def calculer(valeurs):\n    return valeurs[valeurs > 0]",
    4: "def calculer(pas):\n    return np.cumsum(pas, axis=0)",
    5: "def calculer(volatilites):\n    inverses = 1 / volatilites\n    return inverses / inverses.sum()",
    6: "def calculer(covariance):\n    poids = np.linalg.solve(covariance, np.ones(len(covariance)))\n    return poids / poids.sum()",
  };
  for (const [option, solution] of Object.entries(solutions)) {
    await page.getByLabel("Choisir un atelier").selectOption(option);
    await editor.fill(`import numpy as np\n\n${solution}`);
    await verify.click();
    await waitForStatus("3 cas réussis sur 3.");
  }
  await page.getByLabel("Choisir un atelier").selectOption("1");
  await page.getByRole("button", { name: /Leçon complète/ }).click();
  await verify.click();
  await waitForStatus("0 cas réussis sur 3.");
  await scope.getByText(/Ajoute une instruction return/).first().waitFor();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await editor.focus();
  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => document.activeElement?.textContent?.trim()), "Exécuter le code");
  await page.keyboard.press("Enter");
  await waitForStatus("Exécution terminée.");
  assert.equal(await page.evaluate(() => document.body.scrollWidth), 390);
  assert.deepEqual(unexpectedRequests, []);
  assert.deepEqual(pageErrors, []);
  console.log("Exercices Python vérifiés sur ordinateur et mobile.");
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await browser?.close();
  server?.close();
  await app?.close();
}
