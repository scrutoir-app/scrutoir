/**
 * scrutoir-declencheur : lance le workflow GitHub activer-programme.yml à l'heure dite.
 *
 * Pourquoi un Worker : sur ce dépôt, les crons GitHub (« schedule ») démarrent avec des heures de
 * retard (refresh.yml de 05:10 UTC parti entre 4 et 24 h plus tard, oct.-déc. 2026), alors qu'un
 * workflow_dispatch démarre en quelques secondes. Les Cron Triggers de Cloudflare Workers partent à
 * l'heure. Offre gratuite : 5 crons par compte, 3 utilisés ici.
 *
 * Rien d'autre : pas de route HTTP (workers_dev = false), aucune donnée.
 * Secret (posé par Anthony, jamais dans le dépôt) : GITHUB_TOKEN, jeton GitHub « fine-grained »
 * limité au dépôt scrutoir-app/scrutoir, permission « Actions : lecture et écriture », rien d'autre.
 *   npx wrangler secret put GITHUB_TOKEN     (depuis declencheur/)
 * Déploiement : npx wrangler deploy (depuis declencheur/). Les crons sont dans wrangler.toml et le
 * plan (cron → mode) dans lancer.ts : les deux doivent rester d'accord.
 */
import { lancerWorkflow, modePour, type Config } from "./lancer";

interface Controleur {
  cron: string;
  scheduledTime: number;
}

export default {
  async scheduled(controleur: Controleur, env: Config): Promise<void> {
    const mode = modePour(controleur.cron, new Date(controleur.scheduledTime), env.ANNEE);
    if (!mode) {
      console.log(`cron « ${controleur.cron} » : rien à lancer`);
      return;
    }
    await lancerWorkflow(env, mode);
  },
};
