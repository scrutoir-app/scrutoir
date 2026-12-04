// Étape du workflow activer-programme.yml : le programme demandé (variable PROGRAMME) existe-t-il,
// est-il déjà en service ? Sortie « en_service » = true | false.
const fs = require("fs");

const id = process.env.PROGRAMME ?? "";
if (!/^[a-z0-9-]+$/.test(id)) {
  console.error(`Programme invalide : « ${id} »`);
  process.exit(1);
}
const cfg = JSON.parse(fs.readFileSync("pipeline/programmes/presidentielle.json", "utf8"));
const p = cfg.programmes.find((x) => x.id === id);
if (!p) {
  console.error(`Programme inconnu : ${id} (voir pipeline/programmes/presidentielle.json)`);
  process.exit(1);
}
console.log(`${id} : ${p.enService ? "déjà en service" : "hors service"}`);
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `en_service=${p.enService === true}\n`);
