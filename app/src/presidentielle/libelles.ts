// Rubrique Présidentielle 2027 : libellés publics (purs, testés). Règles : des nombres, jamais
// de pourcentage ; une tension est un écart à débattre, pas une contradiction ; les intitulés
// officiels et les textes des mesures sont recopiés tels quels, jamais résumés.
import type { Comptes, Effet, Famille, Perimetre, PositionGroupe, Programme, ProgrammeResume, ScrutinConfronte, SourceMesure, Statut } from "./types";
import { neutres } from "./logique";

const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

/** 1069 → « 1 069 » (espace insécable, à la française). */
export function nombre(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

/** « 2026-11-06 » → « 6 novembre 2026 » (« 1er » le premier du mois) ; « 2026-07 » → « juillet 2026 ». */
export function dateLongue(iso: string | null | undefined): string {
  const m = (iso ?? "").match(/^(\d{4})-(\d{2})(?:-(\d{2}))?/);
  if (!m) return "";
  if (!m[3]) return `${MOIS[Number(m[2]) - 1] ?? ""} ${m[1]}`;
  const j = Number(m[3]);
  return `${j === 1 ? "1er" : j} ${MOIS[Number(m[2]) - 1] ?? ""} ${m[1]}`;
}

/** « Publié le 6 novembre 2026 », ou « Publié en juillet 2026 » quand le parti ne donne que le mois.
 *  null : le parti n'indique aucune date. On le dit, sans en inventer, avec la première archive connue si on l'a. */
export function datePublication(iso: string | null | undefined, premiereArchive?: string): string {
  if (iso === null) {
    const a = dateLongue(premiereArchive);
    return a ? `Date de publication non indiquée par le parti · première archive connue le ${a}` : "Date de publication non indiquée par le parti";
  }
  const d = dateLongue(iso);
  if (!d) return "";
  return /^\d{4}-\d{2}$/.test(iso ?? "") ? `Publié en ${d}` : `Publié le ${d}`;
}

export const pluriel = (n: number, un: string, plusieurs: string) => (n > 1 ? plusieurs : un);

// ---------------------------------------------------------------------------------------------
// Programme complet ou publié par étapes (`partiel`). Tout libellé qui change entre les deux est ici :
// les écrans n'écrivent jamais eux-mêmes « Tout le programme » ni « Publié le » (vérifié par les tests).

type AvecDate = Pick<ProgrammeResume, "publieLe" | "premiereArchive" | "partiel">;
type AvecPartiel = Pick<ProgrammeResume, "partiel">;

/** Sous le nom du parti : date de publication, ou « Programme incomplet au 2 janvier 2027 ». */
export const dateProgramme = (p: AvecDate): string =>
  p.partiel ? `Programme incomplet au ${dateLongue(p.partiel.auDate)}` : datePublication(p.publieLe, p.premiereArchive);

/** Titre de la liste : « Publiés » serait faux dès qu'un programme est incomplet. */
export const titreListe = (programmes: AvecPartiel[]) => (programmes.some((p) => p.partiel) ? "Programmes" : "Publiés");

export const nomPerimetreTout = (p: AvecPartiel) => (p.partiel ? "Mesures publiées à ce jour" : "Tout le programme");

/** « 1 069 mesures, dont 28 chiffrées par le parti » (« mesures publiées à ce jour » si incomplet). */
export function compteMesures(p: Pick<ProgrammeResume, "mesures" | "chiffrees" | "partiel">): string {
  const chiffrees = p.chiffrees > 0 ? `dont ${nombre(p.chiffrees)} ${pluriel(p.chiffrees, "chiffrée", "chiffrées")} par le parti` : "aucune mesure chiffrée par le parti";
  const mesures = `${nombre(p.mesures)} ${pluriel(p.mesures, "mesure", "mesures")}`;
  return `${mesures}${p.partiel ? ` ${pluriel(p.mesures, "publiée", "publiées")} à ce jour` : ""}, ${chiffrees}`;
}

/** Ligne d'un programme dans la liste. */
export const ligneProgramme = (p: ProgrammeResume): string =>
  p.groupe ? `Face au groupe ${p.groupe.abrev} · ${compteMesures(p)}` : `Aucun élu à l’Assemblée : pas de vote, pas de verdict · ${compteMesures(p)}`;

export const TITRE_PARTIEL = "Programme pas encore complet";
export const textePartiel = (auDate: string) =>
  `Le parti publie son programme par étapes. Scrutoir confronte ce qui est sorti au ${dateLongue(auDate)}. Ce n’est ni le programme final, ni son budget. La fiche sera mise à jour quand le programme complet sortira.`;

/** « Titre du document, p. 12, octobre 2026 ». */
export const libelleSource = (s: Pick<SourceMesure, "titre" | "date" | "page">) => [s.titre, s.page ? `p. ${s.page}` : "", dateLongue(s.date)].filter(Boolean).join(", ");

export function echelleSelection(p: Programme, id: Perimetre): string {
  if (id === "all") return `${nombre(p.comptes.confrontables)} confrontables sur ${nombre(p.comptes.mesures)}`;
  if (id === "cle" && p.partiel && p.comptes.cles === 0) return "Aucune désignée à ce jour";
  if (id === "cle") return `${nombre(p.comptes.clesConfrontables)} confrontables sur ${nombre(p.comptes.cles)}`;
  return `${nombre(p.comptes.chiffrees)} sur ${nombre(p.comptes.mesures)}`;
}

export function libelleAnneaux(p: Programme): string {
  const v = p.verdicts;
  return `${nomPerimetreTout(p)} : ${comptesEnLettres(v.all)}. Mesures clés : ${comptesEnLettres(v.cle)}. Chiffrées par le parti : ${comptesEnLettres(v.ch)}.`;
}

export const legendeAnneaux = (p: AvecPartiel) =>
  p.partiel
    ? "Anneau extérieur : les mesures publiées à ce jour. Puis les mesures clés, puis les mesures chiffrées. Chaque anneau fait le tour de son propre total."
    : "Anneau extérieur : tout le programme. Puis ses mesures clés, puis ses mesures chiffrées. Chaque anneau fait le tour de son propre total.";

/** Phrase sous les filtres : ce que contient le périmètre choisi, et d'où il vient. */
export function noteDePerimetre(p: Programme, perimetre: Perimetre): string {
  if (perimetre === "all")
    return `+ ${nombre(p.comptes.horsChamp)} mesures hors champ, à part, chacune avec son motif : aucun vote de l’Assemblée ne peut les porter.`;
  if (perimetre === "cle" && p.comptes.cles === 0)
    return p.partiel ? "Aucune mesure clé : le parti n’en désigne pas dans les documents publiés à ce jour." : "Le parti ne désigne aucune mesure clé dans son programme.";
  if (perimetre === "cle" && p.provenanceCles)
    return `${p.provenanceCles} Elles correspondent à ${nombre(p.comptes.cles)} mesures du programme : ${nombre(p.comptes.clesConfrontables)} confrontables, ${nombre(p.comptes.cles - p.comptes.clesConfrontables)} hors champ.`;
  if (perimetre === "cle")
    return `Les ${nombre(p.comptes.cles)} mesures que le parti désigne comme clés dans son programme : ${nombre(p.comptes.clesConfrontables)} confrontables, ${nombre(p.comptes.cles - p.comptes.clesConfrontables)} hors champ.`;
  const provenance = p.provenanceChiffrage ? ` ${p.provenanceChiffrage}` : "";
  if (p.comptes.chiffrees === 0) return `Le parti n’a publié aucun chiffrage de ses mesures.${provenance}`;
  const n = p.comptes.chiffrees;
  if (p.partiel) return `${nombre(n)} ${pluriel(n, "mesure chiffrée", "mesures chiffrées")}${p.partiel.periodeChiffrage ? `, ${p.partiel.periodeChiffrage}` : ""}.${provenance}`;
  const qui = n > 1 ? `Les ${nombre(n)} mesures que le parti a chiffrées lui-même` : "La seule mesure que le parti a chiffrée lui-même";
  // Montants tirés de plusieurs documents du parti : la provenance les nomme, la note ne cite pas un seul titre.
  const plusieursSources = p.listeChiffrees.some((l) => !!l.source);
  return (p.chiffrage && !plusieursSources ? `${qui}, dans « ${p.chiffrage.titre} » (${p.chiffrage.date}).` : `${qui}.`) + provenance;
}

/** « Chiffres mis à jour le 27 novembre 2026 : … » (une ligne par mise à jour, dite telle quelle). */
export const ligneMiseAJour = (m: { date: string; texte: string }) => `Chiffres mis à jour le ${dateLongue(m.date)} : ${m.texte}`;

export const GLYPHE: Record<Famille, string> = { c: "=", t: "≠", n: "∅" };

export function familleStatut(s: Statut): Famille {
  return s === "c" ? "c" : s === "t" ? "t" : "n";
}

/** Libellé d'un statut, tel qu'il s'affiche sous une mesure. */
export const MOT_STATUT: Record<Statut, string> = {
  c: "Cohérent",
  t: "Tension",
  s: "Sans scrutin public",
  j: "À juger",
  r: "Sans vote représentatif",
  v: "Pas de vote",
  h: "Hors champ",
};

/** Le parti n'a aucun élu à l'Assemblée (ni député du parti, ni le candidat) : aucun vote à confronter. */
export const PHRASE_SANS_ELU = "Le parti n’a aucun élu à l’Assemblée : pas de vote, pas de verdict.";

/** Phrase d'explication des puces du neutre. */
export const EXPLICATION_NEUTRE = {
  tout: "Ni cohérentes ni en tension : aucun verdict n’est donné sur ces mesures.",
  s: "Aucun scrutin public de cette législature ne porte la mesure. Un silence n’est pas un désaccord.",
  j: "Le même sens se discute. Les faits sont là, le verdict revient au lecteur.",
  r: "Trois députés du groupe ou moins ont voté. Le vote est affiché, il ne vaut pas verdict.",
  v: "Le parti n’a aucun élu à l’Assemblée : aucun vote à confronter, donc aucun verdict. Les scrutins trouvés restent listés.",
} as const;

export const PHRASE_TENSION = "Une tension est un écart à débattre, pas une contradiction.";
export const PHRASE_NON_PARTICIPATION = "Ne pas prendre part au vote est une façon de ne pas voter un texte, sans voter contre.";
export const PHRASE_MONTANTS = "Les montants ne sont pas repris ici : Scrutoir compare aux votes, il ne chiffre pas.";

/** « = 12  ≠ 4  ∅ 30 » (espaces insécables doublés entre les comptes). */
export function ligneComptes(k: Comptes, sep = "  "): string {
  return [`= ${nombre(k.c)}`, `≠ ${nombre(k.t)}`, `∅ ${nombre(neutres(k))}`].join(sep).replace(/ /g, " ");
}

/** Comptes en toutes lettres, pour les lecteurs d'écran. */
export function comptesEnLettres(k: Comptes): string {
  return `${nombre(k.c)} ${pluriel(k.c, "cohérente", "cohérentes")}, ${nombre(k.t)} en tension, ${nombre(neutres(k))} ${pluriel(neutres(k), "neutre", "neutres")}`;
}

/** Détail du neutre : « 25 sans scrutin public · 4 à juger · 1 sans vote représentatif ». */
export function detailNeutre(k: Comptes): string {
  return (
    [
      [k.s, "sans scrutin public"],
      [k.j, "à juger"],
      [k.r, "sans vote représentatif"],
      [k.v ?? 0, "sans vote (aucun élu)"],
    ] as [number, string][]
  )
    .filter(([n]) => n > 0)
    .map(([n, l]) => `${nombre(n)} ${l}`)
    .join(" · ");
}

/** Annonce polie après filtrage : « 33 mesures affichées ». */
export function annonceFiltre(n: number, unite: "mesure" | "ligne" = "mesure"): string {
  if (n === 0) return unite === "ligne" ? "Aucune ligne affichée" : "Aucune mesure affichée";
  return `${nombre(n)} ${unite}${n > 1 ? "s" : ""} ${pluriel(n, "affichée", "affichées")}`;
}

export function libelleScrutinsPublics(n: number): string {
  return `${nombre(n)} ${pluriel(n, "scrutin public", "scrutins publics")}`;
}

/** Méta sous une mesure dans une liste : « Tension · 3 scrutins publics ». */
export function metaMesure(statut: Statut, nScrutins: number): string {
  if ((statut === "c" || statut === "t" || statut === "j" || statut === "v") && nScrutins > 0) return `${MOT_STATUT[statut]} · ${libelleScrutinsPublics(nScrutins)}`;
  return MOT_STATUT[statut];
}

export const sortLibelle = (s: ScrutinConfronte["sort"]) => (s === "adopte" ? "Adopté" : "Rejeté");
export const sensLibelle = (s: ScrutinConfronte["sens"]) => (s === "meme" ? "Même sens que la mesure" : "Sens inverse de la mesure");

/** Intitulé officiel, mot pour mot, précédé du « Sur » de l'Assemblée. */
export function intituleAffiche(s: Pick<ScrutinConfronte, "intitule">): string {
  const t = s.intitule.trim();
  return /^sur\b/i.test(t) ? t[0].toUpperCase() + t.slice(1) : `Sur ${t}`;
}

/** Phrase du verdict d'une mesure, avec ses nombres (jamais de part ni de pourcentage). */
export function phraseVerdict(statut: Statut, scrutins: Pick<ScrutinConfronte, "effet" | "votants">[]): string {
  const n = scrutins.length;
  const cpt = (e: Effet[]) => scrutins.filter((s) => e.includes(s.effet)).length;
  const t = cpt(["t"]), c = cpt(["c"]), j = cpt(["j"]), z = cpt(["r", "o", "x"]);
  const reste: string[] = [];
  const autres = (k: number, phraseSeule: string, phraseListe: string) => ({ k, phraseSeule, phraseListe });
  const parts = [
    autres(c, `${pluriel(c, "L’autre va", `Les ${nombre(c)} autres vont`)} dans son sens.`, `${nombre(c)} ${pluriel(c, "va", "vont")} dans son sens`),
    autres(j, `${pluriel(j, "L’autre est à juger", `Les ${nombre(j)} autres sont à juger`)}.`, `${nombre(j)} ${pluriel(j, "est", "sont")} à juger`),
    autres(z, `${pluriel(z, "L’autre est sans effet", `Les ${nombre(z)} autres sont sans effet`)} sur le verdict.`, `${nombre(z)} ${pluriel(z, "est", "sont")} sans effet sur le verdict`),
  ].filter((p) => p.k > 0);
  if (statut === "t") {
    const tousSansVotant = t > 0 && scrutins.filter((s) => s.effet === "t").every((s) => s.votants === 0);
    const tete = `${nombre(t)} ${pluriel(t, "des", "des")} ${nombre(n)} scrutins retenus ${pluriel(t, "s’écarte", "s’écartent")} de la mesure${tousSansVotant ? ` : le groupe n’y a pas pris part` : ""}.`;
    if (n === t) return t === 1 ? `Le seul scrutin retenu s’écarte de la mesure${tousSansVotant ? " : le groupe n’y a pas pris part" : ""}.` : tete;
    if (parts.length === 1) return `${tete} ${parts[0].phraseSeule}`;
    reste.push(...parts.map((p) => p.phraseListe));
    return `${tete} Parmi les autres : ${reste.join(", ")}.`;
  }
  if (statut === "c") {
    if (n === 1) return "Le seul scrutin retenu va dans le sens de la mesure.";
    if (c === n) return `Les ${nombre(n)} scrutins retenus vont dans le sens de la mesure.`;
    return `${nombre(c)} des ${nombre(n)} scrutins retenus vont dans le sens de la mesure. ${nombre(n - c)} ${pluriel(n - c, "est", "sont")} sans effet sur le verdict.`;
  }
  if (statut === "j") return "Le même sens se discute. Voici les faits, sans verdict : à chacun de juger.";
  if (statut === "r") return "Trois députés du groupe ou moins ont voté. Le vote est affiché, il ne vaut pas verdict.";
  if (statut === "v")
    return `Pas de verdict : le parti n’a aucun élu à l’Assemblée. ${n === 1 ? "Le scrutin trouvé est listé" : `Les ${nombre(n)} scrutins trouvés sont listés`}, sans vote à ${n === 1 ? "lui" : "leur"} opposer.`;
  if (statut === "s") return "Aucun scrutin public de cette législature ne porte la mesure. Un silence n’est pas un désaccord.";
  return "Aucun vote de l’Assemblée ne peut porter cette mesure.";
}

/** Position du groupe en mots (pour les lignes regroupées et les lecteurs d'écran). */
export function positionEnMots(p: PositionGroupe): string {
  return p === "pour" ? "vote pour" : p === "contre" ? "vote contre" : p === "abstention" ? "s’abstient" : p === "partage" ? "se partage" : "ne prend pas part au vote";
}

/** Ligne regroupée : « Le groupe vote contre les 12 ». */
export function phraseGroupe(p: PositionGroupe, n: number): string {
  const nb = nombre(n);
  if (p === "pour") return `Le groupe vote pour les ${nb}`;
  if (p === "contre") return `Le groupe vote contre les ${nb}`;
  if (p === "abstention") return `Le groupe s’abstient sur les ${nb}`;
  if (p === "partage") return `Le groupe se partage sur les ${nb}`;
  return `Aucun député du groupe n’a pris part aux ${nb}`;
}

/** Résultat d'un lot : « tous rejetés », « tous adoptés », « 3 adoptés, 9 rejetés ». */
export function sortsDuLot(l: Pick<ScrutinConfronte, "sort">[]): string {
  const a = l.filter((s) => s.sort === "adopte").length;
  const r = l.length - a;
  if (a === 0) return l.length === 2 ? "tous deux rejetés" : "tous rejetés";
  if (r === 0) return l.length === 2 ? "tous deux adoptés" : "tous adoptés";
  return `${nombre(a)} ${pluriel(a, "adopté", "adoptés")}, ${nombre(r)} ${pluriel(r, "rejeté", "rejetés")}`;
}

/** Titre d'un lot : « 12 amendements du 28 novembre 2024 » (« scrutins » si pas tous des amendements). */
export function titreLot(l: Pick<ScrutinConfronte, "intitule" | "date">[]): string {
  const amdts = l.every((s) => /^(l[’']|le |les )?(sous-)?amendements?\b/i.test(s.intitule.trim()) || /^l[’']amendement|^le sous-amendement|^les amendements/i.test(s.intitule.trim()));
  return `${nombre(l.length)} ${amdts ? "amendements" : "scrutins"} du ${dateLongue(l[0]?.date)}`;
}

/** Explication d'un scrutin sans effet sur le verdict. */
export function phraseSansEffet(s: Pick<ScrutinConfronte, "effet" | "votants" | "position">): string | null {
  if (s.effet === "r") return `${s.votants > 1 ? `Seuls ${nombre(s.votants)} députés du groupe ont voté` : "Un seul député du groupe a voté"} : position non représentative, sans effet sur le verdict.`;
  if (s.effet === "o") return "Abstention sur un texte de sens inverse déposé par un autre groupe : sans effet sur le verdict.";
  if (s.effet === "x") return `${PHRASE_NON_PARTICIPATION} Sur un texte de sens inverse, la méthode ne compte pas ce cas en tension.`;
  return null;
}

/** Alerte affichée sur un scrutin. */
export const TEXTE_ALERTE = {
  "intitule-seul": "⚠ Rapproché sur son seul intitulé : le texte de la résolution n’est pas dans la base.",
  "auteur-du-groupe": "⚠ Amendement déposé par un député du groupe, qui a voté contre : relevé officiel à vérifier.",
} as const;

/** Libellé d'un décompte pour lecteur d'écran. */
export function decompteEnLettres(s: Pick<ScrutinConfronte, "pour" | "contre" | "abstention" | "votants"> & { effet?: Effet }): string {
  if (s.effet === "v") return "Pas de vote : le parti n’a aucun élu à l’Assemblée";
  if (s.votants === 0) return "Aucun député du groupe n’a pris part au vote";
  return `Vote du groupe : ${nombre(s.pour)} pour, ${nombre(s.contre)} contre, ${nombre(s.abstention)} abstention${s.abstention > 1 ? "s" : ""}, ${nombre(s.votants)} ${pluriel(s.votants, "votant", "votants")}`;
}
