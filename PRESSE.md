# De quoi parler de GéoMaster

Tout ce qui suit est à recopier tel quel. L'adresse est toujours la même :
**https://remy-live.github.io/Geomaster/**

---

## En une phrase

> GéoMaster est un logiciel de géométrie pour le collège : on écrit la consigne
> en français, la figure se construit à la règle et au compas. Un seul fichier
> HTML, sans installation, sans compte, qui marche hors connexion.

## En trois cents caractères (pour un référencement, Édubase par exemple)

> Logiciel de géométrie pour le collège, en un seul fichier HTML. On écrit
> l'énoncé en français — « Trace un triangle ABC tel que AB = 5 cm » — et la
> figure se construit aux instruments, étape par étape. Règle, équerre, compas
> et rapporteur manipulables. Partage par lien. Sans installation ni compte,
> fonctionne hors connexion. Gratuit.

## Les faits, pour une fiche

| | |
|---|---|
| **Niveau** | 6e à 3e |
| **Notions** | constructions à la règle et au compas, médiatrice, bissectrice, symétries, transformations, solides et patrons, configurations d'angles, repère |
| **Technique** | un fichier HTML, aucune dépendance à charger, fonctionne hors connexion |
| **Vie privée** | aucun compte, aucune donnée personnelle, rien n'est envoyé |
| **Prix** | gratuit |
| **Licence** | Creative Commons BY-NC-SA 4.0 — usage pédagogique libre, y compris modifié |
| **Code source** | https://github.com/remy-live/Geomaster |

---

## Courriel à l'interlocuteur académique au numérique (IAN) de maths

> **Objet : GéoMaster — un logiciel de géométrie en un fichier, pour le collège**
>
> Bonjour,
>
> Je suis professeur de mathématiques et j'ai développé **GéoMaster**, un
> logiciel de géométrie pour le collège que j'utilise dans mes classes.
>
> Sa particularité : **on écrit la consigne en français et la figure se
> construit**. Taper « Trace un triangle ABC tel que AB = 5 cm, AC = 4 cm et
> BC = 3 cm » suffit ; le logiciel la trace, et peut la rejouer **aux
> instruments**, étape par étape, comme on le ferait au tableau. La règle,
> l'équerre, le compas et le rapporteur se manipulent vraiment.
>
> Côté pratique, il tient dans **un seul fichier HTML** : aucune installation,
> aucun compte, aucune donnée collectée, et il fonctionne **hors connexion** —
> ce qui règle beaucoup de problèmes sur les machines d'établissement. Le
> partage d'une figure se fait par un simple lien.
>
> Il est gratuit et sous licence Creative Commons BY-NC-SA.
>
> **À essayer directement : https://remy-live.github.io/Geomaster/**
>
> Si cela vous paraît utile aux collègues de l'académie, je serais heureux d'en
> parler, de le présenter, ou d'en animer une formation.
>
> Bien cordialement,
> Rémy Devoddere

---

## Message court (groupe de collègues, réseaux)

> J'ai fait un logiciel de géométrie pour le collège : on écrit l'énoncé en
> français, il trace la figure — et il peut la refaire **aux instruments**,
> étape par étape, comme au tableau. Un seul fichier, pas d'installation, pas
> de compte, ça marche hors connexion.
>
> https://remy-live.github.io/Geomaster/

## Encore plus court

> On tape « Trace un triangle ABC tel que AB = 5 cm », il le trace — au compas,
> étape par étape. Sans installation ni compte, hors connexion.
> https://remy-live.github.io/Geomaster/

---

## Des clips tout faits

Trois vidéos, une par pilier, dans `vitrine/`. Elles sont filmées **sur le
logiciel lui-même** : rien n'est reconstitué, pas un plan n'est monté. La
pastille bleue marque le pointeur : elle est là pour qu'on voie où la main
agit.

| Clip | Durée | Ce qu'on y voit |
|---|---|---|
| `consigne.mp4` | 12 s | On tape *« Trace un triangle ABC tel que AB = 7 cm, AC = 6 cm et BC = 5 cm »*, puis deux consignes de plus : les médiatrices, le cercle circonscrit. |
| `instruments.mp4` | 17 s | Le compas arrive, se plante sur A, s'écarte, pivote, trace ; se replante sur B, retrace. Les deux arcs se coupent : la médiatrice. |
| `animation.mp4` | 21 s | La figure finie se rembobine et se refait toute seule, à la règle et au compas, jusqu'au cercle circonscrit. |

Chacune existe en **16/9** (1280 × 720, pour une page ou une chaîne) et en
**carré** (1080 × 1080, suffixe `-carre`, pour un fil). `compas.gif` est les dix
secondes du compas, en boucle, pour un message où la vidéo ne passe pas.

**Pour les refaire** quand l'interface aura changé — sans quoi ces clips
vieilliraient en silence — `vitrine/film.js` les retourne :

```
GM_FFMPEG=/chemin/vers/ffmpeg node vitrine/film.js instruments
```

Il pilote la vraie page, rejoue les mêmes gestes, et **refuse de filmer un geste
dans le vide** : avant chaque prise il vérifie que le point visé tombe bien sur
la toile, et s'arrête en le disant si ce n'est pas le cas. Il lui faut un vrai
`ffmpeg` : celui qu'embarque Playwright ne sait faire que du WebM.

**Pour accompagner un clip**, la légende la plus courte est la meilleure :

> Le compas se plante, s'écarte, pivote et trace. Pas une animation : l'outil.
> https://remy-live.github.io/Geomaster/

> On écrit l'énoncé en français. La figure se construit.
> https://remy-live.github.io/Geomaster/

> Appuyez sur ▶ : la figure se refait toute seule, étape par étape, aux
> instruments. https://remy-live.github.io/Geomaster/

---

## Ce qu'il faut montrer en premier

Dans l'ordre, ce sont les trois choses qui font comprendre le logiciel en vingt
secondes :

1. **Écrire une phrase et voir la figure se faire.** C'est l'argument qui n'a
   pas d'équivalent ailleurs.
2. **Cocher « avec les instruments »** et regarder le compas s'écarter, se
   planter et tracer. C'est ce qui distingue GéoMaster d'un logiciel de
   géométrie dynamique : il montre le geste.
3. **Partager la figure par un lien** — l'élève l'ouvre sans rien installer.

La visite guidée du logiciel (bouton `?`, onglet « Démonstration ») fait
exactement cette démonstration, en douze étapes et trois minutes, sur une vraie
feuille.

---

## Une publication Facebook toute faite

Dix images dans `vitrine/facebook/`. Elles sont **prises dans le logiciel
lui-même** : aucune n'est une maquette, aucune n'est retouchée. Les huit
premières sont carrées (1200 × 1200, le format qui ne se fait pas rogner dans
un fil) ; les deux dernières, celles du mode tableau, sont en **16/9**
(1600 × 900) — une barre de seize touches ne tient pas dans un carré sans
devenir illisible. Toutes en double densité. Pour les refaire quand
l'interface aura bougé :

```
node vitrine/facebook.js            # les huit
node vitrine/facebook.js compas     # une seule
```

### Le texte, à recopier tel quel

> **GéoMaster, nouvelle version — et quelques images pour montrer ce qu'il
> sait faire.**
>
> C'est le logiciel de géométrie que j'utilise avec mes classes. On écrit la
> consigne en français, la figure se construit — et, si on le demande, elle se
> refait **aux instruments**, étape par étape, comme au tableau.
>
> Un seul fichier HTML : rien à installer, aucun compte, aucune donnée
> envoyée, et ça marche hors connexion. Gratuit.
>
> 👉 https://remy-live.github.io/Geomaster/
>
> **Ce qu'il savait déjà faire**
> ✏️ On tape « Trace un triangle ABC tel que AB = 7 cm, AC = 6 cm et BC = 5 cm »,
> puis « Trace les médiatrices », puis « Trace le cercle circonscrit ». Il le fait.
> 📐 La règle, l'équerre, le compas et le rapporteur se manipulent vraiment :
> on les pose, on les fait pivoter, on trace le long du bord.
> ▶️ Le rejeu : la figure finie se rembobine et se refait toute seule, la règle
> se pose et le crayon suit.
> 🧊 Les solides en perspective, arêtes cachées en pointillé — et leurs patrons,
> codés, prêts à découper.
> 🌸 Les rosaces, les hexagones : le compas s'en charge.
> 🔗 Le partage d'une figure par un simple lien.
>
> **Et devant la classe**
> 🧑‍🏫 Le mode tableau : l'écran se vide, il ne reste que la figure et une
> barre de grosses touches en bas — les instruments d'un côté, le lecteur de
> l'autre. Fait pour le vidéoprojecteur et le TNI, et le plein écran est sur
> la barre, là où la main se pose.
> ⏯️ Le lecteur se règle au doigt : de quelle étape à quelle étape, en boucle
> ou jusqu'à la fin, à 0,5×, 1× ou 2×.
>
> **Ce qui est nouveau**
> ✅ Le codage automatique : l'angle droit se marque tout seul au moment où on
> relâche le trait — et l'interrupteur se voit allumé, on sait où on en est.
> 📐 L'équerre a enfin ses trois bords : on trace le long de l'hypoténuse, qui
> était jusqu'ici inaccessible.
> 🧭 La médiatrice se construit avec un écartement aux **trois quarts** du
> segment — « plus grand que la moitié », comme on l'apprend — et non plus la
> longueur entière.
> 🧭 Le compas tourne à vitesse constante : un grand arc prend plus de temps
> qu'un petit, comme une vraie main.
> 🔎 Les 232 phrases que le logiciel comprend sont maintenant cherchables.
> 🏷️ Les étiquettes des points se déplacent à la main quand elles se gênent.
>
> Si vous l'essayez en classe, dites-moi ce qui coince : c'est comme ça qu'il
> avance.

### Pour des collègues qui le connaissent déjà

Quand le logiciel n'est plus à présenter, le texte ne doit parler que des
progrès — et tenir en un écran de téléphone.

> **GéoMaster, nouvelle version.** Pour ceux qui l'utilisent déjà, voilà ce
> qui a changé :
>
> ✅ L'angle droit se code **tout seul** quand on relâche le trait — et
> l'interrupteur se voit allumé, on sait où on en est.
> 📐 L'équerre a enfin ses **trois** bords : on trace le long de
> l'hypoténuse, qui était inaccessible.
> 🧭 Pour la médiatrice, le compas s'ouvre aux **trois quarts** du segment —
> « plus grand que la moitié », comme on l'apprend — et non plus à la
> longueur entière.
> 🧭 Il tourne maintenant à vitesse constante : un grand arc prend plus de
> temps qu'un petit, comme une vraie main.
> 🔎 Les 232 phrases qu'il comprend sont **cherchables**.
> 🏷️ Les étiquettes des points se **déplacent au doigt** quand elles se gênent.
>
> Le reste n'a pas bougé : un fichier, pas de compte, hors connexion.
> https://remy-live.github.io/Geomaster/
>
> Dites-moi ce qui coince en classe, c'est comme ça qu'il avance.

Encore plus court, si la publication n'est qu'une image et une ligne :

> Nouvelle version : l'angle droit se code tout seul, l'équerre a enfin ses
> trois bords, et le compas s'ouvre aux trois quarts pour la médiatrice.
> https://remy-live.github.io/Geomaster/

### Les images, dans l'ordre, et leur légende

| Image | Légende |
|---|---|
| `consigne.png` | Cinq phrases en français dans le panneau, et la figure en dessous : le triangle, ses médiatrices, son cercle circonscrit, les longueurs codées. |
| `compas.png` | **Nouveau** — pour la médiatrice, le compas s'ouvre aux trois quarts du segment. Plus grand que la moitié, comme on l'apprend. |
| `rejeu.png` | ▶️ La figure se refait toute seule : la règle vient se poser, le crayon suit le bord. |
| `codage.png` | **Nouveau** — l'angle droit se code tout seul au relâchement du trait. Quatre traits, quatre petits carrés, rien à cliquer. |
| `equerre.png` | **Nouveau** — l'équerre a trois bords. On trace enfin le long de l'hypoténuse. |
| `rosace.png` | Une rosace de 4 cm, en une phrase. Le compas fait le reste. |
| `cube.png` | Un cube en perspective, arêtes cachées en pointillé et arêtes égales codées. |
| `patron.png` | Son patron, plis en pointillé, prêt à imprimer et à découper. |
| `tableau.png` | 🧑‍🏫 Mode tableau : l'écran est nu, le compas est dans la main, et tout tient dans une barre en bas — les instruments à gauche, le lecteur à droite. |
| `lecteur.png` | ⏯️ Le lecteur, ouvert juste au-dessus de sa touche : de quelle étape à quelle étape, en boucle, et la vitesse. |

Pour un fil Facebook, les trois premières suffisent à faire comprendre le
logiciel ; les sept autres font l'album. Si la publication s'adresse à des
collègues qui enseignent au tableau, `tableau.png` mérite de passer devant.

---

## À ne pas oublier

- Les images **et les vidéos** de `vitrine/` sont libres de reprise pour en
  parler.
- `vitrine/partage.png` est l'image d'aperçu du lien ; c'est aussi la bonne
  image à déposer en **aperçu social** du dépôt GitHub
  (Settings → General → Social preview).
