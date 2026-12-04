/**
 * Plan des déclenchements et appel de workflow_dispatch (logique pure, testée par lancer.test.ts).
 */

/** Cron Cloudflare (UTC, tel qu'écrit dans wrangler.toml) → mode du workflow activer-programme.yml. */
export const PLAN: Record<string, "a-blanc" | "mise-en-service"> = {
  // Jeudi 10/12/2026 à 18 h 07 (Paris, UTC+1) : veille du Reel, vérification à blanc avec le code de main.
  "7 17 10 12 *": "a-blanc",
  // Vendredi 11/12/2026 à 7 h 25 : mise en service, 35 min avant le Reel de 8 h (un refresh dure 8 à 16 min).
  "25 6 11 12 *": "mise-en-service",
  // Rattrapage à 7 h 40 : attend la fin de la 1re exécution, puis ne fait rien si le programme est en service.
  "40 6 11 12 *": "mise-en-service",
};

export interface Config {
  GITHUB_TOKEN: string;
  DEPOT: string;
  WORKFLOW: string;
  PROGRAMME: string;
  ANNEE: string;
}

type Fetch = (url: string, init: { method: string; headers: Record<string, string>; body: string }) => Promise<{ status: number; text(): Promise<string> }>;

/** Mode à lancer pour ce cron à cette date, ou null (cron inconnu, autre année : rien). */
export function modePour(cron: string, quand: Date, annee: string): "a-blanc" | "mise-en-service" | null {
  const mode = PLAN[cron];
  if (!mode || quand.getUTCFullYear() !== Number(annee)) return null;
  return mode;
}

/** POST workflow_dispatch ; 3 essais si GitHub répond 5xx, 429 ou ne répond pas. */
export async function lancerWorkflow(
  env: Config,
  mode: "a-blanc" | "mise-en-service",
  { fetcher = fetch as unknown as Fetch, attendre = (ms: number) => new Promise((r) => setTimeout(r, ms)), essais = 3 } = {},
): Promise<void> {
  if (!env.GITHUB_TOKEN) throw new Error("secret GITHUB_TOKEN absent (wrangler secret put GITHUB_TOKEN)");
  const url = `https://api.github.com/repos/${env.DEPOT}/actions/workflows/${env.WORKFLOW}/dispatches`;
  let dernier = "";
  for (let essai = 1; essai <= essais; essai++) {
    try {
      const r = await fetcher(url, {
        method: "POST",
        headers: {
          authorization: `Bearer ${env.GITHUB_TOKEN}`,
          accept: "application/vnd.github+json",
          "content-type": "application/json",
          "user-agent": "scrutoir-declencheur",
          "x-github-api-version": "2022-11-28",
        },
        body: JSON.stringify({ ref: "main", inputs: { programme: env.PROGRAMME, mode } }),
      });
      if (r.status === 204) {
        console.log(`workflow ${env.WORKFLOW} lancé : ${env.PROGRAMME}, ${mode} (essai ${essai})`);
        return;
      }
      dernier = `HTTP ${r.status} ${(await r.text()).slice(0, 300)}`;
      // 4xx (sauf 429) : jeton refusé, workflow ou entrée inconnus. Réessayer ne changerait rien.
      if (r.status < 500 && r.status !== 429) break;
    } catch (e) {
      dernier = `réseau : ${(e as Error).message}`;
    }
    console.error(`essai ${essai} : ${dernier}`);
    if (essai < essais) await attendre(20_000);
  }
  throw new Error(`workflow_dispatch refusé (${dernier})`);
}
