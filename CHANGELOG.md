# Journal des versions — Scrutoir

Versionnage [semver](https://semver.org/lang/fr/) : MAJEUR.MINEUR.CORRECTIF.
La version est affichée en bas de l'écran **Infos** de l'app (à citer avec les retours utilisateurs).

> Procédure de release : incrémenter `APP_VERSION` dans `app/src/config.ts`, ajouter une
> entrée ici, puis déployer (`gh workflow run refresh.yml`). Le build pose `APP_VERSION` dans
> `sw.js` : la nouvelle version change le service worker, ce qui affiche le bandeau
> « Mise à jour disponible » aux visiteurs déjà venus.

## 1.49.0 — 2027-01-02
**Présidentielle 2027 : un programme publié par étapes est affiché comme incomplet.**

- Nouveau champ facultatif `partiel` dans `pipeline/programmes/presidentielle.json` : date du relevé, documents pris en
  compte, ce qui n'y figure pas. Il remplace `publieLe`.
- Liste et fiche parti : « Programme incomplet au … » à la place de la date de publication. Page du programme : encart
  « Programme pas encore complet » avant les anneaux, toujours visible, avec les documents pris en compte.
- « Tout le programme » devient « Mesures publiées à ce jour » pour ces programmes. Chaque mesure affiche ses documents
  sources, avec la page et la date.
- L'export refuse une mesure dont le document n'est pas dans la liste affichée, et une date ou un texte invalide.
- **Anneaux corrigés** : quand toutes les mesures d'un chapitre avaient le même classement, l'anneau se réduisait à un
  petit trait. Il fait maintenant le tour complet, pour tous les programmes (tracé dans `app/src/presidentielle/anneaux.ts`).
- Les fichiers exportés des programmes complets ne changent pas. Aucun programme incomplet n'est en service.

## 1.48.1 — 2026-12-04
**Les nouvelles données arrivent dans l'appli déjà ouverte, sans la fermer.**

- Un programme mis en service (Les Écologistes, le 04/12) n'apparaissait pas dans une appli
  installée déjà ouverte : la liste des programmes était lue une fois par session, servie
  d'abord par le cache, et jamais relue.
- La détection d'un nouveau déploiement des données ne tournait plus : `version.json` n'était
  plus lu par aucun écran, donc le service worker ne purgeait jamais les données périmées.
  Il est maintenant lu à l'ouverture et à chaque retour au premier plan (une fois par minute
  au plus). Quand les données ont changé, l'appli relit la liste des programmes et
  l'affiche aussitôt.
- Au même moment, l'appli cherche une nouvelle version d'elle-même : le bandeau « Mise à jour
  disponible » apparaît aussi dans une appli reprise depuis l'arrière-plan.

## 1.48.0 — 2026-11-30
**Présidentielle 2027 : quand les mesures clés ne viennent pas du programme lui-même, l'app dit d'où elles viennent et pourquoi.**
- Nouveau champ facultatif `provenanceCles` dans `pipeline/programmes/presidentielle.json`. Il est affiché sous la sélection « Mesures clés du parti », avec le nombre de mesures du programme qui y correspondent (confrontables, hors champ).
- Programme de Dominique de Villepin, toujours hors service : « Réussir à nouveau » ne désigne aucune mesure clé. Ce sont les 80 propositions que le parti met lui-même en avant sur son site de campagne, sous le titre « L'essentiel en 20 propositions », rapprochées des mesures du programme qui portent la même proposition (décision du 30/11/2026).
- Export : le champ est vérifié (ni vide, ni mention interne) et n'apparaît pas pour les programmes qui désignent eux-mêmes leurs mesures clés (LFI, Écologistes) : leurs fichiers ne changent pas.

## 1.47.0 — 2026-11-30
**Présidentielle 2027 : un parti sans élu à l'Assemblée s'affiche, et on le dit. Le programme de Dominique de Villepin est déclaré, en attente de mise en service.**
- **Rubrique Présidentielle (toujours hors service pour ce programme).** « Réussir à nouveau » (La France humaniste) est déclaré dans `pipeline/programmes/presidentielle.json` avec `enService: false` et sans groupe confronté. Aucune donnée n'est publiée avant sa mise en service.
- **Nouveau statut « Pas de vote ».** Le parti n'a aucun élu à l'Assemblée (ni député du parti, ni le candidat), donc aucun vote à confronter.
  - Chaque mesure confrontable dit « Pas de vote. Pas de verdict. ».
  - Les scrutins trouvés restent listés sous la mesure, rangés par sens (même sens, sens inverse), sans barre de vote. Ce n'est pas compté comme une absence au vote.
  - Le statut est compté parmi les neutres, avec sa puce de filtre, sa branche du tamis et un paragraphe dans « Comment on compare ».
- **Page Présidentielle.** La carte d'un programme sans élu n'est plus grisée : elle s'ouvre. Sa ligne dit « Aucun élu à l'Assemblée : pas de vote, pas de verdict ».
- **Page du programme.**
  - Le titre devient « Promis face aux scrutins de l'Assemblée ».
  - Une phrase explique l'absence de vote.
  - « Le parti ne désigne aucune mesure clé dans son programme » quand c'est le cas.
- **Date de publication facultative.** Quand le parti n'en indique aucune, l'app le dit, avec la première archive connue du document : « Date de publication non indiquée par le parti · première archive connue le … ». Elle n'invente pas de date. Le rangement des programmes utilise cette archive.
- **Export.**
  - Fichier de verdicts `pas-de-vote.json` (statut « v »).
  - Contrôles bloquants : un vote présent pour un parti sans élu, ou un « sans vote » pour un programme qui a un groupe, font échouer l'export.
  - Les programmes déjà publiés produisent les mêmes fichiers qu'avant : la clé « v » n'est écrite que si elle vaut plus de 0.
- **Test.** Le test « données réelles » ne compte plus que les fichiers du programme testé, comme dans la PR du correctif à merger avant l'activation du 4/12.

## 1.46.0 — 2026-11-27
**Accueil allégé : six blocs, la carte Présidentielle 2027 entière dans le premier écran.**
- Maquette Présidentielle validée le 14/11/2026 (accueil à 6 blocs), version « tuiles chiffrées » validée le 27/11/2026.
- Bloc sombre du test, une fois situé : le duo « Ta proximité » / « Tes accords » devient deux tuiles dans le bloc. Le chiffre reste visible d'un coup d'œil : le groupe le plus proche en % avec sa base (« sur tes N votes »), le nombre de textes et, au dernier texte, combien de groupes ont voté comme toi. Le spectre complet et la liste des textes sont derrière chaque tuile. Non situé : inchangé.
- Recherche : la rangée de thèmes sous le champ est retirée (les thèmes restent dans l'onglet Scrutins et dans les suggestions à la frappe).
- « La semaine à l'Assemblée » : le focus de la semaine devient la première carte du carrousel, « Le vote le plus suivi » (même règle : le plus de votants de la semaine), avec son résultat et la pastille « comme toi ». Le vote de chaque groupe n'est plus sur l'accueil : il est sur la fiche du scrutin (« Voir le scrutin »). La barre de la semaine gagne un court segment en tête pour cette carte.
- Une seule liste en bas : « Tes suivis » et « Trouver ton député ». Sans suivi : l'invitation « Suis un élu ou un groupe », puis « Trouver ton député » et « Face à face ».
- Visite guidée : les étapes suivent le nouvel ordre de l'écran (proximité et accords dans le bloc sombre, semaine, vote le plus suivi, suivis, député).
- Accessibilité : le sigle du groupe le plus proche n'est plus un bouton dans un bouton ; le nom complet du groupe est lu par le lecteur d'écran.

## 1.45.0 — 2026-11-27
**Présidentielle 2027 : le programme des Écologistes déclaré, en attente de mise en service ; la provenance du chiffrage toujours dite.**
- Rubrique Présidentielle (toujours hors service) : « Pour une prospérité écologique » (Les Écologistes, juillet 2026) est déclaré dans `pipeline/programmes/presidentielle.json`, `enService: false`, face au groupe Écologiste et Social. Aucune donnée de verdict n'est publiée avant sa mise en service.
- Chiffrage : chaque programme dit d'où viennent les montants, pourquoi ceux-là, et que des données plus récentes du parti seront intégrées (champ `provenanceChiffrage`, obligatoire, affiché sous la sélection « Chiffrées par le parti » et sur chaque ligne chiffrée). Un programme sans chiffrage publié s'affiche sans casser : anneau vide tracé en contour, « Le parti n'a publié aucun chiffrage de ses mesures ». Quand les montants viennent de plusieurs documents du parti, chaque ligne dit sa source et renvoie au bon document.
- Date de publication au mois quand le document du parti ne donne pas le jour : « Publié en juillet 2026 ».
- Chiffres mis à jour après publication : chaque mise à jour est dite sur la page du programme, datée et en clair (« Chiffres mis à jour le … : … », champ `misesAJour`).
- Méthode : l'abstention sur un texte de sens inverse se juge par parti, comme en campagne (un député du même groupe venu d'un autre mouvement compte comme un autre auteur). Sans effet sur les verdicts du programme LFI.
- Export : vigilances des deux calculs (groupe, députés du parti) reconnues ; contrôle bloquant si la provenance du chiffrage manque.

## 1.44.4 — 2026-11-25
**Guide d'installation iPhone : l'étape « En voir plus ».**
- Sous iOS 26, « Sur l'écran d'accueil » n'apparaît pas tout de suite dans la feuille de partage : il faut d'abord toucher « En voir plus » (chevron). Constaté sur iPhone le soir de la mise en service.
- Guide pas à pas, étape « Sur l'écran d'accueil » : « Touche En voir plus (le chevron), puis Sur l'écran d'accueil », démo à deux lignes (En voir plus, Sur l'écran d'accueil). L'écran d'arrivée (étapes résumées) ne change pas.

## 1.44.3 — 2026-11-25
**Installer sur iPhone : le bouton de menu de Safari (iOS 26) dans les consignes.**
- Sous iOS 26, Safari n'affiche plus de bouton Partager : il est rangé dans le menu de la barre d'adresse, en bas de l'écran (icône à trois traits, à gauche de l'adresse). Constaté sur iPhone le soir de la mise en service.
- Écran d'arrivée iPhone, étape 1 : « Touche [menu] dans la barre d'adresse, puis Partager » (l'icône de menu remplace « ••• ou Partager »).
- Guide pas à pas, étape 1 : la même icône, « à gauche de l'adresse en bas de l'écran (••• sur certains iPhone) », et une démo de la barre d'adresse du bas (menu, adresse, recharger).

## 1.44.2 — 2026-11-25
**Retester l'arrivée : `?premiere=1`.**
- L'écran d'arrivée ne s'affiche qu'une fois par navigateur, et seulement à un nouveau visiteur : impossible de retester le parcours Instagram → Safari sur un téléphone qui connaît déjà Scrutoir. Avec `?premiere=1` dans l'adresse, l'écran d'arrivée s'affiche comme pour un nouveau visiteur, sans rien effacer (réponses, suivis, réglages gardés). Le paramètre est retiré de l'adresse au démarrage, et le bouton « Ouvrir dans Safari » le reporte, pour que Safari réaffiche aussi l'écran iPhone.

## 1.44.1 — 2026-11-25
**« Ouvrir dans Safari » depuis Instagram sur iPhone : le bouton ouvre enfin le navigateur.**
- Instagram bloque le lien `x-safari-https://` : au toucher, rien ne se passait (constaté sur iPhone le soir de la mise en service). Depuis Instagram sur iPhone, le bouton passe désormais par le schéma d'Instagram lui-même, `instagram://extbrowser/?url=…`, qui ouvre le navigateur par défaut après une confirmation d'Instagram. La provenance de la visite et le lien profond suivent, comme avant.
- Autres applis sur iPhone (Facebook, TikTok…) : `x-safari-https://` inchangé. Android : `intent://` inchangé. La consigne de secours (••• puis « Ouvrir dans le navigateur ») reste affichée sous le bouton.

## 1.44.0 — 2026-11-25
**Installer avant le test, et emporter ses réponses de Safari dans l'app.**
- **Contexte d'arrivée** (`contexteArrivee`, pwa.ts) : app installée, navigateur intégré (Instagram, Facebook, Messenger, TikTok, Snapchat, LinkedIn) sur iPhone ou Android, iPhone / iPad (Safari, Chrome iOS, iPad qui se présente comme un Mac), Android avec ou sans invite d'installation, ordinateur. `beforeinstallprompt` est attendu 1,5 s après le début du chargement (sous l'ouverture animée) avant de conclure « Android sans invite » : pas de clignotement.
- **Écran d'arrivée par contexte**, à la place de l'onboarding pour un nouveau visiteur (mêmes conditions : aucun suivi, aucune réponse, jamais vu) :
  - navigateur intégré : « Sors d'Instagram pour garder tes réponses » (nom de l'appli hôte, sinon « Sors de cette appli »), bouton « Ouvrir dans Safari » (`x-safari-https://`) ou « Ouvrir dans Chrome » (`intent://`), qui reporte la provenance de la visite (`?source=…`) ; consigne de secours toujours visible (••• ou ⋮, puis « Ouvrir dans le navigateur ») ; « Faire le test ici quand même » ; « Plus tard » en haut à droite (un lien profond Instagram, vers un scrutin par exemple, reste lisible) ;
  - iPhone / iPad : « Installe Scrutoir, ton test y sera gardé », trois étapes, « Me montrer pas à pas » (guide), « Faire le test dans Safari » (ou Chrome) et la note sur le stockage séparé et l'effacement par Safari ;
  - Android avec invite : « Installer Scrutoir » en un toucher, puis « Ouvre Scrutoir depuis ton écran d'accueil » ; « Commencer le test ici » et la note « Chrome et l'app partagent tes réponses » ;
  - Android sans invite, ordinateur, app installée : l'onboarding actuel, inchangé. Jamais d'avertissement de perte de données hors iOS.
- **Transfert Safari → app (iOS)** : lien `?via=transfert#transfert=<code>`, format versionné (`v: 1`) qui reprend celui d'un lien de résultat (réponses, poids, origines) et ajoute les suivis. Le code vit dans le hash, jamais envoyé au serveur ; aucune requête ni aucune mesure ne le transporte.
  - Résultat du test, sur iPhone hors app : carte « Garde ton spectre », « Copier et installer » (copie dans le geste, puis guide). Si la copie échoue, le guide montre le lien et un bouton « Copier ».
  - App installée sur iPhone, sans réponse : écran « Scrutoir est installé », « Coller mes réponses » (accepte aussi un lien `#test=`), puis le résultat. Presse-papiers sans lien Scrutoir : message de marche à suivre ; lecture refusée : champ pour coller le lien à la main. Montré une fois (`scrutoir.reprise.vue`), y compris aux utilisateurs déjà installés sans réponse.
  - Lien `#transfert=` ouvert dans un navigateur : import au démarrage, puis hash retiré de l'adresse.
  - Après un transfert, l'interstitiel « parcours d'une loi » attend le lancement suivant (le résultat d'abord).
- **Bandeau de l'Accueil**, sur iPhone avec des réponses : « Tes N réponses vivent dans Safari », « Installe l'app pour les garder », même geste que « Copier et installer ». Le refus reste mémorisé mais le bandeau revient une fois à 10 réponses, puis à 33 (`scrutoir.install.palier`). Plus de bandeau d'installation dans un navigateur intégré (installation impossible). Masqué sur l'écran du résultat, où la carte porte le geste.
- **Promesse** sur chaque écran : « Tes réponses restent sur ton téléphone. Elles ne sont jamais envoyées à Scrutoir. » (la formule porte sur les réponses : la mesure anonyme envoie des événements).
- **Infos** : « Tes réponses restent chez toi » dit le stockage séparé sur iPhone, l'effacement par Safari et « Copier et installer » ; « Ce qui est compté » dit le type d'appareil, l'appli intégrée et les gestes d'installation.
- **Mesure** : sept événements en listes fermées (`mesureListes.ts`), `contexte` (contexte × source, une fois par visite ; `arrivee` gardé tel quel), `installer_clic`, `installer_ok` (invite acceptée, avec le lieu ; `install` reste l'événement `appinstalled`), `ouvrir_navigateur`, `transfert_copie`, `transfert_colle`, `test_sans_installer`. `test_start` et `test_done` portent le contexte. Source `transfert` ajoutée ; `?source=` accepte toute valeur de la liste fermée. Jamais l'user agent, jamais le contenu d'une réponse.
- **Tableau de bord** : onglets « Contextes » (visites et tests terminés par contexte, avec le taux) et « Installation » (gestes), jalon « Installer avant le test ». **Mise en service : le Worker AVANT l'appli**, sinon les nouveaux événements sont rejetés.
- Design system : tokens `citron` / `onCitron` (aplat d'action du bloc sombre des écrans d'installation), variantes `citron` et `hero` du bouton ; guide d'installation : numéros d'étape en `onAccent` (le blanc en dur tombait à ~2:1 en sombre), voile `C.scrim`, variante Chrome iOS en trois étapes.
- Tests : `pwa.test.ts` (19 user agents réels), `transfert.test.ts` (aller-retour, rejet, import sans sortie réseau), `bandeauInstall.test.ts`, provenance et Worker étendus.

## 1.43.0 — 2026-11-18
**Mesure des partages et de la provenance des visites, trafic interne exclu, tableau de bord refait.**
- **Partages mesurés** : un événement `share` par partage, avec le type de contenu (spectre en story, lien du résultat, scrutin, député, groupe, mesure de la Présidentielle) et l'issue (partagé, copié, téléchargé, fermé, impossible). Jamais ce que contient le résultat. Mesure faite dans `partagerLien` et `partagerImage` ; la copie locale de `partagerLien` dans l'écran du résultat est supprimée.
- **Fermer la feuille de partage n'affiche plus « Copie indisponible »** (lien du résultat, scrutin) : l'annulation est reconnue comme telle.
- **Provenance des visites** : un événement `arrivee` par visite, avec l'écran d'arrivée et la provenance, dans des listes fermées (lien partagé, Instagram bio / story / post, référent Instagram, moteurs, pages Scrutoir, autres réseaux, appli installée, accès direct). Du référent, seul le nom de domaine est lu, et seule sa catégorie part. Les liens partagés portent `via=partage` (les anciens restent valides) ; `via`, `source` et `mesure` sont retirés de l'adresse à l'arrivée. Le lien de la bio Instagram (`?source=insta_bio`) est reconnu.
- **Ne pas être compté** : nouveau réglage Paramètres → Vie privée → « Mesure d'audience anonyme » (interrupteur, activée par défaut), aussi par `?mesure=off` / `?mesure=on`. Désactivée, plus rien ne part de l'appareil.
- **Trafic interne exclu** : un build servi en local (preview sur localhost) n'envoie plus rien au Worker de prod, et le Worker n'accepte plus aucune origine locale.
- **Infos** (Vie privée) : trois blocs, « Mesure d'audience », « Ce qui est compté », « Ne pas être compté ». **Mentions légales** : « Tu peux désactiver cette mesure dans Paramètres. »
- **Worker** : `share` et `arrivee` acceptés, valeurs hors liste ramenées à « autre » ; neuf types déjà émis par l'appli mais rejetés jusqu'ici sont acceptés (`parcours_open`, `parcours_close` et ceux de la rubrique Présidentielle). Tableau de bord refait : tient sur un écran de 1280 × 720 sans défiler, chiffres clés avec écart à la période précédente, activité quotidienne avec jalons, entonnoir du test, provenance, classements à onglets (sans script). Nouveaux compteurs à partir de la mise en service : rien de rétroactif.

## 1.42.0 — 2026-11-16
**Corriger un vote déduit, lot 5 : une déduction « comme toi » plus juste.**
- La pastille déduite (pointillés) prête un camp à l'utilisateur à partir de sa proximité avec chaque groupe. Chaque groupe pèse désormais sa **proximité à la puissance 4**, sans sa taille. Seuil de « Partagé » inchangé (écart < 8 %).
- Pourquoi : multiplier par la taille des groupes tirait la déduction vers le camp qui gagne. Simulation sur les 33 questions (profil « vote exactement comme le groupe X », question mise de côté, 339 cas) : déductions justes 80 % → 93 %, fausses 11 % → 3 %, « Partagé » 9 % → 5 % ; « Comme toi » affiché sur 65 % des scrutins pour 66 % réels (76 % avant).
- Nouveau contrôle `deduction.test.ts` qui rejoue cette simulation sur les données publiées (au moins 90 % justes, au plus 5 % fausses).

## 1.41.1 — 2026-11-16
**Corriger un vote déduit, lot 4 : la règle des votes hors du test est écrite dans Infos.**
- Nouveau bloc « Comment tes votes hors du test comptent » (famille « Le test de proximité », entre « Comment le spectre est calculé » et « Tes réponses restent chez toi ») : trois règles, Ton choix, Plafonné, Lisible, et un pied « Ta proximité sur le test seul reste visible à tout moment, et chaque réponse s'efface d'un geste. » Même forme que le texte de méthode des questions (`METHODE_VOTES_HORS_TEST`, rendu partagé `MethodeTexte`). Les liens « Pourquoi ce scrutin ne compte pas » et « Comment tes votes comptent » y mènent.
- Textes devenus faux, reformulés : sous-titre de la famille (« … tes votes hors du test, tes réponses ») ; point clé « Tes réponses, au test comme sur les scrutins, restent sur ton appareil. » ; « Comment le spectre est calculé » se termine par le renvoi au bloc suivant ; « Tes réponses, au test de proximité comme sur les scrutins que tu tranches, sont une opinion politique ». Le texte de méthode des questions ne change pas.
- Onboarding affinité relu : aucune phrase ne dit que seul le test compte, rien à changer.

## 1.41.0 — 2026-11-16
**Corriger un vote déduit, lot 3 : la légende du verdict passe à trois pages.**
- Page 1 « Ce que tu as tranché » : « Au test ou depuis un scrutin, on compare ta vraie réponse au résultat. » Pastilles Comme ton vote, Pas comme ton vote, et désormais Sans avis ; note « Un « sans avis » ne reçoit plus aucune déduction. »
- Page 2 « Ce qu'on déduit de ton profil » : texte inchangé ; note « C'est une estimation, pas un vote que tu as posé. Elle se trompe parfois, et c'est à toi de la corriger. »
- Page 3, nouvelle, « Pas d'accord ? Corrige-la. » : comment corriger une déduction, sauf budgets et motions ; note « Tu effaces une réponse quand tu veux. » Petite animation en boucle (5,2 s) : la pastille « Comme toi » en pointillés est touchée, la rangée Contre / Sans avis / Pour monte, Pour se surligne, la pastille devient « Pas comme ton vote » pleine. Animations réduites : l'état final, figé.
- Trois points de progression ; Retour / Suivant / J'ai compris. Les pastilles de la légende sont centrées.

## 1.40.0 — 2026-11-16
**Corriger un vote déduit, lot 2 : les votes tranchés hors du test entrent dans le calcul, plafonnés.**
- Une réponse posée depuis un scrutin (tiroir de vote) rejoint son thème (celui du dossier, sinon du scrutin) et affine la proximité avec les groupes et les députés. La position de chaque groupe est sa position majoritaire, comme sur l'hémicycle.
- **Plafond** : dans un thème, les votes hors test ne pèsent jamais plus que les questions du test — `pct = (sTest + w × sPerso) / (1 + w)`, `w = min(1, comparés hors test / comparés au test)`. Un thème absent du test (ex. immigration) : les votes hors test y comptent seuls. Global inchangé (moyenne des thèmes pondérée par tes poids).
- **Hors calcul** (réponse gardée, pastille « voté », Tes accords) : budgets (ensemble ou partie d'une loi de finances, PLFSS, règlement / approbation des comptes), motions de censure et de procédure, déclarations du Gouvernement, votes quasi unanimes. Les amendements et articles d'un budget comptent. Une réponse du test à une question retirée ne revient jamais.
- **Fiches parti et député, Partis, Trouver ton député** : base « Sur N votes comparés : X au test, Y tranchés depuis un scrutin. » (formulation habituelle quand tout vient du test) ; encart « Sur le test seul : M %. Le test est le même pour tout le monde, c'est ta référence. » ; détail repliable « D'où viennent tes votes » avec « Comment ils pèsent » et le lien « Comment tes votes comptent ».
- **Partage** : le lien encode aussi les scrutins tranchés hors test ; à l'ouverture, leurs positions sont rechargées (jamais gardées sur l'appareil du destinataire). Un ancien lien reste lisible.
- Cache local `scrutoir.questions-perso` (positions des scrutins tranchés), effacé avec la réponse et avec « Effacer tes réponses ». « Affiner » et la file à trancher restent sur les seules questions du test.

## 1.39.0 — 2026-11-16
**Corriger un vote « comme toi » déduit, sur place (lot 1 : pastille, tiroir, quatrième état).**
- **Tiroir de vote** : sur n'importe quel scrutin (fiche, cartes du Fil et de la Liste, page d'un texte, et désormais le Focus de la semaine), la pastille porte un crayon et ouvre un tiroir en bas d'écran, sans changer d'écran. Déduit : « Ce qu'on a déduit », le camp prêté marqué « déduit » en pointillés. Voté : « Ton vote sur ce scrutin », avec « Effacer ma réponse, revenir à la déduction ». Rangée Contre / Sans avis / Pour : le même bouton qu'au test (`BoutonChoix`, extrait en composant partagé). Choisir enregistre et ferme ; aucun écart de proximité n'est affiché.
- **Encart** du tiroir : compté, ou hors calcul (budget, motion de censure ou de procédure, déclaration du Gouvernement, vote quasi unanime), avec le lien « Comment on déduit ».
- **Ligne sous la pastille** : sur la fiche, toujours (déduit, réponse notée comptée ou non, sans avis) ; sur une carte, après une réponse posée dans la session. Hors calcul : lien « Pourquoi ce scrutin ne compte pas » vers Infos (famille du test dépliée, défilée jusqu'au bloc).
- **Corrigé : un « sans avis » recevait une déduction.** Quatrième état « Sans avis » (pastille pleine neutre, tiret) : plus aucune déduction sur ce scrutin.
- **Stockage** : chaque réponse garde son origine (test ou scrutin ; sans origine = test). Une réponse du test à une question retirée ne pourra pas revenir comme vote hors test. Les écrans se mettent à jour à chaque réponse posée ou effacée.
- Animations : tiroir 340 ms, voile 240 ms, fondu croisé pointillé → plein 220 ms, pression 0,97 ; tout coupé si animations réduites. Nouveau token `abstentionBg` (clair et sombre).
- ⚠️ À déployer avec le lot 2 : sans lui, une réponse « comptée » posée depuis un scrutin n'entre pas encore dans le calcul.

## 1.38.3 — 2026-11-15
**Infos : le bloc sur le calcul du spectre ne contredit plus la méthode.** L'ancien bloc « Le test de proximité » disait que les questions portaient toutes sur un texte entier, sans amendement ; ce n'est plus vrai (6 des 33 questions portent sur un amendement ou un article). Le choix des questions est expliqué par le texte de méthode juste au-dessus : ce bloc devient « Comment le spectre est calculé » et ne parle plus que du calcul, en précisant que la position d'un groupe est celle de la majorité de ses membres qui ont voté.

## 1.38.2 — 2026-11-15
**Test de proximité : 33 questions, 3 par thème, et le texte de méthode.**
- **33 questions** (au lieu de 40), trois par thème sur les onze thèmes. 27 restent, 6 arrivent, 13 quittent le test. Toutes reposent sur un scrutin public voté par au moins 120 députés ; 6 portent sur un amendement ou un article plutôt que sur un texte entier.
- **Texte de méthode** « Comment on choisit les questions du test » : dans l'onglet Infos (famille « Le test de proximité ») et derrière le lien « Comment ces questions sont choisies » sous « Commencer », à l'intro du test. Une seule source (`content/infos.ts`). Un contrôle des données vérifie que la promesse reste vraie (11 thèmes × 3 questions, au moins 120 votants).
- **Réponses aux questions retirées** : gardées sur l'appareil (« Tes accords » s'en sert), mais elles ne comptent ni dans le spectre, ni dans « Sur tes N votes », ni dans la progression, ni dans « Affiner » (c'était déjà le cas). Corrigé : quelqu'un dont toutes les réponses portaient sur des questions retirées restait « situé » sur l'accueil (spectre vide) et l'écran résultat chargeait sans fin. L'accueil repasse en « Commence à te situer », et l'écran résultat le dit et propose de reprendre le test.

## 1.38.1 — 2026-11-14
**Ouverture « Le point du i » plus longue : 5,1 s au lieu de 3,4 s.** Toute l'animation est étirée d'un coup (×1,5), le rythme entre les étapes ne change pas ; l'écran d'ouverture reste affiché 5,5 s en tout. Une touche le passe toujours dès que l'appli est prête. Animations réduites inchangées (logo fixe, 1,6 s).

## 1.38.0 — 2026-11-14
**Nouvelle ouverture « Le point du i ».** Elle remplace « La parole circule » (1.29.0) et suit l'animation validée le 14/11 :
1. le mot Scrutoir s'écrit de gauche à droite, contour puis remplissage ;
2. le point du i se pose, avec son contour citron, et bat une fois ;
3. il efface le mot en partant de lui ;
4. il saute jusqu'au siège blanc de l'hémicycle (rang extérieur, flanc droit) et grandit à la taille d'un siège ;
5. les autres sièges arrivent du sommet vers les deux flancs en même temps, aucun côté avant l'autre, puis la tribune ;
6. « Scrutoir » et « Appli citoyenne » apparaissent dessous. Le gros rond reste au centre exact de l'écran, comme sur l'icône et la photo de profil.

- Durée 3,4 s, tenue 3,65 s ; une touche passe l'ouverture dès que l'appli est prête ; si l'appli tarde, seule la tribune respire. Animations réduites : le logo final, fixe.
- Fond sombre pour tous (depuis la 1.37.1) : siège et point du i à contour citron, gros rond blanc ; contour du siège épaissi comme sur les icônes. Sans la classe sombre, version claire à contour encre (logo déposé).
- Une seule scène SVG animée en JS (la trajectoire en arc du point ne s'écrit pas proprement en CSS), géométrie lue dans `geometrie.ts`, couleurs dans `theme.ts`. Les intros saisonnières (Halloween, Neige, Minuit) se posent autour, sans changement.

## 1.37.1 — 2026-11-14
**Ouverture sombre et citron pour tout le monde ; les nouvelles icônes arrivent enfin.**
- **Ouverture officielle « La parole circule »** : sur fond sombre pour tout le monde (plus seulement pendant Neige et Minuit), avec le siège, le point du i et la parole en citron, et le gros rond blanc. L'appli garde ensuite le thème choisi. Animations réduites : logo fixe, même couleurs. Les intros saisonnières suivent : le décor d'Halloween passe en sombre pour tous (ses silhouettes encre auraient disparu sur le fond sombre). Le manifeste PWA prend le même fond (`#0F1318`), pour l'écran de lancement d'Android.
- **Icônes d'app** : la 1.37.0 les avait remplacées sous les mêmes noms, que Cloudflare garde 7 jours en cache. Le CDN, puis le service worker, servaient donc encore les anciennes. Elles changent de nom (`/icons/*-citron.png`) dans le manifeste, le service worker, `index.html` et les pages SEO. Une icône déjà posée sur l'écran d'accueil d'un iPhone ne se met pas à jour toute seule : il faut la retirer puis la rajouter depuis Safari.
- Règle notée dans `_headers` et `gen-marque-sombre.mjs` : une nouvelle icône doit changer de nom.

## 1.37.0 — 2026-11-14
**Logo : contour citron sur fond sombre.** Sur fond sombre, le siège blanc de l'hémicycle (rang extérieur, flanc droit) et le point du i de « Scrutoir » prennent un contour citron `#C8FF2E`, comme sur Instagram. Seul le contour change : l'intérieur reste évidé, le gros rond et les autres sièges restent blancs. Sur fond clair, rien ne change (logo déposé, contour encre `#171A1F`).
- **Appli en thème sombre.** `ScrutoirMark`, `ScrutoirWordmark` et `ScrutoirLogo` lisent le nouveau jeton `marqueContour` (encre en clair, citron en sombre). Nouvelle prop `ring` sur `ScrutoirMark` pour forcer le contour.
- **Ouvertures.** Variante sombre du splash (Neige et Minuit pour tous, Halloween en thème sombre) : siège, point du i et parole en citron. L'ouverture officielle, claire, est inchangée.
- **Icônes et favicon.** Même composition que la photo de profil Instagram : fond `#161A20`, points et gros rond blancs, gros rond au centre exact, siège à contour citron. iOS sans transparence ; Android adaptative (fond `#161A20`, l'hémicycle tient dans la zone de sécurité de 66 dp, monochrome pour les icônes à thème) ; PWA (any et maskable) et apple-touch. Le favicon (`public/favicon.ico`, 16, 32 et 48 px) agrandit l'hémicycle à 92 % pour rester lisible en petit ; `patch-pwa.mjs` pose la balise `<link rel="icon">` (Expo ne l'injecte plus quand le `.ico` est fourni).
- **Exports de marque sombres** dans `brand/` (`*-sombre-citron` : picto, mot, logo horizontal et vertical, SVG et PNG @1x/@2x/@3x). Les exports clairs ne bougent pas. Tout est régénéré par `app/scripts/gen-marque-sombre.mjs`, depuis la géométrie de `geometrie.ts` ; `gen-icons.sh` l'appelle désormais.

## 1.36.1 — 2026-11-14
**Rubrique Présidentielle 2027 : un lien direct mène droit au programme.** Un nouveau visiteur qui arrive par un lien de la rubrique (`?open=presidentielle`, `programme:…`, `chapitre:…`, `mesure:…`, par exemple depuis Instagram) voit directement ce qu'il est venu lire : l'accueil « Et toi, tu votes comment ? » et « Le parcours d'une loi » sont reportés au lancement suivant (ni montrés, ni marqués vus). Les autres liens profonds et les lancements ordinaires ne changent pas. Rien de visible tant que la rubrique est hors service.
- Script d'aperçu privé : branche Pages au nom aléatoire, gardé hors du dépôt ; build sans cache Metro.

## 1.36.0 — 2026-11-14
**Rubrique Présidentielle 2027, en attente de mise en service.** Le code est en production, la rubrique reste invisible : aucun programme n'est encore « en service », et aucune donnée de verdict n'est publiée (ni sur data.scrutoir.fr, ni dans le dépôt).
- **Ce que fera la rubrique.** Chaque mesure d'un programme présidentiel confrontée aux scrutins publics de l'Assemblée, face au groupe du même parti : cohérent (=), tension (≠) ou neutre (∅ : sans scrutin public, à juger, sans vote représentatif). Des nombres, jamais de pourcentage ; verdicts en encre neutre, couleurs de vote réservées aux votes du groupe ; intitulés officiels et textes des mesures recopiés mot pour mot ; une tension est présentée comme un écart à débattre, pas une contradiction.
- **Écrans.** Carte d'accueil guillochée (sans parti ni drapeau), Tous les programmes, Un programme (trois anneaux qui servent de sélecteur : tout le programme, mesures clés, chiffrées ; filtres = / ≠ / ∅ ; « Le chemin des mesures »), Un chapitre, Une mesure (écarts en cartes, scrutins dans le sens de la mesure en liste compacte, lots dépliables, faits « à juger » sans verdict), feuille « Comment on compare », sous-onglet « Programme 2027 » de la fiche parti. Liens profonds `?open=presidentielle`, `programme:<id>`, `chapitre:<id>.<chapitre>`, `mesure:<id>.<mesure ou ligne du chiffrage>`.
- **Activation.** L'app lit `data/presidentielle/index.json` au lancement : liste vide, fichier absent ou erreur réseau, la carte d'accueil, le sous-onglet et les liens profonds sont absents (un lien profond ouvre l'accueil). Un programme n'est exporté que s'il est `enService` dans `pipeline/programmes/presidentielle.json`. Mise en service : `npm run presidentielle:activer -- <id>` (prérequis bloquants, puis déploiement) ; retour arrière : `presidentielle:desactiver` ; aperçu privé : `presidentielle:apercu`.
- **Export.** `pipeline/src/exportPresidentielle.ts`, appelé par `export:static` : contrôles bloquants des comptes (partition des statuts, sommes, cohérence statut ↔ scrutins, comptes attendus) ; aucun montant du chiffrage exporté.
- Mouvement : pression 0,97 en 140 ms, listes en entrée échelonnée à la première ouverture, anneaux tracés une fois par session ; réduction des mouvements = fondus. Accessibilité : cibles ≥ 44 px, anneaux, tamis et barres lus comme des images avec tous leurs comptes, filtres en vrais boutons avec annonce du nombre de mesures affichées. Nouveaux jetons `verdictCoherent`, `verdictTension`, `verdictNeutreStroke`, `horsChamp`, `guilloche` (clair et sombre).
- Fiche parti : avec quatre sous-onglets, les libellés passent en 13 px et prennent leur largeur (rien ne change tant que la rubrique est hors service).

## 1.35.1 — 2026-11-12
**Mises à jour : le bandeau « Mise à jour disponible » réapparaît à chaque nouvelle version.**
- Le navigateur ne propose une nouvelle version que si le service worker (`sw.js`) change. Il n'avait pas changé depuis la 1.32.0 : les versions 1.33.0 à 1.35.0 sont parties sans bandeau, et une appli installée, reprise depuis l'arrière-plan, gardait l'ancienne version tant qu'on ne la fermait pas complètement.
- Le build pose désormais le numéro de version dans `sw.js` (`app/scripts/sw-version.mjs`, appelé par `patch-pwa.mjs`). Chaque version publiée change le fichier et affiche donc le bandeau. Le refresh quotidien des données, qui ne change pas de version, n'en affiche pas.
- À l'activation, l'ancien cache de la coquille est remplacé ; les données et le modèle de recherche déjà téléchargés sont gardés.

## 1.35.0 — 2026-11-12
**Test de proximité et « Trouver ton député » : les cartes se balaient d'un même geste, plus vif et plus naturel.**
- **Un coup de doigt rapide suffit.** Un geste court mais vif valide la réponse, même si la carte n'a pas atteint le seuil, à condition d'aller dans le sens du glissé. Un glissé court et lent, un doigt arrêté avant de lâcher, ou une carte ramenée vite vers le centre la font toujours revenir. Vers le bas, jamais de réponse.
- **La carte garde son élan.** Elle part aussitôt, dans la direction et à la hauteur où tu l'as lâchée, au lieu de marquer un temps au lâcher.
- **La carte du dessous suit ton doigt.** Elle avance à mesure que tu tires et se trouve déjà en place quand elle passe dessus. La suivante apparaît en fondu.
- **Annuler** ramène la carte du côté où elle est partie (Pour et Suivre par la droite, Contre et Passer par la gauche, Sans avis par le haut), au lieu de la faire réapparaître d'un coup.
- **Réduire les animations** : rien ne change, les cartes passent sans animation comme avant.
- Les deux paquets partagent désormais le même geste (`app/src/hooks/useDeckSwipe.ts`). Dans « Trouver ton député », on ne peut plus annuler ni rattraper une carte pendant qu'elle s'envole.

## 1.33.0 — 2026-11-10
**Accueil : le focus de la semaine est choisi automatiquement, selon une règle unique et publique.**
- **Règle.** Parmi tous les scrutins publics de l'Assemblée de la semaine de « La semaine à l'Assemblée » (du vendredi au jeudi), on retient celui qui a réuni le plus de votants (pour + contre + abstention). En cas d'égalité, le plus récent l'emporte, puis le numéro le plus élevé. Aucun type de vote n'est exclu, et rien ne permet de forcer le choix. La règle est rappelée en bas du bloc.
- **Semaine sans scrutin public.** Le focus de la dernière semaine qui en a eu reste affiché, avec la mention « Pas de scrutin public cette semaine. »
- **Le bloc.** Titre du texte (le même que dans l'édition de la semaine), objet du vote (vote sur l'ensemble, motion de rejet, première partie, amendement…), résultat, barre et nombre de votants, vote de chaque groupe, puis lien « Voir le scrutin ». Un contenu éditorial facultatif (`focusEditorial`, indexé par scrutin) peut s'y ajouter, sans influer sur le choix.
- **Instagram.** `data/hebdo.json` publie l'édition parue et son focus (`focusSemaine: { uid, numero, votants }`), calculés par la même fonction que l'app (`app/src/focusSemaine.ts`).
- **Vérifications.** Les quatre semaines d'octobre et novembre 2026 donnent les scrutins attendus (n° 8706, 8895, 9203, 9759). Le nombre de votants calculé est égal au `nombreVotants` officiel de l'Assemblée sur les 9 793 scrutins de l'archive.
- Le focus manuel « Casseurs-payeurs » (vote du Sénat) reste dans le code, mais n'est plus affiché.

## 1.32.0 — 2026-11-09
**Test de proximité : 40 questions, plus de sujets portés par la gauche, et l'UDR de retour dans tous les décomptes.**
- **40 questions au lieu de 39, sur 11 thèmes.** Nouvelle règle : chaque question oppose réellement deux blocs (l'un pour, l'autre contre) et compte au moins 125 votants. Répondre « oui » revient désormais à voter comme la gauche 21 fois et comme la droite 17 fois, contre 9 et 26 auparavant. Nombre de fois où chaque bloc est dans le camp perdant : gauche 15, RN-UDR 18, DR 15, centre 12 (contre 24, 11, 6 et 4).
- **18 nouvelles questions.**
  - Seize sujets : ISF, imposition des multinationales, TVA sur l'électricité, abrogation de la réforme des retraites (résolution), congé pour les victimes de violences sexuelles, encadrement des loyers, meublés de tourisme, reste à charge des consultations, régulation de l'installation des médecins, kérosène des jets privés, PFAS, titres de séjour, mineurs isolés, droit du sol à Mayotte, accord franco-algérien de 1968, contrôles Schengen.
  - Deux questions passent à leur dernière lecture : loi d'urgence agricole (n° 8427 au lieu de 7259 ; dans le texte final, l'acétamipride n'est autorisé que pour la noisette) et programmation militaire (n° 7905 au lieu de 6736).
  - Sept questions portent sur des amendements et trois sur des résolutions : la plupart des propositions de la gauche n'ont jamais été votées sous une autre forme. Chaque thèse a été relue sur le texte voté.
- **15 questions retirées :**
  - aucun vrai affrontement : n° 2954, 5192, 5254, 7027, 7313 ;
  - trop peu de votants : n° 5845, 7039, 1262, 6124 ;
  - doublon d'un sujet déjà présent : n° 2957, 7405, 2460, 2975, 3056, 6184.
- **UDR.**
  - Le groupe d'Éric Ciotti a eu trois organes successifs à l'Assemblée. L'Open Data ne publie que le dernier : les votes de 2024-2025 tombaient sur un groupe inconnu, et l'UDR manquait au détail de 2 791 scrutins.
  - L'Assemblée a ensuite renommé l'abréviation « UDDPLR » en « UDR ». Depuis, l'UDR n'apparaissait plus dans le spectre du test, dans l'hémicycle ni dans Tes accords.
  - Correctif : les anciens organes sont rattachés au groupe actuel (`pipeline/src/organesGroupes.ts`) et la clé devient « UDR » partout.
  - Garde-fous ajoutés : l'export et la génération du test s'arrêtent si un vote pointe un groupe inconnu ou si un groupe disparaît de l'hémicycle.
- **Détecteur de questions.**
  - À chaque import, chaque candidat porte le sens de son « oui », la position des quatre blocs et son nombre de votants.
  - Seuls les votes avec un vrai affrontement et au moins 120 votants restent candidats. Les propositions de résolution deviennent éligibles.
  - En fin de passage, un rapport liste les scrutins apparus depuis le passage précédent.
  - L'ordre du fichier ne change plus d'un passage à l'autre (les entrées sans score faisaient varier le tri).
- **Accueil : base du spectre.** « Sur tes N votes » ne compte plus que les réponses aux questions actuelles du test, comme le spectre lui-même et l'écran de résultat. Auparavant, une question retirée gardait sa réponse dans la base, d'où « Sur tes 39 votes » pour un spectre calculé sur 22. La réponse reste utilisée par Tes accords.
- `SHELL_VERSION` passe en v38 pour proposer la mise à jour.

## 1.31.1 — 2026-11-09
**Test de proximité : thèse du n° 7303 (cadmium) corrigée.** Elle disait « Abaisser les limites de cadmium autorisées dans l'alimentation » ; le texte adopté (T.A. n° 300, article unique) porte sur les **engrais** phosphatés, pas sur les aliments. Nouvelle thèse, relue sur le texte : « Interdire les engrais phosphatés contenant plus de 40 mg de cadmium par kg de phosphate dès 2027, puis plus de 20 mg dès 2030. » Seule la thèse change : mêmes 39 questions, mêmes positions, mêmes décomptes. Source corrigée aussi dans le vault (`questions/agriculture.json`).

## 1.31.0 — 2026-11-09
**Instagram : le compte dans l'app, et le spectre partageable en story.**
- **Écran Infos.** Une ligne « Suivre Scrutoir sur Instagram » (@scrutoir.fr), qui ouvre le compte.
- **Résultat du test : « Partager en story ».** Le bouton dessine dans le navigateur une image 1080 × 1920 du spectre complet : tous les groupes, chacun avec sa base « sur N votes », les groupes sous le seuil en gris et sans pourcentage, la phrase de base du résultat, puis « Fais le test sur scrutoir.fr » et @scrutoir.fr. Aucun titre « proche de X », aucune réponse dans l'image. Toujours en thème clair. Partage par la feuille système (Instagram y apparaît sur mobile), sinon l'image est téléchargée.
- Le bouton n'apparaît pas sur un résultat ouvert depuis le lien de quelqu'un d'autre. Le partage par lien existant ne change pas.
- **Code.** `share/storyImage.ts` (dessin canvas + Web Share de fichiers), `INSTAGRAM_HANDLE` / `INSTAGRAM_URL` dans `config.ts`. La géométrie du picto et le tracé du logotype sont sortis dans `components/brand/geometrie.ts`, lue à la fois par `ScrutoirMark` / `ScrutoirWordmark` et par le dessin de l'image : le logo n'est pas recopié. `couleurGroupePour(hex, thème)` dans `theme.ts` (l'image est toujours en clair). L'image est préparée dès que le spectre est prêt, pour que Safari iOS ouvre la feuille de partage au tap ; si le partage est refusé, l'image est téléchargée. `SHELL_VERSION` v37 pour proposer la mise à jour.

## 1.30.0 — 2026-10-28
**Focus actu : un vote du Sénat, « Casseurs-payeurs ».** Le bloc focus de l'accueil peut maintenant montrer un texte voté par le Sénat, et plus seulement une frise de textes de l'Assemblée. Premier sujet : le projet de loi du gouvernement adopté par les sénateurs dans la nuit du 27 au 28 octobre, par 229 voix contre 105. Il remplace le focus sur la loi intégrale contre les violences sexuelles, prévu jusqu'au 15/11. Maquette : `maquette-focus-actu-senat.html`.
- **Dans l'ordre :** badge « Vote du Sénat », ce que dit le texte, le résultat au Sénat, les groupes du Sénat, ce que les députés avaient déjà voté, puis où en est le texte.
- **Groupes du Sénat, repliés par défaut.** Le résumé compte les groupes pour, contre et sans position communiquée, à partir de la saisie. Déplié, chaque groupe montre sa position annoncée et son équivalent à l'Assemblée. Les décomptes par groupe restent vides tant que le scrutin public de senat.fr n'est pas publié : rien n'est estimé. La pastille prend la couleur du groupe équivalent à l'Assemblée ; UC et RDSE, sans équivalent, sont en neutre.
- **Déjà voté à l'Assemblée.** Amendement n° 435 (Le Fur) au projet de loi Ripost, scrutin du 8 juillet 2026 : 33 pour, 69 contre, 29 abstentions. Décomptes et ventilation par groupe sont lus dans les données du scrutin, pas saisis. La phrase de lecture (RN abstenu, EPR divisé) a été vérifiée contre elles. Lien « Voir le scrutin ».
- **Pas de bouton « Suivre ce texte ».** Le suivi ne porte que sur des élus et la notification n'existe pas encore : le bouton promettrait une alerte qui ne viendrait pas.
- **Visite guidée.** Le pas du focus décrit ce qui est affiché, selon que le vote vient du Sénat ou de l'Assemblée.
- **Code.** `FocusActu` devient `FocusAN | FocusSenat` (`content/focus.ts`). `FocusActu.tsx` aiguille : le rendu Assemblée ne change pas, le rendu Sénat vit dans `FocusSenat.tsx`. Affiché du 28 octobre au 30 novembre.

## 1.29.0 — 2026-10-16
**Nouvelle ouverture officielle : « La parole circule ».** Elle remplace le remplissage en boucle de l'hémicycle, hors périodes saisonnières. Maquette validée le 16/10 (vault, `maquette-ouverture-officielle.html`, version L4, retenue parmi une vingtaine de propositions).
- **Le déroulé.** La tribune (le point focal) apparaît. Un petit point, la parole, en part vers un siège d'un côté de l'hémicycle, puis vers un siège de l'autre côté, et revient. Chaque siège visité s'allume, puis tout l'hémicycle du centre vers les flancs, et enfin le nom et le slogan.
- **Différente à chaque ouverture.** Les deux sièges et le côté servi en premier sont tirés au hasard : aucun côté n'est favorisé. L'ancien splash, lui, allumait toujours les sièges en partant du flanc droit.
- **Plus lente, jamais bloquante.** Temps de la maquette ×2 (`TEMPO` dans `patch-pwa.mjs`) : le splash tient 3,3 s au lieu de 1,6 s. Une touche le passe dès que l'appli est prête. Si l'appli tarde, seul le point focal respire.
- **Animations réduites :** le logo est fixe, sans la parole, et le splash part à 1,6 s comme avant.
- **Avec les intros saisonnières** (Halloween, Neige, Minuit) : la parole circule sous le décor. Le splash tient la plus longue des deux durées (3,4 s), et la parole passe en clair quand le splash est sombre.
- Couleur de la parole : le token `text` du thème, en clair comme en sombre.

## 1.28.0 — 2026-10-16
**Ouvertures des fêtes : la neige du 19 au 31 décembre, Minuit du 1er au 5 janvier.** Deux nouveaux décors pour le splash, sur le modèle d'Halloween. Maquette validée le 16/10 (vault, `maquette-ouverture-fetes.html`), qui proposait trois variantes : neige, guirlande et Minuit.
- **Neige** (19/12, début des vacances de Noël, → 31/12 à 23 h 59). Des flocons tombent sur tout l'écran, avec quelques cristaux qui tournent. Ils s'effacent à l'approche du logo, qui reste net. Les flocons sont blancs et cerclés d'un filet pour rester lisibles sur fond clair. La densité suit la surface de l'écran.
- **Minuit** (01/01 à 0 h → 05/01 inclus). Quatre gerbes dorées éclatent au-dessus du logo, l'une après l'autre, à au moins 20 px de lui, fusées comprises, sur des écrans de 640 à 740 px de haut.
- **Splash sombre pour tout le monde pendant ces deux intros** (décision du 16/10). Flocons et gerbes ne se voient pas sur fond clair. L'écran d'ouverture passe donc en sombre quel que soit le thème choisi ; l'appli s'affiche ensuite dans le thème de chacun, et la préférence n'est pas modifiée. Halloween ne change pas : splash clair pour qui est en clair.
- **Mêmes règles qu'Halloween.** Splash tenu 3,4 s, une touche le passe dès que l'appli est prête. Une seule surcouche, sans capture des touches. Aucun décor si les animations sont réduites, coupure à l'entrée du test. Ici, tout le décor part avec le splash : rien de saisonnier ne reste sur l'accueil.
- **Une seule teinte, rien de religieux.** Pas de multicolore, qui rappellerait les couleurs des groupes. Ni crèche, ni étoile, ni ange : appli civique, laïcité.
- **Tokens.** `saisonNeige` et `saisonOr` dans `theme.ts`, en clair et en sombre.
- **Code.** `splash-saison.mjs` passe à une table de décors (balisage, fin, initialisation), Halloween inchangé. Planification : deux lignes dans `saisons.mjs`. Les dates sont fixes d'une année sur l'autre et ne suivent pas le calendrier scolaire. Prévisualiser : `?saison=neige`, `?saison=minuit`. Tests : bornes des deux périodes, aucun jour dans deux périodes, un décor par période, sombre forcé pour Neige et Minuit et pas pour Halloween, script généré valide.

## 1.27.0 — 2026-10-16
**Ouverture d'Halloween, planifiée du 17 octobre au 2 novembre.** À l'ouverture de l'appli, une lune se lève au-dessus du logo, une araignée descend de sa toile et des chauves-souris traversent l'écran. Hors période, rien ne change. Maquette validée le 16/10 (vault, `maquette-ouverture-halloween.html`).
- **Planification.** `app/scripts/saisons.mjs` : une ligne par période (`debut` / `fin` en MM-JJ, bornes incluses, heure locale de l'utilisateur, chaque année ; une période peut chevaucher le 1er janvier). Le build échoue si une période n'a pas de décor ou est mal formée. Prévisualiser hors période : `?saison=halloween` ; couper : `?saison=aucune`. Logique testée (`saisons.test.mjs`, ajouté à `npm test` du pipeline, donc à la garde de `refresh.yml`).
- **Durée.** Pendant la période, le splash tient 3,4 s au lieu de 1,6 s. Une touche le passe dès que l'appli est prête. Les chauves-souris finissent leur vol par-dessus l'accueil, et la surcouche disparaît à 5,1 s.
- **Charte « Animations saisonnières ».** Une seule surcouche, qui ne capte aucune touche. Logo intact : le décor vit autour. La lune et son halo partent avec le splash ; seules des silhouettes neutres passent sur l'accueil, jamais de couleur saisonnière à côté des couleurs de groupe. Aucun décor si « réduire les animations » est actif. Jamais sur le swipe : l'appli coupe la surcouche à l'entrée du test. Pas de fantômes : sur un hémicycle, « députés fantômes » viserait l'absentéisme.
- **Tokens.** `saisonLune`, `saisonHalo` et `saisonSilhouette` dans `theme.ts`, en clair et en sombre. Le splash les lit au build (`splash-saison.mjs`).
- **Splash sombre pendant l'intro.** Pour qui a choisi le thème sombre (clé `scrutoir.scheme`), le splash et le décor passent en sombre, pendant la période seulement. Le reste de l'année, le splash reste clair, comme avant. Une garde de build vérifie que la clé n'a pas divergé de `theme.ts`.

## 1.26.2 — 2026-10-15
**Onglet Partis : le logo Scrutoir adapté au groupe revient sur chaque ligne.** Le lot 4 l'avait remplacé par un petit carré de couleur. Chaque ligne montre de nouveau l'hémicycle du logo avec les sièges du groupe en couleur, comme sur la fiche du parti (`HemicyclePicto`). Le reste de la ligne ne change pas : sigle, nom, sièges ou « % comme toi », cloche de suivi.

## 1.26.1 — 2026-10-15
**Pipeline : `@huggingface/transformers` 4.2.0 → 4.3.1.** Rien de visible, sauf de légers réordonnancements dans la recherche par sujet. `npm audit --omit=dev` du pipeline passe de 4 hautes à **0** : adm-zip 0.6.1 et global-agent 4.1.3, via onnxruntime-node 1.30.0 ; sharp 0.35.5. Aucune n'était exploitable : adm-zip ne servait qu'au script d'installation d'onnxruntime-node, et sharp n'est jamais appelé (le pipeline ne traite que du texte). Lockfile seul : mineure dans le `^4.2.0` déjà déclaré.
- **L'app reste en 4.2.0, volontairement.** Le runtime servi aux visiteurs aurait dû passer à onnxruntime-web 1.31, dont le fichier WASM chargé pèse 25,6 Mio : au-delà des 25 Mio par fichier de Cloudflare Pages, le build échoue. L'app n'a pas d'alerte atteignable (ses 4 hautes liées à transformers sont des paquets Node, jamais servis). Ce qu'il faudra faire pour monter le runtime web est noté dans `CLAUDE.md`.
- **Index de la recherche par sujet** (`embeddings.bin`, régénéré chaque nuit par le pipeline) : vecteurs quasi identiques. Mesuré sur la même base, 8 560 scrutins : cosinus ≥ 0,9993 entre les index 4.2.0 et 4.3.1.
  - **Requêtes faites dans le navigateur** (runtime servi, inchangé), 20 requêtes : même premier résultat 17 fois sur 20, 92,5 % de recouvrement du top 10. Les écarts sont des inversions entre résultats quasi à égalité, sur les mêmes scrutins.
  - **Pas de bump d'`EMBED_VERSION`.** L'écart déjà présent entre le runtime du navigateur et celui du pipeline est 5 fois plus grand (cosinus ~0,9976).
- Vérifications : `npm run embeddings` complet en 4.3.1 (macOS), garde de `refresh.yml` sans React (184/184), `tsc` du pipeline.

## 1.26.0 — 2026-10-15
**Onglet Partis : ton affinité avec chaque groupe, une fois situé.** Demande d'Anthony : lire l'appli et les scrutins par le prisme de l'utilisateur, c'est pour ça qu'on l'invite à répondre aux scrutins. Revient sur un retrait de la 1.22.0.
- **Situé.** Chaque ligne de groupe montre son « % comme toi » en avant et sa base en petit (« sur 21 votes »), les mêmes chiffres que le spectre du résultat du test (même moteur, `lignesSpectre`). Sous 5 votes comparés (`SEUIL_FIABILITE`), pas de % : « pas assez de votes » en gris ; les non-inscrits, sans position de groupe : « aucun vote comparé ». La liste est triée par affinité décroissante, sans rang (choix, facile à inverser : une ligne dans `affiniteGroupes`). Les sièges passent à côté du sigle. Une phrase sous « Les groupes » dit ce que mesure le % et le seuil. L'encart sombre mène au détail du résultat (marge d'erreur, affiner).
- **Non situé.** Rien ne change : liste par nombre de sièges, une seule invitation à se situer.
- L'hémicycle unique du logo, la liste et la cloche de suivi restent.
- **Vie privée.** Calcul 100 % sur l'appareil. Une fois situé, depuis cette liste triée par affinité, suivre un groupe et ouvrir sa fiche (puis la suivre depuis la fiche) sont mesurés sans dire quel groupe (contexte « test »), comme la cloche du résultat du test depuis la 1.21.0 : le groupe suivi ou ouvert laisserait deviner le résultat. Non situé : mesure inchangée.
- Logique pure, sans React : `testProximite/affiniteGroupes.ts`, testée (`affiniteGroupes.test.ts`, ajouté à la garde de `refresh.yml`).

## 1.25.2 — 2026-10-15
**Revue de sécurité de la refonte (1.18.0 → 1.25.1) : trois correctifs limités et deux lockfiles rafraîchis.** Rien de visible pour l'utilisateur. La revue n'a trouvé aucune fuite des réponses au test, de la proximité, des accords ou des suivis vers le réseau, les logs ou la mesure d'audience.
- **La mesure d'audience ne part plus d'un serveur de dev (E4).** `analytics.ts` envoyait au Worker de prod même sans `EXPO_PUBLIC_ANALYTICS_URL` (URL de repli codée en dur), y compris depuis `expo start` et les aperçus des sessions de travail. Désormais (`endpointAnalytics`, testé) : la variable l'emporte si elle est posée au build (vide ou `off` = mesure coupée) ; sinon le Worker de prod, seulement dans un build de production (`expo export`). La prod ne change pas : le bundle compile en `endpointAnalytics(undefined, "production")`.
- **Le lien « sur le site de l'Assemblée » de la carte du test est vérifié avant ouverture.** `source_url` venait tel quel de `test-proximite.json` (servi par data.scrutoir.fr) et partait dans `Linking.openURL`, donc `window.open` sur le web. Un fichier de données altéré aurait pu y mettre un `javascript:`. Le lien n'est plus suivi que s'il est en https sur www.assemblee-nationale.fr (`lienAN`, `config.ts`), sinon l'URL du scrutin est reconstruite à partir de son numéro.
- **Réponses de l'API Géo vérifiées.** `rechercheCommunes` et `communeParCoord` ne gardent que des communes bien formées (`communesValides`, `trouverDepute.ts`) : une réponse inattendue (objet d'erreur, liste de n'importe quoi) donne « aucune commune » au lieu de casser « Trouver ton député ».
- **Dépendances, lockfile seul (aucun `package.json` touché).** app : shell-quote 1.12.0 (avis critique), @xmldom/xmldom, brace-expansion, browserslist, compression, js-yaml, nanoid, postcss, source-map-js, protobufjs remontés dans leurs plages ; `npm audit --omit=dev` passe de 1 critique + 29 hautes à 0 critique + 21 hautes. Ce sont tous des outils de build ou de dev, absents du bundle servi : le JS exporté est identique. api : express 4.22.3, proxy-addr 2.0.8 (avis critique), body-parser 1.20.8, qs 6.16.1 ; audit à 0 (l'API n'est pas déployée). Les 21 hautes restantes de l'app sont build-only : 17 sans correctif publié (braces, node-forge, image-size et leurs parents) et 4 qui demandent de monter `@huggingface/transformers`.
- `analytics/.wrangler/` (cache local de wrangler) ajouté au `.gitignore`.
- Tests ajoutés à la garde de `refresh.yml` : `analytics.test.ts`, `config.test.ts`, cas de `trouverDepute.test.ts`. `follows.test.ts` et `donneesLocales.test.ts` posent une URL d'espion (hors build de production, la mesure est coupée par défaut).

## 1.25.1 — 2026-10-15
**Périodes « 12 mois » et « 6 mois » : plus de jours perdus en fin de mois.** La borne d'une période se calculait avec `Date.setMonth`, qui déborde sur le mois suivant quand le jour n'existe pas dans le mois visé : un 31 août, « 6 mois » partait du 3 mars au lieu du 28 février, et les votes des 28 février, 1er et 2 mars n'étaient pas comptés. Jusqu'à trois jours de votes manquaient ainsi, les 29, 30 ou 31 de certains mois, sur les fiches député et parti, les détails de votes par thème et la confrontation.
- Une seule règle, pure et testée, partagée par l'app et le pipeline : `bornePeriode` (`app/src/periode.ts`) prend le même jour 6 ou 12 mois plus tôt, borné au dernier jour du mois visé (31 août − 6 mois = 28 février, 29 février 2028 − 12 mois = 28 février 2027). `api.ts` (fiches, détails, confrontation) l'applique à la date du jour à Paris (et non plus en heure UTC) ; `stats.ts` (profils « 12 mois » et « 6 mois » exportés chaque nuit) passe par elle aussi, tout comme le filtre de période de l'écran Suivis (`suivisFil.ts`, qui avait déjà la bonne borne depuis la 1.24.0 et perd sa copie).
- Aucun changement en milieu de mois. Tests : `periode.test.ts` (ajouté à la garde de `refresh.yml`) et `stats.test.ts`.

## 1.25.0 — 2026-10-15
**Trouver ton député et Face à face.** Lot 5 (partie A) de la refonte, d'après les trois maquettes validées le 15/10 (ton siège, affinité sobre, le duel). Prévue en 1.23.0 ; la 1.24.0 (partie B) est sortie avant, d'où le saut de numéro.
- **Trouver ton député, par code postal.** État vide : l'hémicycle du logo, le siège blanc de la marque fait « ton siège », « 577 circonscriptions, un siège chacune ». Le champ « Code postal ou commune » prend toute la largeur (« Me localiser » le tronquait) ; « Me localiser » passe dessous, avec ce qui part et à qui : « Ta position, arrondie à 100 m, ou ce que tu tapes part à l'API Géo de l'État (geo.api.gouv.fr) pour trouver ta commune. Scrutoir n'en garde rien. » (sans géolocalisation sur l'appareil, la phrase ne parle que de la saisie). Erreurs dites (« Localisation refusée », « Position introuvable »), y compris quand la demande d'autorisation est fermée sans réponse (le bouton restait bloqué). Une réponse lente de l'API Géo n'écrase plus une saisie plus récente. Le résultat : la commune et « Changer », puis la carte du député au moule de la fiche député (photo, groupe, circonscription ; « 21 % des scrutins publics » et « Plus assidu·e que 43 % des députés » ; « 94 % avec son groupe » et « 100 votes à l'écart du groupe » ; « Comme toi ? » verrouillé, ou le % et sa base une fois situé ; Suivre et Voir sa fiche). L'API Géo ne donne pas la circonscription d'une commune : au lieu de « ton code postal couvre deux circonscriptions », l'écran dit « Ton département compte 2 circonscriptions. Choisis la tienne. », avec un lien vers le site de l'Assemblée pour la retrouver.
- **« Me localiser » marche en prod.** L'en-tête `Permissions-Policy: geolocation=()` interdisait toute géolocalisation sur scrutoir.fr : le bouton tournait puis ne faisait rien. Passé à `geolocation=(self)` (notre origine seulement, le navigateur demande toujours l'accord). La position est arrondie à 3 décimales (environ 100 m) avant l'envoi (`trouverDepute.ts`, testé : l'URL ne porte que lat, lon et les champs demandés).
- **Trouver ton député, par affinité.** Carte sobre : photo, nom, groupe, département ; « 61 % comme toi » en avant, « 10 votes sur 17 comparés » en petit, barre d'accord ; le détail derrière « Voir vos votes et sa fiche » (chaque scrutin comparé, « Vous deux : Pour » ou « Toi : Pour · son vote : Contre », et la phrase sur la moyenne des thèmes quand le % s'écarte du simple compte). « lui » devient « son vote » (c'était faux pour une députée). Passer et Suivre au même poids (même taille, même filet), Annuler à côté, progression « 1 / 8 ». « Reviens demain pour 8 nouveaux députés » retiré : fin du lot, « Tu as vu les 8 députés du jour ». La progression et la fin du lot se comptent sur le lot tiré, justes au retour d'une fiche. Au retour d'une fiche, l'écran revient sur le même mode, la même commune et la même circonscription (avant : « Par code postal », vide). Sous 5 votes comparés, pas de pourcentage, la base seule (même règle que le résultat du test). Retirés de la carte : la présence (sur la fiche), les trois scrutins inline (dans le détail), le rappel du geste (dans « Comment ça marche », qui remplace le bouton « ? ») et la teinte verte ou rouge du %. Tampons « Suivre » / « Passer » sans capitales.
- **Affinité, vie privée (RGPD art. 9).** Suivre, annuler un suivi ou ouvrir une fiche depuis le deck, et suivre depuis la fiche ainsi ouverte, se mesure sans l'uid du député (contexte « affinite », comme la cloche du résultat du test) : on suit après avoir vu « N % comme toi ». Le classement télécharge les fichiers de vote des 39 questions du test, répondues ou non (environ 10 Ko chacun, puis en cache) : la liste des fichiers demandés ne dit plus quelles questions tu as tranchées. Les cartes du deck ne chargent plus la fiche de chaque député. Reste, signalé et non tranché : les photos des 8 députés du lot sont demandées à notre serveur, et le lot est tiré par tiers de proximité.
- **Face à face.** Bandeau sombre : les deux élus autour d'un anneau d'accord (« 69 % d'accord », « 232 votes pareils sur 337 en commun »), filigrane de l'hémicycle, et la relance visible : « Changer d'élus » et « Duel au hasard ». Un duel tiré au hasard dit pourquoi en une ligne (« Tiré au hasard. Même groupe, votes les plus éloignés. »). Période Tout / 12 mois / 6 mois (« Depuis 2024 » devient « Tout » ; la note de bas de page dit « depuis 2024 »). « Derniers votes » : les trois derniers votes en commun, ce qui a été voté (« Motion · 13 oct. · rejetée ») et la position de chacun en deux colonnes, puis « Voir les 337 votes en commun ». « Par thème » : barres papillon chiffrées (pareils à gauche, opposés à droite, % d'accord), du plus divergent au plus convergent, dépliables vers « Voir les 3 pareils » / « Voir les 14 opposés ». Sous 5 votes, une ligne grise : « Trop peu de votes communs pour conclure : … Aucun vote commun : … Ce n'est pas un désaccord. » Les listes de détail reprennent la même ligne en deux colonnes, avec les filtres résultat / année / mois. Retirés : la carte de synthèse Désaccords / Accords / Taux (dans l'anneau et la phrase), le bandeau « Pourquoi ce duel » (une ligne dans le bandeau), le lien source AN et le résumé sur chaque ligne de détail (sur la fiche scrutin). L'en-tête de l'écran dit « Face à face ».
- **Chiffres réels.** Règle de `getConfrontation`, inchangée : scrutins rattachés à un thème où les deux ont voté pour, contre ou se sont abstenus (une abstention face à un pour est un vote opposé). Abadie-Amiel / Abomangoli : 337 en commun, 232 pareils, 69 %, comme la maquette.
- **Au passage.** Le titre « ce qui a été voté » (lot 2) laissait « au » / « à la » en fin de titre sur 9 amendements de commission mixte paritaire (« Amendement n° 7 du Gouvernement au ») : corrigé, fiche scrutin comprise (seuls ces 9 intitulés changent sur 8 746). Pastille active du filtre de dates lisible en sombre.
- Logique pure, sans React, ajoutée à la garde de `refresh.yml` : `trouverDepute.ts` (URL de l'API Géo, phrases, libellés) et `confrontation.ts` (taux, derniers votes, thèmes, papillon, ligne de vote), avec `trouverDepute.test.ts`, `confrontation.test.ts`, et les cas ajoutés à `follows.test.ts`, `typeScrutin.test.ts` et `selectionDuJour.test.ts` (`tailleLotDuJour`).

## 1.24.0 — 2026-10-15
**Suivis et Tes accords : un vote par ligne, un hémicycle par texte.** Lot 5 de la refonte (partie B), d'après les deux maquettes validées le 15/10.
- **Suivis : une ligne par vote.** Le titre dit ce qui a été voté (« Amendement n° 312 de M. Le Coq et identiques de suppression de l'article liminaire », règle de la fiche scrutin) et le texte de loi passe en contexte dessous (« Projet de loi de finances pour 2027 ») ; pour un vote sur l'ensemble, le titre est le texte lui-même. Au-dessus : thème, type de vote, date et issue (« Motion · 13 oct. · rejetée »). Dessous, la position de chacun de tes suivis en pastilles : initiales cerclées de la couleur du groupe pour un député, point et sigle pour un groupe, puis Pour / Contre / Abstention / Non votant. Un suivi qui n'a pas pris part au vote n'a pas de pastille (comme avant, aucune absence n'est déduite ici).
- **Puces de tes suivis en haut** : « Tous », puis chaque suivi (plusieurs choix possibles : seules leurs pastilles restent sous les votes). Avec un seul suivi choisi, « Voir la fiche de … ». **Période et issue passent derrière un bouton « Filtres »**, qui affiche le nombre de filtres actifs. « Voir plus de votes » par pages de 20 (tous les votes de tes suivis sont chargés, plus seulement les 200 derniers).
- Retirés de Suivis : la carte par personne et par vote (photo, groupe), le « N % proche » de chaque suivi et le marqueur « comme toi / pas comme toi » sur les votes de texte entier. Ta position face à tes suivis reste sur la fiche scrutin (« Toi & tes suivis »), le % sur les fiches député et parti. La phrase d'en-tête disparaît ; le tap sur l'avatar (vers la fiche) devient « Voir la fiche » quand un seul suivi est choisi.
- **Tes accords : « Qui a voté comme toi ».** « Sur les N textes où tu t'es situé », puis par texte l'hémicycle du logo : chaque siège en vert si son groupe a voté comme toi, en rouge sinon, en gris s'il s'est abstenu ou n'a pas de position (égalité, aucun votant). « Toi : pour » et « 7 groupes sur 11 » (en vert quand c'est la majorité des groupes). Légende, puis « Te situer sur d'autres textes » (questions neuves du test), masqué quand tu as tout tranché. Aucun nom de groupe à côté d'un accord. Le tap sur un texte ouvre toujours la fiche de son vote final. Quand tu as tranché plusieurs votes d'un même texte, le plus récent compte (même règle que la carte de l'accueil).
- Retirés de Tes accords : « Tu t'es situé sur N scrutins · M publics » sur chaque texte, la pastille du nombre de textes (le sous-titre la remplace), l'étiquette de thème en capitales (le thème passe sur la ligne de méta) et la phrase de bas de page.
- **Position des groupes recalculée sur leurs votants.** Tes accords (et la carte « Tes accords » de l'accueil, qui reste cohérente avec l'écran : même nombre de textes, même dernier texte) prend la position la plus nombreuse parmi les votants de chaque groupe (`positionMajoritaire`, `decompte.ts`, règle de la v1.20.1 ; égalité = gris) au lieu de la règle des 60 % du test, qui disait « partagé ». Sur les 39 questions : 18 « partagé » deviennent une position, 5 égalités restent grises. `test-proximite.json` gagne les votants de chaque groupe (`decomptes`, rangés par groupe actuel du député comme le test) : produits par `buildTestData`, ajoutés au fichier publié sans rien y changer d'autre (+2,6 Ko compressé). Le score du test de proximité garde ses positions.
- Vie privée : tout se calcule sur l'appareil, à partir de fichiers chargés pour tout le monde ; aucune requête ni mesure d'audience ne dépend de tes réponses, de tes accords ou de la liste de tes suivis (vérifié au réseau, `fetch`, `sendBeacon` et XHR interceptés).
- Logique pure, sans React, ajoutée à la garde de `refresh.yml` : `suivisFil.ts` (`suivisFil.test.ts`) et les nouveautés de `testProximite/accordsTexte.ts`.

## 1.22.0 — 2026-10-15
**Onglets Scrutins et Partis, page d'un texte : le texte d'abord.** Lot 4 de la refonte, d'après les maquettes validées les 14 et 15/10 (onglet Scrutins Recherche / Textes, carte « un texte », page d'un texte au style du jour, Partis à un seul hémicycle). Reprend la branche locale `scrutins-par-texte` (jamais publiée), adaptée à main.
- **Onglet Scrutins : deux sous-onglets.** « Recherche » par défaut : la barre seule dans un bloc sombre, avec des exemples. Ce qu'on tape donne les textes (tous les scrutins dont l'intitulé cite la saisie, regroupés par texte, avec le vote sur l'ensemble et sa barre), un lien vers « Les N scrutins qui citent … », puis les députés (les députés d'abord quand la saisie est un nom). La recherche par sujet reste (même consentement au modèle), rangée par texte sous « Sur le même sujet ». « Textes » : les textes votés récemment, un par ligne (statut du vote sur l'ensemble, « 230 scrutins, dont 175 amendements et 53 articles », amendements qui ont compté), filtres par thème, tri « Plus récents » ou « Plus importants » (poids de la semaine à l'Assemblée, écrit dans le menu). L'onglet garde son état le temps de la session (ouvrir un texte puis revenir).
- **Le Fil immersif sort de l'onglet.** Il reste derrière « Voir les 150 derniers scrutins, un par un » (nouvel écran, Liste par défaut, Fil à un geste, filtres par thème). Retirés de l'onglet : le verdict « comme toi » sur chaque carte (il reste sur la page d'un texte et dans cette liste un par un), l'invitation automatique à se situer à la première ouverture, le bouton clair / sombre (il reste dans Paramètres) et le filtre par type (projet, proposition, amendement) des résultats de recherche.
- **Statut d'un texte, mécanique.** Le vote sur l'ensemble s'il existe en scrutin public. Sinon « En cours : pas encore de vote sur l'ensemble » quand son dernier scrutin public a moins de 7 jours, sinon le vote le plus marquant (motion, article unique), sinon « Pas de vote sur l'ensemble en scrutin public ». Un article unique (convention) clôt le texte.
- **Page d'un texte.** En tête : genre et thème, titre, « Adopté en 1re lecture », date et nombre de scrutins publics. Le vote sur l'ensemble avec l'hémicycle du logo coloré par la position de chaque groupe (calculée sur ses votants), la barre et son décompte, « Comme toi ? » verrouillé qui mène au test (le verdict une fois situé), « Voir le détail par groupe ». Puis « Amendements qui ont compté » (votes serrés, écart sous 5 % des exprimés, ou adoptés qui suppriment ou rétablissent un article) : titre = ce qui a été voté, raison écrite sur la ligne (« écart de 2 voix », « rétablit l'article 46 »), trois visibles puis « Voir les N ». Le reste replié : articles, autres amendements, autres votes. Plus de capitales. L'en-tête de l'écran dit « Texte ».
- **Onglet Partis.** Un seul hémicycle, celui du logo, aux couleurs officielles des groupes (18 sièges : approximatif assumé). Puis la liste par nombre de sièges : sigle, nom, sièges, cloche de suivi. Une seule invitation à se situer ; une fois situé, le même encart mène au classement du résultat du test. Retirés de l'onglet : le classement « du plus proche au plus loin », le rang, le « Comme toi · N % » par groupe et le petit hémicycle de chaque carte (le % reste sur la fiche d'un parti et dans le résultat du test), et la barre de recherche globale au-dessus.
- Logique pure, sans React, ajoutée à la garde de `refresh.yml` : index des textes (`hebdo.ts`, `indexerTextes`) et libellés de l'onglet et de la page (`textes.ts`, `textes.test.ts`).

## 1.21.0 — 2026-10-15
**Test de proximité : le texte officiel sur chaque carte, et un résultat qui dit sur combien de votes il repose.** Lot 3 de la refonte, d'après les deux maquettes validées le 15/10.
- **Carte du test.** Sous le résumé « En clair », l'intitulé officiel de l'Assemblée, tel quel, puis « Scrutin n° 2975 du 9 juillet 2025, sur le site de l'Assemblée » (lien). Le résultat du vote n'est jamais sur la carte avant la réponse. Intitulé et date viennent de `test-proximite.json` (champs `titre` et `date` ajoutés par `buildTestData`, même jeu de 39 questions). Sur un écran bas, la carte passe en typo compacte, puis l'écran défile : rien n'est coupé.
- **Sans avis à égalité.** Nouveau geste ↑ pour « Sans avis », avec le même seuil que Pour / Contre. Une étiquette s'affiche pendant le glissé pour les trois directions (Pour, Contre, Sans avis, sans capitales). L'icône du bouton « Sans avis » prend l'ardoise de l'accent, au même poids que Pour et Contre (elle était grisée). Sans geste : les trois boutons, et le clavier sur le web (← Contre, ↑ Sans avis, → Pour). Un glissé qui part du lien source ne l'ouvre pas au lâcher.
- **Progression neutre.** « Carte 1 sur 8 » et une barre en crans, « Ton spectre s'affiche à la fin ». Remplace « Ton spectre · révélé dans N cartes » (règle d'anticipation de la v1.12, changement validé).
- **Résultat : « sur N votes ».** Chaque groupe du spectre affiche sa base (« sur 7 votes » : scrutins où toi et le groupe avez tranché). Sous 5 votes comparés (`SEUIL_FIABILITE`, le seuil des fiches), pas de % : le groupe passe sur une ligne grise en bas, « pas assez de votes ». Avant, le % s'affichait dès 2 votes, avec une pastille discrète sous 7. Les groupes sans aucun vote comparé (non-inscrits) n'apparaissent pas, comme avant. « Voir les N partis » devient « Voir les N groupes ».
- **Marge d'erreur.** Sous le spectre : « Avec 8 votes, quelques points d'écart ne veulent rien dire. Sous 5 votes comparés, on n'affiche pas de pourcentage. », puis « Affiner mon spectre » quand il reste assez de scrutins neufs (pas sur un lien partagé). La phrase d'en-tête dit « Calculé sur les N scrutins où tu as tranché, pour ou contre ».
- **Plus de suivi silencieux.** « Découvrir l'appli » ne fait plus suivre le groupe le plus proche : il mène à l'accueil, c'est tout. On suit un groupe par sa cloche sur le spectre (inchangé). Dessous : « Une visite guidée de l'accueil t'attend » (si elle n'a pas encore été vue) et « Quand tu suis un élu ou un groupe, ce bouton devient « Voir mon accueil » ». La ligne « Suis un groupe pour retrouver ses votes sur ton accueil » disparaît.
- **Partage.** Sous « Partager mon résultat » : « Le lien contient tes réponses : toute personne qui l'ouvre les voit. » Le partage ne part que sur ce geste. Le message partagé ne cite le groupe le plus proche que s'il passe le seuil de 5 votes (2 avant).
- **En liste** : « Trouver ton député » (par code postal ou par commune) et « Ce qui compte pour toi » (pondérations, accordéon dans la même carte, « Tous les thèmes au même poids » ou « N thèmes ajustés »).
- Logique pure et testée, ajoutée à la garde de `refresh.yml` : `testProximite/carte.ts` (date, intitulé, progression, geste, clavier) et `testProximite/spectre.ts` (base par groupe, seuil, phrases).
- **Écart E2 corrigé : la cloche du résultat ne dit plus quel groupe.** Sur l'écran de résultat seulement, suivre ou ne plus suivre un groupe par sa cloche compte toujours le geste (`follow_parti` / `unfollow_parti`), mais sans uid ni rien qui identifie le groupe (contexte « test ») : depuis ce résultat, le groupe suivi laisserait deviner le résultat du test (RGPD art. 9). Le suivi s'enregistre toujours sur l'appareil. La fiche parti et l'onglet Partis gardent leur mesure avec l'uid. `toggleFollowSansUid` (`follows.ts`, sans React, option `sansUid` de `useFollow`), testé dans `follows.test.ts`.

## 1.20.1 — 2026-10-15
**Position des groupes : calculée sur leurs votants, plus recopiée de l'Assemblée.** La « position majoritaire » que l'AN publie pour chaque groupe compare les décomptes comme du texte : « 2 » passe devant « 10 », « 12 » devant « 106 ». Elle contredit donc son propre décompte sur 3 069 couples scrutin × groupe (3,3 %), dont 40 des 72 votes solennels. Exemple : n° 8280 (aide à mourir, lecture définitive), RN « pour » avec 12 pour et 106 contre. Cette règle reproduit les 102 720 couples de la législature, sans exception : ce champ n'est ni une consigne de groupe ni un signe de vote libre.
- **Pipeline.** La position d'un groupe est la plus nombreuse parmi ses votants (listes nominatives), comparée en nombres (`positionMajoritaire`, `decompte.ts`, testé). Égalité en tête (1 952 couples) ou aucun vote exprimé (9 256 couples, que l'AN publie « pour ») : pas de position, donc ni écart, ni base de loyauté ou de cohésion. La valeur de l'AN reste en base (`groupe_positions.position_an`), pour audit seulement.
- **Effets mesurés** sur une base reconstruite : loyauté médiane des députés 93 % → 97 % ; votes à l'écart du groupe 89 327 → 41 433 ; cohésion moyenne des groupes 92 % → 95 % (EPR 86 → 95, DR 88 → 93, SOC 91 → 96, RN 96 → 99). Les petits groupes ne comptent plus « pour » sur les scrutins où aucun de leurs membres n'a voté (positions de la fiche parti, fil des partis suivis) : GDR passe de 5 277 à 3 381 « pour ».
- **Fiche scrutin.** La position de chaque groupe est celle de son décompte, comme l'hémicycle du haut ; les deux se contredisaient (RN « Pour » sous un hémicycle rouge sur le n° 8280). Égalité : pastille neutre « Égalité ». La même règle sert à « Comme toi ? » de tes suivis, aux camps du fil et à la « fracture » de la fiche parti.
- **Libellés.** « Consigne » disparaît, l'AN n'en publie pas : « Son groupe : Contre » dans les dissidences, « majorité du groupe » dans les votes par thème, « majorité « Pour » » dans les votes d'un groupe. Infos dit que la position est calculée sur les votants et pourquoi celle de l'AN n'est pas reprise.
- Tests : `decompte.test.ts` (cas réels n° 8280, 2106, 7731, 4241 et égalités), `verdict.test.ts`, `stats.test.ts` (une position NULL ne compte nulle part).

## 1.20.0 — 2026-10-15
**Fiches scrutin, député et parti refaites d'après les trois maquettes validées le 15/10.** Chiffres en avant, base en petit, détail derrière un lien. Plus de capitales.

- **Fiche scrutin : le titre dit ce qui a été voté.** « Amendement n° 3919 de M. Sansu, à l'article 2 », « Article 21 », « Motion de rejet préalable, déposée par M. Boris Vallaud », « Vote sur l'ensemble de la proposition de loi ». Le titre est découpé mécaniquement dans l'intitulé officiel de l'AN (`ceQuiEstVote`, `typeScrutin.ts`), jamais reformulé : seuls partent le déterminant de tête (« l'amendement » → « Amendement ») et le texte visé, et une virgule sépare l'amendement de son article. Les votes solennels intitulés « la proposition de loi … (première lecture) », sans « l'ensemble », sont bien classés en vote sur l'ensemble ; une partie de loi de finances ne l'est pas. Au-dessus, une étiquette du type de vote (Amendement, Sous-amendement, Article, Vote sur l'ensemble, Partie du texte, Motion, Motion de censure, Déclaration du Gouvernement, Procédure). Le texte de loi passe en lien en tête de carte, avec le picto de son thème, et ouvre « Tout le texte » (la carte « Voir tout le texte » disparaît, le lien la remplace). La ligne de méta donne la lecture et la date (« Première lecture · 14 octobre 2026 ») ; le numéro du scrutin passe dans l'en-tête (« Scrutin n° 8732 »). La phrase fixe « Intitulé officiel du dossier législatif. » est supprimée. Sur un amendement, « Ce que proposait l'amendement » montre l'exposé ou dit qu'il n'est pas encore dans nos données, avec un lien pour le lire sur le site de l'Assemblée. Par groupe, les décomptes s'écrivent en clair (« 10 pour, 1 abst. » au lieu de « 10 p · 1 a ») ; le picto hémicycle de chaque ligne et la pastille « dissidence » laissent la place à un point de couleur et à ce décompte. La pastille « Comme toi ? » reste, verrouillée tant qu'on n'est pas situé (« Comme toi ? Situe-toi pour le savoir »). Le filigrane de thème du héros disparaît (carte blanche de la maquette). Tests : `typeScrutin.test.ts` (intitulés réels de l'AN, dont le piège solennel) et `decompte.test.ts`, ajoutés à la garde de `refresh.yml`.
- **Fiche député : du contenu dès l'arrivée.** Deux cartes de chiffres en tête : « 12 % des scrutins publics » (au lieu de « présence ») avec « Plus assidu·e que 20 % des députés », et « 93 % de ses votes avec son groupe » avec « 73 votes à l'écart du groupe ». La ligne « En mandat depuis juillet 2024 » s'ajoute sous l'identité, la circonscription s'écrit en entier. Non situé : « Comme toi ? » verrouillé et cliquable (vers le test), et la fiche s'ouvre sur l'onglet **Votes** : ses derniers votes sur des textes entiers (thème · date · issue et décompte, position, comme son groupe ou à l'écart), puis le lien vers ses votes à l'écart du groupe. L'onglet Accord vide devient une invitation à se situer (fini l'aperçu flouté). Situé : la carte « % comme toi » passe en tête, avec sa base (« Sur les 30 scrutins que tu as tranchés et où ce député a voté : 19 comme toi, 11 à l'inverse ») ; le pourcentage reste celui du moteur, et quand sa moyenne par thème s'écarte de ce simple compte, la carte le dit. Chaque vote porte son verdict (« Comme toi » / « Pas comme toi ») quand toi et le député l'avez tranché, et l'onglet **Accord** reste celui d'ouverture. L'accord par thème donne « Sur N votes comparés » et passe en gris sous 5 votes (« pas assez de votes », `SEUIL_FIABILITE`). Briques partagées avec la fiche parti dans `components/profil.tsx` (cartes de chiffres, « Comme toi ? », ligne de vote, accord par thème, onglets au style des maquettes, titres de section sans capitales) ; calculs purs dans `testProximite/baseAccord.ts`, testés (`baseAccord.test.ts`, ajouté à la garde). Le score de loyauté affiché suit la maquette alors que l'onglet Infos dit encore « pas de score de loyauté » : point laissé ouvert.
- **Fiche parti : le même moule que la fiche député.** En tête : l'hémicycle du logo (sièges du groupe en couleur), le sigle, le nom, « 23 sièges, 9e groupe par la taille ». Deux cartes de chiffres : « 86 % de votes soudés » avec « Plus forte fracture : Économie, 8 voix contre la ligne », et « 11 % des scrutins publics » avec « Moyenne des groupes : 21 % ». Non situé : « Comme toi ? » verrouillé et cliquable, et l'onglet **Votes** d'abord. La barre sans légende de chaque vote devient un décompte en clair : « Pour » + « Unanime : 23 pour » (tous les sièges du groupe), « 19 pour, aucun contre », ou « Divisé » + « 18 pour, 1 contre, 4 abst. » (`decompteGroupe`, testé ; « unanime » se juge à l'effectif du groupe, les absents d'un scrutin n'étant pas dans les données). Situé : la carte « % comme toi » en tête, avec sa base (« Sur les 27 scrutins que tu as tranchés et où le groupe a pris position »), l'onglet **Accord** d'abord, accord par thème « Sur N votes comparés », en gris sous 5 votes. L'onglet « Le groupe » garde président, votes soudés, participation, activité, positions par thème et députés (libellés alignés, sans capitales). Les votes clés (base de la fracture) se chargent dès l'ouverture, plus seulement sur l'onglet Votes.

## 1.19.2 — 2026-10-15
**Recherche par sujet : le modèle n'est plus stocké deux fois.** Le service worker garde déjà le modèle dans son cache (`scrutoir-model-v1`). transformers.js en rangeait une deuxième copie dans son propre cache (`transformers-cache`) : 129 Mio de plus sur l'appareil. Son cache navigateur est coupé (`env.useBrowserCache = false` dans `embedder.ts`). La copie déjà présente chez les utilisateurs est supprimée à l'activation du nouveau service worker (`SHELL_VERSION` v36) et au chargement du modèle. Le cache du service worker n'est pas touché : rien à retélécharger. La détection du modèle (`modeleDejaEnCache`, pour la recherche et pour « Modèle de recherche » dans Paramètres) ne compte plus que la copie du service worker : une ancienne copie seule ne vaut plus accord implicite au téléchargement. « Supprimer » vide toujours les deux. Mesure sur un build de prod local, Cache Storage après activation de la recherche : 294 Mio avant, 164 Mio après. Tests ajoutés dans `search/embedder.test.ts` et `donneesLocales.test.ts`.

## 1.19.1 — 2026-10-15
**Test de proximité : le suivi automatique n'envoie plus rien.** Sans suivi, « Découvrir l'appli » (écran résultat) fait suivre le groupe le plus proche pour que l'accueil ait du contenu. Ce suivi passait par `toggleFollow()`, qui émet `track("follow_parti", uid)` : le groupe le plus proche, donc le résultat du test (opinion politique, RGPD art. 9), partait vers le Worker analytics. Il passe désormais par `suivreSansMesure()` (`follows.ts`) : même suivi sur l'appareil, sans événement, idempotent, ne retire jamais un suivi. Rien ne change à l'écran. `follows.test.ts` le vérifie (espion sur `fetch` et `sendBeacon`, témoin : `toggleFollow` reste mesuré). La cloche de suivi par ligne du spectre (geste de l'utilisateur) émet toujours l'événement avec l'uid : à arbitrer.

## 1.19.0 — 2026-10-15
**Accueil : une seule chose forte.** Refonte de l'accueil d'après les deux maquettes validées le 15/10 (non situé, situé). L'écran se lit de haut en bas, plus de capitales ni de flèches.
- **En haut** : logo, « ? » de la visite guidée et roue dentée des Paramètres. Le champ « Sur quoi ils ont voté ? » perd son carré ardoise (loupe en ligne). Les thèmes deviennent de simples boutons texte.
- **Le bloc sombre du test** (`C.heroBg`, nouveaux tokens clair et sombre). Non situé : les trois cartes contre, sans avis, pour (même taille), « Commence à te situer », « Tes réponses restent sur ton téléphone », bouton « Commencer » vers l'intro du test. Situé : « Continue à te situer », un cran par vote du test (tranchés, « sans avis » compris, et à trancher : « 12 sur 39 »), « N votes t'attendent », un seul bouton « Reprendre » (file à trancher, comme avant). Le bon état s'affiche d'emblée : les réponses sont lues sur l'appareil sans attendre le calcul de proximité.
- **Le duo, une fois situé**, côte à côte, même hauteur, même moule (titre, sous-titre, image, chiffre, lien). *Ta proximité* : top 3 des groupes en %, barres neutres identiques pour tous, « Sur tes N votes », « Voir le spectre ». *Tes accords* : l'hémicycle du logo coloré pour le dernier texte où tu t'es situé (vert = le groupe a voté comme toi, rouge = pas comme toi, gris = abstention ou rien de comparable), « N textes », « Dernier : X groupes sur 11 comme toi », « Voir tes textes ». Sans texte situé, la carte invite à « Te situer sur un texte ». Calcul pur sur l'appareil (`testProximite/accordsTexte.ts`, testé) : aucune requête ne dépend des réponses.
- **Nouvelle brique `HemicycleLogo`** : l'hémicycle du logo (18 sièges) coloré siège par siège, l'appelant donnant la couleur de chaque groupe. `HemicyclePicto` et `HemicyclePositions` passent par elle (rendu inchangé) ; les prochains écrans (Partis, Tes accords, page d'un texte) la reprendront.
- **Lignes calmes** (icône, titre, sous-titre, chevron) : « Trouver ton député » (par code postal ou par commune), « Face à face » sous « Suis un élu ou un groupe » quand on ne suit personne, et la ligne des suivis sinon.
- **Focus actualité** : le vote final n'est plus une carte dans la carte, et « Voir le scrutin » devient un lien texte. Le bloc sombre reste la seule action forte de l'écran. Carrousel « La semaine à l'Assemblée » inchangé.

## 1.18.1 — 2026-10-15
**Infos : l'essentiel d'abord, le détail replié.** L'onglet Infos s'appelle « À propos et limites » et se lit en deux temps. En tête, « En bref » donne trois points avec une icône : seuls les scrutins publics, où chaque vote est nominatif, sont montrés ; les pourcentages sont des indicateurs, pas des jugements ; les réponses au test restent sur l'appareil. Il remplace l'encadré d'avertissement. Dessous, les seize blocs sont rangés en cinq familles repliables, toutes fermées à l'ouverture, chacune avec un sous-titre : *Les données*, *Lire les chiffres* (avec un mini-schéma de la barre de vote : pour à gauche, abstention au centre, contre à droite), *Le test de proximité*, *Vie privée* et *Pourquoi « Scrutoir »*. Le texte des blocs n'a pas changé, seulement leur rangement (`content/infos.ts`). Les guillemets ne restent plus seuls en bout de ligne (espaces insécables à l'affichage). Les en-têtes de famille sont des boutons qui annoncent leur état déplié, utilisables au clavier sur le web. En pied : « Mentions légales et confidentialité », puis la version.

## 1.18.0 — 2026-10-15
**Paramètres : l'accès revient, et une section « Sur cet appareil ».** L'écran Paramètres n'avait plus d'accès depuis la refonte de l'accueil (sa roue dentée vivait dans l'ancien `SearchScreen`, plus rendu) : thème clair/sombre/auto et logos des groupes étaient hors d'atteinte. La roue dentée revient en haut de l'accueil, à côté du « ? » de la visite guidée.
- **Affichage** : Apparence (Clair / Sombre / Auto) et Avatars des groupes (Sigles / Logos officiels) dans une seule carte, consignes courtes (« Auto suit ton appareil », « Sur tes suivis »).
- **Sur cet appareil** (« Rien de ceci n'est envoyé ») : une ligne par donnée locale avec son compteur et son action. Réponses au test (Effacer, avec le lot du jour et les passés du deck « Trouver ton député », qui en dérivent), suivis (Gérer → écran Suivis), scrutins gardés (Effacer), modèle de recherche ~120 Mo (Supprimer : retire l'opt-in et vide les caches du modèle, celui du service worker et celui de transformers.js ; ligne affichée seulement si le modèle est en cache ou autorisé). « Tout effacer sur cet appareil » en bas ; l'affichage (thème, avatars) reste tel quel.
- Chaque effacement demande une confirmation en ligne (« Annuler / Effacer »). Aucun n'appelle le réseau ni `track()` : `donneesLocales.ts` les regroupe, `donneesLocales.test.ts` le vérifie (espion sur `fetch` et `sendBeacon`).
- **Pied** : lien « À propos et limites » vers l'onglet Infos, puis la version.

## 1.17.6 — 2026-10-14
**Focus actualité : le vote final en tête de carte.** Remplace les petits boutons « Voir le scrutin » de la 1.17.5, placés sous chaque texte de la frise. Sous le titre du focus, un bloc montre le vote sur l'ensemble du texte le plus récent de la frise qui en a eu un en scrutin public : l'issue et la lecture (« Adoptée · 1re lecture »), « Vote solennel » ou « Scrutin public » avec la date, la barre et les décomptes de la fiche scrutin (`VoteBarDivergenteCentree`), et un bouton principal « Voir le scrutin » qui ouvre cette fiche. Pour la loi intégrale : le scrutin n° 8705 (503 pour, 0 contre, 67 abstentions). Le choix du vote est mécanique, comme celui des textes. `TexteHebdo` porte désormais ce vote et ses décomptes (`voteEnsemble`), avec un test dans `hebdo.test.ts`.

## 1.17.5 — 2026-10-14
**Focus actualité : bouton « Voir le scrutin ».** Un texte du focus qui a eu un vote sur l'ensemble en scrutin public propose un bouton « Voir le scrutin » qui ouvre directement la fiche de ce vote. Pour la loi intégrale, c'est le scrutin solennel n° 8705 (503 pour, 0 contre, 67 abstentions). Toucher le titre ouvre toujours tous les scrutins du texte. Sans vote sur l'ensemble, pas de bouton.

## 1.17.4 — 2026-10-14
**Visite guidée : le pas « Focus actualité » éclaire toute la carte.** En 1.17.3, il n'éclairait que l'en-tête, et la découpe tombait à l'intérieur de la carte. Il éclaire désormais la carte entière. Une zone plus haute que l'écran (la carte du focus) est amenée avec son haut juste sous la bulle, et son bas déborde sous la barre d'onglets. Les zones s'arrêtent maintenant au haut de la barre d'onglets, qui passe par-dessus le contenu : « La semaine à l'Assemblée » et « Tes suivis » ne glissent plus dessous, et une zone qui déborde est coupée au-dessus de la barre au lieu de la laisser apparaître en clair dans la découpe.

## 1.17.3 — 2026-10-14
**Visite guidée de l'accueil : « La semaine à l'Assemblée » et le focus actualité séparés.** L'ancien pas unique (semaine + focus + suivis) devient trois pas : *La semaine à l'Assemblée* (édition du vendredi, cartes par thème, barre de répartition), *Focus actualité* (sujet choisi par Scrutoir, textes retenus par un critère écrit sur la carte) et *Tes suivis*. Chaque module enregistre sa propre cible : un module masqué (pas de focus en cours, semaine en chargement) n'a pas de pas, la visite le saute. La phrase de l'onglet Accueil ne parle plus de l'ancien fil « Depuis ta dernière visite ».

## 1.17.2 — 2026-10-14
**Focus actualité : la loi intégrale contre les violences sexuelles** remplace le focus sur la mobilisation lycéenne et étudiante. Le focus affiche la proposition de loi « apportant une réponse intégrale au phénomène des violences sexuelles et sexistes contre les femmes et les enfants » et la loi organique examinée avec elle, toutes deux adoptées en première lecture le 13 octobre (503 pour, 0 contre, 67 abstentions). Le contexte cite le vote final par groupe et le congé des salariés victimes, rejeté le 9 octobre puis rétabli en seconde délibération. « À suivre » : l'examen au Sénat, en procédure accélérée. Affiché du 13 octobre au 15 novembre 2026 (`content/focus.ts`).

## 1.17.1 — 2026-10-07
**« La semaine à l'Assemblée » : mention de reprise.** Quand une édition rouvre les scrutins publics après une longue interruption (au moins 14 jours sans scrutin public : vacances d'été, de fin d'année), le module le dit sous son sous-titre : « Reprise le 1er octobre : aucun scrutin public depuis le 21 juillet. » Sans elle, une semaine d'un seul jour de votes laissait croire que l'Assemblée avait siégé toute la semaine sur un seul texte. Factuel uniquement (dates des scrutins publics, aucune cause supposée). Test ajouté dans `hebdo.test.ts`.

## 1.17.0 — 2026-10-09
**« La semaine à l'Assemblée »** remplace, sur l'accueil, la liste des derniers votes des suivis.
- **Une édition chaque vendredi**, qui couvre les sept jours précédents (vendredi → jeudi). Chaque scrutin appartient à une seule édition ; un vote du vendredi part dans la suivante. Semaine sans scrutin public : le module montre la dernière semaine qui en a eu, et le dit.
- **Une barre de répartition** : un segment par thème, proportionnel au nombre de scrutins publics, dans les teintes de thème. Elle sert aussi de pagination : toucher un segment amène sa carte.
- **Un carrousel de cartes teintées, une par thème** : les textes votés (intitulé officiel du dossier), leur genre et leur nombre de scrutins publics. Deux textes visibles, « Voir les N autres textes » déplie la carte. Toucher un texte ouvre tous ses scrutins.
- **Neutre et sobre** : dit sur quoi l'Assemblée a voté, sans résultat, sans camp, sans « comme toi ». Thèmes rangés par poids objectif (volume de scrutins publics, scrutin solennel, vote sur l'ensemble, censure).
- **Focus actualité** sous la semaine : un sujet choisi à la main (`content/focus.ts`, période d'affichage incluse) et la frise des textes votés en scrutin public qui y répondent, du plus récent au plus ancien, avec leur issue publiée. Le sujet est éditorial et le dit ; les textes, eux, sont retenus par un critère de mots-clés appliqué aux intitulés et affiché sous le focus. Premier focus : la mobilisation lycéenne et étudiante d'octobre 2026.
- **Suivis en une ligne** : l'accueil nomme qui a voté depuis ta dernière visite (« Du neuf chez tes suivis ») et renvoie au flux complet.
- 100 % client : calculé depuis `scrutins.json` + `dossiers.json`, aucun fichier ni étape de pipeline ajoutés. Les scrutins que l'AN n'a pas rattachés à un dossier sont recollés à leur texte par l'intitulé. Tests : `hebdo.test.ts` (joué par `npm test`).

## 1.16.0 — 2026-08-20
Deck **« Trouver un député › Par affinité »** : fini le catalogue de 577 fiches rangées par proximité — l'app propose désormais une **sélection quotidienne tirée au sort**.
- **Un lot par jour** — 8 députés, figés pour la journée (rechargement compris) ; les députés déjà proposés ne reviennent jamais. Écran de fin « C'est tout pour aujourd'hui · reviens demain », et quand le vivier est épuisé, un « Repartir de zéro » qui oublie vus et passés.
- **Au hasard, pas par classement** — un deck trié du plus proche au moins proche donne des séries homogènes (« 20 députés à 20 % ») qu'on cesse de consulter. Le tirage est stratifié sur trois étages d'affinité (proche / médian / éloigné) puis mélangé : chaque lot **mêle des profils contrastés** et l'ordre des cartes ne dit rien de la proximité.
- **Cartes plus honnêtes** — le pourcentage est teinté au seuil habituel (vert au-dessus de 50 %, rouge en dessous) et une carte éloignée justifie par vos **votes opposés** (« Toi : Pour · lui : Contre ») au lieu de rester muette.
- 100 % client : tirage local, rien n'est envoyé ; tests unitaires du tirage (`selectionDuJour.test.ts`, joués par `npm test`).

## 1.15.0 — 2026-08-02
Fiches **parti** et **député** refondues en **pages profil** (façon réseau social) : en-tête d'identité fixe + barre d'onglets qui découpe le contenu, pour absorber beaucoup d'infos sans long scroll. Primitives partagées `components/profil.tsx` (en-tête à stats, onglets, carte « % + barre », lignes d'accord par thème, avatar).
- **Fiche parti** — en-tête (hémicycle-avatar + sièges / % comme toi / cohésion + Suivre/Partager) puis onglets **Accord** (ton accord par thème, même moteur que le spectre), **Votes** (scrutins clés : position du groupe + barre divergente interne), **Le groupe** (président, cohésion + plus forte fracture nommée, participation, activité parlementaire, positions par thème, députés).
- **Fiche député** — en-tête (avatar cerclé de la couleur du groupe + % comme toi / présence / loyauté + badge groupe → fiche parti) puis onglets **Accord** (ton accord par thème d'après **ses propres votes**), **Votes** (position individuelle + **suit / s'écarte du groupe** + comme toi), **Mandat** (groupe, circonscription, mandat, présence + rang, loyauté + dissidences nommées, ses votes par thème). Le tag « s'écarte » utilise le token de loyauté (ambre), jamais le rouge de vote.
- **Non situé** : l'onglet Accord est verrouillé (flou + « Situe-toi pour voir »), la stat « comme toi » passe en tiret ; le reste (votes, groupe/mandat) reste public. 100 % client, aucun compteur.

## 1.14.0 — 2026-08-02
Onglet **Partis** refondu en **grille « explore »** classée par proximité, à la place de la liste.
- **Grille 2 colonnes** de mini-cartes (`FlatList`) : chaque parti est situé sur l'**hémicycle
  officiel** (ses sièges colorés, les autres neutres — `HemicyclePicto`), avec abrév, nom complet
  et nombre de sièges. Tout visible d'un coup, sans plein écran ni swipe (un ensemble fixe qu'on
  compare, pas un flux).
- **Classement selon toi** : si tu es situé·e, du parti le plus **proche** au plus **loin** (même
  score que le spectre du test — `scoreGroupeJe`/`calculerProximite`, pas de calcul parallèle),
  avec un **rang** discret (#1, #2…) ; sinon, par nombre de sièges.
- **Affinité par carte** : pastille verte **« Comme toi »** ou rouge **« Pas comme toi »** + le
  pourcentage de proximité + une barre (seuil = 50 %, le point neutre du taux d'accord). Non
  comparable ⇒ « Non classé ».
- **Suivi** depuis la carte (cloche, `useFollow` — même état partagé que la fiche parti et
  l'accueil) ; la carte ouvre la fiche du parti. Pas encore situé·e : consultation ouverte,
  pastille verrouillée **« Comme toi ? »** et bandeau menant au test.

## 1.13.2 — 2026-08-02
Fil : rail d'actions rééquilibré. Les boutons **Détail / Garder / Partager** sont désormais
ancrés dans la bande du bloc d'info (entre la catégorie et la pastille « comme toi »), alignés
en bas avec le texte, au lieu de flotter vers l'hémicycle — la carte est mieux équilibrée.

## 1.13.1 — 2026-08-02
Filigranes du Fil plus visibles + classification du corpus « protection de l'enfance ».
- **Motif de fond du Fil** : opacité relevée (0,06 → 0,12 clair / 0,16 sombre) et motif par
  défaut plus dense → le filigrane **teinté par thème** est désormais bien visible dans les deux
  thèmes (avant : quasi invisible, surtout en mode sombre). `ScrutinMotif`.
- **Classification** (`pipeline/categories.ts`) : ajout de « enfant / mineur / protection de
  l'enfance » à *Protection sociale & Solidarités*. La règle de préfixe faisait que « enfance »
  ne matchait pas « enfants » → la loi « protection des enfants » (et ses ~130 amendements)
  restait **non classée**, donc sans thème ni filigrane coloré dans le Fil. Désormais classée.

## 1.13.0 — 2026-08-02
Onglet **Scrutins** refondu : deux présentations d'un même corpus — un **Fil immersif** plein écran et une **Liste** — avec un **verdict « comme toi »** sur chaque scrutin.
- **Fil (par défaut)** — un scrutin par écran, défilement vertical avec accroche : hémicycle rempli
  **coloré par position** (pour / contre / abstention, géométrie officielle), badge de résultat,
  barre de contrôles **en surimpression** (bascule Fil|Liste + filtres par catégorie), camps
  « Pour / Contre », rail Détail / Garder / Partager, filigrane géométrique **par thème** en fond.
  Consultation seule : le Fil ne redemande jamais ta position (le résultat est déjà affiché).
- **Liste** — cartes compactes (icône de thème, barre divergente, décomptes) ; le **filtre par
  catégorie est partagé** avec le Fil (un seul état).
- **Verdict à deux niveaux, privé et recalculé côté client** : *voté* (pastille pleine + coche,
  « comme ton vote / pas comme ton vote » — ta vraie réponse au test comparée au résultat) et
  *déduit* (contour pointillés, « comme toi / pas comme toi / partagé » — estimé depuis ta proximité
  par groupe, `calculerProximite`). Pas encore situé → pastille **verrouillée** qui invite au test au
  swipe. Une **légende en 2 pages** (rattrapable au tap sur toute pastille) explique la distinction,
  avec une note d'honnêteté sur le niveau déduit.
- **Garder** — marque-pages de scrutins « à lire plus tard » (store local dédié, distinct du suivi
  d'élus/groupes). **Partager** — lien public du scrutin ; le verdict « comme toi » n'est jamais partagé.
- Garde-fous : objet civique, pas un feed d'engagement (aucun like, compteur, streak, autoplay ni
  commentaire) ; rien du verdict n'est envoyé au serveur. L'ancienne vue Récents / Par thème de
  l'onglet est remplacée (la consultation par thème reste accessible via l'accueil et « Tes accords »).

## 1.12.1 — 2026-08-02
Écran résultat (« Ton point de départ ») : **un seul mécanisme de suivi**.
- Chaque ligne du **spectre** porte désormais une **cloche de suivi** (→ coche quand suivi), câblée
  sur le vrai état de suivi (`useFollow`, uid du parti) — le même que la fiche parti et le fil
  d'accueil. `accessibilityLabel` « Suivre {nom du groupe} ».
- La carte **« Reste au courant »** et son bouton « Suivre {le plus proche} » (qui faisaient doublon
  avec les cloches) sont **retirés**. **« Trouver ton député »** reste en accès autonome et discret.
  Poids par thème, sorties de fin (« Voir mon accueil » / « Découvrir l'appli »), partage et
  « Repartir de zéro » inchangés.

## 1.12.0 — 2026-08-01
Trois features livrées : lentille « comme toi » par groupe, refonte de l'accueil, et le test de proximité **au swipe**.
- **« Comme toi » par groupe** — sur la fiche d'un groupe (`PartiScreen`), une lentille liste ses
  **votes finaux** sur les textes où tu t'es situé, en langage clair (*comme toi / à l'inverse /
  partagé*) avec compteur ; chaque ligne ouvre le texte. Sur la page texte (`TexteScreen`), le
  **vote final** reste en tête, les **amendements sont repliés** sous « Voir les amendements liés »
  (affinage), et chaque carte porte un verdict *comme toi / pas comme toi* (ton vote vs le résultat
  du scrutin). L'hémicycle « où tu sièges » gagne la **navigation desktop** entre groupes : flèches
  ‹ ›, clavier ←/→ et **survol** (nom en infobulle + sièges en évidence, autres atténués) — le survol
  passe par un `onMouseMove` sur conteneur, `react-native-svg` ne propageant pas les events souris
  sur `<Circle>` en web. Barre d'onglets aux **coins hauts arrondis**.
- **Refonte de l'accueil** — mêmes actions et routes, nouvelle mise en forme : héro
  **« Continue à te situer »** (barre de progression, « N tranchés · M à trancher » → route `test`),
  **Ta proximité** (mini-spectre) et **Tes accords** **côte à côte**, flux des suivis conservé
  dessous (repli Face à face). Animations d'entrée / remplissage / flottement du filigrane, coupées
  si « animations réduites ».
- **Test de proximité « au swipe »** — le **deck de swipe remplace** le question-par-question : la
  route `test` ouvre partout le deck (une carte = un scrutin, glisse ← Contre / Pour →, ou boutons
  Contre / Sans avis / Pour + Annuler). **Même test** : mêmes questions, même stockage
  (`fusionnerReponses`, les réponses s'accumulent), **même résultat** (le spectre). Règle produit :
  **anticipation** — aucun verdict carte par carte, juste un décompte neutre ; le résultat n'apparaît
  qu'à la fin. Gestes en `Animated` + `PanResponder` du cœur RN (aucune dépendance), verrou
  anti double-réponse, reduce-motion respecté.

## 1.11.1 — 2026-07-03
Durcissement sécurité (supply chain, CSP) et hygiène du dépôt — dernier lot de l'audit.
- **CSP par hash** : au build, `patch-pwa.mjs` (durcirCsp) hache tous les scripts inline du
  `index.html` final et injecte les `'sha256-…'` dans `dist/_headers` — les navigateurs modernes
  ignorent alors `'unsafe-inline'` (gardé en repli legacy) : une injection HTML ne peut plus
  exécuter de script arbitraire. L'**import map** de la recherche sémantique est désormais
  injectée **statiquement** (hachée aussi) — l'injection runtime restait bloquée par une CSP à
  hash ; `embedder.ts` la détecte (repli dev inchangé), synchronisation vérifiée au build.
  Testé en local avec la CSP réellement appliquée : app + activation du modèle + recherche
  sémantique complètes, 0 violation.
- **Supply chain** : actions GitHub épinglées par **SHA de commit** (Dependabot les met à jour) ;
  **SHA-256 du modèle e5-small épinglé** (`prepare-embeddings-assets.mjs`) — un modèle modifié
  côté Hugging Face fait échouer le build au lieu d'être servi aux visiteurs.
- **Licence AGPL-3.0** (LICENSE + README + package.json) : le code du dépôt public est
  officiellement libre, avec obligation de republier les modifications (y compris en service).
- Hygiène : `.nvmrc` (24) + `engines` dans les 3 paquets, `analytics/.dev.vars` git-ignoré,
  **6 composants morts supprimés** (~700 lignes : CategoryGrid, CategoryTile, ThemePicker,
  LoyauteBadge, MesSuivis, VoteBar), CLAUDE.md dépoussiéré (strates « migration en cours »
  et notes périmées corrigées).

## 1.11.0 — 2026-07-02
Accessibilité : lecteurs d'écran, clavier et contrastes.
- **Contrastes WCAG AA** : `textFaint` (labels d'onglets inactifs, captions, messages) passe de
  2,4:1 à **5,0:1** en clair (`#68707C`) et de 3,5:1 à **5,3:1** en sombre (`#8A919B`) ;
  `textMuted` clair ajusté (`#5B626E`) pour garder la hiérarchie text > muted > faint.
- **Lecteurs d'écran** : rôle + état sur les onglets (`aria-selected`), labels sur le Retour,
  la cloche Suivre (avec état), la croix d'effacement, les cartes scrutin et les lignes député
  des résultats ; les **barres de vote** annoncent les chiffres (« X pour, Y contre… ») au lieu
  d'être muettes (VoteBarDivergenteCentree).
- **Clavier** : focus VISIBLE restauré sur les 4 champs de recherche (bordure accent au focus —
  l'outline navigateur était désactivée partout) ; cibles tactiles élargies (Retour, croix).

## 1.10.0 — 2026-07-02
Mises à jour douces : fini le rechargement forcé en pleine session.
- **Bandeau « Mise à jour disponible »** : le service worker n'active plus une nouvelle version
  tout seul (avant : `skipWaiting()` + reload immédiat — un test de proximité en cours était
  perdu si le déploiement de 7 h 10 tombait pendant la session). La nouvelle version **attend** ;
  un bandeau au-dessus des onglets propose de recharger quand on veut (hook `swUpdate.ts`,
  `SKIP_WAITING` posté au SW en attente, reload alors voulu).
- **Données fraîches sans reload** : quand `version.json` change (déploiement quotidien), le SW
  purge les entrées **mutables** du cache données (index, députés, partis — les scrutins
  immuables restent) et prévient l'app, qui vide son cache mémoire : les écrans suivants lisent
  les JSON du jour. Corrige le bandeau « Mis à jour le … » qui affichait la date du jour
  au-dessus d'un feed servi de la veille par le stale-while-revalidate.
- **Ouverture rapide en réseau lent** : le network-first (coquille, version.json) sert le cache
  après 3,5 s au lieu d'attendre l'échec réseau du navigateur (parfois > 30 s en « lie-fi ») ;
  la requête continue en arrière-plan et met le cache à jour.

## 1.9.0 — 2026-07-02
Le bouton retour du navigateur navigue dans l'app, et les pages SEO ouvrent le bon écran.
- **Retour navigateur** : le back (geste Android, souris, PWA) **dépile la navigation** au lieu
  d'éjecter du site — pattern « sentinelle » d'historique dans App.tsx (l'URL reste `/`, une
  entrée d'historique tient lieu de profondeur ; à la racine d'un onglet, back sort normalement,
  sans cran mort même après un retour via le bouton in-app).
- **Deep-links `/?open=type:uid`** : l'app ouvre directement la fiche demandée au boot (député,
  scrutin, thème, parti), avec l'onglet racine cohérent derrière (le back retombe au bon endroit).
  Le paramètre est nettoyé de l'URL après ouverture.
- **Pont SEO → app réparé** : le CTA « Ouvrir la fiche interactive » des ~9 800 pages statiques
  pointait vers l'accueil générique — il ouvre désormais l'écran de l'entité consultée
  (`appLink` par type de page dans prerender-seo.mjs ; pages député×thème → fiche du député ;
  hubs → accueil, inchangé).

## 1.8.1 — 2026-07-02
Les député·e·s sorti·e·s en cours de législature retrouvent leur identité.
- **Fini les votants « PA795958 »** : 66 député·e·s parti·e·s en cours de mandat (nommé·e·s au
  gouvernement, remplacé·e·s, démissionnaires — 55 010 votes) s'affichaient sous leur identifiant
  brut dans les votants des scrutins, avec un lien mort vers leur fiche. Cause : le dump AMO10 de
  l'AN ne contient que les députés **actifs**. Le pipeline ingère désormais aussi **AMO20**
  (« députés, sénateurs, ministres de la législature », ~2,3 Mo) : identité, groupe au moment du
  départ, circonscription, photo et **bornes de mandat** (la participation reste calculée sur la
  seule durée du mandat, `chargerDeputesSortis` dans `parseActeurs.ts`).
- **Leur fiche existe** (exportée pour les sorti·e·s ayant voté) avec la mention « A quitté
  l'Assemblée le … — votes de son mandat ». Ils restent **hors index de recherche** (pas de
  confusion avec « mon député » ni les duels) — on y accède par les votants d'un scrutin.
- **Garde-fou renforcé** : l'export échoue si un votant sans identité subsiste (plus jamais de
  « PAxxxxxx » en prod, même si l'AN change ses dumps).

## 1.8.0 — 2026-07-02
Fiabilité réseau, consentement au modèle de recherche, données déplacées sur un second projet Pages.
- **Recherche par sujet : activation explicite.** Le modèle (~120 Mo) n'est plus téléchargé à
  l'insu de l'utilisateur dès la saisie : carte **« Recherche par sujet »** dans la section Sujet
  (poids annoncé, « une seule fois, Wi-Fi conseillé », bouton **Activer**) ; sans activation, la
  section vit sur le repli lexical seul. Modèle déjà en cache = activé d'office. À l'activation :
  `storage.persist()` (contre l'éviction iOS) + vérification du quota disponible. Pendant le
  téléchargement, **progression réelle** (« Téléchargement du modèle… X / Y Mo », messages du SW)
  au lieu du trompeur « patiente deux secondes ».
- **SW / modèle : téléchargement repris et vérifié.** Les parts du modèle sont mises en cache
  individuellement (une coupure ne reperd plus ~96 Mo, reprise où on en était), la taille totale
  est vérifiée contre le manifeste (un déploiement croisé ne peut plus figer un modèle corrompu
  en cache), pic mémoire du réassemblage réduit de moitié (~1 part au lieu de 2× le modèle).
- **Erreurs réseau : fini les pages blanches.** Un échec de chargement (hors-ligne, 404) affiche
  un message + bouton **« Réessayer »** (hook `useData` + composant `ErreurChargement`) sur les
  fiches Député / Parti / Scrutin / Duel ; le spinner infini du digest de l'accueil est corrigé ;
  `api.ts` ne fige plus les promesses rejetées dans son cache (un écran touché par une coupure
  redevient accessible dès que le réseau revient).
- **Données sur `data.scrutoir.fr`** (2ᵉ projet Pages `scrutoir-data`) : contourne le plafond
  Cloudflare de **20 000 fichiers PAR projet** (saturation prévue à la reprise d'octobre 2026).
  Bundle configuré par `EXPO_PUBLIC_DATA_BASE`, SW multi-origines (`DATA_ORIGINS`,
  `DATA_CACHE` v4), CSP `connect-src` élargie, **301** depuis `scrutoir.fr/data/*` (anciens
  clients), déploiement CI en deux temps (**données d'abord**, app ensuite) via
  `split-data-site.mjs`, garde anti-régression `check-data-freshness.mjs` désormais branchée
  en CI, garde-fou de comptage par projet dans `prerender-seo.mjs`.

## 1.7.0 — 2026-06-30
Tour guidé de la navigation + refonte de la vue **« Par thème »** (Scrutins) + sortie de fin de test.
- **Vue « Par thème » (onglet Scrutins)** : la convergence électeur ↔ parti par thème est dite en
  **mots + couleur** (plus de pourcentage par ligne, le % global reste dans le carrousel). Lignes
  alignées sur le composant de thème de référence : tuile-icône de catégorie, **nom complet (jamais
  tronqué)**, **barre d'affichage** colorée selon la convergence (vert « Comme toi » `C.pour` ≥ 67 %,
  neutre « Entre les deux » 34-66 %, rouge « Pas comme toi » `C.contre` ≤ 33 %), triplet narratif
  (actif en gras teinté). La couleur encode la **donnée**, jamais un parti. Thème peu couvert =
  état **« pas encore de données »** distinct (barre pointillée neutre, jamais un rouge trompeur) +
  invite **« +N à te positionner »** vers le test.
- **Tour guidé de la nav** : depuis le résultat du test, **« Découvrir l'appli »** (sans suivi)
  ouvre un overlay par-dessus la page — voile sombre sauf la barre d'onglets, **anneau pulsant** +
  **bulle** par onglet réel (Accueil / Scrutins / Partis / Infos), « Suivant » / « Passer » /
  compteur, dernier = « Terminer ». Aucun routing ne change, résultat conservé. Au lancement,
  l'app **suit le groupe le plus proche** (pour que l'accueil ne soit pas vide) et le signifie.
- **Sortie de fin de test** : footer remis en hiérarchie — **« Voir mon accueil »** (si déjà des
  suivis) ou **« Découvrir l'appli »** primaire, « Partager mon résultat » en secondaire contour,
  « Repartir de zéro » en lien. Bloc **« Et maintenant, explore »** retiré.
- **Cohérence** : icône « shuffle » du bouton « Laisse-toi surprendre » (Confrontation) alignée
  sur celle de la carte Duels (`shuffle-variant`).

## 1.6.0 — 2026-06-30
Accueil : nouvelle **carte Duels** + refonte de la page **« Ton point de départ »** (proximité).
- **Carte Duels** sur l'accueil (sous « Ta proximité »), affichée seulement quand le digest des
  suivis est **vide ET sans thèmes forts** (rien de neuf) — pour ne pas alourdir la page.
  Fond quasi-noir aligné sur le héros « Sur quoi ils ont voté ? ». Trois entrées : « Lancer un
  duel » (tuile primaire **blanche**), « Duel au hasard » (tirage délégué à l'écran), et la
  ligne **« Duel du jour »** (paire stable sur la journée, via `getDuelDuJour`). Ardoise neutre,
  jamais une couleur de parti. Entrée de duel canonique : `DuelVedette` retiré de l'écran Partis.
- **Page proximité refondue** (`TestResultatScreen`) : résultat en tête (rangées compactes
  pastille · nom · barre · %, top-N + « Voir les N partis », nombre de votes comparés et pastille
  **faible échantillon < 7**, fiabilité ≥ 2 votes conservée), bloc **« Reste au courant »** (suivi
  parti le plus proche + « Trouver ton député »), grille « Et maintenant, explore », et
  pondérations **« Ce qui compte pour toi » en accordéon replié** par défaut.
- **Curseur « écart au neutre »** par thème (Peu / Normal / Fort) : rail divergent rempli depuis
  le centre (logique de `BarreDivergente`), tuile-icône de catégorie neutre, valeur courante,
  repli « Voir les N thèmes » + « Réinitialiser les poids ». Recalcul du classement **en direct**,
  100 % client. Standards UI : plancher 12 px, cibles tactiles ≥ 44 px.

## 1.5.0 — 2026-06-29
Refonte de la **page d'un scrutin** + nouvelle activité d'**amendements** par texte.
- **Page scrutin en accordéon** : Résultat (barre de vote standard de l'app, divergente
  centrée avec « écart de N voix ») et Objet du texte toujours visibles ; **Position par
  groupe** et **Amendements sur ce texte** en sections pliables (repliées par défaut), avec
  plis à deux niveaux, **« Tout déplier / replier »** global et par section.
- **Amendements sur ce texte** : pour chaque texte de loi, combien d'amendements chaque
  groupe a déposés et ce qu'ils sont devenus (adoptés / rejetés / sans suite), barre de sort,
  **écart à la moyenne des groupes** (badge neutre), **concentration par article**, détail au
  dépli + lien vers la source AN. Le Gouvernement et la commission apparaissent en lignes
  neutres, comptés dans le total mais hors moyenne. Section absente si le texte n'a pas
  d'amendements. Encart ⓘ rappelant que le volume ne mesure pas la qualité du travail.
- **Pictos hémicycle** (`HemicyclePicto`) pour identifier chaque groupe, jamais une pastille.
- **Ordre des groupes selon ta proximité** (test de proximité) sur les deux sections, sinon
  ordre hémicycle neutre ; tri « Par groupe / Par nombre » sur les amendements.
- **Pipeline** : nouveau module d'agrégats d'amendements par dossier (`amendementsDossier.ts`),
  agrégats compacts pré-calculés et rattachés au JSON du scrutin (aucun amendement unitaire
  exporté). Garde-fou : dataset vide/cassé → agrégats existants conservés.
- **Infos** : source AN complétée (amendements = même Open Data) + sous-section « Les amendements ».

## 1.4.0 — 2026-06-28
Refonte centrée sur le **« je »** de l'utilisateur (le test de proximité irrigue toute l'app).
- **Accueil = digest des suivis** : « Depuis ta dernière visite » ne montre que les votes
  postérieurs à ta dernière consultation, plafonné, en blocs nommés (**Tes élus suivis** /
  **Tes groupes suivis** / **Sur tes thèmes forts**), chaque section avec un « Voir tout › ».
  État « Rien de neuf » quand tu es à jour. Héros de recherche relégué sous le fil.
- **Cartes de suivi** : identité (photo/PictoGroupe) + groupe + **proximité globale** ;
  zone vote séparée avec **picto du thème**, intitulé complet, et un marqueur **« comme toi /
  pas comme toi »** (uniquement sur les votes de texte entier, jamais sur un amendement).
- **Suivre des partis** (pas que des élus) ; le fil mêle les deux.
- **Écran Suivis** : flux complet + **filtres** combinables (période, issue adopté/rejeté,
  par qui).
- **« Tu votes comme X% »** transverse (partis triés par proximité, fiches groupe/député).
- **Résultat du test** « Ton point de départ » : CTA « Suivre [groupe le plus proche] »,
  bloc explore, **« Par thème » en swipe** (accessible aussi via l'onglet Scrutins) avec la
  couverture par thème.
- **« Affiner »** : approfondir avec de **nouveaux** votes (jamais rejouer l'existant) ;
  les **poids de thèmes** sont persistés et **ne se réinitialisent plus** à chaque passage.
- **Préférences** (roue en haut de l'accueil) : thème **Clair / Sombre / Auto** et logos
  officiels des groupes. Dark mode fiabilisé (couleurs de groupe lisibles, PictoGroupe et
  logo Scrutoir adaptés).

## 1.3.4 — 2026-06-27
- **Duel du jour** : il affiche désormais le bandeau **« Pourquoi ce duel »** (l'angle neutre :
  même bord / bords opposés / dossier par dossier), comme un tirage shuffle. L'angle transite
  par la route (`confrontation.angle`) et est persisté à l'aller-retour vers la liste détaillée.
  Avant, le duel du jour ouvrait la Confrontation **sans explication explicite**.

## 1.3.3 — 2026-06-27
- **Barre de recherche sticky de l'Accueil** : au scroll, elle adopte désormais **le même
  champ que les autres onglets** (carré ardoise + loupe blanche + placeholder réel « Un sujet,
  un nom, une loi… »), et **apparaît un peu plus tôt** (dès que le champ atteint le haut, sans
  attendre que tout le héros ait défilé).
- **Confrontation** : un tap sur la **carte d'un élu** (photo / nom) ouvre désormais sa **fiche
  Député** ; « Changer » reste l'action de résélection. Vaut pour les duels ouverts depuis
  « Duel du jour » / « Duel au hasard » comme pour une sélection manuelle.

## 1.3.2 — 2026-06-27
- **Partage du résultat du test de proximité** : le message vu côté destinataire devient
  **« Voici mon résultat : proche du groupe X à N %. Et toi ? »** (le « et toi ? » invite à
  faire le test → ressort de partage). Résumé **neutre et honnête** : le groupe le plus
  proche n'est cité que s'il est **fiable** (≥ 2 votes comparés), sinon message sans groupe.
  100 % client (geste explicite), **aucune couleur de parti**, **aucune donnée d'usage ni
  identifiant** dans le lien (l'URL n'encode que les réponses, recalculées à l'ouverture).
  Aperçu visuel du lien (OG/Twitter) volontairement **générique** (texte client, sans Worker)
  — choix archi assumé pour rester 100 % statique et gratuit.

## 1.3.1 — 2026-06-27
- Titre du héros de recherche : « Sur quoi tu veux les voir voter ? » → **« Sur quoi ils
  ont voté ? »**.
- **« Duel du jour »** passe en **carte bordée** avec une **flamme** en picto d'accroche
  (au lieu d'une simple ligne de texte). Les deux boutons « Lancer un duel » / « Duel au
  hasard » au-dessus restent inchangés.

## 1.3.0 — 2026-06-27
- **Refonte de l'Accueil autour de la recherche** (retours terrain : recherche invisible,
  accueil trop chargé). La recherche devient le **héros** : un seul aplat encre (titre « Sur
  quoi tu veux les voir voter ? », champ réel 16 px, tags exemples **neutres** — pouvoir
  d'achat, Europe, médicaments… — qui préremplissent). Le héros **défile** et une barre de
  recherche compacte se **colle en haut au scroll** (tap → remonte + focus), au lieu d'être
  épinglée en permanence. Sous le héros : ⓘ « parcours d'une loi », puis une **carte test
  claire** secondaire (« Et toi, tu votes comment ? »), un **bloc duel compact** (Lancer un
  duel / Duel au hasard + ligne « Duel du jour » déterministe), et un **slot bas adaptatif** :
  feed « Depuis ta dernière visite » pour qui suit des élus, invite « Suis ton premier
  député » sinon. Le **carrousel « Derniers grands scrutins » est retiré** de l'Accueil (sa
  consultation revient dans l'onglet Scrutins).
- **Onglet « Thèmes » renommé « Scrutins »**, à deux vues : **Récents** (tous les derniers
  scrutins, **tous sujets confondus**, en chronologique, avec la **carte hero signature**
  animée — kicker, « Adopté · N votants », barre divergente centrée — et filtre par date) et
  **Par thème** (la liste de thèmes existante). La consultation globale des scrutins est de
  retour, accessible en deux taps.
- **Bloc duel « vivant » déménagé en tête de l'onglet Partis** (visages, taux d'accord,
  « Relancer »), tandis que l'Accueil n'en garde qu'une version compacte.
- **Écran d'allumage** : mention « Appli citoyenne » ajoutée sous le wordmark (logo et
  animation hémicycle inchangés).
- **Dark mode** : héros de recherche et cartes-scrutins remontés sur des **panneaux ardoise
  plus clairs** pour ne plus se fondre dans le fond encre.
- Logo de marque strictement inchangé (composant prod réutilisé). Standards UI respectés
  (champ 16 px → pas de zoom iOS, plancher de police, échelle typo cohérente).

## 1.2.0 — 2026-06-27
- **Schéma pédagogique « parcours d'une loi »** : un composant inline réutilisable
  (`components/ParcoursLoi.tsx`) qui dissout la confusion loi / texte / amendement / scrutin.
  Timeline en 6 étapes (dépôt → commission → séance → **vote** → vote solennel → Sénat/
  promulgation) + glossaire des 4 mots, avec **accent unique sur le scrutin public** (le seul
  objet que Scrutoir affiche) et badge « Scrutoir ne voit que ça ». L'étape « vote » dit
  explicitement que la plupart des votes ont lieu à main levée, **sans trace** (honnêteté).
  Révélation animée étape par étape + hémicycle qui se remplit siège par siège (clin d'œil au
  splash) ; `prefers-reduced-motion` respecté. 100 % local (contenu dans un fichier de chaînes
  unique `content/parcoursLoi.ts`), hors-ligne, sans son, aucun appel tiers. Points d'entrée :
  **interstitiel au 1er lancement** (versionné, rejetable, une fois), **entrée permanente sur
  l'Accueil** (« Loi, amendement, scrutin : qui est qui ? »), **ⓘ sur le détail d'un scrutin**.
  Ouverture/fermeture mesurées (`parcours_open`/`parcours_close`).

## 1.1.0 — 2026-06-27
- **Recherche en langage naturel (« Sujet »)** : en plus de la recherche exacte (élu, loi,
  parti, n°), une section **Sujet** trouve les scrutins **liés au thème même sans le mot exact**
  (« droits LGBT » → loi homosexualité/thérapies de conversion). 100 % côté navigateur, hors-ligne,
  gratuit : embeddings open-source **multilingual-e5-small** (index `embeddings.bin` pré-calculé) +
  couche déterministe (normalisation, **alias** PMA/49.3/…, correction **« Tu voulais dire »**,
  suggestions de **thèmes** à la frappe). Top-K + coupure relative ; **dédup par dossier** (priorité
  au texte entier) ; **repli LEXICAL** par mot-clé sur l'exposé d'amendement (rattrape
  « carburant »/« essence » et marche même sans le modèle), chip **« Mentionne … »**. Modèle ~113 Mo
  **découpé en parts < 24 Mo réassemblées par le service worker** (limite Cloudflare Pages 25 Mio/fichier).
- **Tutoiement** : tous les textes Scrutoir adressent l'utilisateur en « tu » (interface, états vides,
  messages, onboarding, métas de partage). Le contenu de l'Assemblée nationale (intitulés de loi, noms,
  votes) reste affiché **à l'identique**. Nouvelle accroche « Tes députés votent comment ? ».

## 1.0.66 — 2026-06-25
- **Analytics (interne)** : mesure d'engagement **anonyme** du test de proximité — `test_start` /
  `test_done` avec le thème (ou « complet »), **jamais** les réponses ni le parti compatible (opinion
  politique = donnée sensible, conforme à la promesse « ne pas profiler »). Correction : l'event
  `shuffle` (bouton « Laissez-vous surprendre ») était émis par l'app mais rejeté par le Worker
  (absent de `EVENTS`) → désormais enregistré, avec l'angle du tirage. Aucun changement visible.

## 1.0.65 — 2026-06-25
- **Guide « Installer sur iPhone ou iPad »** : sur iOS, le bandeau d'installation (bas de l'accueil)
  devient « Voir comment faire » et ouvre un **guide illustré en 4 étapes** — barre d'adresse « ••• » →
  « Partager » → « Sur l'écran d'accueil » → « Ajouter » (Apple n'autorisant aucun ajout automatique).
  Réservé à iOS ; Android conserve le bouton « Installer » natif. Le bandeau disparaît une fois l'app
  installée (mode standalone). Nouveau composant `InstallGuide.tsx`.

## 1.0.64 — 2026-06-25
- **Carte de scrutin unifiée partout** : les listes de scrutins (Thème, votes d'un député par
  thème / par position, votes d'un groupe) adoptent la **même carte** que les Grands scrutins —
  picto + résultat + date + titre + **barre de vote et décompte Pour/Contre/Abstention**. Avant,
  ces listes affichaient une ligne dense sans la répartition des voix. Meilleure lisibilité et
  cohérence d'un écran à l'autre. Chaque page garde ses filtres propres (résultat, dates, etc.).
- Les rendus spécifiques sont conservés tels quels : confrontation de deux élus (votes A↔B) et
  cartes par thème de la fiche député (cases Pour/Contre du député).
- Technique : l'index `scrutins.json` porte désormais `pour/contre/abstention` (≈ +40 Ko gzip) ;
  composant unique `ScrutinCard` (l'ancien `ScrutinRow` est supprimé).

## 1.0.63 — 2026-06-25
- **Sécurité & robustesse** (durcissement, sans changement visible).
  - **Dashboard analytics** (Worker privé) : correction d'une XSS stockée (l'échappement
    HTML ignorait les guillemets, et le texte de recherche — entrée non fiable — atterrissait
    dans un attribut `title`) ; ajout d'une **CSP stricte** sur la réponse `/stats` (filet en
    défense en profondeur, aucun script ne peut s'exécuter) ; requêtes SQL : whitelist du type
    d'événement avant interpolation ; comparaison du mot de passe à **temps constant**.
  - **Pré-rendu SEO** : sérialisation JSON-LD durcie (`<`, `>`, `&` et séparateurs de ligne
    Unicode échappés) — un titre/nom contenant `</script>` ne peut plus casser la page.
  - **Test de proximité** : `decoderPartage` valide désormais le lien partagé (ids entiers,
    codes de réponse connus, poids numériques bornés) — un lien trafiqué ne peut plus injecter
    de valeur absurde dans le calcul.
  - **Déploiement** : nouveau garde `npm run check:data` / `npm run deploy:pages` qui **refuse
    un déploiement manuel** si la base locale est plus ancienne/pauvre que la prod (évite la
    régression de données déjà rencontrée).

## 1.0.62 — 2026-06-24
- **Test de proximité** : nouvelle fonctionnalité. Réponds à de vrais scrutins clivants (Pour /
  Sans avis / Contre) et découvre ta proximité avec chaque groupe — un **spectre**, jamais un parti
  unique. Entrées : carte d'accueil mise en avant « Et toi, tu votes comment ? », bouton par thème,
  bouton sur une fiche parti. Déroulé question par question avec dévoilement « Comment l'Assemblée
  a voté » (barre divergente + phrase d'alignement + lien source). Résultat : classement global
  (hémicycle par groupe + barres), **matrice thème × groupe**, pondération par thème recalculée en
  direct.
- **100 % privé** : les réponses (opinion politique, donnée sensible) ne sont **ni envoyées ni
  stockées côté serveur** — calcul sur l'appareil, dernier résultat gardé en local, partage par lien
  qui encode les réponses dans l'URL et recalcule à l'ouverture.
- **Animation d'accueil du test** : un « ? » dessiné par les sièges de l'hémicycle (coupole colorée
  par groupe + queue), composant `IntroQuestionMark`.
- **Blocage par thème** : un test mono-thème n'est proposé qu'au-delà de 7 scrutins validés
  (auto-déblocage dès que la donnée le permet) ; le test complet reste toujours accessible.
- **Accueil réordonné** : grands scrutins → test → mon député → confronter → thèmes. L'emphase
  (carte sombre) passe de « Confronter deux élus » à « Et toi, tu votes comment ? ».
- Données : `npm run build-test-data` (pipeline) compile les questions validées + totaux réels en
  `data/test-proximite.json`. Page Infos enrichie (test, confidentialité).

## 1.0.61 — 2026-06-24
- **Barre divergente — décompte des voix animé** : sur la carte « hero », la barre passe en
  style capsules (3 capsules indépendantes posées sur une piste, léger jour autour de
  l'abstention). Au-dessus, « écart de N voix » ; en dessous, le décompte « N pour / N abst. /
  N contre ». Les nombres s'incrémentent de 0 à leur valeur en synchro avec le remplissage
  (~1,9 s, même easing), rejoués à chaque affichage de carte.
- **Pictogramme hémicycle sur la liste des Partis** : la pastille de couleur est remplacée par
  un mini-hémicycle (géométrie du logo Scrutoir) qui situe le groupe sur l'axe gauche-droite
  (LFI à gauche, RN à droite…). Nouveau composant `HemicyclePicto`. Placement par position
  politique avec garantie d'au moins un siège visible par groupe ; NI et hors-liste en gris.
- **Liste des Partis : suppression du doublon « N élus »** sous le sigle (déjà affiché en gros à droite).

## 1.0.60 — 2026-06-24
- **Barre divergente à abstention centrée** sur la carte « hero » des derniers grands scrutins :
  le pour part vers la gauche, le contre vers la droite, l'abstention occupe le centre à cheval
  sur l'axe (largeur bornée à 30 %). Échelle = demi-hémicycle (577/2), donc une barre courte sur
  piste longue signale une faible participation. Légende 3 colonnes sous la barre
  (pour / abstention / contre). Nouveau composant `VoteBarDivergenteCentree` (les listes gardent
  `BarreDivergente`). Les trois segments s'ouvrent ensemble depuis le centre (~1,9 s, cubic-out),
  rejoués à chaque fois qu'une carte du carrousel est affichée ; reduce-motion respecté.
- **Filigrane des cartes allégé** (espacement des « sièges » 22 → 38) : fond moins chargé, plus lisible.
- Nouveau bloc « Lecture de la barre de vote » dans l'écran Infos.

## 1.0.59 — 2026-06-24
- **Page Thèmes triée par nombre de scrutins décroissant** : les thèmes les plus actifs
  apparaissent en premier (Économie 2914, Santé 1514, Sécurité & Justice 987…), cohérent
  avec le tri déjà appliqué à la grille de l'accueil depuis la v1.0.55.

## 1.0.58 — 2026-06-24
- **Ordre de lecture de la page Confrontation** : le texte « Choisissez deux élus pour comparer
  leurs votes. » est désormais affiché au-dessus des boîtes de sélection (et non plus après le
  shuffle). Séparateur léger entre les sélecteurs et la zone shuffle pour distinguer visuellement
  les deux modes d'entrée (manuel vs. tirage).

## 1.0.57 — 2026-06-24
- **Shuffle confrontation** : bouton « Laissez-vous surprendre » sous les sélecteurs de la page
  Confrontation. Trois angles pré-calculés dans le pipeline : `fracture_interne` (même groupe,
  votes les plus éloignés), `alliance_contre_nature` (groupes opposés, votes étonnamment proches),
  `faux_duel` (autour de 50 % d'accord). Bannière « Pourquoi ce duel » au-dessus de la synthèse.
  Architecture entièrement statique : pipeline → SQLite `confrontation_shuffle` → JSON
  `confrontation_shuffle.json` → lecture client-side. NI exclus des viviers ; calcul restreint aux
  scrutins classés dans un thème (cohérence avec `confrontation()`).
- **Barre sticky des deux élus** : composant `DuelDeputesBar` (avatar + nom + groupe, gauche/droite
  en miroir). Sur `ConfrontationScreen` : apparaît animée au scroll avec le taux d'accord au centre.
  Sur `ConfrontationListeScreen` : barre fixe en haut avec le thème et le taux de désaccord/accord.
- **Votes A gauche, B droite dans les listes de scrutins** : le vote du premier élu s'affiche à
  gauche et celui du second à droite (date au centre), en miroir de la barre sticky.

## 1.0.56 — 2026-06-23
- **Baseline d'accueil** : « Scrutins publics nominatifs · 17ᵉ législature » → **« Comment votent
  vraiment vos élus »** (accroche plus claire et orientée usage). La nuance « scrutins publics
  nominatifs » reste détaillée dans l'onglet Infos.

## 1.0.55 — 2026-06-23
- **Accueil « Explorer par thème » trié par nombre de scrutins décroissant** : la vedette et la
  pellicule suivent désormais l'activité réelle de l'Assemblée par thème (ordre neutre, sans
  jugement). Bascule alphabétique triviale (commentaire dans `ThemePicker.tsx`).

## 1.0.54 — 2026-06-23
- **Avatars des groupes : logos officiels (opt-in)** — nouveau réglage *Paramètres → Avatars des
  groupes* (« Sigles » par défaut / « Logos officiels »). Les logos des 12 groupes (servis depuis
  `/logos/partis/`) s'affichent dans « Mes suivis » et les puces « Partis suivis » quand l'utilisateur
  l'active ; sinon sigles lisibles (comportement inchangé). Préférence locale à l'appareil.
- **Forme = type d'entité suivie** : un **groupe** s'affiche en **carré arrondi** (comme les thèmes),
  un **député** reste **rond** → on distingue d'un coup d'œil un groupe suivi d'un élu suivi.
- Logos posés sur fond clair neutre → lisibles en thème clair comme sombre ; fallback monogramme
  (sigle) si pas de logo (ex. NI).

## 1.0.53 — 2026-06-23
- **Filtre Adopté / Rejeté sur les listes de scrutins** : en plus du filtre par année/mois, on
  peut désormais filtrer par résultat (« Adoptés » / « Rejetés »). Ajouté au composant partagé
  `ScrutinDateFilter`, il apparaît automatiquement sur toutes les listes où il y a un mélange
  (thème, votes d'un parti, confrontation, grands scrutins, votes d'un député) et reste masqué
  quand c'est inutile. « Rejeté » = tout ce qui n'est pas « adopté » (même règle que le badge).

## 1.0.52 — 2026-06-23
- **Correctif : zoom iOS au focus du champ de recherche** (régression du 1.0.51). Les champs de
  saisie étaient passés à 15px ; en dessous de 16px, iOS Safari zoome automatiquement au focus.
  Nouveau token `inputText` (16px, dans `theme.ts`) appliqué à tous les `TextInput` (recherche
  accueil + onglets, confrontation, « trouver mon député »).

## 1.0.51 — 2026-06-23
- **Échelle typographique unifiée** : remplacement des ~26 tailles de police codées à la main
  par **5 tailles** (11 · 13 · 15 · 18 · 22, écarts ~1.2) centralisées dans `app/src/theme.ts`
  (objet `T` + `tnum` pour les chiffres tabulaires). Tous les écrans migrés ; alignement
  colonne par colonne des compteurs (votes, %, scrutins). `callout` = coupe semi-bold de `body`
  (15px) pour les sous-titres, pas une taille de plus. Aucun changement de hiérarchie (un titre
  reste un titre) ; titre du hero d'accueil et vedette des thèmes calmés.

## 1.0.50 — 2026-06-23
- **SEO — couverture complète (lots 4 & 6)** : le pré-rendu (`prerender-seo.mjs`) couvre
  désormais **les 7 422 scrutins** (`/scrutin/<numero>/`, plus seulement les 75 « grands ») et
  génère des pages **député × thème** (`/depute/<slug>/<theme>/`) listant le détail scrutin par
  scrutin du député, avec écart à la consigne du groupe. Deux garde-fous : qualité (≥ 10 votes
  exprimés) **et** budget de fichiers — Cloudflare Pages plafonne à **20 000 fichiers/déploiement**,
  donc on se limite aux **3 thèmes les plus actifs par député** (1 720 pages ; ~18 400 fichiers au
  total, marge ~1 600). Les lignes « votes par thème » de la fiche pointent vers ces pages (top 3)
  ou vers le thème global. Sitemap : **9 748 URLs**. Le build échoue désormais tôt avec un message
  clair si on approche la limite Pages.

## 1.0.49 — 2026-06-23
- **SEO — pré-rendu des pages de contenu (lot 2)** : 681 vraies pages HTML statiques générées
  au build (`app/scripts/prerender-seo.mjs`) depuis les JSON : **577 députés** (`/depute/<slug>/`),
  **12 thèmes** (`/theme/<id>/`), **12 partis** (`/parti/<slug>/`), **75 grands scrutins**
  (`/scrutin/<numero>/`) + 4 hubs crawlables (`/deputes/`, `/themes/`, `/partis/`, `/scrutins/`).
  Contenu réel et unique, `<title>`/`description` uniques, canonical, Open Graph, **JSON-LD**
  (Person / Organization / CollectionPage / Article + BreadcrumbList) et **maillage interne**
  complet. Ces fichiers priment sur le catch-all `_redirects` ; ajout de fallbacks 404 sur les
  namespaces pour éviter les soft-404. Sitemap étendu à 681 URLs. Neutralité respectée (couleur
  seulement sur les votes). Voir `docs/seo-audit.md`.

## 1.0.48 — 2026-06-23
- **SEO — fondations de crawl (lot 1)** : ajout de `robots.txt` (autorise tout + référence le
  sitemap), génération de `sitemap.xml` au build (`patch-pwa.mjs`, `lastmod` issu de
  `version.json`), et balise `<link rel="canonical">` vers l'apex `scrutoir.fr` (l'apex et le
  `www` servaient tous deux un 200 → contenu dupliqué). Socle pour le pré-rendu des pages par
  contenu (lot 2). Voir `docs/seo-audit.md`.
  ⚠️ Reste à poser côté Cloudflare : redirection **301 `www` → apex** (Redirect Rule dashboard).

## 1.0.47 — 2026-06-23
- **Splash d'ouverture aligné sur le nouveau logo** : l'animation de chargement (hémicycle
  dont les sièges s'allument) reprend le **siège blanc contour encre** et le **logotype
  vectorisé** avec point du « i » blanc — au lieu de l'ancien picto monochrome + mot en
  police système. Cohérent avec le masthead de l'app. Voir `app/scripts/patch-pwa.mjs`.

## 1.0.46 — 2026-06-23
- **Nouveau logo Scrutoir** : picto hémicycle redessiné (siège blanc contour encre, jumeau
  du point du « i ») + logotype vectorisé (Manrope ExtraBold, indépendant du chargement de
  la police), réunis dans un lockup `ScrutoirLogo` (`app/src/components/brand/`). Affiché
  dans le masthead de l'Accueil.
- **En-têtes d'onglets cohérents** : sur Thèmes, Partis, Suivis et Infos, le titre et sa
  baseline sont désormais **fixes** (extraits du `ScrollView`) — même traitement que le
  masthead Accueil ; ils ne défilent plus avec le contenu.
- **Barre de recherche unifiée** : la barre des onglets reprend le design exact de l'Accueil
  (carré accent + loupe blanche, hauteur 54) au lieu de l'ancienne loupe grise simple.

## 1.0.45 — 2026-06-23
- **Mode sombre** : nouveau réglage d'apparence **Clair / Sombre / Auto** (« Auto » suit le
  système). Accessible via l'icône **⚙️ en haut de l'Accueil → écran Paramètres**. Le choix
  est mémorisé. Palette sombre cohérente (couleurs de vote relevées, pictos de thème adaptés) ;
  la couleur n'encode toujours que le vote.

## 1.0.44 — 2026-06-22
- **Hero d'accueil « signature »** : refonte du carrousel des derniers grands scrutins.
  Fond blanc sobre + **filigrane hémicycle** (motif Scrutoir) à la place de la photo ;
  **barre de vote et compteurs animés** (0 → valeur, respecte reduce-motion) ; navigation
  flèches + points ; **indicateur de fraîcheur** « Mis à jour le {date} · En direct »
  basé sur la vraie date de régénération des données (`version.json`).

## 1.0.43 — 2026-06-22
- **Confrontation — contexte du duel conservé** : en ouvrant la liste détaillée des accords/
  désaccords puis en revenant en arrière, les **2 élus sélectionnés** (et la période) sont
  restaurés au lieu de repartir d'une page vide. La sélection est persistée dans la route.

## 1.0.42 — 2026-06-22
- **Fiche parti — positions par thème en barre divergente** : Pour part du centre vers la
  gauche, Contre vers la droite (part relative aux exprimés), axe central aligné d'un thème
  à l'autre. Lecture immédiate de l'orientation du groupe.
- **Confrontation de deux élus** : par thème, **barre divergente accords / désaccords** (même
  langage visuel que la fiche parti), triée du plus divergent au plus convergent. Au dépli,
  deux boutons **Accord / Désaccord** (style Pour/Contre) ouvrent une **page dédiée** listant
  les scrutins, avec **filtres année/mois**.

## 1.0.41 — 2026-06-22
- Recherche : placeholder « Recherche député, parti, loi… » (Accueil + onglets).

## 1.0.40 — 2026-06-22
- Recherche depuis les onglets : on **tape directement dans la barre** (résultats en
  ligne), au lieu d'ouvrir une page séparée. Croix pour effacer.

## 1.0.39 — 2026-06-22
- **Recherche accessible depuis tous les onglets** : une barre de recherche en haut des
  onglets Thèmes / Partis / Suivis / Infos ouvre un écran de recherche dédié (champ
  auto-focus + résultats). L'Accueil garde sa recherche intégrée.
- Écriture inclusive : correction des titres d'en-tête oubliés (Député, Élus du groupe,
  Mon député).

## 1.0.38 — 2026-06-22
- Barre d'onglets : **retour au positionnement d'origine** (avant v1.0.25), `paddingBottom`
  fixe, sans `viewport-fit=cover` ni safe-area (qui la déréglaient en app installée).
  Le correctif anti-zoom (champs à 16 px) est conservé.

## 1.0.37 — 2026-06-22
- Barre d'onglets encore descendue (marge ≈ 10 px), quasi collée au bas de l'écran.

## 1.0.36 — 2026-06-22
- Barre d'onglets descendue, calée plus bas (marge safe-area resserrée), tout en
  gardant un petit dégagement au-dessus du home indicator.

## 1.0.35 — 2026-06-22
- Correctif iOS : les **champs de recherche passent à 16 px** pour empêcher le **zoom
  automatique** d'iOS au focus (sous 16 px, iOS zoome). Ce zoom décalait aussi le menu
  du bas (safe-area gonflée). Règle l'un et l'autre.

## 1.0.34 — 2026-06-22
- Lisibilité : **titres de scrutins agrandis** (cartes et listes) et libellés de la grille
  de thèmes un peu plus grands ; meilleure hiérarchie (placeholder ≠ titre).
- Listes denses : **filtre par année puis par mois** (thèmes, grands scrutins, votes d'un
  élu, votes d'un groupe) — barre de chips au-dessus de la liste.

## 1.0.33 — 2026-06-22
- Correctif important : **« Trouver mon député » remarchait** (recherche par commune /
  code postal). La politique de sécurité (CSP) bloquait l'API Géo officielle
  `geo.api.gouv.fr` (absente de `connect-src`) → aucune commune trouvée. Autorisée.

## 1.0.32 — 2026-06-22
- **Écriture inclusive retirée** partout (député, élus, citoyen… plus de points médians).
- Recherche : placeholder « Rechercher député, parti, scrutin » + taille de texte réduite
  (ne fait plus la taille d'un titre).
- **Slider des grands scrutins : flèches de navigation** sur desktop (le swipe souris
  n'existe pas) — précédent/suivant.

## 1.0.31 — 2026-06-22
- Barre d'onglets : descendue d'environ 8 px (marge basse `env(safe-area-inset-bottom) - 8px`)
  pour réduire l'espace sous les libellés, tout en restant au-dessus du home indicator.

## 1.0.30 — 2026-06-22
- Correctif (app installée iOS) : les **libellés de la barre d'onglets** (Accueil/Thèmes/…)
  n'étaient plus visibles, rognés par le home indicator. Réservation de la safe-area avec
  le bon dosage : `max(10px, env(safe-area-inset-bottom))` (et non additif → plus de barre
  trop haute). Hauteur identique sur tous les onglets.

## 1.0.29 — 2026-06-22
- Fiche élu : la **barre de ventilation des votes** (Pour/Contre/Abst.) s'affiche aussi
  sur la carte de thème **repliée**, comme sur la fiche parti.
- Masquage de la barre d'onglets au clavier : détection plus fiable (focus du champ),
  pour fonctionner aussi en **app installée iOS** (où VisualViewport n'était pas fiable).

## 1.0.28 — 2026-06-22
- Correctif : la **barre d'onglets se masque quand le clavier est ouvert** (recherche).
  Avant, le clavier la recouvrait à moitié → petite et difficile à taper. Elle réapparaît
  dès que le clavier se ferme. Détection via l'API VisualViewport.

## 1.0.27 — 2026-06-22
- Barre d'onglets : retour **exact au comportement d'origine** (retrait du `100dvh` qui,
  en app installée, étendait la racine sous le home indicator et **coupait les libellés**).
  Hauteur fixe, libellés visibles, identique sur tous les onglets.

## 1.0.26 — 2026-06-22
- Barre d'onglets : **hauteur fixe restaurée** (identique sur tous les onglets). Retrait
  de `viewport-fit=cover` et de la marge safe-area qui la rendaient trop haute sur iPhone.

## 1.0.25 — 2026-06-22
- Fiche élu : les **thèmes sont désormais repliés par défaut** (comme la fiche parti) ;
  au dépli, les gros boutons Pour / Contre / Abst. / Absent + « tous les votes du thème ».
- Correctif iOS : la **barre d'onglets** ne passe plus sous la barre d'outils de Safari
  (racine en `100dvh`) — plus facile à taper.

## 1.0.24 — 2026-06-22
- Fiche parti : au dépli d'un thème, on voit désormais les **mêmes gros boutons
  Pour / Contre / Abst.** que sur la fiche d'un·e élu·e (composant `PositionCells`
  partagé), au lieu de simples lignes. Cohérence visuelle élu ↔ parti.

## 1.0.23 — 2026-06-22
- Correctif d'exploitation (incident du jour) : un asset manquant pendant la propagation
  d'un déploiement ne renvoie plus un fallback HTML 200 (qui pouvait être mis en cache
  « immutable » sous l'URL du bundle et casser le site) mais un **vrai 404** (`/_expo/*`
  et `/data/*` → page 404). L'app garde toujours l'URL « / », donc aucun impact usage.

## 1.0.22 — 2026-06-22
- Fiche parti : au dépli d'un thème, **Pour / Contre / Abstention sont cliquables** et
  mènent à la liste des scrutins où le groupe a tenu cette position sur ce thème (même
  pattern que la fiche député). Données : positions du groupe par scrutin (`groupe/<uid>.json`).

## 1.0.21 — 2026-06-22
- Fiche parti revue. **Cohésion** et **Participation** sont expliquées en clair, avec
  un repère « moyenne des groupes » (↑/↓) et une ⓘ pour la définition. L'**activité
  parlementaire** affiche toujours l'écart à la moyenne (amendements ET propositions),
  même en-dessous. Les **thèmes sont dépliables** (Pour/Contre/Abstention au détail).
  Nouveau : accès à la **liste complète des élu·e·s du groupe**.

## 1.0.20 — 2026-06-22
- Thèmes repensés. **Accueil** : la grille « Explorer par thème » affiche le **nombre
  de scrutins** par sujet (une raison de cliquer, tout reste visible d'un coup d'œil).
  **Onglet Thèmes** : passage en **lignes informatives** (nombre de scrutins, date du
  dernier, intitulé du dernier vote) — bien plus lisible et utile au pouce qu'une grille
  de tuiles muettes. Données enrichies dans `categories.json` (pipeline).

## 1.0.19 — 2026-06-22
- Bandeau d'installation iPhone : la notice précise désormais qu'il faut **faire
  défiler** la feuille de partage (au besoin « Voir plus ») pour atteindre
  « + Sur l'écran d'accueil », souvent sous la ligne de flottaison.

## 1.0.18 — 2026-06-22
- Bandeau d'installation sur iPhone : notice clarifiée (« Ouvrez Partager via le
  menu ⋯ du navigateur, puis + Sur l'écran d'accueil ») et retrait de l'icône
  Partage qui laissait croire, à tort, que le bandeau était cliquable.

## 1.0.17 — 2026-06-22
- Accueil : **bandeau « Installer Scrutoir »** en bas de l'écran. Sur Android/Chrome,
  un bouton déclenche la **vraie pop-up d'installation** ; sur iPhone (Safari), une
  notice explique « Partager → Sur l'écran d'accueil » (Apple n'autorise pas
  l'installation automatique). Masqué si l'app est déjà installée, et rejetable.

## 1.0.16 — 2026-06-22
- Interne : la mesure d'audience distingue désormais le **type d'appareil**
  (mobile / tablette / desktop), dérivé de la largeur de viewport (anonyme,
  agrégé). Nouveau bloc « Répartition par appareil » dans le tableau de bord.

## 1.0.15 — 2026-06-22
- Écran de lancement animé : l'**hémicycle se remplit siège par siège** (le logo
  comme barre de chargement) sous le mot « Scrutoir », puis se fond dès que l'app
  est prête. Affiché avant même le chargement du bundle, plancher de visibilité
  1,6 s (le temps que l'hémicycle finisse de se remplir), respecte « réduire les
  animations » (accessibilité).

## 1.0.14 — 2026-06-21
- Page **Mentions légales & confidentialité** (éditeur Seedger, hébergeur, source des
  données, vie privée), accessible depuis l'écran Infos. Contact : contact@scrutoir.fr.

## 1.0.13 — 2026-06-21
- Partage : **aperçus de lien soignés** (Open Graph / Twitter) quand on partage
  scrutoir.fr sur les réseaux, la presse ou une messagerie — image + titre + description.
- Sécurité : en-tête **HSTS** (HTTPS strict).

## 1.0.12 — 2026-06-21
- Fiabilité : **garde-fou** sur le rafraîchissement quotidien — refuse de publier des
  données vides/cassées (l'app en ligne reste intacte) + alerte automatique en cas d'échec.
- Sécurité : **en-têtes durcis** (CSP, anti-clickjacking, Referrer-Policy…) + Dependabot.
- Vie privée : **photos des député·e·s auto-hébergées** — plus aucun appel aux serveurs
  de l'Assemblée côté utilisateur (fiabilité + hors-ligne).

## 1.0.11 — 2026-06-21
- Écran Infos : notice **« Mesure d'audience »** (transparence sur la mesure anonyme) +
  section **« Concrètement »** (sans cookie/IP, compteurs agrégés, liste de suivis locale).

## 1.0.10 — 2026-06-21
- Interne : les suivis de partis sont mesurés séparément des suivis de députés →
  classements analytics dédiés (« Partis les plus suivis / consultés ») avec les sigles.

## 1.0.9 — 2026-06-21
- On peut désormais **suivre un parti** (cloche sur la fiche d'un groupe), comme un·e
  député·e. Les partis suivis apparaissent dans « Mes suivis » (accueil) et dans l'onglet
  Suivis (raccourci « Partis suivis »).

## 1.0.8 — 2026-06-21
- Accueil : section **« Mes élu·e·s suivi·e·s »** — accès rapide aux député·e·s que vous
  suivez (privé, sur votre appareil), avec raccourci vers leurs votes. (Remplace la section
  Tendances publique, retirée : les statistiques d'usage restent privées.)

## 1.0.6 — 2026-06-21
- Interne : mesure aussi les recherches, les clics « source officielle » et les
  installations de l'app. Tableau de bord analytics redesigné (KPI, classements,
  courbe d'activité) et auto-évolutif.

## 1.0.5 — 2026-06-21
- Interne : mesure d'audience **privacy-first** (sans cookie, sans IP, anonyme) via un
  Worker Cloudflare + Analytics Engine. Trace de façon agrégée : écrans/contenus
  consultés, duels regardés, suivis, recherches. Tableau de bord privé séparé.

## 1.0.4 — 2026-06-20
- Écran Infos : ajout de la note « Pourquoi Scrutoir ? » (origine du nom).

## 1.0.3 — 2026-06-20
- Nouvel onglet **Suivis** : retrouvez les **derniers votes** des élu·e·s que vous suivez
  (bouton cloche sur une fiche élu), avec un badge **« Nouveau »** sur les votes depuis
  votre dernière visite. 100 % côté app, sans serveur (les vraies notifications push,
  qui font vibrer le téléphone, restent une évolution future nécessitant un serveur).

## 1.0.2 — 2026-06-20
- Accueil : les cartes de grands scrutins affichent l'**intitulé officiel** de la loi
  (titre du dossier législatif) au lieu du libellé brut « l'ensemble de la proposition… ».
- Interne : API Express marquée dev-only, fichiers de déploiement obsolètes supprimés.

## 1.0.1 — 2026-06-20
- Photos d'illustration des thèmes **hébergées en local** (plus d'appel externe à
  Unsplash) : fiabilité, vie privée (aucune IP utilisateur envoyée à un tiers),
  fonctionnement hors-ligne. (Régénérables via `app/scripts/gen-hero.sh`.)
- Mise à jour quotidienne **automatique** des données activée (GitHub Actions → cron).

## 1.0.0 — 2026-06-20 — Première version publique
- PWA installable (écran d'accueil iOS/Android), fonctionnement hors-ligne.
- Recherche députés / partis / scrutins ; fiche élu (participation, votes par thème,
  dissidences) ; détail scrutin (résultat, position par groupe, votants).
- Confrontation de deux élus ; « Trouver mon·ma député·e » (département → circonscription).
- Fiches partis (cohésion, participation, activité).
- **Résumés officiels** des votes sur loi entière (intitulé officiel du dossier législatif,
  Open Data AN — sans IA) ; exposé des amendements pour les votes d'amendement.
- Mise en ligne sur Cloudflare Pages (`scrutoir.pages.dev`), refresh quotidien des données.
- **Mises à jour automatiques** : plus besoin de réinstaller l'app — elle se met à jour
  seule à la réouverture.
- Correctif : icônes (polices) absentes en ligne (dossiers `node_modules` ignorés par
  Cloudflare Pages).
