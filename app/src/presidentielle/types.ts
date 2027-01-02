// Rubrique Présidentielle 2027 : forme des fichiers statiques data/presidentielle/**.
// Écrits par pipeline/src/exportPresidentielle.ts, lus par l'app (presidentielle/donnees.ts).
// Aucun pourcentage nulle part : uniquement des nombres.

/** Statut public d'une mesure. c cohérent · t tension · s sans scrutin public · j à juger ·
 *  r sans vote représentatif · v pas de vote (le parti n'a aucun élu à l'Assemblée : scrutins listés,
 *  aucun verdict) · h hors champ (aucun vote ne peut la porter). */
export type Statut = "c" | "t" | "s" | "j" | "r" | "v" | "h";
/** Les trois familles publiques : cohérent, tension, neutre (= s + j + r + v). */
export type Famille = "c" | "t" | "n";
/** Périmètre choisi sur l'écran programme : tout le programme, mesures clés, chiffrées. */
export type Perimetre = "all" | "cle" | "ch";
export type Filtre = "toutes" | Famille;
export type SousNeutre = "tout" | "s" | "j" | "r" | "v";

export interface Comptes {
  c: number;
  t: number;
  s: number;
  j: number;
  r: number;
  /** Pas de vote : le parti n'a aucun élu à l'Assemblée. Présent seulement quand il vaut plus de 0, pour que
   *  les fichiers des programmes déjà publiés (et leurs attendus.json) restent identiques. */
  v?: number;
}

export interface GroupeRef {
  uid: string;
  abrev: string;
  libelle: string;
}

/** Base de scrutins contre laquelle le programme a été confronté (limites de la méthode). */
export interface BaseScrutins {
  scrutins: number;
  du: string; // AAAA-MM-JJ
  au: string;
}

/** Programme publié par étapes : ce que Scrutoir confronte n'est pas encore le programme complet. Absent pour
 *  un programme complet, dont les fichiers exportés ne changent pas. */
export interface Partiel {
  /** Jour auquel l'état des publications a été relevé, AAAA-MM-JJ. */
  auDate: string;
  /** Ce qui ne figure pas encore dans la fiche, en clair. */
  texte: string;
  /** Période couverte par les montants du parti (« pour 2027 seulement »), si elle est limitée. */
  periodeChiffrage?: string;
  /** Documents pris en compte. Date AAAA-MM-JJ, ou AAAA-MM quand le document ne donne que le mois. */
  sources: { titre: string; date: string; url: string }[];
}

/** Document où figure une mesure (programme publié par étapes seulement). */
export interface SourceMesure {
  titre: string;
  date: string;
  url: string;
  page?: number;
}

/** Une entrée de data/presidentielle/index.json (programme EN SERVICE uniquement). */
export interface ProgrammeResume {
  id: string;
  alias: string[];
  parti: string;
  /** Groupe confronté à l'Assemblée ; null = le parti n'a aucun élu à l'Assemblée : chaque mesure liste
   *  ses scrutins, sans vote ni verdict (« Pas de vote. Pas de verdict. »). */
  groupe: GroupeRef | null;
  /** AAAA-MM-JJ, ou AAAA-MM quand le document du parti ne donne que le mois ; null = date non indiquée par le parti.
   *  Absent quand `partiel` est présent : un programme incomplet n'a pas de date de publication (et les versions
   *  de l'app antérieures à `partiel`, qui exigent cette date, n'affichent pas le programme sans l'avertissement). */
  publieLe?: string | null;
  /** Quand le parti n'indique aucune date (publieLe null) : première archive connue du document, AAAA-MM-JJ.
   *  Affichée comme telle (« première archive connue »), jamais comme date de publication. */
  premiereArchive?: string;
  partiel?: Partiel;
  mesures: number;
  chiffrees: number;
  base: BaseScrutins;
}

export interface IndexPresidentielle {
  generatedAt: string;
  programmes: ProgrammeResume[];
}

export interface ChapitreResume {
  id: string; // « p2c2 »
  partie: number;
  partieTitre: string;
  numero: number;
  titre: string;
  url: string | null;
  mesures: number;
  horsChamp: number;
}

/** Mesure en version légère (programme.json) : de quoi lister, filtrer et compter. */
export interface MesureLegere {
  id: string;
  chapitre: string;
  section: string | null;
  texte: string;
  cle: boolean;
  sousMesureDe: string | null;
  statut: Statut;
  nScrutins: number;
  motifHorsChamp?: string;
  /** Documents où figure la mesure (programme publié par étapes seulement). */
  sources?: SourceMesure[];
  /** Code de la ligne du chiffrage dont c'est la mesure principale (« D13 »). */
  chiffree?: string;
}

export interface MiseAJour {
  date: string;
  texte: string;
}

export interface LigneChiffree {
  code: string; // R01…R14, D01…D14
  type: "recette" | "depense";
  libelle: string;
  statut: Exclude<Statut, "h">;
  /** Mesure principale du programme confrontée pour cette ligne, ou null (confrontée sur son libellé). */
  mesure: string | null;
  /** Autres mesures du programme rattachées à la ligne (avec leur statut). */
  secondaires: { id: string; statut: Statut }[];
  /** Document du parti qui donne le montant, quand il y en a plusieurs (« Programme, p. 27 »). */
  source?: string;
}

export interface Programme extends ProgrammeResume {
  livre: { titre: string; url: string };
  /** Document de chiffrage principal du parti ; null = le parti n'en a publié aucun. */
  chiffrage: { titre: string; url: string; date: string } | null;
  /** D'où viennent les montants, pourquoi ceux-là, et la promesse d'intégrer des données plus fraîches
   *  (arbitrage du 27/11/2026 : toujours affichée, chiffrage complet, partiel ou absent). */
  provenanceChiffrage: string | null;
  /** D'où viennent les mesures clés et pourquoi, quand le programme lui-même n'en désigne pas (ex. Villepin :
   *  les 80 propositions « L'essentiel » du site de campagne). Absent : le programme les désigne lui-même. */
  provenanceCles?: string;
  /** Mises à jour des chiffres après publication, la plus récente en premier (date AAAA-MM-JJ, ce qui a changé). */
  misesAJour: MiseAJour[];
  comptes: {
    mesures: number;
    confrontables: number;
    horsChamp: number;
    cles: number;
    clesConfrontables: number;
    chiffrees: number;
  };
  verdicts: Record<Perimetre, Comptes>;
  chapitres: ChapitreResume[];
  listeMesures: MesureLegere[];
  listeChiffrees: LigneChiffree[];
}

/** Effet d'un scrutin sur le verdict de la mesure.
 *  c cohérent · t tension · j à juger · r position non représentative (3 votants ou moins) ·
 *  o abstention sur un texte de sens inverse d'un autre groupe (sans effet) ·
 *  x aucun votant du groupe sur un texte de sens inverse (sans effet) ·
 *  v pas de vote : le parti n'a aucun élu à l'Assemblée (position « aucun », décomptes à 0, jamais affichés). */
export type Effet = "c" | "t" | "j" | "r" | "o" | "x" | "v";

export type PositionGroupe = "pour" | "contre" | "abstention" | "partage" | "aucun";

/** Alerte affichée sur un scrutin (formulée côté app). */
export type Alerte = "intitule-seul" | "auteur-du-groupe";

export interface ScrutinConfronte {
  numero: number;
  uid: string;
  date: string;
  sort: "adopte" | "rejete";
  sens: "meme" | "inverse";
  effet: Effet;
  position: PositionGroupe;
  pour: number;
  contre: number;
  abstention: number;
  votants: number;
  /** Intitulé officiel du scrutin, mot pour mot (sans le « Sur » de tête). */
  intitule: string;
  dossier?: string | null;
  base?: "dispositif" | "intitule" | "dossier";
  /** Extrait verbatim du texte voté qui porte la mesure. */
  extrait?: string;
  /** Écart relevé entre le scrutin et la mesure. */
  ecart?: string;
  note?: string;
  /** Pourquoi le même sens se discute (statut « à juger »). */
  raisonAJuger?: string;
  alertes: Alerte[];
}

export interface MesureDetail {
  id: string;
  scrutins: ScrutinConfronte[];
}

/** data/presidentielle/<id>/chapitre/<chapitreId>.json */
export interface ChapitreDetail {
  id: string;
  mesures: MesureDetail[];
}

/** data/presidentielle/<id>/chiffrage.json : scrutins des lignes confrontées sur leur libellé. */
export interface ChiffrageDetail {
  lignes: {
    code: string;
    raisonAJuger?: string;
    scrutins: ScrutinConfronte[];
  }[];
}
