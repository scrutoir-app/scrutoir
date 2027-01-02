// Export de la rubrique Présidentielle 2027 : mode dormant, contrôles bloquants, comptes exportés.
// Jeu de données SYNTHÉTIQUE (dépôt public : aucune donnée de verdict réelle ici). Si les vraies
// données d'un programme sont sur le disque (Mac, pas la CI), leurs comptes exportés sont aussi
// vérifiés contre leur attendus.json.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { CONFIG, DOSSIER_PROGRAMMES, construireProgramme, exporterPresidentielle, lireConfig, type ConfigProgramme } from "./exportPresidentielle";
import type { ChapitreDetail, IndexPresidentielle, Programme } from "../../app/src/presidentielle/types";
import { comptesDe, confrontables } from "../../app/src/presidentielle/logique";

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "presidentielle-"));
const ecrire = (f: string, d: unknown) => {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, JSON.stringify(d));
};
const silence = () => {};

const CFG: ConfigProgramme = {
  id: "fic-2027",
  dossier: "fic-2027",
  enService: false,
  alias: ["fic"],
  parti: "Parti fictif",
  groupe: { uid: "PO000001", abrev: "FIC", libelle: "Groupe fictif" },
  publieLe: "2026-11-01",
  livre: { titre: "Livre", url: "https://exemple.fr/livre/" },
  chiffrage: { titre: "Chiffrage", url: "https://exemple.fr/c.pdf", date: "octobre 2026" },
  provenanceChiffrage: "Montants tirés du document de chiffrage du parti fictif.",
  base: { scrutins: 10, du: "2024-10-08", au: "2026-11-12" },
};

const mesure = (id: string, cle = false) => ({
  id,
  partie: "Partie 1 – Première partie",
  chapitre: `Chapitre ${id[3]} : Chapitre ${id[3]}`,
  section: "Section",
  texte: `Texte de ${id}`,
  url: "https://exemple.fr/livre/chapitre",
  mesure_cle: cle,
  sous_mesure_de: null,
});
const scrutinBrut = (numero: number, effet: string, position = "pour", n = 30) => ({
  uid: `VTANR5L17V${numero}`,
  numero,
  date: "2025-01-0" + ((numero % 9) + 1),
  intitule: `l'amendement n° ${numero} à l'article 2 du projet de loi fictif (première lecture).`,
  dossier: "Projet de loi fictif",
  sens: "même sens",
  base: "dispositif",
  extrait: "extrait",
  ecart: "écart",
  note: "",
  sort: "rejete",
  vote_lfi: { position, pour: position === "pour" ? n : 0, contre: position === "contre" ? n : 0, abstention: 0, votants_lfi: n },
  auteur_groupe: null,
  effet,
  url_an: "",
  vigilance: [],
});

/** Programme synthétique : 4 mesures (1 cohérente clé, 1 en tension, 1 sans scrutin, 1 hors champ), 2 lignes chiffrées. */
function jeuSynthetique(racine: string, enService: boolean) {
  const d = path.join(racine, "fic-2027");
  const m = [mesure("p1c1-001", true), mesure("p1c1-002"), mesure("p1c2-001"), mesure("p1c2-002")];
  ecrire(path.join(d, "mesures.json"), m);
  ecrire(
    path.join(d, "classement.json"),
    m.map((x, i) => ({ ...x, statut: i === 3 ? "hors champ" : "confrontable", motif: i === 3 ? "Intention générale" : "Loi" })),
  );
  const v = (x: (typeof m)[number], verdict: string, scrutins: unknown[]) => ({ ...x, verdict, constat: "", regle_recherche: [], n_trouves: 0, commentaire: "", motif_confrontable: "", scrutins });
  ecrire(path.join(d, "verdicts", "coherent.json"), [v(m[0], "Cohérent", [scrutinBrut(11, "cohérent")])]);
  ecrire(path.join(d, "verdicts", "tension.json"), [v(m[1], "Tension", [scrutinBrut(12, "tension", "contre"), scrutinBrut(13, "cohérent")])]);
  ecrire(path.join(d, "verdicts", "a-juger.json"), []);
  ecrire(path.join(d, "verdicts", "pas-de-vote-representatif.json"), []);
  ecrire(path.join(d, "verdicts", "pas-de-scrutin-public.json"), [v(m[2], "Pas de scrutin public", [])]);
  ecrire(path.join(d, "fic-2027-chiffrees-2.json"), {
    total_recettes_milliards: 1,
    mesures: [
      { code: "R01", type: "recette", libelle_chiffrage: "Recette fictive", montant_milliards_euros: 9, confronte_avec: { mesure_programme: "p1c1-002" }, verdict: "Tension", constat: "", equivalence_programme: "directe", scrutins: [{}, {}], mesures_secondaires: [] },
      {
        code: "D01", type: "depense", libelle_chiffrage: "Dépense fictive", montant_milliards_euros: 3, confronte_avec: { libelle_chiffrage: "Dépense fictive : 3 milliards d'euros" },
        verdict: "Cohérent", constat: "", equivalence_programme: "aucune", mesures_secondaires: [{ id: "p1c2-002", verdict: "hors champ ou non confrontée" }],
        scrutins: [{ numero: 20, date: "2025-02-02", sort: "adopté", sens: "même sens", vote_groupe: { position: "pour", pour: 20, contre: 0, abstention: 0, votants: 20 }, effet: "cohérent", intitule: "l'ensemble du projet de loi fictif.", url_an: "" }],
      },
    ],
  });
  ecrire(path.join(d, "attendus.json"), {
    mesures: 4, confrontables: 3, horsChamp: 1, cles: 1, clesConfrontables: 1, chiffrees: 2, chapitres: 2,
    verdicts: { all: { c: 1, t: 1, s: 1, j: 0, r: 0 }, cle: { c: 1, t: 0, s: 0, j: 0, r: 0 }, ch: { c: 1, t: 1, s: 0, j: 0, r: 0 } },
  });
  const config = path.join(racine, "presidentielle.json");
  ecrire(config, { programmes: [{ ...CFG, enService }] });
  return { dossier: d, config };
}

test("dormant : un programme hors service ne produit AUCUN fichier hors index.json (programmes vide)", () => {
  const r = tmp();
  const { config } = jeuSynthetique(r, false);
  const sortie = path.join(r, "out");
  // Un aperçu précédent laissé sur le disque doit disparaître.
  ecrire(path.join(sortie, "presidentielle", "fic-2027", "programme.json"), { reste: true });
  const res = exporterPresidentielle({ sortie, config, dossierProgrammes: r, log: silence });
  const fichiers = fs.readdirSync(path.join(sortie, "presidentielle"), { recursive: true }).map(String);
  assert.deepEqual(fichiers, ["index.json"]);
  const index = JSON.parse(fs.readFileSync(path.join(sortie, "presidentielle", "index.json"), "utf8")) as IndexPresidentielle;
  assert.deepEqual(index.programmes, []);
  assert.ok(index.generatedAt);
  assert.deepEqual(res.enService, []);
});

test("dossier absent (CI) et programme hors service : l'export n'échoue pas", () => {
  const r = tmp();
  const config = path.join(r, "presidentielle.json");
  ecrire(config, { programmes: [CFG] });
  const sortie = path.join(r, "out");
  exporterPresidentielle({ sortie, config, dossierProgrammes: r, log: silence });
  assert.deepEqual(fs.readdirSync(path.join(sortie, "presidentielle")), ["index.json"]);
});

test("en service (ou forcé) : fichiers, comptes, aucun montant", () => {
  const r = tmp();
  const { config } = jeuSynthetique(r, false);
  const sortie = path.join(r, "out");
  const res = exporterPresidentielle({ sortie, config, dossierProgrammes: r, forcer: ["fic-2027"], log: silence });
  assert.deepEqual(res.enService, ["fic-2027"]);
  const base = path.join(sortie, "presidentielle");
  assert.deepEqual(
    fs.readdirSync(base, { recursive: true }).map(String).filter((f) => f.endsWith(".json")).sort(),
    ["fic-2027/chapitre/p1c1.json", "fic-2027/chapitre/p1c2.json", "fic-2027/chiffrage.json", "fic-2027/programme.json", "index.json"],
  );
  const p = JSON.parse(fs.readFileSync(path.join(base, "fic-2027/programme.json"), "utf8")) as Programme;
  assert.deepEqual(p.verdicts.all, { c: 1, t: 1, s: 1, j: 0, r: 0 });
  assert.equal(p.listeMesures.find((m) => m.id === "p1c1-002")?.chiffree, "R01");
  assert.equal(p.listeMesures.find((m) => m.id === "p1c2-002")?.motifHorsChamp, "Intention générale");
  const brut = fs.readFileSync(path.join(base, "fic-2027/programme.json"), "utf8") + fs.readFileSync(path.join(base, "fic-2027/chiffrage.json"), "utf8");
  assert.ok(!/montant|total_recettes|milliards_euros/.test(brut), "aucun montant exporté");
  const ch = JSON.parse(fs.readFileSync(path.join(base, "fic-2027/chapitre/p1c1.json"), "utf8")) as ChapitreDetail;
  const t = ch.mesures.find((m) => m.id === "p1c1-002")!.scrutins;
  assert.deepEqual(t.map((s) => s.effet).sort(), ["c", "t"]);
  const index = JSON.parse(fs.readFileSync(path.join(base, "index.json"), "utf8")) as IndexPresidentielle;
  assert.deepEqual(index.programmes.map((x) => x.id), ["fic-2027"]);
});

test("contrôle bloquant : un compte faux fait échouer l'export", () => {
  const r = tmp();
  const { config, dossier } = jeuSynthetique(r, true);
  const att = JSON.parse(fs.readFileSync(path.join(dossier, "attendus.json"), "utf8"));
  att.verdicts.all.t = 2;
  ecrire(path.join(dossier, "attendus.json"), att);
  assert.throws(() => exporterPresidentielle({ sortie: path.join(r, "out"), config, dossierProgrammes: r, log: silence }), /comptes faux/);
});

test("contrôle bloquant : statut incohérent avec ses scrutins", () => {
  const r = tmp();
  const { config, dossier } = jeuSynthetique(r, true);
  const f = path.join(dossier, "verdicts", "coherent.json");
  const c = JSON.parse(fs.readFileSync(f, "utf8"));
  c[0].scrutins[0].effet = "tension";
  ecrire(f, c);
  assert.throws(() => exporterPresidentielle({ sortie: path.join(r, "out"), config, dossierProgrammes: r, log: silence }), /incohérent/);
});

test("contrôle bloquant : vigilance inconnue (rien ne se perd en silence)", () => {
  const r = tmp();
  const { config, dossier } = jeuSynthetique(r, true);
  const f = path.join(dossier, "verdicts", "coherent.json");
  const c = JSON.parse(fs.readFileSync(f, "utf8"));
  c[0].scrutins[0].vigilance = ["une remarque jamais vue"];
  ecrire(f, c);
  assert.throws(() => exporterPresidentielle({ sortie: path.join(r, "out"), config, dossierProgrammes: r, log: silence }), /vigilance inconnue/);
});

test("sans chiffrage publié : 0 ligne, anneau vide, provenance toujours exportée ; date au mois", () => {
  const r = tmp();
  const { config, dossier } = jeuSynthetique(r, false);
  fs.rmSync(path.join(dossier, "fic-2027-chiffrees-2.json"));
  const att = JSON.parse(fs.readFileSync(path.join(dossier, "attendus.json"), "utf8"));
  ecrire(path.join(dossier, "attendus.json"), { ...att, chiffrees: 0, verdicts: { ...att.verdicts, ch: { c: 0, t: 0, s: 0, j: 0, r: 0 } } });
  const provenance = "Le parti n’a publié aucun chiffrage. Si le parti publie des données plus récentes, Scrutoir les intégrera.";
  ecrire(config, { programmes: [{ ...CFG, enService: true, publieLe: "2026-07", chiffrage: null, provenanceChiffrage: provenance }] });
  const sortie = path.join(r, "out");
  exporterPresidentielle({ sortie, config, dossierProgrammes: r, log: silence });
  const p = JSON.parse(fs.readFileSync(path.join(sortie, "presidentielle", "fic-2027", "programme.json"), "utf8")) as Programme;
  assert.equal(p.comptes.chiffrees, 0);
  assert.deepEqual(p.listeChiffrees, []);
  assert.equal(p.chiffrage, null);
  assert.equal(p.provenanceChiffrage, provenance);
  assert.equal(p.publieLe, "2026-07");
});

test("configuration : provenance du chiffrage obligatoire, date au jour ou au mois", () => {
  const r = tmp();
  const f = path.join(r, "presidentielle.json");
  ecrire(f, { programmes: [{ ...CFG, provenanceChiffrage: "" }] });
  assert.throws(() => lireConfig(f), /provenanceChiffrage/);
  ecrire(f, { programmes: [{ ...CFG, publieLe: "juillet 2026" }] });
  assert.throws(() => lireConfig(f), /publieLe/);
  ecrire(f, { programmes: [{ ...CFG, publieLe: "2026-07" }] });
  assert.equal(lireConfig(f).programmes[0].publieLe, "2026-07");
});

test("mesures clés désignées hors du programme : provenance exportée, vide ou interne refusée", () => {
  const r = tmp();
  const { config } = jeuSynthetique(r, false);
  const provenanceCles = "Le programme ne désigne aucune mesure clé. Scrutoir retient celles que le parti met en avant sur son site de campagne.";
  ecrire(config, { programmes: [{ ...CFG, enService: true, provenanceCles }] });
  const sortie = path.join(r, "out");
  exporterPresidentielle({ sortie, config, dossierProgrammes: r, log: silence });
  const p = JSON.parse(fs.readFileSync(path.join(sortie, "presidentielle", "fic-2027", "programme.json"), "utf8")) as Programme;
  assert.equal(p.provenanceCles, provenanceCles);
  ecrire(config, { programmes: [{ ...CFG, enService: true }] });
  exporterPresidentielle({ sortie, config, dossierProgrammes: r, log: silence });
  const p2 = JSON.parse(fs.readFileSync(path.join(sortie, "presidentielle", "fic-2027", "programme.json"), "utf8")) as Programme;
  assert.equal("provenanceCles" in p2, false, "absente quand le programme désigne lui-même ses mesures clés");
  const f = path.join(r, "cfg.json");
  ecrire(f, { programmes: [{ ...CFG, provenanceCles: " " }] });
  assert.throws(() => lireConfig(f), /provenanceCles/);
  ecrire(f, { programmes: [{ ...CFG, provenanceCles: "Choisies selon l'arbitrage 3." }] });
  assert.throws(() => lireConfig(f), /provenanceCles/);
});

test("parti sans élu (groupe null) : « Pas de vote », scrutins listés sans vote, date non indiquée", () => {
  const r = tmp();
  const { config, dossier } = jeuSynthetique(r, false);
  const m = JSON.parse(fs.readFileSync(path.join(dossier, "mesures.json"), "utf8"));
  const sansVote = (numero: number, sens = "même sens") => {
    const { vote_lfi: _v, ...b } = scrutinBrut(numero, "sans vote");
    return { ...b, sens };
  };
  const v = (x: unknown, verdict: string, scrutins: unknown[]) => ({ ...(x as object), verdict, constat: "", regle_recherche: [], n_trouves: 0, motif_confrontable: "", scrutins });
  for (const f of ["coherent", "tension", "a-juger", "pas-de-vote-representatif"]) ecrire(path.join(dossier, "verdicts", `${f}.json`), []);
  ecrire(path.join(dossier, "verdicts", "pas-de-vote.json"), [v(m[0], "Pas de vote", [sansVote(11), sansVote(12, "sens inverse")]), v(m[1], "Pas de vote", [sansVote(13)])]);
  ecrire(path.join(dossier, "verdicts", "pas-de-scrutin-public.json"), [v(m[2], "Pas de scrutin public", [])]);
  fs.rmSync(path.join(dossier, "fic-2027-chiffrees-2.json"));
  ecrire(path.join(dossier, "attendus.json"), {
    mesures: 4, confrontables: 3, horsChamp: 1, cles: 1, clesConfrontables: 1, chiffrees: 0, chapitres: 2,
    verdicts: { all: { c: 0, t: 0, s: 1, j: 0, r: 0, v: 2 }, cle: { c: 0, t: 0, s: 0, j: 0, r: 0, v: 1 }, ch: { c: 0, t: 0, s: 0, j: 0, r: 0 } },
  });
  const cfg = { ...CFG, enService: true, groupe: null, publieLe: null, chiffrage: null };
  ecrire(config, { programmes: [cfg] });
  const sortie = path.join(r, "out");
  exporterPresidentielle({ sortie, config, dossierProgrammes: r, log: silence });
  const base = path.join(sortie, "presidentielle", "fic-2027");
  const p = JSON.parse(fs.readFileSync(path.join(base, "programme.json"), "utf8")) as Programme;
  assert.equal(p.groupe, null);
  assert.equal(p.publieLe, null);
  assert.deepEqual(p.verdicts.all, { c: 0, t: 0, s: 1, j: 0, r: 0, v: 2 });
  assert.deepEqual(p.verdicts.ch, { c: 0, t: 0, s: 0, j: 0, r: 0 }, "aucun « v » quand il vaut 0");
  assert.deepEqual(p.listeMesures.map((x) => x.statut), ["v", "v", "s", "h"]);
  const ch = JSON.parse(fs.readFileSync(path.join(base, "chapitre", "p1c1.json"), "utf8")) as ChapitreDetail;
  const sc = ch.mesures[0].scrutins;
  assert.deepEqual(sc.map((x) => [x.effet, x.position, x.votants, x.sens]), [["v", "aucun", 0, "meme"], ["v", "aucun", 0, "inverse"]]);
  // Un vote dans les données d'un parti sans élu, ou un « sans vote » dans un programme avec groupe : refusés.
  const avecVote = { ...sansVote(11), vote_lfi: { position: "pour", pour: 1, contre: 0, abstention: 0, votants_lfi: 1 } };
  ecrire(path.join(dossier, "verdicts", "pas-de-vote.json"), [v(m[0], "Pas de vote", [avecVote]), v(m[1], "Pas de vote", [sansVote(13)])]);
  assert.throws(() => construireProgramme(cfg as ConfigProgramme, dossier), /aucun élu/);
  ecrire(path.join(dossier, "verdicts", "pas-de-vote.json"), [v(m[0], "Pas de vote", [sansVote(11)]), v(m[1], "Pas de vote", [sansVote(13)])]);
  assert.throws(() => construireProgramme({ ...cfg, groupe: CFG.groupe } as ConfigProgramme, dossier), /groupe confronté/);
  // Date : null accepté (le parti n'en indique pas), texte libre toujours refusé.
  const f = path.join(r, "cfg.json");
  ecrire(f, { programmes: [{ ...CFG, publieLe: null }] });
  assert.equal(lireConfig(f).programmes[0].publieLe, null);
  ecrire(f, { programmes: [{ ...CFG, publieLe: null, premiereArchive: "2026-11-20" }] });
  assert.equal(lireConfig(f).programmes[0].premiereArchive, "2026-11-20");
  ecrire(f, { programmes: [{ ...CFG, premiereArchive: "2026-11-20" }] });
  assert.throws(() => lireConfig(f), /premiereArchive/, "une archive ne remplace pas une date donnée par le parti");
});

test("vigilances des deux calculs (groupe, parti) et de l'arbitrage 5 par parti : reconnues", () => {
  const r = tmp();
  const { config, dossier } = jeuSynthetique(r, true);
  const f = path.join(dossier, "verdicts", "tension.json");
  const t = JSON.parse(fs.readFileSync(f, "utf8"));
  t[0].scrutins[0].vigilance = [
    "amendement déposé par un député du parti (Nom Fictif) sur lequel le parti a voté abstention : relevé officiel à vérifier",
    "abstention sur un scrutin de sens inverse, auteur : Nom Fictif, FIC → tension (auteur proche, arbitrage 5)",
    "auteur parmi les rattachements incertains (Nom Fictif) : proximité non tranchée",
  ];
  ecrire(f, t);
  exporterPresidentielle({ sortie: path.join(r, "out"), config, dossierProgrammes: r, log: silence });
  const ch = JSON.parse(fs.readFileSync(path.join(r, "out", "presidentielle", "fic-2027", "chapitre", "p1c1.json"), "utf8")) as ChapitreDetail;
  const s = ch.mesures.find((m) => m.id === "p1c1-002")!.scrutins.find((x) => x.numero === 12)!;
  assert.deepEqual(s.alertes, ["auteur-du-groupe"]);
});

test("égalité à trois (1 pour, 1 contre, 1 abstention) : position partagée, non représentative", () => {
  const r = tmp();
  const { config, dossier } = jeuSynthetique(r, true);
  const f = path.join(dossier, "verdicts", "tension.json");
  const t = JSON.parse(fs.readFileSync(f, "utf8"));
  t[0].scrutins[1] = {
    ...t[0].scrutins[1],
    vote_lfi: undefined,
    vote_groupe: { position: "partagé (pour/contre/abstention)", pour: 1, contre: 1, abstention: 1, votants: 3 },
    effet: "non représentatif",
    vigilance: ["seuls 3 députés du parti ont voté : position non représentative (arbitrage 9)"],
  };
  ecrire(f, t);
  exporterPresidentielle({ sortie: path.join(r, "out"), config, dossierProgrammes: r, log: silence });
  const ch = JSON.parse(fs.readFileSync(path.join(r, "out", "presidentielle", "fic-2027", "chapitre", "p1c1.json"), "utf8")) as ChapitreDetail;
  const s = ch.mesures.find((m) => m.id === "p1c1-002")!.scrutins.find((x) => x.numero === 13)!;
  assert.equal(s.position, "partage");
  assert.equal(s.effet, "r");
});

test("mentions internes : « arbitrage 3 » est signalé, le verbe « harmoniser » ne l'est pas", () => {
  const r = tmp();
  const { dossier } = jeuSynthetique(r, true);
  const f = path.join(dossier, "verdicts", "tension.json");
  const t = JSON.parse(fs.readFileSync(f, "utf8"));
  t[0].scrutins[0].ecart = "Action : harmoniser l'accès au repas à un euro.";
  t[0].scrutins[1].ecart = "Rétrécit un texte qui portait la mesure (arbitrage 3).";
  ecrire(f, t);
  const internes = construireProgramme(CFG, dossier).avertissements.filter((a) => a.includes("mention interne"));
  assert.equal(internes.length, 1);
  assert.match(internes[0], /arbitrage 3/);
});

test("mises à jour des chiffres : exportées, la plus récente d'abord ; invalides ou internes refusées", () => {
  const r = tmp();
  const { config } = jeuSynthetique(r, true);
  const mises = [{ date: "2026-11-20", texte: "première." }, { date: "2026-11-27", texte: "seconde." }];
  ecrire(config, { programmes: [{ ...CFG, enService: true, misesAJour: mises }] });
  exporterPresidentielle({ sortie: path.join(r, "out"), config, dossierProgrammes: r, log: silence });
  const p = JSON.parse(fs.readFileSync(path.join(r, "out", "presidentielle", "fic-2027", "programme.json"), "utf8")) as Programme;
  assert.deepEqual(p.misesAJour.map((m) => m.date), ["2026-11-27", "2026-11-20"]);
  const f = path.join(r, "c.json");
  ecrire(f, { programmes: [{ ...CFG, misesAJour: [{ date: "27/11/2026", texte: "x" }] }] });
  assert.throws(() => lireConfig(f), /mise à jour invalide/);
  ecrire(f, { programmes: [{ ...CFG, misesAJour: [{ date: "2026-11-27", texte: "voir arbitrage 4" }] }] });
  assert.throws(() => lireConfig(f), /mention interne/);
});

// --- Programme publié par étapes (`partiel`) ----------------------------------------------------

const PARTIEL = {
  auDate: "2026-12-20",
  texte: "Le programme complet, et les montants après 2027.",
  periodeChiffrage: "pour 2027 seulement",
  sources: [
    { titre: "Budget fictif", date: "2026-10", url: "https://exemple.fr/budget.pdf" },
    { titre: "Annonce fictive", date: "2026-11-27", url: "https://exemple.fr/annonce" },
  ],
};
const { publieLe: _date, ...SANS_DATE } = CFG;
const CFG_PARTIEL: ConfigProgramme = { ...SANS_DATE, partiel: PARTIEL };

/** Le jeu synthétique, chaque mesure avec son document, page et montant compris. */
function jeuPartiel(r: string) {
  const { dossier, config } = jeuSynthetique(r, false);
  const f = path.join(dossier, "mesures.json");
  const m = JSON.parse(fs.readFileSync(f, "utf8")) as Record<string, unknown>[];
  ecrire(f, m.map((x, i) => ({
    ...x,
    sources: i === 0
      ? [{ document: "x", url: "https://exemple.fr/budget.pdf#page=12", page: 12, date: "2026-10", texte: "t", montant: "9 Md€" }, { document: "y", url: "https://exemple.fr/annonce", page: null, date: "2026-11-27", texte: "t", montant: null }]
      : [{ document: "y", url: "https://exemple.fr/annonce", page: null, date: "2026-11-27", texte: "t", montant: null }],
  })));
  return { dossier, config, mesures: f };
}

test("programme incomplet : `partiel` exporté, aucune date de publication, sources par mesure sans montant", () => {
  const r = tmp();
  const { config } = jeuPartiel(r);
  ecrire(config, { programmes: [{ ...CFG_PARTIEL, enService: true }] });
  const sortie = path.join(r, "out");
  exporterPresidentielle({ sortie, config, dossierProgrammes: r, log: silence });
  const lire = (f: string) => fs.readFileSync(path.join(sortie, "presidentielle", f), "utf8");
  const p = JSON.parse(lire("fic-2027/programme.json")) as Programme;
  const resume = (JSON.parse(lire("index.json")) as IndexPresidentielle).programmes[0];
  for (const x of [p, resume]) {
    assert.deepEqual(x.partiel, PARTIEL);
    assert.equal("publieLe" in x, false, "les anciennes versions de l'app ne doivent pas afficher ce programme");
  }
  assert.deepEqual(p.listeMesures[0].sources, [
    { titre: "Budget fictif", date: "2026-10", url: "https://exemple.fr/budget.pdf#page=12", page: 12 },
    { titre: "Annonce fictive", date: "2026-11-27", url: "https://exemple.fr/annonce" },
  ]);
  assert.ok(p.listeMesures.every((m) => m.sources!.length > 0), "hors champ compris");
  assert.ok(!/montant|Md€/.test(lire("fic-2027/programme.json").replace(PARTIEL.texte, "").replace(CFG.provenanceChiffrage, "").replaceAll(JSON.stringify(PARTIEL.texte).slice(1, -1), "")));
});

test("programme complet : ni `partiel` ni `sources` dans les fichiers, même si les données en ont", () => {
  const r = tmp();
  const { config } = jeuPartiel(r);
  ecrire(config, { programmes: [{ ...CFG, enService: true }] });
  const sortie = path.join(r, "out");
  exporterPresidentielle({ sortie, config, dossierProgrammes: r, log: silence });
  for (const f of ["index.json", "fic-2027/programme.json"]) {
    const t = fs.readFileSync(path.join(sortie, "presidentielle", f), "utf8");
    assert.ok(!/"partiel"|"sources"/.test(t), f);
    assert.match(t, /"publieLe":"2026-11-01"/);
  }
});

test("programme incomplet : une mesure sans document, ou d'un document non listé ou mal daté, bloque l'export", () => {
  const r = tmp();
  const { dossier, mesures } = jeuPartiel(r);
  const m = JSON.parse(fs.readFileSync(mesures, "utf8"));
  const avec = (sources: unknown) => ecrire(mesures, [{ ...m[0], sources }, ...m.slice(1)]);
  avec([]);
  assert.throws(() => construireProgramme(CFG_PARTIEL, dossier), /aucune source/);
  avec([{ document: "z", url: "https://exemple.fr/autre", page: null, date: "2026-10" }]);
  assert.throws(() => construireProgramme(CFG_PARTIEL, dossier), /absente de partiel/);
  avec([{ document: "y", url: "https://exemple.fr/annonce", page: null, date: "2026-11-26" }]);
  assert.throws(() => construireProgramme(CFG_PARTIEL, dossier), /datée du/);
});

test("configuration `partiel` : dates réelles, texte, sources ; rien d'interne", () => {
  const f = path.join(tmp(), "c.json");
  const lit = (x: object) => {
    ecrire(f, { programmes: [x] });
    return lireConfig(f);
  };
  assert.equal(lit(CFG_PARTIEL).programmes[0].partiel?.auDate, "2026-12-20");
  assert.throws(() => lit({ ...CFG_PARTIEL, publieLe: "2026-11-01" }), /publieLe/);
  assert.throws(() => lit({ ...CFG_PARTIEL, publieLe: null }), /publieLe/);
  assert.throws(() => lit(SANS_DATE), /publieLe/, "sans `partiel`, la date reste obligatoire");
  const faux: [object, RegExp][] = [
    [{ auDate: "20/12/2026" }, /auDate/],
    [{ auDate: "2026-02-30" }, /auDate/],
    [{ auDate: "2026-12" }, /auDate/],
    [{ texte: " " }, /texte/],
    [{ texte: "Voir arbitrage 4." }, /mention interne/],
    [{ texte: "Le budget ; la suite." }, /point-virgule/],
    [{ sources: [] }, /sources/],
    [{ sources: [{ ...PARTIEL.sources[0], url: "http://exemple.fr" }] }, /https/],
    [{ sources: [{ ...PARTIEL.sources[0], date: "octobre" }] }, /date de source/],
    [{ sources: [{ ...PARTIEL.sources[0], date: "2026-12-21" }] }, /postérieure/],
    [{ sources: [PARTIEL.sources[0], PARTIEL.sources[0]] }, /double/],
  ];
  for (const [x, motif] of faux) assert.throws(() => lit({ ...CFG_PARTIEL, partiel: { ...PARTIEL, ...x } }), motif, JSON.stringify(x));
});

test("la configuration versionnée est valide et ne met aucun programme en service par erreur", () => {
  const cfg = lireConfig(CONFIG);
  assert.ok(cfg.programmes.length >= 1);
  for (const p of cfg.programmes) assert.equal(typeof p.enService, "boolean");
});

// Vraies données présentes sur le disque (Mac) : comptes exportés = attendus.json. Ignoré en CI.
for (const p of lireConfig(CONFIG).programmes) {
  const dossier = path.join(DOSSIER_PROGRAMMES, p.dossier);
  const present = fs.existsSync(path.join(dossier, "mesures.json")) && fs.existsSync(path.join(dossier, "attendus.json"));
  test(`données réelles ${p.id} : comptes exportés = attendus.json`, { skip: present ? false : "données absentes (normal en CI)" }, () => {
    const sortie = tmp();
    exporterPresidentielle({ sortie, forcer: [p.id], log: silence });
    const base = path.join(sortie, "presidentielle", p.id);
    const prog = JSON.parse(fs.readFileSync(path.join(base, "programme.json"), "utf8")) as Programme;
    const att = JSON.parse(fs.readFileSync(path.join(dossier, "attendus.json"), "utf8"));
    for (const k of ["mesures", "confrontables", "horsChamp", "cles", "clesConfrontables", "chiffrees"]) assert.equal((prog.comptes as any)[k], att[k], k);
    assert.deepEqual(prog.verdicts, att.verdicts);
    // Recompte indépendant depuis les mesures exportées.
    assert.deepEqual(comptesDe(prog.listeMesures.map((m) => m.statut)), att.verdicts.all);
    assert.equal(confrontables(prog.verdicts.all) + prog.comptes.horsChamp, prog.comptes.mesures);
    // Un fichier par chapitre, + programme.json + chiffrage.json, dans le dossier du programme ; plus index.json.
    // On ne compte que CE programme : les autres programmes en service sont exportés à côté (sinon, dès
    // que deux programmes sont en service, chacun compte les fichiers de l'autre et la CI bloque le déploiement).
    assert.equal(fs.readdirSync(path.join(base, "chapitre")).length, prog.chapitres.length);
    const n = fs.readdirSync(base, { recursive: true }).map(String).filter((f) => f.endsWith(".json")).length;
    assert.equal(n, prog.chapitres.length + 2);
    assert.ok(fs.existsSync(path.join(sortie, "presidentielle", "index.json")));
    // La construction directe donne le même résultat.
    assert.deepEqual(construireProgramme(p, dossier).programme.verdicts, att.verdicts);
  });
}
