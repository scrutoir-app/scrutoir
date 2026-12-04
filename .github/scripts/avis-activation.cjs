// Étape « Prévenir » du workflow activer-programme.yml : le résultat part dans une issue, que GitHub
// signale par mail et sur l'appli mobile. Réussite : issue ouverte puis fermée aussitôt (la
// notification part quand même). Échec : issue laissée ouverte ; si une issue ouverte porte déjà le
// même titre, un commentaire y est ajouté au lieu d'un doublon. Rattrapage sans objet (programme déjà
// en service) : rien.
// Variables : PROGRAMME, MODE (a-blanc | mise-en-service), STATUT (job.status), ETAT (sortie de
// presidentielle:activer), RUNNER_TEMP (résumé écrit par presidentielle:activer).
const fs = require("fs");
const path = require("path");

module.exports = async ({ github, context }) => {
  const { PROGRAMME: id, MODE: mode, STATUT: statut, ETAT: etat = "" } = process.env;
  if (etat === "deja-en-service") {
    console.log(`${id} déjà en service : pas d'issue.`);
    return;
  }
  const ok = statut === "success";
  let titre;
  if (mode === "a-blanc") titre = ok ? `✅ À blanc : ${id} est prêt pour sa mise en service` : `❌ À blanc : la mise en service de ${id} ne passerait pas`;
  else if (ok) titre = `✅ ${id} est en service`;
  else if (etat === "verification-incomplete") titre = `⚠️ ${id} publié, mais vérification en production incomplète`;
  else if (etat === "pousse") titre = `⚠️ ${id} commité sur main, mais refresh.yml en échec : données PAS en ligne`;
  else titre = `❌ Mise en service de ${id} en échec : données PAS en ligne`;

  const fResume = path.join(process.env.RUNNER_TEMP ?? "", "presidentielle-resume.md");
  const resume = process.env.RUNNER_TEMP && fs.existsSync(fResume) ? fs.readFileSync(fResume, "utf8").trim() : "";
  const quand = new Date().toLocaleString("fr-FR", { timeZone: "Europe/Paris", dateStyle: "full", timeStyle: "short" });
  const lien = `${context.serverUrl}/${context.repo.owner}/${context.repo.repo}/actions/runs/${context.runId}`;
  const corps = [
    `${quand} (heure de Paris).`,
    resume || (ok ? "" : "Le détail de l'étape en échec est dans les logs."),
    !ok && mode === "mise-en-service" && etat === "pousse"
      ? "La mise en service est commitée sur main ; il reste à déployer. Relancer à la main : onglet Actions → « Refresh quotidien → Cloudflare Pages » → Run workflow."
      : "",
    !ok && mode === "mise-en-service" && !["pousse", "verification-incomplete"].includes(etat)
      ? "Rien n'a été publié. Relancer à la main : onglet Actions → « Présidentielle — mise en service d'un programme » → Run workflow, mode « mise-en-service »."
      : "",
    `Logs : ${lien}`,
  ].filter(Boolean).join("\n\n");

  const { owner, repo } = context.repo;
  if (!ok) {
    const ouvertes = await github.paginate(github.rest.issues.listForRepo, { owner, repo, state: "open", per_page: 100 });
    const deja = ouvertes.find((i) => !i.pull_request && i.title === titre);
    if (deja) {
      await github.rest.issues.createComment({ owner, repo, issue_number: deja.number, body: corps });
      console.log(`Commentaire ajouté à l'issue #${deja.number}.`);
      return;
    }
  }
  const { data } = await github.rest.issues.create({ owner, repo, title: titre, body: corps });
  if (ok) await github.rest.issues.update({ owner, repo, issue_number: data.number, state: "closed", state_reason: "completed" });
  console.log(`Issue #${data.number} : ${titre}`);
};
