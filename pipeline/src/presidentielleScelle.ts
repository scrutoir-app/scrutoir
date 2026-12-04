/**
 * Rubrique Présidentielle 2027 : « scellé » des données d'un programme dormant.
 *
 * Le dépôt est public et les fichiers d'analyse d'un programme ne doivent sortir qu'à sa mise en
 * service. Pour que cette mise en service tourne sur GitHub Actions (et plus sur le Mac), ces fichiers
 * voyagent chiffrés dans pipeline/programmes/<dossier>.scelle ; la clé n'existe que sur le Mac
 * (programmes/<dossier>/.cle-scelle, non suivi) et dans le secret GitHub PRESIDENTIELLE_CLE.
 *
 * Format : « SCELLE01 » · iv (12 o) · tag (16 o) · AES-256-GCM( gzip( JSON ) ), l'id du programme
 * en données associées (un scellé ne s'ouvre que pour son programme). Dans le JSON, un fichier texte
 * (UTF-8 valide) est gardé tel quel, pour que gzip le compresse bien ; les autres sont en base64.
 * Fonctions pures, sans I/O.
 */
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { gunzipSync, gzipSync } from "node:zlib";

const MAGIC = Buffer.from("SCELLE01", "ascii");
const IV = 12;
const TAG = 16;

export interface Ouvert {
  programme: string;
  /** Date ISO du scellement. */
  scelleLe: string;
  /** Chemins relatifs au dossier du programme → contenu. */
  fichiers: Record<string, Buffer>;
}

/** Nouvelle clé aléatoire (32 octets), en base64. */
export const nouvelleCle = (): string => randomBytes(32).toString("base64");

/** Clé base64 → 32 octets ; refuse tout le reste (secret mal collé, vide, tronqué). */
export function lireCle(texte: string | undefined): Buffer {
  const b = Buffer.from((texte ?? "").trim(), "base64");
  if (b.length !== 32) throw new Error("clé de scellé invalide : 32 octets en base64 attendus");
  return b;
}

/** Un chemin de fichier scellé doit rester dans le dossier du programme. */
export function cheminSur(rel: string): boolean {
  return rel.length > 0 && !rel.startsWith("/") && !rel.includes("\\") && rel.split("/").every((s) => s !== "" && s !== "." && s !== "..");
}

export const empreinte = (b: Buffer): string => createHash("sha256").update(b).digest("hex");

type Encode = { texte: string } | { base64: string };
function encoder(b: Buffer): Encode {
  const t = b.toString("utf8");
  return Buffer.from(t, "utf8").equals(b) ? { texte: t } : { base64: b.toString("base64") };
}

export function sceller(programme: string, fichiers: Record<string, Buffer>, cle: Buffer, maintenant = new Date()): Buffer {
  for (const rel of Object.keys(fichiers)) if (!cheminSur(rel)) throw new Error(`chemin refusé dans le scellé : ${rel}`);
  const contenu = {
    programme,
    scelleLe: maintenant.toISOString(),
    fichiers: Object.fromEntries(Object.keys(fichiers).sort().map((rel) => [rel, encoder(fichiers[rel])])),
  };
  const iv = randomBytes(IV);
  const c = createCipheriv("aes-256-gcm", cle, iv);
  c.setAAD(Buffer.from(programme, "utf8"));
  const chiffre = Buffer.concat([c.update(gzipSync(Buffer.from(JSON.stringify(contenu), "utf8"))), c.final()]);
  return Buffer.concat([MAGIC, iv, c.getAuthTag(), chiffre]);
}

export function desceller(programme: string, scelle: Buffer, cle: Buffer): Ouvert {
  if (scelle.length < MAGIC.length + IV + TAG || !scelle.subarray(0, MAGIC.length).equals(MAGIC)) throw new Error("fichier scellé illisible (en-tête inconnu)");
  const iv = scelle.subarray(MAGIC.length, MAGIC.length + IV);
  const tag = scelle.subarray(MAGIC.length + IV, MAGIC.length + IV + TAG);
  const d = createDecipheriv("aes-256-gcm", cle, iv);
  d.setAAD(Buffer.from(programme, "utf8"));
  d.setAuthTag(tag);
  let clair: Buffer;
  try {
    clair = Buffer.concat([d.update(scelle.subarray(MAGIC.length + IV + TAG)), d.final()]);
  } catch {
    throw new Error(`scellé de ${programme} : clé fausse, programme différent ou fichier altéré`);
  }
  const contenu = JSON.parse(gunzipSync(clair).toString("utf8")) as { programme: string; scelleLe: string; fichiers: Record<string, Encode> };
  if (contenu.programme !== programme) throw new Error(`scellé de ${contenu.programme}, pas de ${programme}`);
  const fichiers: Record<string, Buffer> = {};
  for (const [rel, e] of Object.entries(contenu.fichiers)) {
    if (!cheminSur(rel)) throw new Error(`chemin refusé dans le scellé : ${rel}`);
    fichiers[rel] = "texte" in e ? Buffer.from(e.texte, "utf8") : Buffer.from(e.base64, "base64");
  }
  return { programme, scelleLe: contenu.scelleLe, fichiers };
}

/** Écarts entre un scellé ouvert et les fichiers sur le disque (mêmes chemins relatifs). */
export function ecarts(ouvert: Record<string, Buffer>, disque: Record<string, Buffer | undefined>): string[] {
  const out: string[] = [];
  for (const rel of [...new Set([...Object.keys(ouvert), ...Object.keys(disque)])].sort()) {
    const a = ouvert[rel];
    const b = disque[rel];
    if (!a) out.push(`${rel} : sur le disque, absent du scellé`);
    else if (!b) out.push(`${rel} : dans le scellé, absent du disque`);
    else if (!a.equals(b)) out.push(`${rel} : modifié depuis le scellement`);
  }
  return out;
}
