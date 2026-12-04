// Déclencheur des mises en service (Worker Cloudflare) : plan des crons ↔ wrangler.toml, appel
// workflow_dispatch, essais.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PLAN, lancerWorkflow, modePour, type Config } from "./lancer";

const ici = path.dirname(fileURLToPath(import.meta.url));
const env: Config = { GITHUB_TOKEN: "jeton-de-test", DEPOT: "scrutoir-app/scrutoir", WORKFLOW: "activer-programme.yml", PROGRAMME: "villepin-2027", ANNEE: "2026" };

test("déclencheur : les crons de wrangler.toml sont exactement ceux du plan", () => {
  const toml = fs.readFileSync(path.join(ici, "../wrangler.toml"), "utf8");
  const crons = JSON.parse(toml.match(/^crons\s*=\s*(\[.*\])\s*$/m)![1]) as string[];
  assert.deepEqual([...crons].sort(), Object.keys(PLAN).sort());
  assert.ok(crons.length <= 5, "offre gratuite Cloudflare : 5 crons par compte");
});

test("déclencheur : 7 h 25 et 7 h 40 à Paris le 11/12/2026, à blanc la veille à 18 h 07", () => {
  const paris = (cron: string) => {
    const [m, h, j, mo] = cron.split(" ").map(Number);
    return new Date(Date.UTC(2026, mo - 1, j, h, m)).toLocaleString("fr-FR", { timeZone: "Europe/Paris" });
  };
  assert.deepEqual(
    Object.entries(PLAN).map(([c, mode]) => `${paris(c)} ${mode}`),
    ["10/12/2026 18:07:00 a-blanc", "11/12/2026 07:25:00 mise-en-service", "11/12/2026 07:40:00 mise-en-service"],
  );
  assert.equal(modePour("25 6 11 12 *", new Date("2026-12-11T06:25:00Z"), "2026"), "mise-en-service");
  assert.equal(modePour("25 6 11 12 *", new Date("2027-12-11T06:25:00Z"), "2026"), null, "l'an prochain : rien");
  assert.equal(modePour("0 0 * * *", new Date("2026-12-11T00:00:00Z"), "2026"), null);
});

test("déclencheur : workflow_dispatch sur main avec le programme et le mode", async () => {
  const appels: { url: string; init: { method: string; headers: Record<string, string>; body: string } }[] = [];
  await lancerWorkflow(env, "mise-en-service", {
    fetcher: async (url, init) => (appels.push({ url, init }), { status: 204, text: async () => "" }),
    attendre: async () => {},
  });
  assert.equal(appels.length, 1);
  assert.equal(appels[0].url, "https://api.github.com/repos/scrutoir-app/scrutoir/actions/workflows/activer-programme.yml/dispatches");
  assert.equal(appels[0].init.method, "POST");
  assert.equal(appels[0].init.headers.authorization, "Bearer jeton-de-test");
  assert.deepEqual(JSON.parse(appels[0].init.body), { ref: "main", inputs: { programme: "villepin-2027", mode: "mise-en-service" } });
});

test("déclencheur : réessaie sur 5xx et erreur réseau, pas sur un refus", async () => {
  const sans = { attendre: async () => {} };
  let n = 0;
  const reponses = [() => Promise.reject(new Error("coupé")), () => Promise.resolve({ status: 502, text: async () => "" }), () => Promise.resolve({ status: 204, text: async () => "" })];
  await lancerWorkflow(env, "a-blanc", { ...sans, fetcher: () => reponses[n++]() });
  assert.equal(n, 3);

  n = 0;
  await assert.rejects(lancerWorkflow(env, "a-blanc", { ...sans, fetcher: async () => (n++, { status: 401, text: async () => "Bad credentials" }) }), /HTTP 401 Bad credentials/);
  assert.equal(n, 1);

  n = 0;
  await assert.rejects(lancerWorkflow(env, "a-blanc", { ...sans, fetcher: async () => (n++, { status: 503, text: async () => "" }) }), /HTTP 503/);
  assert.equal(n, 3);

  await assert.rejects(lancerWorkflow({ ...env, GITHUB_TOKEN: "" }, "a-blanc", sans), /GITHUB_TOKEN absent/);
});
