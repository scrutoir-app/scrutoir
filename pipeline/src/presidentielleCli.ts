/**
 * Rubrique Présidentielle 2027 : aperçu privé, mise en service, retour arrière. Depuis le Mac,
 * JAMAIS en CI (refuse si CI est posé), sauf la mise en service lancée par le workflow
 * .github/workflows/activer-programme.yml (PRESIDENTIELLE_ACTIVATION_CI=1).
 *
 *   npm run presidentielle:apercu -- <id>      export forcé + build + déploiement sur une branche
 *                                              d'aperçu au nom aléatoire (gardé dans le dossier non
 *                                              suivi du programme) des deux projets Pages (URL
 *                                              *.pages.dev, noindex). Publiques pour qui les connaît.
 *   npm run presidentielle:activer -- <id>     prérequis (PREREQUIS.md + prerequis.json) → enService
 *                                              true → commit + push main → refresh.yml → vérif. prod.
 *   npm run presidentielle:desactiver -- <id>  enService false → commit + push → refresh.yml → vérif.
 *   npm run presidentielle:verifier -- <id>    contrôle à blanc des prérequis (ne modifie rien).
 *   npm run presidentielle:activer -- <id> --a-blanc
 *                                              prérequis + export d'essai + liste des fichiers qui seraient
 *                                              commités ; ni commit, ni push, ni refresh.
 *
 * Mise en service sans le Mac (workflow activer-programme.yml) : le dépôt est public, les fichiers
 * d'analyse voyagent donc chiffrés dans programmes/<dossier>.scelle (voir presidentielleScelle.ts).
 *   npm run presidentielle:sceller -- <id>             (Mac) prérequis → scellé ; clé gardée dans
 *                                                      programmes/<dossier>/.cle-scelle et posée, à sa
 *                                                      création, dans le secret GitHub PRESIDENTIELLE_CLE.
 *   npm run presidentielle:sceller -- <id> --verifier  (Mac) le scellé correspond-il aux fichiers du disque ?
 *   npm run presidentielle:desceller -- <id>           (CI) clé dans PRESIDENTIELLE_CLE → fichiers du programme.
 *
 * Zéro coût : Cloudflare Pages (offre gratuite) et GitHub Actions (dépôt public), rien d'autre.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { CONFIG, DOSSIER_PROGRAMMES, construireProgramme, exporterPresidentielle, lireConfig, type ConfigProgramme } from "./exportPresidentielle";
import { desceller, ecarts, empreinte, lireCle, nouvelleCle, sceller } from "./presidentielleScelle";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(__dirname, "../..");
const APP = path.join(RACINE, "app");
const PIPELINE = path.join(RACINE, "pipeline");
// Branche d'aperçu : nom ALÉATOIRE, tiré au premier aperçu et gardé dans le dossier du programme
// (non suivi par git). Le dépôt est public : un nom fixe écrit ici rendrait l'adresse de l'aperçu,
// et donc les verdicts, devinables avant la mise en service.
const FICHIER_BRANCHE = ".apercu-branche";
function brancheApercu(p: ConfigProgramme): string {
  const dossier = path.join(DOSSIER_PROGRAMMES, p.dossier);
  const f = path.join(dossier, FICHIER_BRANCHE);
  const lu = fs.existsSync(f) ? fs.readFileSync(f, "utf8").trim() : "";
  if (/^apercu-[0-9a-f]{16}$/.test(lu)) return lu;
  if (!fs.existsSync(dossier)) throw new Error(`${dossier} introuvable : rien à prévisualiser`);
  const b = `apercu-${randomBytes(8).toString("hex")}`;
  fs.writeFileSync(f, b + "\n");
  return b;
}
const DEPOT = "scrutoir-app/scrutoir";
const DATA_PROD = "https://data.scrutoir.fr";
const APP_PROD = "https://scrutoir.fr";
const GH = fs.existsSync(path.join(os.homedir(), ".local/bin/gh")) ? path.join(os.homedir(), ".local/bin/gh") : "gh";
// Compte Cloudflare du projet (déjà public dans CLAUDE.md) ; surchargeable par l'environnement.
const COMPTE_CF = process.env.CLOUDFLARE_ACCOUNT_ID ?? "627984d2dd614e139df12342e9f2469a";

function lancer(cmd: string, args: string[], opts: { cwd?: string; env?: Record<string, string> } = {}) {
  console.log(`\n$ ${cmd} ${args.join(" ")}`);
  const r = spawnSync(cmd, args, { stdio: "inherit", cwd: opts.cwd ?? RACINE, env: { ...process.env, ...opts.env } });
  if (r.status !== 0) throw new Error(`échec de : ${cmd} ${args.join(" ")}`);
}
const lire = (cmd: string, args: string[], cwd = RACINE) => execFileSync(cmd, args, { cwd, encoding: "utf8" }).trim();
/** Comme lancer, avec un texte sur l'entrée standard (jamais affiché : sert à passer un secret). */
function lancerAvecEntree(cmd: string, args: string[], entree: string) {
  console.log(`\n$ ${cmd} ${args.join(" ")} (valeur sur l'entrée standard)`);
  const r = spawnSync(cmd, args, { input: entree, stdio: ["pipe", "inherit", "inherit"], cwd: RACINE });
  if (r.status !== 0) throw new Error(`échec de : ${cmd} ${args.join(" ")}`);
}
/** Sorties du workflow activer-programme.yml (sans effet hors GitHub Actions). Le résumé va aussi
 *  dans RUNNER_TEMP, d'où l'étape « Prévenir » le reprend dans l'issue (.github/scripts/avis-activation.cjs). */
const sortieCi = (cle: string, valeur: string) => {
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${cle}=${valeur}\n`);
};
const resumeCi = (markdown: string) => {
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${markdown}\n\n`);
  if (process.env.RUNNER_TEMP) fs.appendFileSync(path.join(process.env.RUNNER_TEMP, "presidentielle-resume.md"), `${markdown}\n\n`);
};
const attendre = (ms: number) => new Promise((r) => setTimeout(r, ms));
const duree = (ms: number) => `${Math.floor(ms / 60000)} min ${Math.round((ms % 60000) / 1000)} s`;

function programme(id: string | undefined): ConfigProgramme {
  if (!id) throw new Error("Préciser le programme : npm run presidentielle:<action> -- <id>");
  const p = lireConfig().programmes.find((x) => x.id === id);
  if (!p) throw new Error(`Programme inconnu : ${id} (voir programmes/presidentielle.json)`);
  return p;
}

function ecrireEnService(id: string, enService: boolean) {
  const brut = JSON.parse(fs.readFileSync(CONFIG, "utf8"));
  const p = brut.programmes.find((x: { id: string }) => x.id === id);
  p.enService = enService;
  fs.writeFileSync(CONFIG, JSON.stringify(brut, null, 2) + "\n");
}

// ---------------------------------------------------------------------------------------------
// Aperçu privé

function prefixerHeaders(fichier: string, bloc: string) {
  const avant = fs.existsSync(fichier) ? fs.readFileSync(fichier, "utf8") : "";
  fs.writeFileSync(fichier, `${bloc}\n\n${avant}`);
}

async function apercu(id: string) {
  if (process.env.CI) throw new Error("presidentielle:apercu se lance depuis le Mac, jamais en CI.");
  const p = programme(id);
  const debut = Date.now();
  const branche = brancheApercu(p);
  const dataApercu = `https://${branche}.scrutoir-data.pages.dev`;
  const appApercu = `https://${branche}.scrutoir.pages.dev`;
  const noindex = "/*\n  X-Robots-Tag: noindex, nofollow, noarchive";
  try {
    // 1) Données : export avec le programme forcé en service (sur le disque seulement).
    if (fs.existsSync(path.join(APP, "public/data/version.json"))) exporterPresidentielle({ forcer: [p.id] });
    else lancer("npm", ["run", "export:static"], { cwd: PIPELINE, env: { PRESIDENTIELLE_FORCER: p.id } });
    // 2) Build web lisant les données d'aperçu ; mesure d'audience coupée. Les EXPO_PUBLIC_* sont
    //    inlinées à la transformation : sans --clear, Metro ressert ses modules en cache et le
    //    bundle garde les valeurs du build précédent (adresse des données, mesure d'audience).
    const buildWeb: string = JSON.parse(fs.readFileSync(path.join(APP, "package.json"), "utf8")).scripts["build:web"];
    if (!buildWeb.includes("expo export -p web")) throw new Error("script build:web inattendu (expo export -p web introuvable)");
    lancer("sh", ["-c", buildWeb.replace("expo export -p web", "expo export -p web --clear")], {
      cwd: APP,
      env: { EXPO_PUBLIC_DATA_BASE: dataApercu, EXPO_PUBLIC_ANALYTICS_URL: "off", PATH: `${path.join(APP, "node_modules/.bin")}:${process.env.PATH ?? ""}` },
    });
    const bundles = fs.readdirSync(path.join(APP, "dist/_expo/static/js/web")).filter((f) => f.endsWith(".js"));
    const contenu = bundles.map((f) => fs.readFileSync(path.join(APP, "dist/_expo/static/js/web", f), "utf8")).join("\n");
    if (!contenu.includes(dataApercu)) throw new Error("le bundle d'aperçu ne lit pas les données d'aperçu (cache Metro ?)");
    // L'adresse de prod reste en constante dans analytics.ts ; c'est l'appel qui doit recevoir « off ».
    if (!/\(\s*"off"\s*,\s*"production"\s*\)/.test(contenu)) throw new Error("le bundle d'aperçu garde la mesure d'audience (EXPO_PUBLIC_ANALYTICS_URL non inlinée)");
    // 3) Aperçu non indexable ; la CSP doit autoriser l'origine des données d'aperçu.
    const h = path.join(APP, "dist/_headers");
    const csp = fs.readFileSync(h, "utf8");
    if (!csp.includes("connect-src 'self' https://data.scrutoir.fr")) throw new Error("CSP inattendue dans dist/_headers (connect-src)");
    fs.writeFileSync(h, csp.replace("connect-src 'self' https://data.scrutoir.fr", `connect-src 'self' ${dataApercu} https://data.scrutoir.fr`));
    prefixerHeaders(h, noindex);
    fs.writeFileSync(path.join(APP, "dist/robots.txt"), "User-agent: *\nDisallow: /\n");
    lancer("node", ["scripts/split-data-site.mjs"], { cwd: APP });
    prefixerHeaders(path.join(APP, ".data-site/_headers"), noindex);
    // 4) Branche d'aperçu des deux projets Pages (la garde check-data-freshness ne s'applique pas).
    const env = { CLOUDFLARE_ACCOUNT_ID: COMPTE_CF };
    lancer("npx", ["wrangler", "pages", "deploy", ".data-site", "--project-name=scrutoir-data", `--branch=${branche}`, "--commit-dirty=true"], { cwd: APP, env });
    lancer("npx", ["wrangler", "pages", "deploy", "dist", "--project-name=scrutoir", `--branch=${branche}`, "--commit-dirty=true"], { cwd: APP, env });
    console.log(`\n✅ Aperçu privé de ${p.id} déployé en ${duree(Date.now() - debut)} :`);
    console.log(`   App     : ${appApercu}/?open=programme:${p.id}`);
    console.log(`   Données : ${dataApercu}/data/presidentielle/index.json`);
    console.log("   ⚠️ Ces URL sont publiques pour qui les connaît (noindex, mais pas d'accès restreint).");
    console.log("      Ne les écrire dans aucun fichier commité. Rien n'a changé en production.");
  } finally {
    // Le disque revient en état dormant : aucun fichier de programme, aucun build d'aperçu
    // (un déploiement manuel ne doit jamais emporter l'aperçu en production).
    exporterPresidentielle({ forcer: [], log: () => {} });
    fs.rmSync(path.join(APP, "dist"), { recursive: true, force: true });
    fs.rmSync(path.join(APP, ".data-site"), { recursive: true, force: true });
    // Cache Metro vidé : un build local suivant ne doit pas reprendre l'adresse des données d'aperçu.
    fs.rmSync(path.join(os.tmpdir(), "metro-cache"), { recursive: true, force: true });
    console.log("\nDisque remis en état dormant (data/presidentielle/index.json seul) ; dist/, .data-site/ et cache Metro de l'aperçu supprimés.");
  }
}

// ---------------------------------------------------------------------------------------------
// Prérequis de mise en service

interface Prerequis {
  /** null : le parti n'a aucun élu à l'Assemblée (aucun contrôle de vote possible). */
  groupeUid: string | null;
  aucunVotant?: { numero: number; statut: "non votant" | "absent du scrutin" }[];
  consigneDans?: { fichier: string; doitContenir: string[] };
  textesInterdits?: { fichier: string; motif: string }[];
  aucuneMentionInterne?: boolean;
}

async function lireScrutin(numero: number): Promise<any> {
  const local = path.join(APP, `public/data/scrutin/VTANR5L17V${numero}.json`);
  if (fs.existsSync(local)) return JSON.parse(fs.readFileSync(local, "utf8"));
  const r = await fetch(`${DATA_PROD}/data/scrutin/VTANR5L17V${numero}.json`);
  if (!r.ok) throw new Error(`scrutin n° ${numero} introuvable (${r.status})`);
  return r.json();
}

export async function verifierPrerequis(p: ConfigProgramme): Promise<string[]> {
  const dossier = path.join(DOSSIER_PROGRAMMES, p.dossier);
  const manques: string[] = [];
  const fMd = path.join(dossier, "PREREQUIS.md");
  if (!fs.existsSync(fMd)) return [`${fMd} introuvable`];
  const md = fs.readFileSync(fMd, "utf8");
  for (const l of md.split("\n")) if (/^\s*- \[ \]/.test(l)) manques.push(`case non cochée dans PREREQUIS.md : ${l.replace(/^\s*- \[ \]\s*/, "").replace(/\*\*/g, "").slice(0, 90)}`);
  if (!/^\s*- \[x\]/im.test(md)) manques.push("PREREQUIS.md ne contient aucune case cochée");

  const fJson = path.join(dossier, "prerequis.json");
  if (!fs.existsSync(fJson)) return [...manques, `${fJson} introuvable`];
  const pr = JSON.parse(fs.readFileSync(fJson, "utf8")) as Prerequis;
  for (const a of pr.aucunVotant ?? []) {
    try {
      const d = await lireScrutin(a.numero);
      const g = (d.groupes ?? []).find((x: any) => x.uid === pr.groupeUid);
      const exprimes = g ? (g.pour ?? 0) + (g.contre ?? 0) + (g.abstention ?? 0) : 0;
      const dans = (pos: string) => ((d.votants ?? {})[pos] ?? []).filter((v: any) => v.groupe_uid === pr.groupeUid || v.groupe === g?.abrev).length;
      const nonVotants = dans("nonvotant");
      if (exprimes !== 0) manques.push(`n° ${a.numero} : le groupe a ${exprimes} voix exprimées (attendu : aucun votant)`);
      else if (a.statut === "non votant" && nonVotants === 0) manques.push(`n° ${a.numero} : aucun « non votant » du groupe dans les données AN`);
      else if (a.statut === "absent du scrutin" && nonVotants + dans("pour") + dans("contre") + dans("abstention") > 0) manques.push(`n° ${a.numero} : des députés du groupe figurent dans la liste nominative`);
    } catch (e) {
      manques.push(`n° ${a.numero} : vérification impossible (${(e as Error).message})`);
    }
  }
  if (pr.consigneDans) {
    const f = path.join(dossier, pr.consigneDans.fichier);
    const t = fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "";
    for (const m of pr.consigneDans.doitContenir) if (!t.includes(m)) manques.push(`${pr.consigneDans.fichier} ne consigne pas « ${m} »`);
  }
  for (const ti of pr.textesInterdits ?? []) {
    const f = path.join(dossier, ti.fichier);
    if (fs.existsSync(f) && fs.readFileSync(f, "utf8").includes(ti.motif)) manques.push(`${ti.fichier} contient encore « ${ti.motif} »`);
  }
  try {
    const c = construireProgramme(p, dossier); // échoue si un compte est faux
    if (pr.aucuneMentionInterne) {
      const internes = c.avertissements.filter((a) => a.includes("mention interne"));
      if (internes.length) manques.push(`${internes.length} texte(s) publié(s) avec une mention interne, ex. ${internes[0]}`);
    }
  } catch (e) {
    manques.push((e as Error).message);
  }
  return manques;
}

// ---------------------------------------------------------------------------------------------
// Mise en service / retour arrière

/** Fichiers d'entrée de l'export, relatifs au dossier du programme : ce que la mise en service publie. */
function entrees(p: ConfigProgramme): string[] {
  const d = path.join(DOSSIER_PROGRAMMES, p.dossier);
  const out = ["mesures.json", "classement.json", "attendus.json"];
  for (const f of fs.readdirSync(path.join(d, "verdicts")).filter((f) => f.endsWith(".json"))) out.push(`verdicts/${f}`);
  for (const f of fs.readdirSync(d).filter((f) => /-chiffrees-\d+\.json$/.test(f))) out.push(f);
  if (fs.existsSync(path.join(d, "methode/a_juger.json"))) out.push("methode/a_juger.json");
  return out;
}

/** Les mêmes, relatifs à la racine du dépôt (pour git add -f). */
function fichiersEntree(p: ConfigProgramme): string[] {
  return entrees(p).map((f) => path.relative(RACINE, path.join(DOSSIER_PROGRAMMES, p.dossier, f)));
}

function verifierGit() {
  const branche = lire("git", ["rev-parse", "--abbrev-ref", "HEAD"]);
  if (branche !== "main") throw new Error(`Se placer sur main (branche actuelle : ${branche}).`);
  lancer("git", ["fetch", "origin", "main", "--quiet"]);
  const [avance, retard] = lire("git", ["rev-list", "--left-right", "--count", "HEAD...origin/main"]).split(/\s+/).map(Number);
  if (avance || retard) throw new Error(`main local et origin/main divergent (${avance} en avance, ${retard} en retard) : synchroniser d'abord.`);
  if (lire("git", ["diff", "--cached", "--name-only"])) throw new Error("Des fichiers sont déjà indexés (git add) : les commiter ou les retirer d'abord.");
}

async function lancerRefresh(): Promise<void> {
  const avant = new Date(Date.now() - 5000).toISOString();
  lancer(GH, ["workflow", "run", "refresh.yml", "--repo", DEPOT, "--ref", "main"]);
  let id = "";
  for (let i = 0; i < 24 && !id; i++) {
    await attendre(5000);
    const runs = JSON.parse(lire(GH, ["run", "list", "--repo", DEPOT, "--workflow", "refresh.yml", "--limit", "5", "--json", "databaseId,createdAt,event"])) as { databaseId: number; createdAt: string; event: string }[];
    const r = runs.find((x) => x.event === "workflow_dispatch" && x.createdAt >= avant);
    if (r) id = String(r.databaseId);
  }
  if (!id) throw new Error("Run refresh.yml introuvable : le suivre à la main (gh run list --workflow refresh.yml).");
  console.log(`\nSuivi du run ${id} (https://github.com/${DEPOT}/actions/runs/${id})`);
  lancer(GH, ["run", "watch", id, "--repo", DEPOT, "--exit-status", "--interval", "15"]);
}

async function json(url: string): Promise<{ status: number; data: any }> {
  const r = await fetch(`${url}${url.includes("?") ? "&" : "?"}v=${Date.now()}`, { cache: "no-store" as RequestCache });
  return { status: r.status, data: r.ok ? await r.json() : null };
}

async function activer(id: string, options: Set<string>) {
  const ci = process.env.PRESIDENTIELLE_ACTIVATION_CI === "1";
  if (process.env.CI && !ci) throw new Error("presidentielle:activer se lance depuis le Mac, jamais en CI (sauf le workflow activer-programme.yml).");
  const aBlanc = options.has("--a-blanc");
  const debut = Date.now();
  const p = programme(id);
  if (p.enService) {
    // Workflow relancé (rattrapage, double déclenchement) : le programme est déjà en ligne, rien à faire.
    if (ci) {
      console.log(`${id} est déjà en service : rien à faire.`);
      sortieCi("etat", "deja-en-service");
      resumeCi(`ℹ️ **${id}** était déjà en service : rien n'a été fait.`);
      return;
    }
    throw new Error(`${id} est déjà en service.`);
  }
  if (!aBlanc) verifierGit();
  else
    try {
      verifierGit();
    } catch (e) {
      console.log(`(à blanc) contrôle git qui bloquerait une vraie mise en service : ${(e as Error).message}`);
    }
  const manques = await verifierPrerequis(p);
  if (manques.length) {
    console.error(`\n❌ Mise en service de ${id} BLOQUÉE (${manques.length}) :\n  - ${manques.join("\n  - ")}`);
    sortieCi("etat", "bloquee");
    resumeCi(`❌ Mise en service de **${id}** bloquée (${manques.length}) :\n\n${manques.map((m) => `- ${m}`).join("\n")}`);
    process.exit(1);
  }
  console.log(`✅ Prérequis de ${id} remplis.`);
  const fichiers = fichiersEntree(p);
  const scelle = path.relative(RACINE, cheminScelle(p));
  const scelleSuivi = lire("git", ["ls-files", scelle]) !== "";
  if (aBlanc) {
    // Export d'essai dans un dossier jetable : les comptes (attendus.json) et l'absence de montant
    // sont contrôlés comme au refresh. app/public/data n'est pas touché.
    const sortie = fs.mkdtempSync(path.join(os.tmpdir(), "presidentielle-a-blanc-"));
    try {
      const r = exporterPresidentielle({ sortie, forcer: [id], log: () => {} });
      if (!r.enService.includes(id)) throw new Error(`export d'essai : ${id} absent des programmes exportés`);
      console.log(`✅ Export d'essai : ${r.fichiers.length} fichiers, ${r.enService.length} programme(s) (${r.enService.join(", ")}).`);
    } finally {
      fs.rmSync(sortie, { recursive: true, force: true });
    }
    console.log("\nFichiers qu'une vraie mise en service commiterait :");
    lancer("git", ["add", "--dry-run", path.relative(RACINE, CONFIG)]);
    lancer("git", ["add", "--dry-run", "-f", ...fichiers]);
    if (scelleSuivi) lancer("git", ["rm", "--dry-run", "-q", scelle]);
    console.log(`\n✅ À blanc : ${id} peut être mis en service (${fichiers.length} fichiers d'entrée). Rien n'a été commité, poussé ni déployé.`);
    sortieCi("etat", "a-blanc-ok");
    resumeCi(`✅ À blanc : **${id}** peut être mis en service (prérequis remplis, export d'essai conforme à attendus.json, ${fichiers.length} fichiers d'entrée). Rien n'a été commité, poussé ni déployé.`);
    return;
  }
  ecrireEnService(id, true);
  lancer("git", ["add", path.relative(RACINE, CONFIG)]);
  lancer("git", ["add", "-f", ...fichiers]);
  // Le scellé ne sert plus : les fichiers sont désormais en clair dans le dépôt.
  if (scelleSuivi) lancer("git", ["rm", "-q", scelle]);
  lancer("git", ["commit", "-m", `Présidentielle 2027 : mise en service du programme ${id}`]);
  lancer("git", ["push", "origin", "main"]);
  // À partir d'ici les fichiers sont publics dans le dépôt : un échec ne se rattrape plus par un nouvel
  // essai (déjà en service), mais en relançant refresh.yml.
  sortieCi("etat", "pousse");
  resumeCi(`Commit ${lire("git", ["rev-parse", "--short", "HEAD"])} (mise en service de **${id}**) poussé sur main.`);
  await lancerRefresh();

  // Vérification en production.
  const att = JSON.parse(fs.readFileSync(path.join(DOSSIER_PROGRAMMES, p.dossier, "attendus.json"), "utf8"));
  const idx = await json(`${DATA_PROD}/data/presidentielle/index.json`);
  const prog = await json(`${DATA_PROD}/data/presidentielle/${id}/programme.json`);
  const erreurs: string[] = [];
  if (!idx.data?.programmes?.some((x: { id: string }) => x.id === id)) erreurs.push("index.json ne liste pas le programme");
  if (!prog.data) erreurs.push(`programme.json : HTTP ${prog.status}`);
  else {
    for (const k of ["mesures", "confrontables", "horsChamp", "cles", "clesConfrontables", "chiffrees"]) if (prog.data.comptes[k] !== att[k]) erreurs.push(`comptes.${k} = ${prog.data.comptes[k]} (attendu ${att[k]})`);
    // « v » (pas de vote, aucun élu) n'existe que pour un parti sans élu : absent = 0 des deux côtés.
    const norm = (v: Record<string, Record<string, number>>) =>
      JSON.stringify(Object.fromEntries(["all", "cle", "ch"].map((p) => [p, Object.fromEntries(["c", "t", "s", "j", "r", "v"].map((k) => [k, v?.[p]?.[k] ?? 0]))])));
    if (norm(prog.data.verdicts) !== norm(att.verdicts)) erreurs.push("verdicts ≠ attendus.json");
  }
  const html = await fetch(`${APP_PROD}/`).then((r) => r.text()).catch(() => "");
  const bundle = html.match(/src="(\/_expo\/static\/js\/web\/[^"]+\.js)"/)?.[1];
  const js = bundle ? await fetch(`${APP_PROD}${bundle}`).then((r) => r.text()).catch(() => "") : "";
  if (!js.includes("presidentielle_open")) erreurs.push("le bundle de scrutoir.fr ne contient pas la rubrique (version déployée ?)");
  if (erreurs.length) {
    console.error(`\n⚠️ Vérification en production incomplète :\n  - ${erreurs.join("\n  - ")}\n  Retour arrière : npm run presidentielle:desactiver -- ${id}`);
    sortieCi("etat", "verification-incomplete");
    resumeCi(`⚠️ **${id}** a été poussé et le refresh a tourné, mais la vérification en production est incomplète :\n\n${erreurs.map((e) => `- ${e}`).join("\n")}\n\nRetour arrière (depuis le Mac) : \`npm run presidentielle:desactiver -- ${id}\``);
    process.exit(1);
  }
  const heure = new Date().toLocaleTimeString("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" });
  console.log(`\n✅ ${id} EN SERVICE en ${duree(Date.now() - debut)} (${heure}, heure de Paris). Données et comptes vérifiés en production.`);
  console.log("   À contrôler à l'œil (le script ne lance pas de navigateur) : la carte d'accueil, puis le lien du programme.");
  const liens = [
    `Bio : ${APP_PROD}/?open=presidentielle`,
    `Carrousel « confrontation » : ${APP_PROD}/?open=programme:${id}`,
  ];
  const lignes = (prog.data?.listeChiffrees ?? []) as { code: string; libelle: string }[];
  if (lignes.length) {
    liens.push(`Carrousel « chiffrage » : ${APP_PROD}/?open=programme:${id} (puis « Chiffrées par le parti »), ou ligne par ligne :`);
    for (const l of lignes) liens.push(`  ${l.code} ${APP_PROD}/?open=mesure:${id}.${l.code} (${l.libelle})`);
  }
  console.log("\nLiens pour Instagram :");
  for (const l of liens) console.log(`   ${l}`);
  sortieCi("etat", "en-service");
  resumeCi(`✅ **${id} EN SERVICE** à ${heure} (heure de Paris), en ${duree(Date.now() - debut)}. Données et comptes vérifiés en production.\n\nÀ contrôler à l'œil : la carte d'accueil, puis le lien du programme.\n\nLiens pour Instagram :\n\n${liens.map((l) => (l.startsWith("  ") ? `  - ${l.trim()}` : `- ${l}`)).join("\n")}`);
}

async function desactiver(id: string) {
  if (process.env.CI) throw new Error("presidentielle:desactiver se lance depuis le Mac, jamais en CI.");
  const debut = Date.now();
  const p = programme(id);
  if (!p.enService) throw new Error(`${id} n'est pas en service.`);
  verifierGit();
  ecrireEnService(id, false);
  lancer("git", ["add", path.relative(RACINE, CONFIG)]);
  lancer("git", ["commit", "-m", `Présidentielle 2027 : retrait du programme ${id} (hors service)`]);
  lancer("git", ["push", "origin", "main"]);
  await lancerRefresh();
  const idx = await json(`${DATA_PROD}/data/presidentielle/index.json`);
  const prog = await json(`${DATA_PROD}/data/presidentielle/${id}/programme.json`);
  if (idx.data?.programmes?.some((x: { id: string }) => x.id === id) || prog.status === 200) {
    console.error("⚠️ Le programme est encore servi en production : vérifier le run refresh.yml.");
    process.exit(1);
  }
  console.log(`\n✅ ${id} retiré en ${duree(Date.now() - debut)} : plus listé, fichiers absents de data.scrutoir.fr.`);
  console.log("   Les fichiers d'entrée restent dans l'historique git (le dépôt est public).");
}

// ---------------------------------------------------------------------------------------------
// Scellé : données d'un programme dormant, chiffrées pour la mise en service sur GitHub Actions

const CLE_LOCALE = ".cle-scelle";
const SECRET_CLE = "PRESIDENTIELLE_CLE";
const cheminScelle = (p: ConfigProgramme) => path.join(DOSSIER_PROGRAMMES, `${p.dossier}.scelle`);
/** Ce que le scellé emporte : les entrées de l'export + de quoi contrôler les prérequis en CI. */
const aSceller = (p: ConfigProgramme) => [...entrees(p), "PREREQUIS.md", "prerequis.json"];
const lireDisque = (dossier: string, rels: string[]) =>
  Object.fromEntries(rels.map((r) => [r, fs.existsSync(path.join(dossier, r)) ? fs.readFileSync(path.join(dossier, r)) : undefined]));

/** (Mac) Scelle les fichiers du programme ; pose la clé dans le secret GitHub à sa création. */
async function scellerProgramme(id: string, options: Set<string>) {
  if (process.env.CI) throw new Error("presidentielle:sceller se lance depuis le Mac, jamais en CI.");
  const p = programme(id);
  if (p.enService) throw new Error(`${id} est déjà en service : ses fichiers sont dans git, rien à sceller.`);
  const dossier = path.join(DOSSIER_PROGRAMMES, p.dossier);
  if (!fs.existsSync(path.join(dossier, "mesures.json"))) throw new Error(`${dossier} : données du programme introuvables.`);
  const fScelle = cheminScelle(p);
  const fCle = path.join(dossier, CLE_LOCALE);
  const rels = aSceller(p);

  if (options.has("--verifier")) {
    if (!fs.existsSync(fScelle)) throw new Error(`${path.relative(RACINE, fScelle)} introuvable : rien de scellé.`);
    if (!fs.existsSync(fCle)) throw new Error(`${path.relative(RACINE, fCle)} introuvable : clé du scellé absente de ce Mac.`);
    const o = desceller(id, fs.readFileSync(fScelle), lireCle(fs.readFileSync(fCle, "utf8")));
    const diff = ecarts(o.fichiers, lireDisque(dossier, [...new Set([...rels, ...Object.keys(o.fichiers)])]));
    if (diff.length) {
      console.log(`❌ Le scellé de ${id} (du ${o.scelleLe}) ne correspond plus au disque (${diff.length}) :\n  - ${diff.join("\n  - ")}\n  Resceller : npm run presidentielle:sceller -- ${id}, puis committer et pousser le scellé.`);
      process.exit(1);
    }
    console.log(`✅ Le scellé de ${id} (du ${o.scelleLe}) correspond aux ${rels.length} fichiers du disque.`);
    return;
  }

  const manques = await verifierPrerequis(p);
  if (manques.length) {
    console.error(`❌ Prérequis de ${id} non remplis (${manques.length}) : scellé refusé.\n  - ${manques.join("\n  - ")}`);
    process.exit(1);
  }
  const nouvelle = !fs.existsSync(fCle);
  if (nouvelle) fs.writeFileSync(fCle, nouvelleCle() + "\n", { mode: 0o600 });
  const cle = lireCle(fs.readFileSync(fCle, "utf8"));
  const contenu = lireDisque(dossier, rels) as Record<string, Buffer>;
  for (const r of rels) if (!contenu[r]) throw new Error(`${r} introuvable dans ${dossier}`);
  // Scellé déjà à jour : on ne le réécrit pas (un nouveau chiffrement changerait le fichier pour rien).
  if (!nouvelle && fs.existsSync(fScelle)) {
    try {
      const o = desceller(id, fs.readFileSync(fScelle), cle);
      if (!ecarts(o.fichiers, contenu).length) {
        console.log(`✅ Scellé de ${id} déjà à jour (du ${o.scelleLe}) : rien n'est réécrit.`);
        return;
      }
    } catch {
      // illisible avec cette clé : on rescelle
    }
  }
  const s = sceller(id, contenu, cle);
  fs.writeFileSync(fScelle, s);
  console.log(`✅ ${path.relative(RACINE, fScelle)} écrit : ${rels.length} fichiers, ${Math.round(s.length / 1024)} Ko, empreinte ${empreinte(s).slice(0, 12)}.`);
  if (nouvelle || options.has("--poser-secret")) {
    lancerAvecEntree(GH, ["secret", "set", SECRET_CLE, "--repo", DEPOT], cle.toString("base64"));
    console.log(`   Clé posée dans le secret GitHub ${SECRET_CLE} (copie locale : ${path.relative(RACINE, fCle)}, non suivie).`);
  }
  console.log("   À committer et pousser sur main avant la mise en service. Contrôle : npm run presidentielle:sceller -- " + id + " --verifier");
}

/** (CI) Ouvre le scellé avec la clé de PRESIDENTIELLE_CLE et écrit les fichiers du programme. */
async function descellerProgramme(id: string) {
  const p = programme(id);
  const fScelle = cheminScelle(p);
  if (!fs.existsSync(fScelle)) throw new Error(`${path.relative(RACINE, fScelle)} introuvable : rien à desceller.`);
  const o = desceller(id, fs.readFileSync(fScelle), lireCle(process.env[SECRET_CLE]));
  const dossier = path.join(DOSSIER_PROGRAMMES, p.dossier);
  const existants = lireDisque(dossier, Object.keys(o.fichiers));
  const conflits = Object.keys(o.fichiers).filter((r) => existants[r] && !existants[r]!.equals(o.fichiers[r]));
  if (conflits.length) throw new Error(`fichiers déjà présents et différents du scellé, rien n'est écrasé : ${conflits.join(", ")}`);
  for (const [rel, b] of Object.entries(o.fichiers)) {
    fs.mkdirSync(path.dirname(path.join(dossier, rel)), { recursive: true });
    fs.writeFileSync(path.join(dossier, rel), b);
  }
  console.log(`✅ Scellé de ${id} (du ${o.scelleLe}) ouvert : ${Object.keys(o.fichiers).length} fichiers dans ${path.relative(RACINE, dossier)}/.`);
}

/** Contrôle à blanc des prérequis (rien n'est modifié). */
async function verifier(id: string) {
  const p = programme(id);
  const manques = await verifierPrerequis(p);
  if (manques.length) {
    console.log(`Mise en service de ${id} : BLOQUÉE (${manques.length}) :\n  - ${manques.join("\n  - ")}`);
    process.exit(1);
  }
  console.log(`Mise en service de ${id} : prérequis remplis.`);
}

const [action, id, ...options] = process.argv.slice(2);
const actions: Record<string, (id: string, options: Set<string>) => Promise<void>> = {
  apercu, activer, desactiver, verifier, sceller: scellerProgramme, desceller: descellerProgramme,
};
if (!actions[action]) {
  console.error("Usage : npm run presidentielle:apercu|activer|desactiver|verifier|sceller|desceller -- <id> [--a-blanc|--verifier]");
  process.exit(1);
}
actions[action](id, new Set(options)).catch((e) => {
  console.error(`\n❌ ${(e as Error).message}`);
  process.exit(1);
});
