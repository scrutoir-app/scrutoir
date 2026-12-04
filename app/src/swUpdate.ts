import { useCallback, useEffect, useState } from "react";
import { Platform } from "react-native";
import { getMeta, viderCacheDonnees } from "./api";
import { rechargerIndexPresidentielle } from "./presidentielle/donnees";

/**
 * Mise à jour de l'app SANS reload forcé.
 *
 * Le service worker ne fait plus de skipWaiting() automatique (avant : la page se
 * rechargeait en pleine session au déploiement quotidien — un test de proximité en
 * cours était perdu). Ce hook :
 *  - détecte une nouvelle version EN ATTENTE (reg.waiting / updatefound) → l'UI
 *    affiche un bandeau « Mise à jour disponible » ;
 *  - `appliquer()` poste SKIP_WAITING au SW en attente → il s'active →
 *    `controllerchange` → reload (injecté par patch-pwa.mjs), cette fois VOULU ;
 *  - écoute `scrutoir:data-updated` (le SW a purgé les données mutables après un
 *    nouveau déploiement) → vide le cache mémoire d'api.ts, les prochains écrans
 *    lisent les JSON frais sans rien recharger ; l'index Présidentielle (lu une fois,
 *    gardé en mémoire) est relu, pour qu'un programme mis en service apparaisse ;
 *  - DÉCLENCHE cette détection : `version.json` est lu (réseau d'abord) à l'ouverture
 *    et à chaque retour au premier plan (au plus une fois par minute). Sans cette
 *    lecture, le SW ne voit jamais le nouveau déploiement des données, et une appli
 *    installée reprise depuis l'arrière-plan garde les données de son lancement. Au
 *    même moment, `reg.update()` cherche une nouvelle version de l'appli (bandeau).
 *
 * Inerte hors web / sans SW (dev Expo, natif).
 */
export function useMajApp(): { majDispo: boolean; appliquer: () => void } {
  const [majDispo, setMajDispo] = useState(false);

  useEffect(() => {
    if (Platform.OS !== "web" || typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    let vivant = true;

    navigator.serviceWorker.getRegistration().then((reg) => {
      if (!reg || !vivant) return;
      if (reg.waiting) setMajDispo(true); // une version attend déjà (installée à une visite précédente)
      reg.addEventListener("updatefound", () => {
        const w = reg.installing;
        if (!w) return;
        w.addEventListener("statechange", () => {
          // « installed » ALORS QU'un contrôleur est en place = nouvelle version en attente.
          // (Sans contrôleur, c'est la toute première installation : rien à proposer.)
          if (w.state === "installed" && navigator.serviceWorker.controller && vivant) setMajDispo(true);
        });
      });
    });

    const onMsg = (e: MessageEvent) => {
      if (e.data?.type !== "scrutoir:data-updated") return;
      viderCacheDonnees();
      rechargerIndexPresidentielle();
    };
    navigator.serviceWorker.addEventListener("message", onMsg);

    // Détection d'un nouveau déploiement : à l'ouverture, puis à chaque retour au premier plan.
    let derniere = 0;
    const verifier = () => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      const t = Date.now();
      if (t - derniere < 60_000) return;
      derniere = t;
      getMeta(); // le SW compare avec la version en cache, purge et prévient (onMsg)
      navigator.serviceWorker
        .getRegistration()
        .then((reg) => reg?.update())
        .catch(() => {}); // hors ligne, SW désinstallé : on réessaiera au prochain retour
    };
    verifier();
    document.addEventListener("visibilitychange", verifier);
    return () => {
      vivant = false;
      navigator.serviceWorker.removeEventListener("message", onMsg);
      document.removeEventListener("visibilitychange", verifier);
    };
  }, []);

  const appliquer = useCallback(() => {
    navigator.serviceWorker.getRegistration().then((reg) => reg?.waiting?.postMessage("SKIP_WAITING"));
  }, []);

  return { majDispo, appliquer };
}
