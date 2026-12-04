// Scellé des données d'un programme dormant (mise en service sur GitHub Actions) : aller-retour,
// refus d'une clé fausse, d'un autre programme, d'un fichier altéré, d'un chemin qui sort du dossier.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cheminSur, desceller, ecarts, lireCle, nouvelleCle, sceller } from "./presidentielleScelle";

const fichiers = {
  "mesures.json": Buffer.from('[{"id":"FIC-1"}]'),
  "verdicts/coherent.json": Buffer.from("[]"),
  "PREREQUIS.md": Buffer.from("- [x] fait, accents éè\n"),
  "binaire.bin": Buffer.from([0xff, 0xfe, 0x00, 0x80]),
};

test("scellé : aller-retour à l'identique, date de scellement gardée", () => {
  const cle = lireCle(nouvelleCle());
  const s = sceller("fic-2027", fichiers, cle, new Date("2026-12-04T12:00:00Z"));
  assert.equal(s.subarray(0, 8).toString("ascii"), "SCELLE01");
  assert.ok(!s.includes(Buffer.from("FIC-1")), "le contenu ne doit pas être lisible en clair");
  const o = desceller("fic-2027", s, cle);
  assert.equal(o.scelleLe, "2026-12-04T12:00:00.000Z");
  assert.deepEqual(Object.keys(o.fichiers).sort(), Object.keys(fichiers).sort());
  for (const [rel, b] of Object.entries(fichiers)) assert.ok(o.fichiers[rel].equals(b), rel);
  assert.deepEqual(ecarts(o.fichiers, fichiers), []);
});

test("scellé : clé fausse, autre programme ou octet altéré → refus", () => {
  const cle = lireCle(nouvelleCle());
  const s = sceller("fic-2027", fichiers, cle);
  assert.throws(() => desceller("fic-2027", s, lireCle(nouvelleCle())), /clé fausse/);
  assert.throws(() => desceller("autre-2027", s, cle), /clé fausse/);
  const altere = Buffer.from(s);
  altere[altere.length - 1] ^= 1;
  assert.throws(() => desceller("fic-2027", altere, cle), /altéré/);
  assert.throws(() => desceller("fic-2027", Buffer.from("pas un scellé"), cle), /en-tête/);
});

test("scellé : clé mal formée refusée", () => {
  assert.throws(() => lireCle(""), /32 octets/);
  assert.throws(() => lireCle(undefined), /32 octets/);
  assert.throws(() => lireCle(Buffer.alloc(16).toString("base64")), /32 octets/);
  assert.equal(lireCle(` ${Buffer.alloc(32, 7).toString("base64")}\n`).length, 32);
});

test("scellé : aucun chemin hors du dossier du programme", () => {
  for (const ok of ["mesures.json", "verdicts/a.json", "methode/a_juger.json"]) assert.ok(cheminSur(ok), ok);
  for (const ko of ["", "/etc/passwd", "../x.json", "verdicts/../../x", "a//b", "./a", "a\\b"]) assert.ok(!cheminSur(ko), ko);
  assert.throws(() => sceller("fic-2027", { "../x.json": Buffer.from("") }, lireCle(nouvelleCle())), /chemin refusé/);
});

test("scellé : écarts avec le disque", () => {
  const disque = { ...fichiers, "mesures.json": Buffer.from("[]"), "nouveau.json": Buffer.from("{}") } as Record<string, Buffer | undefined>;
  delete disque["PREREQUIS.md"];
  assert.deepEqual(ecarts(fichiers, disque), [
    "PREREQUIS.md : dans le scellé, absent du disque",
    "mesures.json : modifié depuis le scellement",
    "nouveau.json : sur le disque, absent du scellé",
  ]);
});
