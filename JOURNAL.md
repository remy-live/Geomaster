# Le journal de bord

Deux cent vingt-quatre entrées à ce jour, et presque autant de
plaintes réelles. Chacune part d'une phrase dite par quelqu'un qui se servait du
logiciel — *« Il n'arrive pas
à faire de centre H »*, *« Quand on écrit plusieurs lignes, la barre cache les
lignes en dessous »* — puis suit la cause jusqu'au bout et dit ce qui a été
corrigé, avec les mesures.

**Ce n'est pas la documentation de GéoMaster** ; elle est dans le
[README](README.md). C'est le raisonnement derrière le code : pourquoi tel
refus est écrit comme il l'est, pourquoi telle commande n'existe pas, pourquoi
tel réglage a disparu. Un dépôt oublie vite les mauvaises idées qu'il a déjà
essayées ; celui-ci les garde.

Un fil traverse presque toutes ces pages, et c'est le défaut le plus coûteux
d'un logiciel de construction : **faire quelque chose de plausible sans dire
qu'on a ignoré la demande.** Le centre qu'on ne trace pas, la longueur qu'on
invente, les points qu'on renomme en silence, la statistique qui dit
« utilisateurs » en comptant des navigateurs — à chaque fois la réponse était
« ✓ », et à chaque fois elle était fausse.

Les défauts des **sondes** y figurent au même titre que ceux du logiciel. Ils
n'ont jamais atteint personne, mais ils portent la leçon centrale du projet :
une sonde qui ne peut pas échouer ne prouve rien. Plusieurs ont passé des
semaines à mesurer le vide en affichant un ✓.

---

### Vingt et une constructions magiques, et cinq qui n'avaient pas de phrase

*« À l'oral, Yin Yang n'est pas compris. As-tu bien intégré toutes les
constructions magiques dans la compréhension écrite et orale ? »* La question
méritait d'être posée à la machine plutôt qu'au code : **les vingt et une
constructions du tiroir magique ont été dictées une à une, par les deux
chemins** — la barre de consignes, et la dictée. **Seize passaient des deux
côtés.** Les cinq autres se partageaient en deux familles, et aucune des deux
n'était celle que j'attendais.

**TROIS N'AVAIENT AUCUNE PORTE.** Le yin-yang, l'hexagramme et l'octogramme
n'étaient atteignables que par la grille : *je n'ai pas compris*, à l'écrit
comme à l'oral. Leurs bâtisseurs existent depuis toujours — `buildYinYang`,
`buildHexagram`, `buildOctagram`, chacun avec son compas et ses animations ;
il manquait la phrase, pas la figure. Elles en ont une maintenant, et les
tournures de classe avec : *une étoile de David* pour l'hexagramme, *un yin et
un yang*, *un octogramme de rayon 4 cm*.

**ET DEUX ÉTAIENT COMPRISES À L'ÉCRIT, REFUSÉES À L'ORAL** — la translation et
l'homothétie, les deux seules dans ce cas. La cause tient en trois mots lus
dans la barre : **« trace le image du triangle ABC par le homothetie »**. La
dictée défait les élisions pour entendre les mots — il faut bien que *image*
existe comme mot pour être reconnu —, mais ce qu'elle produit est ÉCRIT dans la
barre et relu par le moteur, et *par le homothetie* n'est ni du français ni une
consigne. On recolle l'élision à la sortie, et seulement là : **« le » et
« la » devant un MOT**, deux lettres au moins, parce que *de a b* nomme des
points et que *d'a b* ne nommerait plus rien.

**ET CETTE PREMIÈRE RÈGLE A ÉTÉ REFUSÉE PAR LE CORPUS ORAL**, en une phrase sur
cent soixante-quinze : *« remets **le en** boucle »* devenait *« remets l'en
boucle »*. Le « le » d'un ordre est un **pronom**, pas un article, et aucune
règle de forme ne les distingue — *mets-le ici*, *efface-le ensuite*. La liste
des noms devant lesquels on recolle est fermée depuis : *l'image*, *l'angle*,
*l'axe*, *l'homothétie*, *l'hexagramme* et leurs voisins. Une sonde qui tient
cent soixante-quinze phrases de classe vaut mieux qu'une règle élégante.

**IL EN RESTAIT UN GRAIN**, que le premier correctif a découvert : *de vecteur
MN* arrivait en minuscules. Le module qui remet les majuscules protège tout mot
commençant comme un mot de la langue, et **« mn » commence comme « m », le
mètre**. On ne touche pas à ce garde-fou — c'est lui qui empêche *l'angle
DROIT* de devenir un nom de sommets, « droit » commençant comme « d » — : on lit
les deux lettres du vecteur dans les deux casses, là où elles se lisent.

**Quatre sabotages, quatre rouges** ; un cinquième rouage est reparti le soir
même sur un sabotage vert — deux mots ajoutés au module des majuscules, que la
tolérance de casse rendait inutiles le temps de l'écrire.

---

### Un diamètre n'a pas un bout, il en a deux

*« Quand j'ai demandé de tracer un diamètre, il a tracé un diamètre
perpendiculaire au rayon — et surtout, quand on trace un diamètre, les points
appartiennent au cercle. »* Puis, dans la même phrase : *« Quand je dis
GéoMaster stop, il arrête ce qu'il faisait, ça inclut une construction en
cours. »*

**VINGT-CINQ FORMULATIONS DICTÉES AVANT DE TOUCHER À QUOI QUE CE SOIT**, sur six
façons de poser un cercle — au compas, aux instruments, par son centre et son
rayon, par deux points, dans une rosace, sous un arc. Le diamètre en sortait
chaque fois géométriquement juste : ses deux bouts **à 0,0 px du cercle**, sa
longueur exacte, le centre dessus. Le défaut était ailleurs, et il y en avait
trois.

**LE PREMIER : LES LETTRES QU'ON DIT N'ARRIVAIENT PAS.** « Trace le diamètre
[AB] » répondait *je n'ai pas compris* ; « trace un diamètre [AB] » traçait
**[BC]**. Mesuré en instrumentant le bâtisseur : la phrase lui parvient en
minuscules et sans crochets — `trace un diametre ab` —, et le module qui remet
les majuscules ne connaissait que les figures (triangle, carré, cercle, point,
segment…). Ni *rayon*, ni *diamètre*, ni *corde*, ni *tangente*. Les lettres
étaient là, personne ne les voyait. Et comme « le diamètre [AB] » n'était pas
non plus reconnu comme une phrase de cercle, elle repartait au bâtisseur de
cercles, qui demandait *quel rayon ?*

**LE DEUXIÈME : ON NE REGARDAIT QU'UN BOUT SUR LES DEUX.** La règle d'octobre
place un point au milieu du plus grand arc vide — c'est elle qui a réglé « A et
B se sont retrouvés au même endroit ». Mais le second bout du diamètre, à
l'opposé, **n'était examiné par personne** : sur un cercle de centre O et de
rayon 5 cm, le point qui porte son rayon est à 0°, le premier bout partait donc
à 180°, et le second retombait **exactement dessus, à 0,0 px**. Deux points
confondus, dont l'un n'a pas de nom. Les deux bouts d'un diamètre sont la MÊME
direction : on raisonne donc modulo π, et l'on cherche la direction la plus
libre, non le point le plus libre. **Le seuil n'est pas un réglage mais une
mesure** : deux directions prises laissent deux vides qui font 180° à eux deux,
donc le plus grand en fait au moins 90 et son milieu est à 45° au moins de
chacune. Mesuré : **73°, là où l'ancienne règle donnait 17°.**

**LE TROISIÈME EST NÉ DE LA CORRECTION DU PREMIER**, et c'est un sabotage resté
vert qui l'a montré : une fois les lettres arrivées, « trace le diamètre [AB] »
avec A et B déjà posés sur le cercle les reliait et annonçait *Diamètre [AB]* —
**une corde sous un autre nom**. Un diamètre passe par le centre quoi qu'on ait
nommé : on refuse maintenant, et l'on dit pourquoi. Quand un bout tombe sur un
point qui existe, on prend CE point au lieu de lui coller un jumeau — demander
deux fois le même diamètre ne pose plus de quatrième point.

**ET LE « STOP ».** Mesuré sur le chemin vocal, avec une oreille de théâtre à la
place du micro que cette machine n'a pas : **« géomaster stop » arrêtait déjà le
film en plein milieu** — le mot-clé ouvre le passage et « stop » est une consigne
comme une autre derrière lui. Mais le mot **seul**, celui qu'on dit en regardant
la construction partir de travers, revenait *ignoré* : la fenêtre
d'enchaînement n'accepte que ce qui COMMENCE comme une consigne, et « stop » ne
commence rien. Or on ne redit pas le mot-clé quand on veut que ça s'arrête tout
de suite. Il est donc entendu dans **tous les états**, comme le mot-clé — et il
ne fait qu'une chose : arrêter. Il ne trace pas, il ne nomme pas, et quand rien
ne tourne il ne réveille même pas la pastille : un « stop » dit à un élève n'est
pas adressé à la machine.

**Sept sabotages, sept rouges**, et une sonde de plus — la seconde qui mesure
l'oreille sans micro.

---

### Une rosace deux fois trop grosse, et toute la place qu'elle mangeait

*« Non, ça ne va toujours pas : la rosace décale mes triangles, et quand je
recharge, tout se mélange. »* Puis, quelques minutes plus tard : *« Je n'ai pas
forcément envie que la rosace parte sur la page, il y avait de la place. »*
Quatre captures d'écran avec, et trois défauts dedans.

**LE PREMIER EST LE MIEN, ET IL DATE DE LA VEILLE.** Le rangement de secours
écrit le 27 — l'ancienne figure dans un coin, la neuve à côté — faisait
exactement ce qu'on lui demandait, et c'était insupportable à regarder : le
travail déjà fait saute d'un coin à l'autre pendant qu'on a les yeux ailleurs.
Il est parti. **Les figures d'avant ne bougent plus jamais**, et la sonde qui
mesurait le contraire mesure maintenant un décalage de (0 ; 0) sur les points
comme sur les vingt-sept états d'instruments.

**LE DEUXIÈME EXPLIQUE « IL Y AVAIT DE LA PLACE ».** Il y en avait, et c'est la
boîte des figures qui la mangeait : **une rosace de six pétales occupe
300 × 260 px à l'écran, et le logiciel en annonçait 600 × 560** — deux fois trop
dans chaque sens, parce que chacun des six arcs était compté comme son cercle
entier, lequel déborde de l'autre côté du centre. Le rangement cherchait une
place pour un bloc quatre fois trop gros, n'en trouvait aucune, et la séance
partait à la page suivante pour rien. On prend désormais les deux bouts de l'arc
et les quatre directions cardinales **qui sont dans le balayage** — un cercle
entier les contient toutes les quatre et retrouve sa boîte d'avant, au pixel. La
sonde, elle, ne calcule pas : elle **parcourt** l'arc en cent vingt pas. Deux
méthodes indépendantes pour une même question.

**ET DEUX AUTRES GRAINS DE SABLE, TROUVÉS EN MESURANT.** La spirale de recherche
avançait par pas de 90 px : la rosace se posait à 127 px de son voisin quand
l'écart demandé est de 70, l'ensemble faisait 882 px de large pour une fenêtre de
652, et il fallait reculer à 0,69 ; **à pas de 30 px, l'ensemble tient en 753 et
l'on recule à 0,76.** Plus troublant : un triangle de 160 px manquait sa place de
**trois pixels** — 227 px de libre à droite de son voisin pour 160 + 70 réclamés.
Le deuxième essai à 40 px d'écart, retiré la veille comme rouage mort, le fait
tenir ; il avait été mesuré mort dans une fenêtre de 1440 × 900, et **une grande
fenêtre ne sait rien dire des petites**. Un candidat qui débordait du bord de
quatre pixels est maintenant ramené dans le cadre au lieu d'être jeté.

**LE TROISIÈME EST LE « TOUT SE MÉLANGE ».** Mesuré : le centre de la rosace était
en (678 ; 174) à l'écran et revenait en **(408 ; 59)** après rechargement, posé
sur les triangles. L'ordre des choses en est la cause — le bâtisseur enregistre
l'état, **puis** le rangement déplace la figure : la dernière ligne de
l'historique, et la sauvegarde automatique qu'elle déclenche, parlaient d'un
instant révolu ; la sauvegarde n'était même pas synchronisée avec la page
courante. On réécrit cette dernière ligne plutôt que d'en ajouter une — une
consigne vaut une annulation, c'est une promesse mesurée ailleurs. Une sonde
**recharge vraiment la page**, répond « Confirmer » à l'invite de restauration et
compare les coordonnées une à une : sept points sur sept.

**ET LA PAGE NE TOURNE PLUS QU'AU PLANCHER DE LISIBILITÉ.** On recule tant que
tout se lit ; en dessous d'une demie — un segment de 3 cm en mesurerait moins
d'un et demi à l'écran —, la figure neuve part sur une feuille blanche plutôt que
de rapetisser le travail déjà fait. Mesuré en 1000 × 480 : le triangle passe au
zoom 1, la rosace aussi, le cercle de 5 cm fait reculer à 0,71 et tout reste sur
la même feuille ; c'est la **seconde** rosace qui ouvre la page 2, sans toucher à
l'échelle. Et l'on amène en vue **la page entière**, non la dernière figure : la
vue glissait de 200 px pour attraper la rosace et le triangle EFG sortait par la
gauche — une consigne de plus, une figure de moins à l'écran.

**Sur le banc des cinq séances et quatre fenêtres, la note passe de quarante-neuf
étapes sur cinquante-deux à CINQUANTE-DEUX SUR CINQUANTE-DEUX, et le total hors
écran de 727 px à ZÉRO.** Six sabotages, six rouges — et deux rouages de plus
sont repartis le soir même, sur des sabotages verts : un ramène-dans-le-cadre
devenu inutile depuis que la spirale avance par pas de 30, et une
synchronisation de la page à l'enregistrement, dont la mesure a montré qu'elle
ne servait à rien — un point déplacé à la main revient au même pixel avec ou
sans, la page courante voyageant déjà dans les données du document.

---

### Quand la feuille est pleine, on tourne la page

*« J'ai demandé les deux triangles puis après la rosace, ça a déplacé le canvas ;
je pense qu'il ne faut pas déplacer le canvas. »*

Mesuré sur cette séance exacte, avant de rien toucher. À 1440 × 900 et à
1920 × 1080, **rien ne bouge**. À 1200 × 700, la vue glisse de **(−322 ; −252)**.
À 1000 × 540, elle glisse de (166 ; 51) **et dézoome de 1 à 0,43**. Les figures,
elles, n'avaient pas bougé d'un pixel : les anciens points étaient au même
endroit, décalage (0 ; 0). C'était bien le regard qu'on promenait, et seulement
lorsque la figure neuve n'avait trouvé aucune place — le rangement retombait
alors sur la feuille entière, hors du champ, et il fallait bien aller la
chercher.

Une séance a des pages, et c'est la réponse : **plutôt que de promener le regard
sur une feuille pleine, on tourne la page.** La figure neuve part seule sur une
feuille blanche, en haut à gauche, et la vue ne bouge pas d'un pixel. Mesuré à
1200 × 700 : la rosace est sur la page 2, la page 1 a gardé ses quatorze objets,
**ni plus ni moins**, et la vue est restée à (0 ; 0), zoom inchangé. Sur le banc
des cinq séances et quatre fenêtres, la note passe de **quarante-neuf étapes sur
cinquante-deux à cinquante et une**, et le total hors écran de 727 px à **33**.

**Trois gardes, et deux autres sont repartis le soir même.** On ne tourne pas
pour une figure qui se voit déjà ; ni pour une figure qui **s'appuie sur ce qui
reste**, et ce sont deux sondes d'ailleurs qui l'ont imposé, chacune sur le piège
du yin-yang. *« Tracer le petit arc de cercle de centre M d'extrémités E et F »*
ne crée qu'un objet neuf, l'arc, dont le centre et les deux bouts sont des points
d'avant : parti seul sur une page blanche, il y arrivait **sans eux**. J'ai
d'abord cherché les liens dans les champs des objets neufs — et la sonde du
programme de construction a montré que cela ne suffisait pas : *« trace le
symétrique de A par rapport à O »* ne crée qu'un **point**, qui ne garde aucun
lien vers A ni vers O, et le programme, privé de A et de O, ne lisait plus qu'un
« Place le point A' ». La règle juste était déjà écrite ailleurs : l'écarteur ne
déplace une figure qu'après cinq conditions — aucune place demandée, aucun point
d'avant repris, trois points neufs au moins, un trait pour les relier, rien de
neuf collé à ce qui était là. Une figure qu'il n'aurait pas déplacée ne change
pas de page non plus, et l'examen des liens, devenu un second rouage pour le même
travail, est reparti avec. Et la figure doit tenir dans la fenêtre une fois
seule — à 1000 × 540, dont 892 × 429 utiles, une rosace fait
600 × 560 et ne tient nulle part à taille réelle : on recule à 0,43, et une page
de plus n'y changerait rien. Il y avait un troisième garde, « la page d'avant
doit porter quelque chose » : sabotage resté vert, et la mesure dit pourquoi —
sur une page vide, **aucun bâtisseur ne pose hors du champ**, les six consignes
essayées avec la vue reculée à (−1700 ; −1100) tombent toutes dans la fenêtre, et
« écris Bonjour » n'a pas de boîte du tout, ce qu'une autre ligne écarte déjà. Le
quatrième remettait la vue en place après avoir tourné : mesuré, `ajouterPage()`
n'y touche pas, (−150 ; −80) et zoom 0,9 la traversent inchangés.

**Et la sonde a dû apprendre les pages.** Elle cherchait la figure neuve *au bout
de la liste des objets* ; depuis qu'une feuille pleine l'envoie ailleurs, cette
liste est celle de la page neuve et l'indice d'avant ne veut plus rien dire —
deux rouges. Elle suit maintenant la page : deux figures de deux pages
différentes ne peuvent pas se chevaucher, et la promesse est la même.
**Sept sabotages, sept rouges.**

---

### Les pages se disent aussi

*« Il faudrait aussi que l'on puisse dire ajoute une page, va à la page deux,
montre les pages. »*

**J'ai failli écrire un second jeu de pages.** Le modèle était posé — liste,
page courante, compteur, panneau de vignettes — quand j'ai trouvé, en cherchant
où brancher la sauvegarde, que **tout existait déjà** : `this.pages`, la barre du
bas qui les compte, le panneau qui les range et les fusionne, et le lien de
partage qui les emporte toutes. Seize mille caractères retirés. Il ne manquait
que la parole, et c'est la parole seule qui a été ajoutée : ces phrases appellent
les mêmes `allerPage`, `ajouterPage`, `supprimerPage` et `ouvrirPanneauPages` que
les boutons. La sonde le vérifie en comparant ce que dit la phrase à ce
qu'affiche l'étiquette de la barre — si les deux divergeaient, il y aurait deux
jeux de pages.

Comprises : *ajoute une page*, *ajoute deux pages* (et elle en ajoute bien deux :
une commande à moitié obéie est pire qu'un refus), *va à la page deux*,
*montre-moi la page trois*, *page suivante*, *page précédente*, *va à la dernière
page*, *supprime la page*, *montre les pages*. Une page qui n'existe pas est
refusée en le disant, sans bouger. Ces phrases ne construisent rien : aucun
objet, rien dans l'historique, rien dans la liste des consignes — un énoncé
rejoué ne doit pas rajouter sept pages.

**Le mot « page » ne suffit pas à commander.** *Crée une page de garde* et *ouvre
une page web* portent le verbe ET le mot : sans la liste des tournures mises de
côté, la séance y gagnerait une feuille à chaque fois. C'est ce couple qui fait
rougir le sabotage — *écris page blanche*, lui, passe de lui-même, aucun verbe de
page ne s'y trouvant. Un dernier garde-fou, « à moins qu'un numéro ne soit
nommé », est reparti sur un sabotage vert : un numéro se dit toujours au
singulier, *la page deux*, que le pluriel écarte déjà. **Huit sabotages, huit
rouges.**

---

### Le yin-yang sortait entier, et faux

*« L'export TikZ pose encore problème, tout n'est pas exporté et visible comme
le ying yang. »*

Deux défauts, et le premier est le plus traître parce qu'il ne manque rien.

**Le dessin sortait COMPLET et pourtant faux.** Douze tracés pour douze objets,
aucun oubli — mais rendu, il montrait ses deux demi-cercles du **même côté** du
diamètre : deux bols, pas un yin-yang. La toile appelle
`ctx.arc(centre, rayon, début, fin, antihoraire)` et balaie en angle
**croissant**, en repassant par zéro s'il le faut : le demi-cercle du haut va de
180° à 0°, c'est-à-dire de 180° à 360°. L'export recopiait l'angle d'arrivée tel
quel, et TikZ lisait « de −180° à 0° » — l'autre chemin, par le bas. On écrit
maintenant le **balayage** modulo un tour, le tour entier gardant ses 360° sans
quoi un cercle écrit « de 0 à 2π » aurait un balayage nul et **disparaîtrait**.

**Et le bouton d'arrêt cassait l'export.** Le carré noir du lecteur relit la
figure depuis l'historique. Or un trait y est enregistré par l'**identifiant**
de ses deux bouts, et les quatre extrémités des deux médiatrices en pointillés
du yin-yang n'étaient dans la liste d'aucun objet : introuvables à la relecture.
Après l'arrêt, ces traits avaient des extrémités `undefined`, et l'export tombait
sur *« Cannot read properties of undefined »* — rien ne sortait du tout. Mesuré
sur les douze constructions magiques : le yin-yang était **le seul** à avoir des
extrémités hors liste. Elles y entrent maintenant, après leur trait pour ne pas
décaler les consignes d'étape, et invisibles comme avant. Un fichier enregistré
puis rouvert souffrait du même mal, silencieusement.

**On ne juge pas avec l'outil qu'on juge.** La sonde ne refait pas le calcul de
l'export : elle prend le **milieu du balayage écrit dans le fichier**, le ramène
en coordonnées d'écran et demande au logiciel lui-même — `isPointOnArc`, celle
qui sert aux intersections — si ce point est sur l'arc. Un arc pris à l'envers
répond non.

**Deux sabotages verts ont élargi la mesure, pas réduit le code.** La sonde ne
bâtissait que le yin-yang : « le sens est toujours horaire » et « le balayage
est la différence brute » passaient donc sans rougir. Mesuré sur les douze
constructions : **53 arcs, dont 13 cercles entiers et 5 antihoraires**. La sonde
les parcourt toutes, et exige d'avoir rencontré ces cas difficiles — sans quoi
elle se rendormirait au premier remaniement. Il restait un cas que **personne ne
construit** : un arc horaire qui repasse par zéro. La sonde le fabrique
elle-même, avec le `CompassArc` du logiciel et des angles que rien n'interdit,
dans les quatre combinaisons. **Six sabotages, six rouges.**

Suite complète : **189 sondes vertes sur 193 en 942 s** — les quatre rouges sont
toujours les sondes vocales, que ce conteneur ne peut plus faire tourner faute
de périphérique audio, et qui rougissent à l'identique sur la version poussée.

---

### Quand plus rien ne tient à l'écran, on pousse ce qui était là

*« J'ai demandé de tracer un triangle ABC puis de montrer comment on trace un
triangle équilatéral. Le logiciel avait un peu de place pour le tracer ailleurs,
il faut vraiment optimiser l'espace libre pour la figure à venir. »*

La séance a été rejouée dans la fenêtre exacte — 1000 × 480, dont 892 × 429
utiles. Le triangle ABC fait 150 × 176 et il est resté **au milieu**, de
x = 371 à x = 521. La démonstration qui suit fait 480 × 320. À sa droite, il
faudrait commencer à 591 et finir à 1071, pour 892 de large. À sa gauche, il
reste 301 px pour une figure qui en fait 480. Au-dessus, 28 px pour 320. En
dessous, il en faudrait 665 pour 429. **Aucune place ne convient**, et le
rangement prenait alors la première place libre venue sur la feuille entière,
hors du champ ; l'amenée en vue faisait ensuite glisser l'écran sur la figure
neuve, et le triangle sortait par le haut — 168 px dehors, mesurés.

Et pourtant la phrase *« il y avait de la place »* est exacte : 150 + 70 + 480
font 700 pour 892 disponibles. Ce qui manquait n'était pas de l'espace, c'était
le droit de **pousser ce qui était là**. Un professeur qui manque de tableau ne
dessine pas par-dessus : il glisse la première figure dans un coin. Le rangement
le fait maintenant, et seulement quand la fenêtre n'offre plus **aucune** place :
l'ancien dans le coin, le neuf à côté — côte à côte d'abord, l'un sous l'autre
ensuite. Mesuré sur la séance de la plainte : **700 × 320, rien dehors**. Sur le
banc des cinq séances et quatre tailles de fenêtre : **quarante-neuf étapes sur
cinquante-deux où tout reste visible, au lieu de quarante-sept**, et le total
hors écran tombe de **1289 px à 727**. Les trois étapes qui résistent sont
vraiment trop pleines — l'une est une figure seule de 450 × 450 dans une fenêtre
haute de 429.

**Deux hypothèses ont été écartées par la mesure, et l'une était la mienne à
réfuter.** *« Je pense que le fait qu'il y ait des droites, ça trompe
l'espace. »* Non : la boîte d'une droite est **nulle** pour le rangement, elle
ne compte ni comme obstacle ni dans l'encombrement total, et la scène mesure
190 × 216 avec ou sans médiatrice. Les animations d'instruments n'ont pas de
boîte non plus, donc l'équerre de la capture ne remplit rien. La sonde vérifie
ces deux faits, pour qu'ils restent vrais.

**Deux rouages ajoutés en chemin sont repartis le soir même, chacun sur un
sabotage resté vert.** Le premier retenait, parmi les places libres, la première
d'où l'ENSEMBLE tenait encore dans la fenêtre, au lieu de la première tout
court : mesuré, quarante-neuf étapes sur cinquante-deux et 727 px dans les deux
cas, aux mêmes pixels — quand la fenêtre a une place, elle est bonne, et quand
elle n'en a aucune, c'est le rangement qui parle. Le second refusait un
rangement qui aurait jeté un point hors de la feuille ; je ne suis parvenu à
l'exercer **nulle part**, ni sur le banc, ni dans une feuille montée exprès avec
un point au loin et six repères invisibles — et la géométrie le rend inutile,
puisqu'on amène le coin de l'ancien en (24 ; 24) dans la fenêtre, donc tous ses
points avec. On ne garde pas un rouage qui ne tourne rien.

**Et la sonde a dû changer de moment, pas de promesse.** Elle relevait la boîte
de chaque figure **à sa création** et comparait les suivantes à ces boîtes.
Depuis qu'une figure déjà posée peut être poussée, une boîte d'alors ne dit plus
où la figure est : trois rouges, tous des chevauchements avec des fantômes. Elle
relit désormais les boîtes au moment de comparer. La promesse est la même — deux
figures ne se posent pas l'une sur l'autre, mesuré objet par objet.

Une mesure a été écrite vide avant d'être juste : elle exigeait que les
instruments de la figure poussée suivent son décalage, mais le scénario choisi
ne déclenchait aucun rangement, les deux décalages valaient « 0,0 » et tout
passait au vert sans rien prouver. Elle exige maintenant un décalage **réel** —
mesuré (−182 ; −84) pour trois points et vingt-deux états d'outil, au même
pixel. **Sept sabotages, sept rouges.**

**Et la suite complète s'est arrêtée à 189 sur 193, pour une raison qui n'est
pas la nôtre.** Les quatre rouges sont les quatre sondes vocales, et elles
rougissent **à l'identique sur la version déjà poussée**, celle qui passait à
193 le matin même : le conteneur a perdu son périphérique audio. Mesuré au ras
du navigateur — une reconnaissance démarrée rend `start`, puis
`erreur: audio-capture`, puis `end`, en moins d'une seconde ; il n'y a plus ni
`/dev/snd` ni serveur de son, et aucun des quatre jeux de drapeaux essayés ne le
rend (micro de synthèse, service audio en processus, fichier de capture, carte
ALSA muette). GéoMaster, lui, se comporte comme il doit : après sept relances en
moins d'une seconde il abandonne et affiche *« la reconnaissance ne tient
pas »*. Les 189 autres sondes sont vertes, le rangement compris.

---

### Le fichier TikZ commence maintenant par le dessin

*« Je l'ai testé sur plein de sites, ça ne fonctionne pas. »* Puis, sur le
fichier corrigé : *« mais ce n'est pas lu non plus. »*

La coupe des droites n'était donc qu'une moitié du défaut. J'ai installé le
moteur même de ces pages — TikZJax, un TeX réduit compilé en WebAssembly — et
j'y ai passé le fichier : **il rend ses dix-sept tracés sur dix-sept**. Le code
est bon. Ce qui ne passe pas, c'est ce qu'il y a AUTOUR.

**Ces pages ne compilent pas un document.** Elles prennent un `tikzpicture` et
le posent dans un préambule figé, auquel on ne peut rien ajouter. Tout ce que
nous écrivions avant `\begin{tikzpicture}` — l'en-tête, l'avertissement de
taille, les `\definecolor` — n'avait aucune chance d'y arriver.

J'ai vérifié dans les deux moteurs que commentaires et `\definecolor` placés à
l'INTÉRIEUR du dessin fonctionnent : la couleur ressort bien dans le SVG rendu
(`#f90`), et pdflatex les accepte tout autant. Le fichier commence donc
maintenant par `\begin{tikzpicture}` et finit par `\end{tikzpicture}`, sans un
mot au-dehors.

Une ligne vide dans un dessin est une fin de paragraphe, et LaTeX s'en
étrangle : il n'y en a aucune, et la sonde y veille.

J'ai aussi écarté une fausse piste, mesurée : TeX annonce « 2 pages » pour
*tout* dessin, même un trait seul. Ce n'était pas la cause.

Trois sabotages, trois rouges.

---

### L'export TikZ rendait une figure de quarante centimètres

*« L'export TikZ fonctionne mal, je l'ai testé sur plein de sites, ça ne
fonctionne pas. »*

Le fichier joint compilait. C'est précisément ce qui avait endormi la sonde :
elle vérifiait que `pdflatex` l'acceptait, et il l'acceptait. **Compiler n'est
pas tenir sur une page.**

J'ai installé LaTeX pour de bon et monté un banc : l'application fabrique un
triangle, ses trois médiatrices, son cercle circonscrit et une rosace ; on en
tire le TikZ, on le range dans une `\sbox` et on demande ses dimensions à TeX.
**La figure tient dans 12 cm sur 10. Le dessin rendu mesurait 41,7 cm sur
39,2.** Le triangle n'était plus qu'un timbre dans un coin, le reste hors page.

**Chaque droite était prolongée d'une diagonale entière** de part et d'autre du
segment qui la définit. À l'écran, la fenêtre coupe et on ne voit rien de ce
débordement ; LaTeX, lui, dessine tout, et la boîte grandit d'autant. Une
médiatrice se définit par deux points rapprochés : son trait partait à vingt
centimètres.

On coupe maintenant au cadre de la figure — ce que la fenêtre fait à l'écran —
par un Liang-Barsky de huit lignes. Le trait sort franchement du dernier point,
d'une marge, et s'arrête là. Une droite reste une droite : elle traverse la
figure de bord à bord. **17,8 cm sur 8,9**, et le dessin est juste.

**Un sabotage a révélé un défaut que je n'avais pas vu.** En forçant le couteau
à refuser toute coupe, deux coordonnées restaient au large : mon repli dessinait
les deux points de `getLineCoords`, que l'application a déjà poussés aux bords
de la TOILE. Un repli qui ramène le mal qu'on corrige n'est pas un repli. Une
droite qui ne traverse pas le cadre n'est nulle part dans la figure : on ne la
rend pas, et on l'écrit en commentaire.

Reste le cas d'une figure vraiment large — c'est ce qui arrive dès qu'on écarte
deux constructions pour qu'elles ne se chevauchent pas. LaTeX ne prévient pas,
il laisse filer dans la marge. Le fichier le dit maintenant lui-même, avec ses
centimètres et la ligne qui le ramène.

Sept sabotages, sept rouges.

---

### Le rapport d'écoute rentre dans l'application, et par une porte fermée

*« Tu peux le commiter dans le main, plus la peine de le mettre dans essai-voix,
juste n'affiche le rapport d'écoute que dans un `?debug=1`. »*

Deux gestes en un. La voix quitte sa page d'essai pour la vraie application —
`main` avait **trois mille cent seize lignes de retard** sur la branche vocale —
et le rapport, lui, ne sort plus que si on l'appelle.

**Il avait été écrit pour une page où l'on vient exprès mesurer.** Dans une
classe, il n'a rien à y faire : un bouton de plus dans une barre qui déborde
déjà, et un carnet qui se remplit tout seul de phrases qu'on ne relira pas. La
porte est donc fermée **avant tout** — ni bouton posé, ni crochet sur la dictée,
ni lecture du carnet. Un rapport qu'on n'ouvre pas ne doit rien coûter, pas même
une ligne de journal.

**Le premier morceau retiré en intégrant fut un détournement.** La page d'essai
écrivait ses sauvegardes dans un tiroir à part, `geoMaster_backup_essai_voix`,
parce que le navigateur range par domaine et qu'une séance d'essai effaçait en
silence la figure laissée en cours dans la vraie page. Ici, on EST la vraie
page : garder ce détournement aurait fait perdre la figure à chaque
rechargement. Il est parti, et la sonde le vérifie des deux côtés de la porte.

**« Caché » ne veut pas dire « absent ».** Mon premier jet laissait le bouton et
le panneau dans le balisage, avec l'attribut `hidden`, et seul le script les
révélait. La suite a rendu 191 sur 193 : le bouton porte la classe `top-btn` et
le panneau quatre boutons de plus, si bien que la sonde du repère comptait
vingt-cinq commandes au lieu de vingt-quatre, et celle du mode tableau
soixante-trois cibles dont une de 34 px là où elle en exige 44. Un rapport qu'on
n'ouvre pas ne doit rien coûter, pas même une ligne de document : il se bâtit
maintenant sous la porte, et seulement là.

**La sonde mesure les deux côtés, et c'est le premier qui compte.** Qu'un bouton
apparaisse avec la clé ne prouve rien s'il écrit quand même sans elle. Elle
ouvre donc la page nue, dicte une phrase, regarde le carnet — zéro ligne — puis
la même page avec la clé et exige l'inverse. Elle exige aussi que la dictée
trace pareil des deux côtés : le rapport écoute, il ne décide de rien.

Cinq sabotages, cinq rouges.

---

### Le tiroir des consignes, et le bouton qui n'avait jamais dit son état

*« Je trouve tout utile, peut-être juste regrouper tout ce qui est consigne »*,
puis, le lendemain : *« mais sans le micro »*.

« Tout est utile » est une mesure, pas une hésitation. On ne retire donc rien :
trois boutons qui parlent de la même chose — écrire une consigne, l'afficher,
dérouler le scénario — tiennent sous un seul. Le micro reste dehors, à portée
d'un clic, parce que c'est l'outil du moment et que le mettre à deux clics se
paierait chaque séance.

**Aucun mécanisme nouveau.** La barre a déjà un tiroir, `.header-dropdown`,
celui du menu Fichier et des constructions magiques : en inventer un second
aurait été une façon élégante d'alourdir ce qu'on voulait alléger.

**Et la porte du tiroir est une vraie commande** — c'est une sonde qui l'a
imposé. Mon premier jet ajoutait un bouton muet « Consignes » qui ne faisait
qu'ouvrir, et rangeait les trois dessous. `probe-consigne-eclair.js` a rougi,
avec une phrase écrite exprès des mois plus tôt : *« le bouton doit être
atteignable SANS passer par la grille des commandes, il est en tête de bande,
comme la loupe »*. On ne casse pas une promesse mesurée pour ranger. C'est donc
« Écrire une consigne » lui-même qui ouvre le tiroir au survol et qui écrit
toujours une consigne au clic. La barre y gagne deux fois : le geste le plus
fréquent garde son clic unique, et il n'y a **pas un bouton de plus** dans le
document — vingt-quatre comme avant, vingt-deux seulement dans la rangée.

**Et la grille du téléphone a dû apprendre à déplier.** Une autre sonde promet
que *« toute commande est à un appui »* : cette grille existe parce que, sur un
téléphone, les consignes étaient hors de la bande et qu'on ne pouvait pas les
ouvrir du tout. Sa règle écartait le contenu des menus et gardait leur
déclencheur — bon pour le menu Fichier et ses quinze entrées, ruineux pour un
tiroir de deux boutons. Le balisage le dit maintenant lui-même,
`data-grille="membres"`, plutôt qu'un seuil deviné sur le nombre d'entrées.

**Au passage, une panne que personne n'avait vue.** Une cellule de cette grille
faisait `src.click()`. Or un déclencheur de menu s'ouvre au SURVOL, et un doigt
ne survole rien ; pire, quand il s'ouvrait, **le même clic** remontait au
document, qui referme tout menu dont la cible est hors d'un déroulant — il
s'ouvrait et se refermait dans le même geste. « Fichier » et « Constructions
magiques » étaient morts dans cette grille depuis toujours. Nul ne s'en
plaignait : personne n'allait les chercher là.

**La pastille n'est pas un ornement.** Un tiroir fermé doit dire ce qu'il cache
d'allumé, sinon l'on troque de l'encombrement contre de l'incertitude —
*« on ne sait pas si c'est activé »* est un reproche déjà entendu, à propos des
aimants. Elle tient en une règle de style, sans une ligne de script :
`:has(.active)`.

**Et c'est en voulant lire cet état qu'on a trouvé la panne.**
`toggleInstructions` cherche son bouton par `button[title="Afficher/Masquer les
Consignes"]`. Le bouton ne porte pas d'attribut `title` : il a un `aria-label`
et une infobulle maison. Le sélecteur ne trouvait rien, la classe n'était
jamais posée, et **rien dans la barre n'avait jamais dit si le panneau des
consignes était ouvert** — depuis toujours. Le code avait l'air de s'en
occuper, et c'est ce qui rend ce genre de panne durable : on ne cherche pas ce
qu'on croit déjà fait. Il a fallu vouloir replier le bouton pour avoir besoin
de son état, et découvrir qu'il n'en avait pas.

**Un sabotage resté vert a corrigé la sonde.** Je rendais un membre invisible
par `display:none` et la sonde ne bronchait pas : elle comptait les boutons
PRÉSENTS dans le document. Or c'est le pire des deux mondes — une ligne du
tiroir qui ne mène nulle part, et une commande que plus rien n'atteint. Elle
compte maintenant ceux qu'on VOIT, le tiroir ouvert.

**Ce que ce repli ne fait pas**, et il faut l'écrire : à 1000 px, la largeur
d'un vidéoprojecteur, la barre **déborde encore**. Elle en débordait de 112 px ;
deux commandes rangées en ont rendu 78, pas 112. Le `•••` reste donc à cette
taille, et avec lui la grille — qui, elle, marche mieux qu'avant. Replier
l'affichage — tableau, projection, plein écran — suffirait à la faire tenir,
mais personne ne l'a demandé.

---

### La sonde accusait un code qui n'avait pas bougé

La suite complète a rendu **192 vertes sur 193**, et la rouge était
`probe-designation.js`, sur un témoin qui n'a rien à voir avec le travail du
jour : *« le vrai Q n'a pas bougé d'un millimètre »*. Q avait bougé de 2,79 cm.

Rien dans la grammaire n'avait changé. Ce qui avait changé, c'est que la vue se
met maintenant à glisser pour ramener une figure sous les yeux — et le placement
d'une figure dépend de la fenêtre depuis la veille. Or le banc de cette sonde
vide `entities` entre deux essais et **garde la fenêtre**. Le second essai ne
bâtissait donc plus la même figure que le premier, et la sonde comparait deux
choses différentes en croyant comparer deux fois la même.

Mesuré des deux façons, parce qu'une hypothèse n'est pas une mesure : vue
conservée, Q passe de 15,29 à 18,08 ; vue remise à plat, Q reste à 15,29 au
centième. Les sept remises à zéro du fichier remettent maintenant `view.x`,
`view.y` et `zoom` avec le reste.

**Ce n'est pas corriger une sonde en la tuant.** Elle mesure toujours exactement
ce qu'elle mesurait ; on lui rend simplement un banc qui repart du même état à
chaque essai, ce qu'elle croyait déjà faire. La leçon est pour les autres :
chaque fois qu'un état nouveau devient observable, les bancs qui l'ignoraient
cessent d'être reproductibles — et ils le disent en accusant le code.

---

### « Les points C et D sont mal placés en terme de label »

Un rectangle ABCD, et quatre lettres posées droit au-dessus de leur croix. En
haut, c'est dehors : A et B tombaient juste, **par accident**. En bas, c'est
dedans : C et D se posaient DANS la figure, sur leurs propres marques d'angle
droit.

Le logiciel savait pourtant faire. `computeBestLabelAngle` sort la lettre par le
coin, et le croquis l'appelle depuis la veille — *« quand tu places les lettres
sur un rectangle, utilise le placement magique qui fait que la lettre est bien
placée »*. Mais le chemin des **consignes** ne l'appelait nulle part. Mesuré sur
sept figures dictées : les trente et une lettres restées à −90°, et chaque
figure en avait au moins une dans son ventre — C et D pour le rectangle et le
carré, D pour le losange et le parallélogramme, C, D et E pour l'hexagone, A et
B pour le trapèze.

**La sonde ne demande pas l'angle, elle regarde où tombe la lettre.** Juger par
`computeBestLabelAngle` reviendrait à demander au code s'il est d'accord avec
lui-même. Elle calcule donc la BOÎTE de la lettre — largeur mesurée au pinceau,
hauteur à la taille de police — et teste ses quatre coins et son centre contre
l'intérieur du polygone, par la règle du nombre de croisements, écrite dans la
sonde.

**Le premier correctif ne tenait qu'à l'écran.** Les lettres sortaient bien, et
revenaient toutes dans le ventre au premier appui sur ■ : `stopAnimation`
recharge le dernier état de l'historique, enregistré AVANT le rangement. Une
ligne de plus — réécrire cet état, comme le rangement des figures le fait déjà —
et les sept figures tiennent sur les trois chemins : à l'écran, après un arrêt
d'animation, après annuler puis refaire.

**Et un sabotage resté vert a fait retirer du code.** J'avais ajouté une garde :
ne ranger que les lettres restées à l'angle par défaut, pour laisser à un
bâtisseur le droit de placer la sienne. Le sabotage ne rougissait pas, et la
mesure dit pourquoi — sur vingt-trois consignes et soixante-quinze points
nommés, **aucun bâtisseur ne choisit d'angle**. La garde ne protégeait rien, et
elle aurait empêché de corriger un angle mal posé. Elle est partie, avec le
chiffre, pour qu'on sache quoi remettre si un bâtisseur s'y met un jour.

---

### « Il dézoome très fort » — et ce n'étaient pas les droites

*« Le problème quand on dessine des droites, c'est que quand je demande de
tracer une autre rosace, il dézoome très fort. »*

C'était vrai, et c'était moi : le matin même, j'avais appris au logiciel à
ramener sous les yeux une figure posée hors du champ, et je l'avais fait avec
l'outil le plus fort — recadrer sur TOUTE la scène. Rejouée telle quelle, la
séance du rapport — rectangle, rosace, (AB), (BC), rosace — tombait à **0,71**
sur la dernière consigne. Et le défaut s'aggrave tout seul : chaque figure qui
ne tient pas recadre sur une scène plus large que la précédente, donc rapetisse
encore.

**Les droites n'y sont pour rien, et c'est la mesure qui le dit.** La rosace
tombe au même pixel sans elles, et la boîte d'une droite, vue par le rangement,
est celle de ses deux points — pas celle de la feuille. La plainte visait le bon
symptôme et la mauvaise cause ; c'est une chose qu'il faut écrire, parce que la
tentation était grande d'aller corriger les droites et de déclarer l'affaire
close. La séance de la sonde garde donc ses deux droites, pour rester celle de
la vraie séance.

Changer l'échelle est la réponse forte ; la réponse juste est la plus petite. On
fait glisser la vue du **minimum** qui ramène la figure neuve dans le champ, à
zoom constant, et l'on ne rapetisse que si la figure, à elle seule, est plus
grande que la fenêtre. Mesuré sur sept consignes d'affilée : **zoom 1 du début à
la fin, et chaque figure visible**.

---

### La figure était à sa place, c'est la fenêtre qui ne l'était pas

*« Et quand on recharge, la rosace n'est plus à la place d'avant. »*

Elle y était. Le fichier enregistre ses coordonnées au pixel près, et la sonde
le vérifie : les six sommets reviennent exactement où ils étaient. Ce qui
n'était pas enregistré, c'est la **fenêtre**. Le fichier portait le titre, la
figure, l'énoncé, les chapitres et le fond — et aucun des trois nombres de la
vue.

Une feuille de 3000 × 2000 regardée par un hublot de 1332 × 849 n'a aucune
raison de rouvrir sur le même coin. On rouvrait au cadrage d'usine, et la rosace
posée en bas à droite n'était tout simplement plus dans le hublot. Trois nombres
suffisent : `x`, `y`, `zoom`, dans le fichier du disque comme dans la sauvegarde
automatique, et une seule porte pour les relire. Un fichier d'avant n'en porte
pas, et le chargement le laisse alors tranquille — un fichier abîmé aussi.

**Un sabotage resté vert a corrigé la sonde, pas le code.** Elle fabriquait son
paquet elle-même pour simuler le tour du disque : retirer la vue de `saveFile`
ne la faisait donc pas rougir, puisqu'elle mesurait sa propre idée du fichier.
Elle appelle maintenant la vraie porte, attrape le Blob au vol et relit son
texte — et fait de même avec la sauvegarde automatique, qui est l'autre porte.

---

### « Les outils de géométrie étaient au centre »

*« Il y a eu un gros bug, les figures sont sorties du canevas visible alors que
les outils de géométrie étaient au centre. »* — avec, joint, le fichier de la
séance.

Ce fichier dit le défaut chiffre pour chiffre, et il vaut mieux qu'une capture :

```
ToolAnimation règle   x 633,8  y 596,2      ← l'outil
Segment [AB]                   y 1103,6    ← le trait qu'il est censé tracer
CompassArc centre A  (818,5 ; 1103,6)       ← l'arc
```

La veille, on avait appris au logiciel à **ranger une figure après coup**, pour
qu'elle ne se pose pas sur une autre. Ce rangement déplace les **points** — et
c'était, croyais-je, suffisant : un segment, un arc, un angle, un polygone ne
portent pas de coordonnées, ils suivent leurs points. Une **animation d'outil**,
si. Elle garde dans `startState` et `endState` l'endroit exact où la règle se
pose et où le compas tourne, en absolu. La figure partait se ranger, les outils
restaient où elle avait été **bâtie**.

Séance rejouée à trois tailles de fenêtre, et le compte est pire que la plainte :
**trente-sept animations sur quarante-huit égarées** pour un triangle et ses
médiatrices — y compris à 2000 × 1270, où la figure, elle, restait bien visible.
Le défaut ne se voyait que quand il déplaçait aussi la figure ; il était là tout
le temps.

**La sonde ne demande pas « l'outil est-il près de la figure ».** Ce serait un
seuil inventé, et un seuil est une mesure, pas un réglage. Elle bâtit la même
figure deux fois — une fois rangement débranché, une fois branché — et exige que
l'écart entre chaque outil et le premier point de la figure **ne change pas d'un
centième de pixel**. C'est vrai ou c'est faux ; il n'y a rien à régler.

**Et ce critère a mordu sur ma propre correction.** Première version : six
animations de règle sur trente-sept restaient fausses. Elles passent le **même
objet** pour leur début et pour leur fin — `new ToolAnimation('trace', rStart,
rStart)` — et ma boucle les décalait donc **deux fois** : 369 px au lieu de 185.
La règle finissait deux fois plus loin que son trait : le défaut qu'on venait de
corriger, retourné. Un `Set` règle ça en une ligne. Trois figures mesurées
ensuite — triangle et médiatrices, carré montré, hexagone aux instruments —
soixante-cinq animations situées, **zéro mal placée**.

---

### Une figure qu'on ne voit pas est une consigne exécutée dans le noir

Le même fichier posait une seconde question, et la plainte la nommait en
premier : **les figures sortaient de la fenêtre**. La veille, pourtant, on avait
appris au rangement que *« la fenêtre a ses propres bords, qui ne sont pas ceux
de la feuille »*, et la sonde le mesurait. Séance rejouée : à 1000 × 635 comme à
1440 × 900, la deuxième et la troisième figure sont **hors de vue**.

Et le rangement ne fautait pas. Mesuré : un cercle de 5 cm occupe 500 × 500, un
triangle avec ses trois médiatrices 540 × 544. Dans une fenêtre utile de
1332 × 849, il n'existe **aucun** emplacement où les deux tiennent côte à côte —
il faudrait 500 + 70 + 540 = 1110 px de large, ce qui passe, mais pas à partir de
l'endroit où le cercle est déjà posé. Le rangement cherchait, ne trouvait pas,
et retombait sur la feuille : exactement ce qu'on lui avait demandé de faire,
parce qu'une figure hors de vue reste préférable à une figure posée sur une
autre.

Le vrai manque était ailleurs : **personne ne ramenait la figure sous les yeux.**
Le logiciel savait déjà le faire — `cadrerSurFigure`, écrit pour les énoncés,
avec un commentaire qui dit la bonne règle : *« on ne déplace pas la vue de
quelqu'un qui travaillait déjà »*. Cette règle reste juste, et elle ne
s'applique pas ici : une figure qu'on ne voit pas n'est pas une vue qu'on
préserve. On recadre donc, **et seulement quand la figure neuve sort du champ**.

Cette condition n'est pas une précaution de style, elle est mesurée : le
sabotage qui recadre sans condition fait rougir *« trace un triangle en bas à
droite »* — on demande un coin, on reçoit un recadrage qui l'annule. Cinq
consignes d'affilée, trois tailles de fenêtre : **toutes les figures visibles**,
aucune erreur.

---

### Le cube était à 7 px du rectangle, et à 82 px de la rosace

En ajoutant le recadrage, la sonde a déclaré un cube posé sur la rosace. Réflexe
du dépôt : on mesure avant de croire.

Le cube occupe x 658 → 929. Le **rectangle** de la rosace commence à x 936 : sept
pixels. Mais l'arc de rosace le plus proche, lui, est à **82 px**. Une rosace est
une fleur d'arcs ; son rectangle englobe surtout du vide, et deux figures qui ne
se touchent nulle part étaient comptées l'une sur l'autre.

Le rangement, lui, avait toujours raisonné **objet par objet** — c'est écrit dans
son commentaire, et c'est bien ce que « posées l'une sur l'autre » veut dire. La
sonde comparait des rectangles. **C'était donc un critère trop gros d'un cran**,
et il n'avait passé jusque-là que par chance de placement : le recadrage a
déplacé la recherche de quelques dizaines de pixels, et la chance a tourné.
*Parfois la sonde, en se défendant, accuse le code ; parfois elle s'accuse
elle-même.*

Elle compare désormais au même grain, avec sa propre mesure. Résultat : chaque
figure garde **de 81 à 115 px** de tout objet des figures précédentes, et le
seuil de 40 px garde toute sa marge de manœuvre. Ce n'est pas la sonde qu'on
tue — le sabotage qui ramène l'écart entre figures de 70 à 2 px la fait rougir en
trois lignes, et celui qui débranche le rangement en cinq.

---

### « Montre comment on trace un carré » n'est pas une demande de carré

*« Ce qui serait cool et classe, c'est que si je dis GéoMaster montre comment on
trace un carré ou un triangle et ses médiatrices, il l'interprète comme le fait
d'utiliser les outils de géométrie. » — « Et donc les formulations
similaires. » — « As-tu fait TOUTES les formulations ? »*

L'idée est juste, et elle est plus fine qu'elle n'en a l'air. **On ne demande
pas à voir un carré : on demande à voir comment on le trace.** La figure finie
ne répond pas à la question. La règle et le compas, si.

**Et cette entrée commence par une erreur de ma part, parce qu'elle est la
leçon du jour.** J'ai mesuré douze formulations, vu qu'aucune ne déclenchait
l'annonce des instruments, et écrit une seconde reconnaissance dans la couche de
dictée. Elle marchait : trente formulations sur trente, douze sabotages, douze
rouges, suite complète verte, commit, publication. Tout était vrai sauf
l'essentiel.

En allant ajouter ces tournures au catalogue, j'y ai trouvé un groupe nommé
**« Montrer la méthode »**, quatorze phrases, antérieur de plusieurs semaines.
Le logiciel savait déjà faire : `cslDemandeDeMethode` lit une demande de
méthode, force les instruments, et autorise même les bâtisseurs à poser leur
propre exemple quand la phrase n'en nomme aucun. J'avais regardé le drapeau que
produisait la dictée, pas ce que le moteur faisait de la phrase ensuite, et j'en
avais conclu « ça ne marche pas ».

La mesure, enfin faite correctement — les trente formulations rejouées contre la
version d'avant — a dit : **vingt des trente passaient déjà.** J'avais ajouté un
mécanisme entier pour dix phrases, et deux listes de tournures à tenir d'accord,
dans un dépôt dont la moitié des pages raconte ce que coûtent deux listes. Le
second mécanisme a été retiré. Ce qui reste est l'élargissement du premier, et
une ligne dans `consigneDictee` qui pose la question à **la même fonction** —
une mesure, consultée deux fois, jamais deux règles.

*« Je ne reproduis pas » n'est pas une conclusion ; « ça ne marche pas » non
plus, tant qu'on n'a pas regardé où ça marche déjà.*

**« Toutes les formulations » est une mesure, pas une impression.** Cent
vingt-sept façons de demander une démonstration, dites à voix haute, écrites
sans accents ni tirets comme la dictée les rend. Premier passage : **cent**.

Ce qui manquait ne manquait pas par exotisme. **La dictée n'apporte ni tirets ni
apostrophes** : « est-ce que » arrive en « est ce que », « d'un carré » en « d un
carré », « s'y prend » en « s y prend », « j'aimerais » en « j aimerais ». La
règle, écrite pour du français tapé au clavier, exigeait les signes que la bouche
ne prononce pas. S'y ajoutaient le vouvoiement (« pouvez-vous me montrer »), la
politesse (« montre-moi STP comment »), le « fais voir » qu'on dit cent fois par
jour devant une classe, « apprends-moi à », et deux familles entières :

- **« comment » rejeté au milieu ou à la fin.** À l'écrit on demande « comment
  trace-t-on un carré » ; à l'oral on dit « on fait comment pour tracer un
  carré », ou « un carré, ça se trace comment ». Trois réécritures remettent ces
  phrases dans la tournure que la règle sait déjà lire — plutôt qu'une seconde
  règle à côté, cette fois.
- **la demande mise en suffixe.** « Trace un carré ÉTAPE PAR ÉTAPE » est une
  consigne ordinaire suivie d'une demande de méthode. Rien devant ne l'annonce,
  et la règle, qui ne lit que les débuts, passait à côté.

Au deuxième passage : **cent vingt-cinq sur cent vingt-sept**. Les deux qui
restent ne sont pas des manques. « Refais la construction du carré » rejoue
l'animation — c'est une autre commande, et sa réponse est juste. « Montre-moi la
construction étape par étape » ne nomme aucune figure : le refus est la bonne
réponse.

**Ce qui demandait de la prudence, c'est le mot « montre ».** Il est déjà un mot
de commande : « montre en plein écran », « montre toutes les longueurs »,
« montre la correction ». Une annonce qui se déclencherait sur lui les
emporterait toutes. Ce qui déclenche n'est donc pas le verbe, c'est la suite :
« comment », « la construction de », « apprends-moi à ». Vingt-quatre commandes
ordinaires ont été repassées : aucune ne bascule.

**Et le critère de la sonde était faux, lui aussi.** Je comptais les arcs de
compas : avec des arcs, la construction se montre ; sans, elle ne se montre pas.
**Deux droites parallèles se tracent à l'équerre.** Zéro arc, et pourtant treize
objets au lieu de cinq — la construction se déroulait bel et bien, et mon
critère la déclarait ratée. Le bon témoin n'est pas le compas, c'est la
comparaison : la même consigne, sans la question, ne pose que la figure finie.

Trois défauts de français parlé sont sortis en route, et ils ne venaient pas de
ce chantier :

- « comment on **fait pour** tracer un carré » donnait la consigne « Trace FAIT
  POUR tracer un carré ». Le dépouillement connaissait « fait-on pour », avec le
  tiret de l'écrit ; pas la tournure parlée. La figure sortait juste — c'est la
  barre qui affichait une phrase que personne n'avait dite.
- « trace **deux** droites parallèles », dicté, ressort en « trace **2** droites
  parallèles », et la règle qui reconnaît cette figure ne connaissait que la
  lettre. Elle répondait « à quelle droite ? » à qui n'en avait nommé aucune.
  Défaut présent depuis toujours, indépendant de la démonstration.
- « comment on place le milieu d'un segment ? » était refusée **par la dictée
  elle-même** — « le milieu de quel segment ? » — alors que le moteur sait
  répondre à cette question-là et pose l'exemple lui-même. On exigeait un
  segment nommé de qui demandait justement comment on s'y prend.

Quinze sabotages sur cette sonde, quinze rouges ; la suite complète passe à
**193 sondes vertes en 917 s**.

---

### « Trace un point M sur le cercle » traçait un cercle

Dans le rapport d'écoute du 24 décembre, deux lignes se suivent :

> ✗ « traces moi un point m sur le cercle » → *Quel rayon ? Écrivez « … passant
> par B », « … de rayon 3 cm »…*
> ✓ « place moi un point m sur le cercle » → *D sur le cercle de centre O*

Deux phrases qui veulent la même chose, deux réponses. En cherchant, j'ai trouvé
pire que le refus : **« Trace un point M sur le cercle » répondait « Cercle de
centre A » et traçait un cercle de plus.** Un point demandé, un cercle reçu,
annoncé comme une réussite.

C'est le fil de tout ce journal : le refus se voit, la fausse réussite
s'installe dans la figure. L'élève ne saura pas qu'on ne l'a pas écouté ; il
verra un cercle et croira s'être trompé.

Mesuré sur les verbes qu'on emploie pour poser un point : « place » et
« marque » le posaient ; « trace » et « dessine » traçaient un cercle ; « mets »
et « ajoute » demandaient un rayon. **Trois comportements pour une seule
intention.** On ramène donc tous ces verbes au seul que le moteur sait lire —
poser un point sur quelque chose n'est pas tracer ce quelque chose, quel que
soit le verbe.

**Et la lettre, pendant ce temps, se perdait.** « Place-moi un point M sur le
cercle » n'entre dans aucune forme que la dictée sache réécrire : la phrase
repart telle quelle, en minuscules, et le moteur — qui attend une majuscule —
posait un point nommé A, puis D, puis ce qui venait. *« J'ai demandé un point M,
j'ai eu un D »* revient deux fois dans les rapports. C'est le genre de faute qui
donne l'impression de ne pas être écouté, et ce n'était qu'une casse.

**Un sabotage m'a retourné.** J'avais exigé un « sur » derrière le nom du point,
pour que la règle ne morde pas trop large. Le retirer ne faisait rougir aucune
ligne. En cherchant le témoin qui manquait, j'ai trouvé l'inverse de ce que je
croyais : **la garde nuisait.** « Trace le point I intersection des diagonales
de ABCD » répondait « De quoi et de quoi ? », parce que la règle du centre d'une
figure n'écoute elle aussi que « place » et « marque ». Ramenée à « Place », la
même phrase rend « I — centre de ABCD, au croisement des diagonales ». Dix
tournures passées des deux façons : une seule change, et elle change pour le
mieux.

*Un sabotage qui ne rougit pas accuse la sonde — et parfois la sonde, en se
défendant, accuse le code.*

Deux défauts de la même famille sont sortis de cette mesure et attendent leur
tour, notés dans la sonde : « Trace le point centre du carré » **trace un carré
entier**, et « Trace le point de la droite le plus proche de C » **trace une
droite**. Les deux répondent « ✓ ».

---

### « C'était quand même fort collé en bas »

*« Quand j'ai demandé de tracer le rectangle je n'étais pas en plein écran mais
c'était quand même fort collé en bas ; pour le losange j'étais en plein écran et
ça reste fort collé en bas. »*

Le rangement des figures, écrit la veille, regardait les bords de **la
feuille** : 3000 × 2000, généreuse, et fausse. **L'écran n'en montre qu'un
morceau** — 1333 × 849 sur un portable de 1440 × 900, moins encore hors du plein
écran. Tant qu'on ne regarde que la feuille, une figure a parfaitement le droit
d'aller se poser là où personne ne la voit, et le rangement se déclare content.

La séance du rapport, rejouée et mesurée contre la fenêtre : le losange pendait
**31 px** sous le bas, l'hexagone **234 px** à droite. La plainte était exacte au
pixel près.

On rend donc le morceau visible, en coordonnées de feuille, et le rangement
essaie d'abord là. **Il garde la feuille en secours** : quand l'écran est plein,
mieux vaut une figure hors de vue qu'une figure posée sur une autre. Mesuré,
c'est huit figures dans 1333 × 849 au lieu de six, et la neuvième — un pentagone
de 243 × 230 — ne tenait vraiment plus nulle part.

**Deux rouages ajoutés en chemin sont repartis le soir même.** Un essai
intermédiaire qui resserrait l'écart entre figures de 70 à 26 px avant de
renoncer, et un quadrillage de la fenêtre ajouté aux candidats de la spirale,
dans l'idée qu'elle ratait des poches. Mesuré sur dix figures d'affilée : les
dix se posent **aux mêmes pixels** avec ou sans, et la séance passe de 85 ms à
85 ms. Quand l'écran est plein, il est plein. On ne garde pas deux rouages qui
ne tournent rien.

---

### Est-ce qu'il faut regarder où il y a de la place ?

La question est arrivée avec une capture, et la capture répondait avant moi : un
cube, un pavé droit, une rosace et deux cercles, tous les cinq posés au même
endroit, superposés jusqu'à l'illisible. Dessous, le rapport d'écoute disait que
les cinq consignes avaient été **comprises**. Le logiciel avait tout entendu et
tout dessiné ; il avait seulement tout dessiné au même endroit.

Il y avait pourtant déjà une recherche de place. Elle part du centre de la vue,
tourne en spirale, évite les points à 55 px et les traits à 42, et rend un
emplacement libre. Mesuré : elle fait exactement ce qu'elle promet. **Elle
cherche une place pour un POINT.** Les trente-deux bâtisseurs qui l'appellent
lui demandent où poser le centre de leur figure, et aucun ne sait encore quelle
taille cette figure aura — c'est précisément ce qu'ils s'apprêtent à calculer.
Un triangle trouvait donc un centre bien dégagé **à l'intérieur** d'un carré
déjà tracé, et la réponse était juste : le centre, lui, était libre.

Reprendre les trente-deux appels, c'était trente-deux occasions de se tromper,
et trente-deux fois la même devinette sur la taille à venir. On écarte donc la
figure **après coup**, une fois pour toutes, à l'endroit le plus extérieur où
une consigne passe : là, la taille n'est plus une hypothèse, c'est une mesure.

**Ce qui m'a demandé le plus de soin n'est pas de déplacer, c'est de ne pas
déplacer.** Une corde de ce cercle, un diamètre, un point sur le cercle, les
médiatrices d'un triangle : les écarter ne serait pas un défaut d'esthétique, ce
serait une faute de géométrie. Je suis allé chercher le lien structurel —
l'objet neuf doit bien garder une référence vers la figure d'appui — et il n'y
en a pas. Mesuré : une corde crée ses deux points sur le cercle et s'en va ; son
tableau `parents` est vide, son segment ne pointe sur rien d'ancien. Le lien est
**géométrique**, et c'est comme tel qu'il faut le lire.

Le seuil, alors, n'est pas un réglage : c'est une mesure. Un point bâti sur un
objet y est à **zéro**, ou à 2,8·10⁻¹⁴ quand la trigonométrie a parlé. Un point
qui passe par là n'est jamais descendu sous **2,4 px** sur tout le corpus. Entre
les deux il y a un facteur deux cents, et un centième de pixel tranche sans
hésiter. J'avais d'abord écrit deux pixels, tirés d'un échantillon trop petit —
et une vraie séance a montré un sommet de cube à **1,28 px** d'une médiatrice,
par pur hasard : le cube refusait de bouger et restait planté au milieu du
cercle.

Trois autres choses ont été apprises en route, et elles viennent toutes de la
sonde.

**L'instantané est pris avant le déplacement.** Le lecteur rejoue la
construction à partir de l'état enregistré par le bâtisseur ; mon écartement
arrive après. Sans rien faire, un simple arrêt de l'animation remettait la
figure là où elle gênait. On remplace donc le dernier instantané au lieu d'en
empiler un second — sinon « annule » ne ferait que reposer la figure sur
l'autre, et il faudrait annuler deux fois pour l'effacer.

**Quatre côtés ne suffisent pas.** J'ai commencé par essayer la droite, le
dessous, la gauche, le dessus de la boîte qui enferme tout ce qui est déjà
là. Ça tient trois figures et ça lâche à la quatrième : cette boîte grossit
jusqu'à couvrir la feuille et plus aucun des quatre côtés n'y entre. On cherche
maintenant comme on cherche une place sur un parking — en tournant autour de
l'endroit voulu, de plus en plus loin, et en s'arrêtant à la première place
vraiment libre, libre vis-à-vis de **chaque objet** et non d'un rectangle qui
les enferme tous.

**Et la feuille a des bords**, ce que personne ne vérifiait. Dix carrés
d'affilée, et le quatrième se posait à y = −40, au-dessus de la feuille, hors de
tout. Ce défaut-là n'était pas le mien : la spirale d'origine tourne sans
regarder les bords. L'écarteur sait ramener une figure ; il n'y avait pas de
raison qu'il ne le fasse que pour les chevauchements.

**Et puis la suite complète a parlé, en dix-neuf rouges d'un coup.** C'est la
partie dont je suis le moins fier et celle qui a le plus appris. Un centre de
gravité ne pose aucun point sur les côtés du triangle ; un orthocentre non plus ;
un centre de cercle circonscrit non plus. Mon test géométrique les croyait
libres et les envoyait se ranger ailleurs, loin du triangle dont ils sont le
centre. Un point posé à ses coordonnées dans un repère n'était plus en (3 ; 2).

Il fallait donc un second témoin, et il y avait un endroit pour le poser :
`cslPointNomme`, le seul guichet où l'on retrouve un point qui existe déjà, et
où passent cent quarante-huit appels. Une construction qui rappelle un point
d'avant s'appuie dessus, même si elle n'y touche pas.

**Mais le rouge le plus instructif était ailleurs.** Deux cercles de même rayon,
tracés l'un après l'autre, étaient écartés jusqu'à ne plus se couper. Autrement
dit : la construction au compas — celle de toutes les médiatrices du programme —
devenait impossible. En géométrie, deux cercles qui se chevauchent ne sont pas
un défaut de rangement, **c'est le dessin.** Un point non plus n'a pas besoin de
place : il en a besoin d'une seule, la sienne.

Ce qui encombrait la feuille de la vraie séance, ce n'étaient ni des points ni
des cercles, c'étaient des **figures** — un cube, un pavé droit, une rosace,
posés l'un sur l'autre. L'écarteur s'en tient donc à celles-là : au moins trois
points neufs, et au moins un trait pour les relier. Le reste est laissé
exactement où la géométrie le veut.

**Ce que je n'ai pas réussi à mesurer**, et je préfère l'écrire que le taire :
remettre le seuil à deux pixels ne fait plus rougir la sonde. La coïncidence
d'origine ne se laisse pas rejouer, parce que la recherche de place évite tout
ce que je pose près d'un sommet — un point, un segment, une droite infinie : le
témoin se déplace lui-même hors de portée avant que la mesure commence. Le
seuil tient sur la distribution mesurée, pas sur un sabotage. Un sabotage de
treize est donc resté vert, et il reste vert.

Sur la séance qui a posé la question, le compte est le suivant : avant, le
triangle chevauchait une figure et le cube deux ; après, le cube, le pavé droit
et la rosace ne se posent plus sur rien, et la corde, le diamètre et les
médiatrices sont restés exactement où la géométrie les voulait — à zéro pixel de
leur support. Suite complète : **cent quatre-vingt-onze sondes vertes en 830
secondes.**

---

### Le mot-clé n'était écouté que par celui qui dormait

*« Et parfois je répète Géomaster et il l'interprète de façon bizarre. »*

Il avait raison, et la cause tient en une phrase : **le mot-clé n'était consulté
que depuis la veille.** Une fois le logiciel réveillé, les mots suivants
partaient au moteur de consignes sans qu'on regarde plus jamais si « GéoMaster »
y était.

Mesuré, deux comportements, aussi déroutants l'un que l'autre. Répété pendant
qu'une consigne s'écrivait, « leo master » partait **entier** au moteur, qui
faisait de son mieux avec ça. Répété juste après une construction, il était
**avalé sans un mot** : la phrase ne commençait par aucun verbe, la garde
d'enchaînement l'écartait, et la pastille ne disait rien. On appelait le
logiciel par son nom et il ne répondait pas.

Le mot-clé se reconnaît donc maintenant dans **tous les états**, par le motif
comme par la comparaison de forme, et il réarme toujours : la pastille affiche
« je vous écoute… ». Dit seul, il rouvre l'écoute ; suivi d'une consigne, il la
fait. Mesuré sur les trois états : `geomaster`, `leo master` et `jemaster`
réveillent les trois fois, et `geomaster trace un triangle abc` donne un
triangle ABC depuis les trois.

Ce changement a rendu du code inatteignable — la branche qui cherchait le
mot-clé dans la veille, et celle qui rattrapait le reste de la phrase après
lui — et ce code a été retiré plutôt que laissé à décorer.

---

### Le micro mourait d'un seul refus, et la pastille disait le contraire

*« Je ne trouve pas où le rapport des phrases, et le micro se coupe assez vite
après la fin de ma phrase. »* Deux choses, et la seconde était grave.

**LE MICRO.** Mesuré sur une fausse reconnaissance, puisqu'il n'y a pas de micro
ici : il suffisait que `start()` refuse **une seule fois** pour que le micro soit
mort, définitivement, sans que rien ne le relance. Et pendant ce temps la
pastille affichait **« dites GéoMaster »**. On parlait dans le vide devant un
témoin qui disait le contraire — c'est le pire état qu'une machine puisse
prendre, pire qu'une panne franche.

Or ce refus n'a rien d'exceptionnel. C'est exactement ce que rend Chrome quand
on redémarre la reconnaissance avant qu'elle ait fini de s'arrêter — donc
**juste après une phrase**, au moment précis où l'on vient de parler. Le `catch`
l'avalait en silence :

```js
try { rec.start(); } catch (e) { void e; }
```

Deux lignes qui ne faisaient rien, placées exactement là où tout se jouait. On
réessaie maintenant, en espaçant — 180 ms, 360, 540… — et si l'on n'y arrive
vraiment pas, **on le dit** : « le micro n'a pas pu repartir — rallumez-le ».

**ET LE COMPTEUR D'ABANDON NE REPARTAIT PAS SUR UN RÉSULTAT.** Il ne comptait
que les fins rapprochées et ne se remettait à zéro qu'au rallumage : une session
qui va très bien mais que le navigateur recoupe vite pouvait l'épuiser et faire
éteindre le micro sous prétexte que « la reconnaissance ne tient pas ». Une
reconnaissance qui livre des mots marche, quel que soit son rythme de relance.
Mesuré des deux côtés : douze coupures rapprochées **avec** des mots entre
chacune, il tient ; douze coupures **muettes**, il abandonne et le dit.

**COMMENT ON MESURE UN MICRO QUAND ON N'EN A PAS.** On remplace la
reconnaissance du navigateur par une fausse, posée avant que la page s'exécute,
qui compte ses départs et qu'on peut faire refuser à volonté. C'est l'automate
qu'on mesure — la discipline de relance — pas l'écoute, qui n'a pas lieu ici.
La limite est écrite dans l'en-tête de la sonde : le rythme auquel Chrome rend
vraiment la main dépend de la version, de la machine et du réseau ; on mesure ce
que le code fait de ce rythme, quel qu'il soit.

**LE BOUTON, DEUX FOIS INTROUVABLE.** D'abord blanc sur la colonne d'outils
blanche — un filet gris clair sur du blanc ne se voit pas. Puis ardoise, bien
visible… et introuvable quand même, **parce qu'un bouton flottant en bas à
gauche n'est nulle part**. On ne cherche pas un bouton là où l'on ne regarde
jamais. Il est maintenant dans la barre du haut, **juste après le micro** : le
seul endroit où l'on regarde forcément, puisque c'est là qu'on allume l'écoute.
Une bulle de parole, et son compte en pastille rouge quand une phrase a raté.
Il m'aura fallu deux essais pour comprendre que la couleur n'était pas le sujet.

**ET MA SONDE A ROUGI EN ACCUSANT LE CODE À TORT.** La section précédente
laissait la fausse reconnaissance avec quatre-vingt-dix refus en réserve, et la
suivante héritait d'un micro condamné d'avance. Une sonde qui dépend de l'état
laissé par sa voisine ne mesure pas ce qu'elle croit — c'est la deuxième fois
que ce piège se referme sur moi dans ce fichier, et la note est maintenant dans
le code.

**ET LA SUITE A TROUVÉ UNE RÉGRESSION QUE MA SONDE NE VOYAIT PAS.** Éteindre
puis rallumer dans la même seconde tuait le micro. Une course : l'extinction
demande l'arrêt, le rallumage lance une chaîne d'essais, puis le `onend`
**tardif** de la session éteinte voit un état qui n'est plus « eteint » et lance
une **seconde** chaîne. Les deux s'appellent `start()` à tour de rôle, se le
refusent l'une à l'autre, et la première à bout de patience éteint tout. Un
jeton, donc : une chaîne qui ne l'a plus se retire sans bruit. Et plus de
patience — une reconnaissance qu'on vient d'arrêter met près d'une seconde à se
libérer. C'est un geste qu'on fait vraiment : on éteint le micro d'un doigt et
on le rallume du suivant.

**DEUX SABOTAGES DU JETON SONT RESTÉS VERTS, et ils accusaient ma fausse
reconnaissance.** Elle acceptait `start()` sur une session déjà démarrée, ce que
Chrome refuse. Sans ce refus-là, les deux chaînes concurrentes réussissent
toutes les deux et la course ne se voit pas. Une ligne manquante dans le décor
d'essai, et le défaut devenait invisible — c'est le danger propre aux doublures :
elles ne mentent pas sur ce qu'elles font, elles mentent sur ce qu'elles
refusent. Le troisième est resté vert pour de bon : remettre le jeton dans
`arreter()` ne sert à rien, puisque l'état « eteint » suffit. Cinquième garde de
décor retirée.

**Douze sabotages, onze rouges** — dont deux qui n'ont rougi qu'après avoir
resserré la fausse reconnaissance — **et un qui a désigné du décor**.
Sondes : 190.

### Faut-il une inertie ? Il y en avait une, et elle tombait pendant le film

*« Je le trouve où, ce rapport ? »* — il était là, en bas à gauche, cliquable,
**blanc sur la colonne d'outils blanche**. Un filet gris clair sur du blanc ne
se voit pas. Fond plein ardoise, et on le trouve.

*« Faut-il une petite inertie avec une construction sans dire GéoMaster ? »*

**IL Y EN AVAIT UNE : DEUX SECONDES SIX.** Et la mesure dit tout de suite
pourquoi elle ne servait à rien. Une construction « avec les instruments de
géométrie » dure, mesurée :

```
  cercle au compas .......... 12,7 s
  triangle et ses médiatrices  > 30 s
  hexagone régulier .......... > 30 s
```

La fenêtre expirait **à trois secondes**, pendant que le compas tournait encore.
On regardait le film, on parlait à la fin, et la machine n'écoutait plus depuis
vingt secondes. L'inertie existait et n'avait jamais pu servir une seule fois
depuis que les constructions s'animent — c'est-à-dire depuis ce matin.

**Le compte ne court donc plus pendant le film.** On ne pouvait pas poser un
délai égal à la durée : elle n'est pas connue d'avance et le lecteur s'arrête à
la main. On surveille, et on part quand il s'arrête. Sept secondes alors, et
non deux six, parce qu'on regarde la figure avant de dire la suite.

**MAIS ALLONGER LA FENÊTRE SANS GARDE AURAIT ÉTÉ LE VRAI DANGER.** Pendant tout
ce temps, n'importe quelle phrase passant devant le micro partait au moteur — et
le micro est allumé dans une salle de classe. C'était offrir sept secondes de
dictée libre à vingt enfants. On exige donc qu'une suite **commence comme une
consigne** : un verbe, ou un mot qui recolle à la phrase d'avant SUIVI d'un
verbe ou d'un complément. Quatorze suites passent, seize phrases de classe
tombent — et le corpus de refus est le plus gros, comme pour le mot-clé.

Première liste écrite, mesurée aussitôt : elle portait « alors », et **« alors
on recopie la figure »** — dite au tableau, pas à la machine — passait le garde.
« Maintenant sortez vos cahiers » aussi. Un mot de recollage ne suffit pas seul.

**ET LE MOT DE RECOLLAGE NE PART PAS AU MOTEUR.** Mesuré : « puis place le point
A sur le cercle » rendait « Quel rayon ? », la même phrase sans « puis » rendait
« A sur le cercle de centre O ». « ensuite » et « maintenant » passaient déjà :
le moteur en connaît certains et pas d'autres, et ce n'est pas à l'oreille de
deviner lesquels.

**DEUX SABOTAGES VERTS QUI ACCUSAIENT LA SONDE, ET ILS AVAIENT RAISON.**
Débrancher la surveillance du film ne faisait pas rougir : la sonde regardait à
quatre secondes, et à quatre secondes ce sont les sept secondes qui tiennent,
pas l'attente. Il fallait regarder **au-delà de la fenêtre**, à neuf secondes,
pendant que le film tourne encore. Puis : empêcher la surveillance de relancer
le compte ne faisait pas rougir non plus — or ce défaut-là **laisse la fenêtre
ouverte pour toujours**, le pire qui puisse arriver à un micro de salle de
classe. La sonde mesurait la fermeture sur une construction qui n'anime rien.
Deux fois, « je ne reproduis pas » n'était pas une conclusion.

**Douze sabotages, onze rouges** — dont ces deux-là, qui n'ont rougi qu'une fois
la sonde corrigée — **et un qui a désigné du décor**, un `clearInterval` que nul
chemin n'atteint. Quatrième garde de décor retirée en deux jours.
Sondes : 189.

**ET LA PAGE D'ESSAI NE TOUCHE PLUS À LA VRAIE.** Trouvé en posant le bouton de
rapport : le navigateur range les sauvegardes PAR DOMAINE, pas par page. Témoin
posé dans la clé de la vraie page, carré tracé sur la copie d'essai, témoin
disparu. Chaque séance d'essai effaçait en silence la figure laissée en cours
là-bas, depuis que cette page existe. Elle a son tiroir maintenant.

### Ce qu'une vraie séance a dit, et que je n'avais pas deviné

*« Je trouve qu'il a du mal avec le mot-clef GéoMaster, ça manque de
réactivité. »* Puis, pour trancher : *« Non, ce n'est pas la consigne — la
consigne est plutôt bien comprise, c'est vraiment le mot-clef. »*

**LE MOT-CLÉ, MESURÉ AVANT DE TOUCHER À RIEN.** Vingt-sept rendus plausibles
d'un moteur français à qui l'on dit « GéoMaster » : **dix-huit** passaient. Les
neuf autres sont exactement ceux qu'on n'énumère jamais, parce qu'on ne les
imagine pas — `gio master`, `leo master`, `theo master`, `neo master`,
`geo m aster`, `j o master`.

On ne pouvait pas allonger la liste, et surtout pas en élargissant la première
lettre : **« Léo, mets ton cahier » réveillerait la machine au milieu d'une
classe**. On compare donc la FORME ENTIÈRE du mot, par distance d'édition bornée
à deux sur `geomaster`. « leomaster » est à un ; « leomets » est à six. Résultat
mesuré : **30 rendus sur 30 réveillent, et aucun des 40 bouts de classe ne
réveille** — ce second corpus est le plus gros des deux, parce qu'un mot-clé qui
se déclenche trop est pire que celui qui se déclenche mal.

**PUIS LE RAPPORT D'UNE VRAIE SÉANCE EST ARRIVÉ**, quinze essais, et il valait
mieux que tout ce que j'avais supposé.

- **« je master »** y figure : une prononciation que je n'avais pas listée. La
  comparaison de forme la prend — elle est à deux de `geomaster`. Écrite la
  veille, vérifiée par le relevé du lendemain.
- **« trace un triangle compas » → Triangle COM.** Et le rapport le comptait
  **RÉUSSI**. « Trace le triangle avec sa stop » → Triangle AVE ; « un triangle
  sympa » → Triangle SYM. **Une figure fausse naissait sans un mot, sous un nom
  que personne n'avait dit.** Le moteur mettait en majuscules TOUT mot de une à
  six lettres après « triangle ». La dictée, elle, refusait déjà : elle tient la
  liste des mots de la langue. Elle l'expose maintenant, et le moteur s'en sert
  — plutôt que d'en tenir une seconde, qui divergerait dès la semaine suivante.
  Il a fallu y ajouter **la langue de la classe** : les six listes tiennent les
  verbes, les figures, les couleurs, les styles, mais pas un compas posé sur la
  table, pas un « stop », pas un « vite ». C'est pourtant là que les sommets se
  font voler leurs lettres.
- **« Trace un cercle de centre A et de rayon [AB] »** — la tournure du manuel,
  avec la figure à l'appui. Le moteur écrit la lisait **déjà** : au clavier, elle
  trace le cercle, et `[AB]` se mesure à 250 px sur un carré de 5 cm. C'est la
  DICTÉE qui abandonnait, faute de NOMBRE après « rayon », et rendait la phrase
  brute — donc en minuscules, « centre a et de rayon ab », que le moteur ne sait
  plus relire. La lettre du centre, résolue trois lignes plus haut, était perdue
  avec le reste.

**ET LE RAMASSEUR DE LETTRES A PRIS « DE » POUR DEUX POINTS.** Première version
du rayon-segment : « un cercle de 5 cm de rayon **de** centre O », qui passait,
s'est mise à tracer un rayon « [DE] ». On n'accepte donc comme lettres que ce
qui n'est pas un mot — et pour les petits mots de deux lettres, qui sont aussi
deux points possibles, **c'est la feuille qui tranche** : « de rayon ON » est le
mot le plus courant de la langue, sauf si O et N sont tous deux sur la figure.
La même phrase, deux figures, deux lectures.

**TROIS GARDES DE DÉCOR RETIRÉES EN UN JOUR**, chacune désignée par un sabotage
resté VERT : une fenêtre de longueur et une exception pour « géométrie » que la
distance d'édition rendait inatteignables — `geometrie` est à **cinq** de
`geomaster` —, et un appel à la liste des mots que l'enjambement des petits mots
avait déjà rendu inutile. Un garde que rien n'atteint n'est pas une sécurité.

**Seize sabotages, treize rouges, trois qui ont désigné du code mort.**
Sondes : 188.

**CE QUE LE RELEVÉ MONTRE ET QUE JE N'AI PAS TRAITÉ**, écrit ici pour ne pas
l'oublier : une phrase coupée en deux par le moteur — « traces moi un cercle de
centre Z », puis « et de rayon 3 cm » — donne deux consignes dont aucune ne
tient debout ; et « un **sel** de centre Z et de rayon 3 cm » montre qu'une
phrase dont la structure est limpide (un centre, un rayon) pourrait se lire même
quand le nom de la figure a été mal entendu.

### Le micro était autorisé, et ça n'y changeait rien

*« J'ai ça, mais j'ai autorisé dans les réglages de l'iPhone pour Chrome le
micro pourtant. »* — avec la capture : **« le micro a été refusé — autorisez-le
dans le navigateur »**.

Le message était faux, et il faisait accuser le téléphone. **Apple réserve la
reconnaissance vocale à Safari.** Sur iPhone, tous les navigateurs tournent sur
le même moteur ; tous exposent l'objet de reconnaissance — si bien que la
détection d'usage répond OUI et que le bouton s'allume — puis le démarrage
échoue avec `service-not-allowed`. Le micro leur est accordé ; **la parole ne
l'est pas**, et aucun interrupteur des réglages n'y change quoi que ce soit.

Mon message envoyait donc chercher un réglage qui n'existe pas. Il nomme
maintenant la cause et le remède, **avant d'allumer** : démarrer refuse tout de
suite, au lieu d'allumer la pastille, de laisser croire qu'on écoute, et de
rendre une erreur une seconde plus tard — le temps qu'il faut pour commencer à
parler dans le vide.

**DEUX PIÈGES DE RECONNAISSANCE, TOUS DEUX MESURÉS.**

- **L'iPad récent se déclare « Macintosh ».** On le distingue d'un vrai Mac par
  l'écran tactile, qu'un Mac n'a pas.
- **Safari se reconnaît par élimination.** Tous les navigateurs d'iPhone se
  disent « Safari » dans leur signature et n'y ajoutent qu'un sigle à eux
  (`CriOS`, `FxiOS`, `EdgiOS`…). Chercher « Safari » les prendrait tous pour
  Safari.

**ET LA SONDE A REPRIS UN SEUIL QUE J'AVAIS POSÉ AU HASARD.** J'avais écrit
« plus d'un point de contact » pour reconnaître l'iPad. Un vrai iPad en annonce
cinq, donc ça passait ; le banc d'essai en annonce un, donc ça rougissait. Le
seuil n'avait aucune raison d'être réglé : un Mac n'a pas d'écran tactile, donc
**le moindre point de contact** sous une signature « Macintosh » désigne un
iPad. Corrigé en `> 0`, et le sabotage qui remet `> 1` rougit.

**CE QUE CETTE SONDE NE MESURE PAS, ET QUI EST ÉCRIT DANS SON EN-TÊTE.** Elle
mesure la reconnaissance du navigateur sur huit signatures, et le message qui en
découle. Elle ne mesure **pas** le refus d'Apple lui-même : il n'y a pas
d'iPhone ici, et aucun navigateur de cette machine ne le reproduit. Elle ne
mesure pas non plus le message tardif — celui que rend la reconnaissance quand
elle échoue vraiment — parce qu'il faudrait provoquer l'erreur et que l'objet
n'est pas accessible du dehors. Ce sont des limites ; elles sont écrites, et on
ne les contourne pas en faisant semblant.

**Sept sabotages, sept rouges.** Sondes : 187.

### Posées, mais jamais jouées

*« Quand on dit avec les instruments de géométrie, on doit voir la construction
se mettre en route. »*

Hier, j'ai mesuré que les animations étaient bien créées — seize pour un
triangle équilatéral, quatre pour un cercle au compas, zéro sans les outils — et
je l'ai écrit noir sur blanc. **C'était vrai, et ça ne servait à rien.**

```
  « avec les instruments trace un triangle equilateral MNP »
      16 animations posées · isPlaying = false · index de rejeu = 25 (la fin)
```

Le lecteur ne démarrait pas. Les instruments étaient dans la liste des objets,
rangés dans l'ordre, prêts à se dérouler — et il fallait penser à appuyer sur
**▶** pour les voir. À la voix, où la barre du lecteur n'est même pas sous la
main, autant dire jamais.

**COMPTER LES ANIMATIONS NE PROUVE RIEN DE CE QU'ON VOIT.** Ma sonde de la
veille les comptait, et elle était verte. Elle mesurait ce que le moteur
*produit*, pas ce que le maître *voit*. Elle regarde maintenant l'écran pendant
la lecture : **dix-neuf images avec le compas avant que le cercle ne soit tracé,
zéro après.**

**LE PIÈGE ÉTAIT DANS L'ORDRE DES LIGNES.** On ne veut pas rejouer toute la
feuille : sur une figure qui porte déjà dix objets, repartir de zéro ferait
attendre une minute pour voir une médiatrice, et redessinerait sous les yeux ce
qui était déjà là. Il faut donc reprendre à l'objet d'avant la consigne. Or
poser l'index puis appeler le lecteur **ne marche pas** : sa première ligne est
`saveState()`, qui finit par `replayIndex = entities.length`, que le calcul des
bornes ramène aussitôt à zéro. L'index posé était effacé sans un mot — mesuré :
posé à 6, relu à 0. Le point de départ se passe donc **en argument**, et se pose
après.

Trois gardes, chacune mesurée :

- **sans les instruments, rien ne démarre** — une consigne ordinaire reste
  instantanée, comme avant ;
- **un refus ne lance rien** — il n'y a aucune construction à montrer, et un
  lecteur qui démarre sur rien verrouille la barre ;
- **le bouton ▶ n'a pas changé** — appelé sans argument, il rejoue tout depuis
  le début, y compris ce qui précédait.

**UNE AUTRE SONDE A ROUGI, ET ELLE AVAIT RAISON DE LE FAIRE.** Le lecteur
verrouille l'interface pendant qu'il joue — c'est le contrat du bouton ▶ depuis
toujours, et la voix l'atteint maintenant aussi. `probe-droite-nommee-outils`
lançait une phrase « avec les instruments », puis cliquait sur la feuille dans
la section suivante : son clic était avalé, et elle accusait l'invitation
d'accueil de ne plus s'effacer. C'est sa préparation qui était en retard, pas le
code — elle remettait la feuille à neuf sans arrêter le rejeu. Vérifié ensuite
qu'une fois corrigée elle rougit toujours si l'invitation casse pour de vrai :
on ne corrige pas une sonde en la tuant.

À retenir pour l'usage : pendant que la construction se déroule, la feuille ne
répond pas. **■ l'arrête à tout moment.**

**Dix-neuf sabotages sur cette sonde, dix-neuf rouges.** Sondes : 186.

### L'adjectif mangeait les lettres

*« J'ai demandé un triangle équilatéral MNP »* — capture à l'appui : le logiciel
avait tracé **CDH**.

La règle qui met les sommets en majuscules avait été écrite la veille, et
mesurée la veille : « trace un triangle mnp » rend bien MNP. Elle ne regardait
que le mot **juste après** la forme. Dans « triangle ÉQUILATÉRAL mnp », elle y
trouve un mot français, en conclut que ce ne sont pas des sommets, et renonce.

```
  « trace un triangle mnp »               → MNP
  « trace un triangle equilateral mnp »   → ABC
  « trace un triangle isocele mnp »       → ABC
  « trace un triangle rectangle mnp »     → ABC
  « trace un triangle bleu mnp »          → ABC
```

Elle enjambe maintenant les qualificatifs — la nature du triangle, la couleur,
le style — puis cherche les lettres derrière. **La liste reste courte à
dessein** : enjamber tout mot connu ferait revenir le défaut que cette règle
corrige, celui où « un triangle TEL que AB = 5 cm » partait en sommets, et où
« trace un carré BLEU » perdait sa couleur. Les pièges sont donc mesurés avec
les cas qui marchent : cinq tournures justes et trois pièges, dans la même
sonde.

### Avec les outils, il doit montrer la construction

*« Et quand on dit avec les outils de géométrie, il faut qu'il montre la
construction. »*

Mesuré avant de toucher à quoi que ce soit — et le relevé disait que **presque
tout marchait déjà** :

```
  montre  « avec les instruments trace un hexagone ABCDEF »    27 animations
  montre  « avec les instruments trace un losange ABCD »       15
  montre  « avec les instruments place le milieu de [AB] »     12
  montre  « avec les instruments trace la bissectrice ABC »    11
  RIEN    « avec le compas trace un cercle de centre O … »      0
  RIEN    « avec le rapporteur trace un angle de 40 degrés »    0
```

Deux trous, et ce sont les deux qu'on attendait le plus. **Le compas pour le
geste le plus élémentaire qui soit** — ouvrir, piquer, tourner — et **le
rapporteur, qui n'avait jamais servi de sa vie** : le lecteur sait le piloter
depuis toujours, une branche entière lui est écrite dans `applyInterpolation`,
et aucune construction ne la lui avait jamais demandée.

**TROIS DÉFAUTS DE PLUS SONT SORTIS EN MESURANT CELUI-LÀ**, et aucun ne se
serait vu en relisant le code :

- **Le cercle naissait après que le compas avait disparu.** L'ordre des entités
  disait `compas, compas, compasHide, Cercle` : l'instrument tournait sur une
  feuille vide, puis le cercle apparaissait une fois le compas rangé. Le reste
  du fichier le faisait déjà dans le bon ordre.
- **Le rapporteur posé en « move » restait invisible** : zéro image sur soixante
  où l'instrument soit à l'écran. La durée d'une animation se calcule sur la
  longueur du chemin parcouru, et un rapporteur qu'on pose sans le déplacer a un
  chemin nul, donc la durée plancher. La règle, elle, se tient immobile en
  « trace » — cinq fois plus longtemps. Même convention, et il se voit.
- **Posé, il annonçait 140° pour un angle de 40.** Son zéro était à l'autre
  bout. Un vrai rapporteur porte deux graduations et l'élève choisit celle qui
  part de son côté ; ici c'est le bouton ⇄, et une animation n'avait aucun moyen
  d'y toucher. Elle le peut désormais, et la capture le montre : le zéro sur A,
  et C qui tombe pile sur 40.

Le geste montré est celui de la classe, dans son ordre : la règle trace le
premier côté, le rapporteur se pose sur le sommet **aligné sur ce côté** — c'est
là qu'on lit la mesure, et c'est pourquoi il ne tourne pas — puis la règle trace
le second côté.

**Sondes : 186, toutes vertes en 828 s.** La nouvelle,
`probe-outils-montrent.js`, exige les deux moitiés — l'instrument sort AVEC les
outils, et ne sort PAS sans — et a rougi aux **douze sabotages** qu'on lui a
faits.

### Une zone d'essai tactile, pour dehors

*« Tu pourrais me faire une zone pour téléphone portable où je pourrais tester à
l'extérieur, genre un GéoMaster quasi vide, avec juste le déplacement des points
et du canvas. »*

C'est **la vraie page dont on masque l'habillage**, pas une maquette. Une page
écrite exprès ne prouverait rien de GéoMaster — elle prouverait qu'un canevas
écrit ce matin répond au doigt. On cache les panneaux, on ne les remplace pas.
Mesuré dans une fenêtre de téléphone, à coups de vrais touchers : **un doigt sur
un point le déplace de 87 px, deux doigts déplacent la feuille de (0,0) à
(−80,−60), un doigt dans le vide ne fait rien.**

Deux défauts trouvés en l'éprouvant, tous deux de la page d'essai :

- **les points naissaient hors champ.** La feuille fait 3000 × 2000 et le
  conteneur n'en montre qu'un bout ; j'avais pris la taille du canevas pour
  celle de l'écran, et A tombait en (660, 600) dans une fenêtre de 430 × 860.
- **l'outil qui déplace s'appelle « move », pas « select ».** Comparé à la vraie
  page, même geste au doigt : 86 px là-bas, **zéro** ici tant que l'outil était
  « select ». C'est la comparaison qui l'a dit, pas la lecture du code.

**Et elle n'écrit rien.** Le téléphone range les sauvegardes **par domaine**,
pas par page : la page d'essai et la vraie GéoMaster puisent dans le même
tiroir. Une sauvegarde automatique d'ici écraserait le travail de là-bas. Elle
est débranchée — cette page ne garde rien, et ne peut rien effacer.

### Ce qu'on dit vraiment à voix haute

*« Je vais te laisser avec tes agents, essaie de penser à beaucoup de cas de
figure de phrases qu'on dit naturellement à l'oral. »*

Travail fait seul : deux agents se seraient disputé le même navigateur et le
même fichier. À la place, un **relevé de parole** — cent soixante et onze
phrases écrites comme elles sortent d'une bouche devant un tableau, avec les
« bon », les « alors », les « attends », les « tu peux me mettre », les nombres
dits en lettres, et les dix manières de demander la même chose.

**Le premier relevé a donné 96 sur 124.** Ce n'étaient presque jamais des
fonctions manquantes : le moteur savait déjà tracer tout ce qu'on lui demandait.
C'étaient des **tournures** qu'il ne reconnaissait pas — et une phrase qu'on ne
devine pas n'existe pas, pour celui qui la prononce.

| ce qu'on dit | ce qu'il répondait |
|---|---|
| « le cercle de centre O **qui passe par** A » | *Je ne connais pas A.* |
| « la perpendiculaire à (AB) **en A** » | un autre point |
| « trace **le rayon OA** » | *Quel rayon ?* |
| « **montre-moi** tout » | il rejouait l'animation |
| « **écris** les longueurs » | *Je n'ai pas compris* |
| « **combien mesure** l'angle ABC » | *rien à tracer sur cette ligne* |
| « **tourne** le triangle ABC de 90° autour de A » | *Triangle ABC* — et rien d'autre |
| « **relie les points** A et B » | *A existe déjà* |
| « **rétablis** » | *Je n'ai pas compris* |

**Trois bâtisseurs refusaient ce que leurs voisins acceptaient.**

Le défaut le plus net n'était pas une tournure, mais une **incohérence interne**,
mesurée sur une feuille vide, au clavier, sans aucune voix :

```
  fait   « Trace le segment [AB] »                        → Segment [AB]
  fait   « Trace la médiatrice de [AB] »                  → Médiatrice de [AB]
  fait   « Trace la perpendiculaire à (AB) passant par C » → … passant par C
  RATÉ   « Place le milieu de [AB] »                      → Je ne connais pas A.
  RATÉ   « Trace le cercle de centre O passant par A »    → Je ne connais pas A.
  RATÉ   « Trace la bissectrice de l'angle ABC »          → Je ne connais pas tous ces points.
```

Même feuille, mêmes lettres, deux réponses opposées selon le bâtisseur qui
reçoit la phrase. Un professeur qui dicte sa figure depuis la page blanche tombe
dessus à la **première** phrase. Pour le cercle, l'incohérence tenait dans trois
lignes de code consécutives : le centre O était inventé sans hésiter, puis A
était refusé.

La règle appliquée n'est pas neuve : **ce fichier se l'était déjà donnée** pour
« trace les bissectrices du triangle KLM ». *On ne pose que si AUCUN des points
nommés n'existe.* Si l'un est là, inventer l'autre déplacerait la figure de
quelqu'un — ou, pire, couvrirait une lettre mal entendue, ce qui est exactement
le défaut que « le milieu de CE » nous a déjà coûté. **Et on le dit** :
« A et B n'étaient pas sur la feuille : ils viennent d'y être posés. » Vérifié
dans les trois états : aucun des deux → posés ; un seul → refus ; les deux →
lecture ordinaire.

**Ce qui a été ajouté.**

- **L'arc de ce cercle.** « Une corde de ce cercle » passait, « un arc de ce
  cercle » réclamait un rayon et repartait fabriquer un second cercle. L'arc est
  un trait de ce cercle-là, comme le rayon, le diamètre et la corde ; on trace le
  **petit** arc entre deux points, celui qu'on montre au tableau en disant
  « l'arc AB ».
- **« Rétablis ».** Le logiciel savait refaire depuis toujours — Ctrl+Y, la
  flèche de la barre — mais aucune phrase n'y menait. Pouvoir dire « annule » et
  pas le contraire, c'est une porte qui ne s'ouvre que dans un sens. Trois
  collisions mesurées ont donné ses trois gardes : « **remets** ce que tu viens
  d'**annuler** » partait annuler, car le mot y est ; « **remets** à cent pour
  cent » est une commande de vue ; « **refais** le carré » trace un carré. Donc
  « remets » ne rétablit qu'accompagné de l'annulation, et « refais » qu'en
  phrase courte et sans figure. Les neuf cas sont vérifiés un à un.
- **Les verbes qu'on dit pour les transformations.** « Tourne le triangle ABC de
  90 degrés autour de A » traçait le triangle et **rien d'autre**, en répondant
  « Triangle ABC » : le pire des cas, faire autre chose sans le dire. Le moteur
  savait pourtant le faire, sous la seule forme écrite « trace l'image de … par
  la rotation de centre … ». Et « translate » sans vecteur reçoit désormais son
  vrai refus au lieu d'un tracé muet.
- **« Écris les longueurs »** — le mot du bouton lui-même, que le lecteur de
  consignes ne connaissait pas ; il n'avait qu'« affiche », « montre » et
  « indique ».

**Deux de mes propres réécritures ne servaient à rien.**

Le sabotage les a trouvées, pas la lecture du code. Deux lignes écrites la
veille — « en A » et « translate de vecteur DE » — ne changeaient **aucune**
réponse : la dictée traitait la première avant elles, et le moteur lisait la
seconde tout seul. Retirées. Dans un fichier de cinq mégaoctets et demi, une
réécriture qu'aucune mesure ne distingue est du poids mort, pas une sécurité.

**Et la sonde s'est trompée trois fois.**

Elle a d'abord compté comme défauts ses propres mises en scène : « place un
point sur le cercle » et « relie les points A et B » étaient **faits**, mais le
message ne tombait pas dans le motif attendu ; « place le milieu de AB » et
« rejoue » recevaient une feuille vide, où ces phrases n'ont pas de sens. Elle
donne maintenant à chaque phrase le contexte qu'elle suppose, et rien de plus.

Puis elle a laissé passer un sabotage : « perpendiculaire » seul suffisait à son
motif, si bien que la tournure « en A » pouvait être cassée sans qu'elle bronche.
Le motif **nomme le point** désormais.

Enfin elle ne regardait **qu'une porte sur deux**. La dictée réécrit la phrase
avant le moteur ; un sabotage de la réécriture du moteur ne faisait donc bouger
aucune des cent soixante et onze phrases dites. Neuf tournures sont maintenant
éprouvées aussi **au clavier**, car le professeur parle, mais il tape aussi.

**Et la suite complète en a pris une au passage.** « Trace le cercle de centre A
**de rayon [AC]** » ne marchait plus : ma réécriture de « trace le rayon OA »
mangeait la mesure, et la phrase devenait « … de le segment [AC] » — le cercle
réclamait alors son rayon. Un rayon ne se réécrit donc qu'en l'absence de cercle
dans la phrase ; avec un cercle, c'est `cslDansLeCercle` qui tranche, et lui sait
ce qu'est un rayon de CE cercle-là. Le catalogue embarqué, lui, a été réengendré
— **232 phrases, aucune en échec** — car plusieurs réponses avaient changé et un
tableau engendré n'est honnête que réengendré.

**Sondes : 185, toutes vertes en 934 s.** La nouvelle, `probe-phrases-orales.js`, a rougi à quatorze
sabotages. Trois autres l'ont laissée verte : un accusait son motif, deux ont
mis au jour le code mort dit plus haut.

### Les vingt-six lettres, dictées une par une

*« Le nom des points est toujours pas reconnu. »*

Au lieu de chercher **laquelle** manquait, on les a toutes dictées :
quatre-vingt-sept façons d'écrire les vingt-six lettres, telles qu'une
reconnaissance française les rend — « elle », « ell », « aile » pour L, « em »,
« aime », « emme » pour M, « double vé » pour W. **Soixante-treize passaient.**

Des quatorze manques, quatre étaient des fautes de la liste elle-même — « y »
vaut bien Y, et « est » ne doit **surtout pas** valoir S. Les dix autres sont
entrées dans la table. **Deux lettres s'écrivent en deux mots**, et le second
mangeait le premier : « double vé » rendait V, « i grec » rendait I ; elles sont
recollées avant lecture. Quatre-vingt-trois sur quatre-vingt-trois.

**Et « est » reste le verbe être.** La première version de cette garde était du
théâtre : on dictait « le point est sur la droite » en vérifiant qu'aucun S
n'apparaisse — sauf que dans cette phrase « est » ne passe jamais devant la
table des lettres, si bien que le sabotage « est vaut S » ne rougissait pas. La
phrase qui expose vraiment le choix est **« trace un cercle dont le centre est
O »**, où « est » suit « centre » : la seule place où une lettre est attendue.
Mesuré : *centre O* aujourd'hui, *centre S* si l'on cède.

### Un mot français n'est pas une liste de sommets

Et la mesure du lendemain a trouvé **une faute d'hier, la mienne**. La règle qui
met les sommets en majuscules après un nom de forme prenait *toute* suite de la
bonne longueur : « trace un carré **BLEU** » perdait sa couleur, « un triangle
**QUI** est isocèle » et « un triangle **TEL** que AB = 5 cm » perdaient leur
tournure. La veille, la suite était verte — aucune sonde ne regardait une
couleur dictée.

La suite doit donc être un mot que le français ne connaît pas, et les cinq
listes de ce module savent déjà lesquels il connaît. Neuf pièges mesurés, aucun
ne mord ; six vrais noms de sommets passent toujours.

---

### Les outils s'annoncent comme on veut, et souvent d'abord

*« J'aimerais que le logiciel reconnaisse "trace un segment [AB] avec la règle",
ou quand ça commence par "Les outils de géométrie, trace un triangle et ses
médiatrices". Tu vois, on en parle d'abord. »*

**Mesuré : cinq formulations étaient reconnues, et cinq seulement** — « avec les
instruments », « avec le compas », « à la règle et au compas » et ses deux
retournements. « Avec la règle » seule, « avec la règle et l'équerre », « prends
tes instruments », « les outils de géométrie, … » : aucune.

On ne liste donc plus des phrases, on décrit **une annonce** : un nom d'outil,
précédé d'une préposition ou posé en tête comme un préambule, et autant d'outils
qu'on veut reliés par « et ». L'annonce est retirée ; ce qui reste est la
consigne, et elle seule. Dix formulations passent, et cinq phrases innocentes
sont épargnées — « trace la perpendiculaire **à la droite** (d) » n'annonce
rien.

**Votre phrase est arrivée à la minute où la mienne était fausse.** « Et pour mes
idées avec les **instruments** de géométrie » : le complément « de géométrie »
n'était accroché qu'à « outils », si bien que « les instruments de géométrie,
trace un triangle » laissait deux mots devant la consigne. Corrigé dans la
foulée, et la sonde exige désormais qu'il **ne reste aucun** mot d'outillage
dans ce qui part au moteur.

**Et « trace un triangle et ses médiatrices » marchait déjà.** Le moteur sait
enchaîner deux consignes depuis longtemps ; seul le préambule le bloquait.
Mesuré au passage : « trace un cercle et **son** diamètre » butait, lui — les
possessifs ne connaissaient que les polygones, qui portent des lettres. Le
cercle se désigne « ce cercle », et le bâtisseur savait déjà lire cela.

**Les phrases sont dans l'aide**, dans un groupe à elles : *Avec les
instruments, et rejouer*. Une phrase qu'on ne devine pas n'existe pas.

---

### Rejouer, en boucle ou non

*« Il faudrait aussi pouvoir dire à GéoMaster de rejouer l'animation en boucle
ou non. »*

Le lecteur existe depuis longtemps — lire, arrêter, boucler, pas à pas — mais il
ne s'atteint qu'à la souris, et **au tableau la souris est à trois mètres**.

Ces phrases ne construisent rien, comme celles de la vue : aucun objet posé,
rien dans l'historique du dessin, rien qui reste dans la liste des consignes —
un énoncé rejoué ne doit pas relancer sept fois l'animation.

**Le verbe doit être sans ambiguïté.** « Recommence » et « refais » veulent dire
*efface et retrace* au moins aussi souvent que *rejoue* : ils n'ouvrent la porte
qu'accompagnés de ce qu'on rejoue. « Rejoue », « relance », « repasse »,
« rembobine » ne désignent rien d'autre dans ce logiciel — mesuré : « recommence
le triangle » et « refais le carré » tracent toujours une figure.

Dix commandes mesurées : rejoue, rejoue en boucle, mets en boucle, une seule
fois, arrête la boucle, enlève la boucle, stop, rembobine, relance la
construction, repasse en continu. **Et sur une feuille vide, il le dit** plutôt
que de jouer le vide.

---
### « A et B se sont retrouvés au même endroit »

Trois phrases de la classe, le même jour, le même défaut dessous. *« J'ai
demandé de mettre un point A sur le cercle puis de tracer un rayon de ce cercle.
A et B se sont retrouvés au même endroit. »* — *« Idem, le diamètre est dans la
continuité du rayon. »* — *« Idem, quand je veux tracer un rectangle, si j'en
demande un autre c'est au même endroit. »*

**Mesuré avant d'écrire une ligne.** Les trois bâtisseurs du cercle partaient
d'un angle écrit en dur, −0,6 radian : le point posé, le rayon, le diamètre et
la corde commençaient tous à **−34°**. Et le centre d'un rectangle de 150 px sur
93 est à 88 px de ses coins et à 46 px de ses côtés — au-dessus des 55 et 42 px
que la place libre gardait. La place passait donc pour vide, et la seconde
figure se couchait sur la première.

**« Il faut une part d'aléatoire, je pense ? »** C'est la tentation, et on ne la
prend pas. Ces consignes se rejouent : une figure tirée au sort se redessinerait
autrement à chaque relecture, et la leçon préparée chez soi ne donnerait pas
celle du tableau. On prend donc **mieux que le hasard : le plus grand espace
libre**. Pour un cercle, on regarde les points déjà posés dessus et l'on se place
au milieu du plus grand arc vide. C'est reproductible, et c'est **toujours** le
plus loin possible de ce qui existe — ce que le hasard ne promet jamais.
Mesuré : trois exécutions de la même leçon, un seul dessin, au pixel près.

**Le plus grand espace libre se retourne contre lui-même sur la corde.** Quand
le premier bout vient d'être posé, le plus grand arc vide est exactement en face
de lui : toute corde serait sortie en diamètre. Cette direction-là est donc
interdite, et seulement celle-là.

**Pour les figures, l'écart n'est pas deviné : il est déclaré.** Un point n'a
besoin que de ne toucher personne ; une figure a une taille. Elle la calcule sur
sa propre boîte et la passe en argument — si bien que les **trente autres
appelants** de la place libre, qui posent des points, ne bougent pas d'un cheveu.
La sonde tient les deux bouts : les figures ne se recouvrent plus (0 % pour deux
rectangles, deux carrés, un rectangle et un carré), et deux points libres
consécutifs restent à 104 px, comme avant.

**Un sabotage n'a pas rougi, et c'était la sonde.** « Un point reste un point »
mesurait l'étendue des trois points avec un seuil deviné à 420 px ; l'écart
appliqué à tout le monde les écartait de 128 à 176 px et passait dessous. On ne
mesure plus l'étendue, qui ne dit rien, mais **le pas** : un point refusé se
décale d'un cran, pas de trois. 104 px contre 152 au sabotage.

Cinq sabotages, cinq rouges.

---

### « Il n'a pas respecté les lettres »

*« Quand j'ai demandé de tracer un triangle MNP, il n'a pas respecté les
lettres. »*

**La mesure désigne un coupable inattendu : la casse.** Au clavier, « Trace un
triangle MNP » donne MNP ; « Trace un triangle mnp » donne ABC. Le moteur écrit
exige des majuscules. Or la reconnaissance du navigateur **ne rend que des
minuscules**. Le défaut n'était donc ni dans l'oreille ni dans le moteur, mais
dans le passage de l'une à l'autre.

Le nom des sommets se met en majuscules **à la seule place où l'on sait que les
lettres qui suivent sont des sommets** : juste après le nom de la forme. Un mot
qui porte tout (« triangle mnp »), ou un mot par sommet (« triangle m n p »,
« triangle aime haine pé »). Six formes mesurées, six justes.

**Et les pièges comptent autant.** « Trace un carré de côté 5 cm » : « côté »
fait quatre lettres, comme un quadrilatère a de sommets, et « de » porte un D
dans la table des homophones. **Un petit mot ne commence jamais une liste de
sommets** — c'est la leçon des rivaux, déjà apprise sur « le milieu de CE ».
Quatre pièges mesurés, aucun ne mord.

---

### « Qu'il enregistre toutes les phrases loupées »

*« Il faut aussi qu'il enregistre toutes les phrases loupées et les stocke, et
donne-moi un chemin pour les récupérer. »* C'est la demande la plus utile de la
série : ces phrases sont la matière qui manque. Mes trente-cinq formes du
mot-clé sont une liste **raisonnée**, pas un relevé de classe.

**Rien n'a été bâti : le logiciel comptait déjà les phrases écrites qu'il ne
comprend pas**, borné à cent, en clair, sur la machine seule. La voix s'y range,
dans un rayon à elle.

**Ce qui se mesure ici n'est pas ce qu'on garde, mais ce qu'on ne garde pas.**
Le micro reste allumé dans une salle de classe ; garder tout ce qui passe devant
lui serait tenir le journal des conversations de vingt enfants. Deux cas, deux
seulement : **une consigne refusée**, gardée telle qu'entendue — car la liste
des incomprises, elle, garde la phrase *réécrite*, et c'est l'écart entre les
deux qui instruit — et **une phrase de veille qui porte un son de « géo »** sans
que le mot-clé s'y accroche. Et de celle-là, **les quatre premiers mots
seulement** : un essai de mot-clé est au commencement de ce qu'on dit ; au-delà
on ne consignerait plus un essai mais une phrase de classe.

Mesuré : « sortez vos cahiers », « arrêtez de parler au fond », « il est quelle
heure » — rien n'entre. « geo machin place le point A sur le cercle de centre
O » entre, et s'arrête à « geo machin place le ».

**Le chemin pour les récupérer existait déjà** : la porte dérobée — code Konami,
ou sept clics sur la date de version dans l'aide — ouvre le relevé, qui imprime
maintenant un bloc *VOIX — CE QUI N'EST PAS PASSÉ*, avec le bouton « Copier ».
Et `GM_VOIX.ratees()` les rend à la console pour qui sait l'ouvrir. Rien ne part
sur le réseau, ici comme ailleurs.

Six sabotages, six rouges.

---
### « Il faut vraiment que le mot GéoMaster soit bien reconnu »

C'est la seule chose qui compte : un mot-clé qui rate une fois sur deux vaut
moins que pas de mot-clé du tout.

**Ce qui ratait n'était pas l'audition.** Le navigateur entendait très bien ; il
**écrivait** autre chose — « géo mètre », « jéomaster », « géo masteur », « géo
mestre ». Changer de moteur de reconnaissance n'y aurait rien fait. Élargir ce
qu'on accepte à la lecture ne coûte **pas un octet**.

La règle se lit en deux morceaux. Un son de « géo » : g ou j, un e facultatif,
puis o, au ou eau. Un son de « master » : m, une voyelle, un i facultatif, un s
facultatif, un t — ce qui couvre master, maître, mastère, mastaire, masteur,
mètre, mettre, mestre, mister. Entre les deux, espace, trait d'union ou point, à
volonté.

**Et un refus, un seul, mais indispensable : « géométrie ».** Le mot commence
par les mêmes lettres et se dit cent fois par heure dans cette salle. Le « etri »
qui suit le m le distingue de « géo mètre », et c'est tout ce qui les sépare. Un
mot-clé qui se réveille tout seul est pire qu'un mot-clé sourd.

Mesuré : **trente-cinq transcriptions plausibles, trente-cinq réveils** — contre
vingt-trois auparavant. Et **vingt phrases pièges**, dont géométrie,
géographie, géologie, « mon maître », « ma droite », « mets le point A » :
**aucun faux réveil**.

**Une première version a été mesurée fausse.** Elle s'arrêtait à « geomast » et
laissait « er » derrière elle — que la machine prenait aussitôt pour une
consigne et n'arrivait pas à comprendre. Ce qui suit le mot-clé est la demande ;
il ne doit donc rien en rester. La règle mange maintenant le mot entier.

**Et la sonde a d'abord épuisé ce qu'elle observait.** Première version : chaque
forme faisait un arrêt puis un redémarrage du micro. Au bout de cinquante-cinq
cycles, la garde anti-rafale du module — qui existe pour ne pas harceler le
navigateur — coupait l'oreille pour de bon, et les sections suivantes
rougissaient sans rien avoir à se reprocher. La règle du mot-clé est désormais
éprouvée telle quelle, comme la fonction pure qu'elle est, et seules cinq formes
font le trajet complet.

---

### « C'est pas beau, le cercle rouge autour »

Le mot est juste : un anneau rouge de trois pixels autour de la feuille tire
l'œil plus fort que la figure qu'on est en train de construire — et il clignote
une fois par seconde, ce qui est le rythme d'une alarme.

Il devient une **lueur** posée à l'intérieur du bord, qui se voit du fond de la
salle sans rien encadrer, et qui respire en deux secondes et demie.

**La sonde ne mesure plus une règle de style, mais des pixels peints.** Elle
lisait l'épaisseur de la bordure du pseudo-élément : c'était mesurer un choix
d'habillage, et le jour où l'anneau est devenu une lueur, elle a rougi alors que
la feuille était toujours marquée. Elle photographie maintenant le bord de la
feuille et compte le rouge qu'il gagne quand l'écoute commence : **−0,27 au
repos, +11,33 pendant l'écoute**, et retour à −0,16 quand le micro s'éteint.
C'est le navigateur lui-même qui décode l'image — on la lui rend en data-URL.
Cette mesure-là survivra au prochain changement d'allure.

**Un troisième garde-fou retiré.** La fonction qui peint la pastille effaçait le
halo « au cas où l'on peindrait alors que le micro est éteint ». Instrumenté
puis exercé — micro basculé douze fois, consignes dictées entre deux, veille
laissée revenir — ce chemin n'a **jamais** été parcouru : la fonction d'arrêt
efface elle-même, et la bascule trois lignes plus haut éteint déjà le halo pour
toute classe autre que « consigne ». Troisième retrait de la semaine, et cette
fois la preuve n'est pas un raisonnement mais un compteur : zéro.

Sept sabotages, sept rouges.

---

### Ce que pèse la voix, et avec quoi elle est faite

La question a été posée, la réponse se mesure. Le module de la voix fait
**18 782 octets**, la dictée **21 796**, les commandes de vue **9 370**, la
pastille et l'onde **3 915** : **52,6 Ko en tout, soit 0,94 %** d'un fichier de
5,49 Mo.

**Aucune bibliothèque tierce.** La page ne charge aucun script extérieur : la
reconnaissance est celle du navigateur (Web Speech API), l'onde est faite avec
l'API audio du navigateur. Rien à télécharger, rien à installer, ni compte ni
clé.

Les solutions de rechange ont été regardées, chiffres en main. Le plus petit
moteur français qui tournerait en local — Vosk — pèse **42 Mo**, huit fois toute
l'application. Whisper dans le navigateur va de 40 à 200 Mo selon la
quantification et réclame WebGPU pour être rapide. Picovoice Porcupine, qui
serait techniquement la meilleure réponse pour un mot-clé sur mesure, a **mis
fin à son offre gratuite le 30 juin 2026**. Les enveloppes JavaScript (annyang,
artyom) habillent exactement la même API du navigateur : aucun gain.

**Trois réserves, qui comptent pour une classe.** Chrome fait la reconnaissance
sur ses serveurs, pas sur la machine : l'audio part chez Google — le code en
porte la trace, il gère une erreur `network` qui n'aurait aucun sens pour une
reconnaissance locale. Hors connexion, la dictée ne marche donc pas, même si
tout le reste de GéoMaster fonctionne. L'onde, elle, est entièrement locale :
ce second flux ne sert qu'à mesurer un niveau, il n'est ni enregistré ni
transmis.

---
### « Il l'a fait. Puis je lui ai dit de placer un point A sur le cercle. Il n'a pas voulu. »

Une séance réelle, à l'oral, et deux défauts de la même famille — la dictée qui
se mêle de ce que le moteur sait déjà faire.

**Le premier.** « Trace un cercle de centre O et de rayon 5 cm » marchait.
« Place un point A sur le cercle de centre O » répondait *« un rayon, ou un
point du cercle ? »*. La dictée voyait le mot « cercle » et croyait qu'on lui en
commandait un.

Mesuré avant d'écrire une ligne : le moteur écrit, lui, savait déjà tout faire —
le point sur le cercle, et aussi **le rayon, la corde, le diamètre**. Et s'il n'y
a qu'un cercle, il n'y a pas d'ambiguïté : il nomme le centre qu'il a choisi. La
dictée n'avait qu'à se taire.

Sa branche « cercle » ne sert donc plus qu'à **une** chose : résoudre la lettre
du centre contre la figure, parce qu'un « O » dicté arrive souvent en « eau ».
Elle ne garde la phrase que si elle peut vraiment bâtir le cercle ; partout
ailleurs elle la rend au moteur — y compris quand une valeur manque, le moteur
ayant de meilleures phrases d'aide que celles qui étaient écrites là. Trois
lignes d'erreur ont ainsi disparu.

**Deux garde-fous, et ce qu'il a fallu pour les mesurer.** Dans « un rayon DU
cercle », le mot « rayon » vient AVANT « cercle » ; dans « un cercle DE rayon
5 cm », il vient après. Sabotés, ces garde-fous ne faisaient d'abord rougir
personne : les phrases de la sonde étaient déjà rendues au moteur par l'absence
de centre. Il a fallu les tournures qui nomment le centre ET une partie —
« trace une corde du cercle de centre O **passant par A** », « trace un rayon
**de 5 cm** du cercle de centre O ». Sans les garde-fous, mesuré : la corde
devient un cercle passant par A, et le rayon un cercle de rayon 5 cm. La sonde
regardait « est-ce que ça passe » ; elle regarde maintenant **ce qui est tracé**.

---

### « J'ai dit : place le milieu de CE. Il a fait DE. »

Reproduit du premier coup, et même sur une figure où D n'existait pas : la
machine réclamait un point D qu'elle ne connaissait pas.

La lecture des lettres se fait en deux tours. Le premier saute les petits mots —
dans « milieu de A B », « de » est une préposition. Le second les relit comme
des lettres, pour que « le segment DE » donne bien [DE]. Mais au second tour,
« de » était épelé D puis E et **prenait les deux places** avant que « ce » ne
soit seulement lu.

Deux règles, mesurées l'une après l'autre :

1. **En français, le nom vient après la préposition.** « Le milieu DE ce » : le
   premier petit mot relie, le second nomme. Quand plusieurs peuvent se lire
   comme des lettres, c'est donc le **dernier** qui les porte. « Le segment de »,
   qui n'en a qu'un, continue de donner [DE].
2. **Et les lettres doivent être sur la feuille.** À égalité, on préfère le mot
   dont toutes les lettres existent déjà. C'est le miroir exact du défaut : une
   figure qui porte D et E, un « de [DE] » entendu « de ce » — le dernier mot
   donnerait [CE], que la figure ignore, et les lettres connues ramènent au [DE]
   voulu. Si aucun ne convient, le dernier l'emporte tout de même : une feuille
   vide ne doit rien interdire.

Une première version de cette règle **a été jetée** : elle empêchait « de »
d'épeler, mais le laissait glisser un D tout seul dans la liste — on obtenait le
milieu de [DC], et « le milieu de [DE] » cessait de marcher. La bonne règle ne
porte pas sur les petits mots en général, mais sur les **rivaux** : ceux qui
pourraient s'épeler. Un seul a le droit ; les autres restent des prépositions et
ne donnent même pas leur première lettre.

---

### « Ce qui serait drôle, c'est que si on dit Alexa, il nous corrige »

Un élève qui a une enceinte à la maison dira « Alexa » devant la classe : c'est
sûr. La machine répond elle-même, gentiment, et cela dit en une phrase qu'on
parle à GéoMaster — ce qu'aucun écriteau n'apprendra aussi bien.

Trois réponses qui tournent, dans un ordre **fixe** : une sonde ne mesure pas le
hasard. « Ici, c'est GéoMaster. » « Alexa ne sait pas tracer de médiatrice —
moi, si. » « Vous confondez : moi, je fais de la géométrie. »

Ce qui est mesuré n'est pas la plaisanterie, c'est son **innocuité** : elle ne
pose aucun objet, n'écrit aucune consigne, ne change pas l'état, et la veille
reprend d'elle-même au bout de trois secondes et demie. Elle ne répond qu'**en
veille** et qu'à une phrase arrêtée — jamais au milieu d'une consigne, où le mot
serait peut-être une vraie demande.

**Un garde-fou a été retiré.** La fonction vérifiait elle-même qu'on était bien
en veille ; saboté, ce contrôle ne faisait rougir aucune sonde, puisqu'elle n'est
appelée que depuis la branche de veille. Un garde que rien ne peut franchir
n'est pas une sécurité, c'est du décor — et du décor qui laisse croire que la
question a été traitée deux fois. C'est la troisième fois cette semaine qu'un
sabotage sans rouge fait **retirer** du code plutôt qu'ajouter une mesure.

Douze sabotages, douze rouges.

---
### « Ne serait-ce pas mieux de mettre une onde sonore ? Là on voit bien le n'importe quoi qui s'affiche »

La pastille affichait la transcription en direct. Ce n'était pas ce qu'on
disait : c'étaient les **hypothèses successives** de la reconnaissance, qui
changent à chaque syllabe avant de se fixer. « jeaux maître trasse le
saigneman » s'écrivait en grand sous les yeux de la classe pendant qu'on disait
« GéoMaster, trace le segment ». Une machine qui montre ses brouillons a l'air
de dérailler, même quand elle a raison à la fin.

**Une onde dit « je t'entends » sans jamais afficher de fausse phrase.** Sept
barres, dans la pastille, à la place du point qui bat.

**Et elle doit suivre le vrai niveau du micro.** C'est tout le sujet. Des
barres qui s'agiteraient toutes seules seraient un décor : elles diraient
« j'entends » à un micro coupé, à une autorisation refusée, à un ordinateur
muet — et ce serait le défaut que ce journal poursuit depuis cent soixante-dix
entrées. La reconnaissance du navigateur ne donne **aucun** niveau sonore : elle
rend des phrases et rien d'autre. Il a donc fallu écouter le son soi-même — un
second flux, un analyseur, la moyenne quadratique des échantillons.

Si ce niveau ne peut pas être lu, **il n'y a pas d'onde du tout** : le point qui
bat reprend sa place. On ne remplace pas une mesure manquante par une animation.

**Et une onde qui ne bouge pas à l'œil ne vaut guère mieux qu'un décor.** La
première version a été photographiée : sept pixels pour une voix ordinaire, dix-
huit pour un cri, dans un conteneur de dix-huit — il ne se passait rien de
visible. Deux choses clochaient, et les deux ont été mesurées.

D'abord le navigateur **écrase le son**. Par défaut, il applique à tout flux de
micro la réduction de bruit, l'annulation d'écho et le gain automatique :
réglages faits pour la visioconférence, qui mangent exactement ce qu'on veut
mesurer. Trois sons de synthèse envoyés dans le micro du navigateur d'essai —
moyennes quadratiques 0,03, 0,09 et 0,25 — étaient lus cinq fois trop bas. Le
flux est maintenant demandé **brut**. Il ne sert qu'à mesurer un niveau ; il
n'est ni écouté, ni enregistré, ni transmis.

Ensuite le **gain**, réglé sur une cible énoncée : qu'une voix ORDINAIRE
remplisse à peu près la MOITIÉ de l'onde, ce qui laisse voir aussi bien les
montées que les creux. Les trois voix se lisent désormais 0,17, 0,53 et 1, et
le plafond empêche une classe bruyante de tout saturer. L'onde a reçu de la
place : vingt-six pixels au lieu de dix-huit.

**Comment mesurer une onde quand une sonde ne sait pas parler.** La hauteur des
barres est écrite comme une **fonction du niveau**, à part du reste : on lui
donne un niveau, on relit les hauteurs posées. Six paliers, des sommes
strictement croissantes — 21, 36, 53, 66, 83, 100 —, l'onde plate au silence, et
le milieu plus haut que les bords à plein niveau. Une onde tirée au hasard
passerait pour vivante à l'œil ; elle est prise ici.

Et le navigateur de la sonde reçoit un **micro de synthèse** (`--use-fake-device-for-media-stream`),
sans quoi le flux ne s'ouvre jamais et la section resterait verte en ne mesurant
rien.

**Et surtout : un vrai son entre dans la sonde.** Une fonction impeccable
nourrie par une constante ferait une onde morte ; il fallait donc mesurer le
bout de la chaîne. La sonde fabrique un petit son de voix — deux harmoniques et
une enveloppe lente —, le fait jouer **à la place du microphone** du navigateur,
et compare le silence à la voix : 0,000 contre 0,53, barres 4/4/4/4/4/4/4 contre
9/12/14/15/14/12/9. C'est cette mesure, et elle seule, qui a trouvé la réduction
de bruit.

**Quatre sabotages ont accusé la sonde, et l'ont rendue plus dure.**

1. « Les hypothèses reviennent à l'écran » ne rougissait pas : la sonde lisait
   la pastille **après** deux hypothèses, et la seconde avait recouvert la
   première. Elle la lit maintenant après chacune.
2. « L'onde ne s'anime jamais » ne rougissait pas non plus : les hauteurs
   peuvent être une belle fonction du niveau sans que personne ne la nourrisse.
   Il a fallu relire **ce qui a été peint**, et non ce qui aurait pu l'être.
3. « Le micro de synthèse donne un niveau non nul » tenait à un micro factice
   qui pouvait très bien être muet : deux zéros qui se ressemblent ne prouvent
   rien. La mesure a déménagé là où un vrai son la garantit.
4. La section « il revient en veille tout seul » héritait de l'état laissé par
   sa voisine. Elle est restée verte tant que cet état se trouvait être le bon,
   et a rougi le jour où une section a été insérée avant elle. Une sonde qui
   dépend de l'ordre de ses voisines ne mesure pas ce qu'elle croit.

---

### « Il faudrait des instructions pour zoomer » et « montre en plein écran »

Deux demandes, une seule famille : **des commandes de vue, pas de figure**.
Elles ne construisent rien, elles déplacent le regard.

**Ce qui marchait déjà, et qui a été vérifié avant d'écrire une ligne.** La
crainte était que « place un point en haut à gauche » ne tienne pas quand la
feuille est dézoomée. Mesuré aux cinq réglages de vue — zoom 1, 0,4, 2,5, et
deux vues décalées — le point tombe **toujours** à l'écran en (310, 238), c'est-
à-dire en haut à gauche de ce qu'on voit. L'écart demandé est divisé par le
zoom : le code le faisait déjà.

**Le zoom garde le milieu de l'écran.** Les boutons + et − de la barre font
`view.zoom *= 1.1` sans ancre : le point du monde qui reste fixe est celui de
l'origine de la vue, un coin — donc ce qu'on regardait s'en va. Mesuré sur deux
crans : avec ancre, le point du milieu reste à (646, 425) ; sans ancre, il
glisse à (782, 514). La sonde mesure les deux, pour prouver qu'elle sait voir la
différence.

**Les formules reconnues** : zoome, dézoome, zoom avant, zoom arrière,
agrandis, grossis, réduis, éloigne, recule, rapproche, taille normale, zoom
normal, cent pour cent, montre tout, tout voir, vue d'ensemble, cadre la figure,
recentre, mode tableau, au tableau, plein écran, en grand, sors du plein écran,
quitte le tableau, petit écran.

**Le plein écran est réservé à un geste.** Le navigateur ne l'accorde qu'à la
suite d'un clic ou d'une touche ; une phrase dite n'en est pas un. On le **sait**
avant d'essayer, grâce à `navigator.userActivation`, au lieu de lancer une
demande refusée en silence. Et quand elle part quand même, on ne croit pas la
promesse sur parole : mesuré, elle peut se résoudre **sans que rien ne se
passe** — aucun refus, aucune erreur, et pas de plein écran. La preuve, c'est
`document.fullscreenElement`, qu'on relit 400 ms plus tard. À défaut, la vue
tableau remplit la fenêtre et le logiciel dit pourquoi.

C'est ce cas-là — la demande qui dit oui sans rien faire — qui manquait à la
sonde : le sabotage qui retirait la vérification différée ne rougissait pas,
le refus étant déjà attrapé ailleurs.

**Une commande de vue ne reste pas dans l'énoncé.** « Zoome » n'est pas une
étape de construction : la garder dans la liste des consignes, c'est la rejouer
à chaque relecture et voir la figure sauter sept fois. La ligne se vide, et la
vue, elle, a bien bougé — les deux sont mesurés.

**Et « agrandis » pourrait un jour vouloir dire autre chose** : il y a une
homothétie dans les constructions magiques. Une phrase qui porte un rapport ou
un coefficient n'est donc pas une commande de vue et passe son chemin.

**Le même piège d'accent, une troisième fois.** `/\b[ée]loigne/` ne s'accroche
**jamais** à « éloigne » : la frontière de mot de JavaScript ne connaît que
`[A-Za-z0-9_]`, et « é » n'en est pas. Après deux réparations muettes dans ce
fichier pour la même raison, la commande de vue normalise la phrase une fois
pour toutes et n'écrit ses tournures qu'en lettres nues — ce qui fait du même
coup que la phrase tapée au clavier et la phrase dictée, qui arrive déjà sans
accents, suivent exactement le même chemin.

**Un détail qui disait faux** : « Montre tout » sur une feuille vide répondait
« Toute la figure est visible ». Les bornes de la scène existent même sans
objet — ce sont celles de la page —, et les cadrer est utile. C'est le mot qui
était faux ; il dit maintenant « toute la feuille ».

**Et la suite complète a trouvé ce que la sonde ne cherchait pas** — le même
défaut, commis en le réparant. « Place le point le plus **ÉLOIGNÉ** de la
droite (OQ) » partait dézoomer : un seul mot suffisait à détourner la phrase.
Un impératif nu — éloigne, réduis, agrandis, cadre, recentre — n'est une
commande que s'il **commande**, c'est-à-dire en tête de phrase, là où se met un
verbe. « Zoome » et « plein écran », qui ne désignent rien d'autre, restent
reconnus partout. Le cas est entré dans la sonde avec « le CADRE du triangle »,
qui n'est pas un cadrage.

Douze sabotages, douze rouges, dont « la vue passe APRÈS les bâtisseurs », qui
en fait rougir vingt-deux — et qui, en passant, montre ce que faisait « Cadre
la figure » quand aucune commande de vue ne l'attrapait : **un carré CDEF**.

---
### « Il comprend la couleur et la localisation des points pour des points qui n'existent pas encore ? »

Une question, trois défauts, et deux d'entre eux venaient d'être écrits la
veille. Aucun n'aurait été trouvé en relisant le code : il a fallu poser les
phrases à la machine et regarder la figure.

**Ce qui marchait déjà.** Le moteur des consignes écrites comprend la couleur
et le style — « Trace le segment [AB] en rouge » donne un segment `#e53935`,
« en pointillés » donne des tirets — et les places de la feuille : « en haut à
gauche » pose le point à (310, 238) au lieu de (646, 425). Il place même « à
3 cm de B ». La réponse à la question était donc oui, et le travail a consisté
à trouver pourquoi elle était non en pratique.

**Premier défaut, et le plus vilain : « à droite » traçait une droite.**

| phrase | ce qu'on obtenait |
|---|---|
| `Place le point A en bas à droite` | **une droite**, au bon endroit, et aucun point A |
| `Place le point A à droite` | **une droite** |
| `Trace le segment [AB] à droite` | la **droite** (AB), alors que les crochets disaient le contraire |
| `Place le point A au milieu` | « De quoi ? » |
| `Place le point A en haut à **gauche**` | ✓ un point |

La gauche marchait, la droite non. Le mot « gauche » ne désigne aucun objet de
géométrie ; « droite », si. C'est une réponse fausse qui a l'air juste — la
pire espèce, et celle que ce dépôt poursuit depuis cent soixante-dix entrées.

**La cause était un désaccord entre deux lecteurs de place.** Le logiciel en a
deux. `GM_DESIGNATION.places` exige **les deux moitiés**, la tournure ET le
support — « au milieu de la **page** » — et le commentaire qui l'accompagne
explique pourquoi : sans le support, le seul mot « milieu » mangerait « le
milieu de [AB] ». C'est juste. Mais `cslOu`, lui, accepte la tournure **nue** —
« en bas à droite », sans support — parce que c'est ainsi qu'on parle, et son
propre commentaire dit déjà : *« À droite demande de la prudence : en géométrie,
une droite est un objet. »*

La prudence n'avait été appliquée qu'au côté PLACE. La place nue était comprise
comme une place, **puis son mot restait dans la phrase** et nommait un objet.

La réparation tient en une ligne, posée là où la place vient d'être lue et
rangée : une place lue n'est plus un mot. « À droite de A » n'en est pas une —
elle situe par rapport à un objet — et reste intacte.

**Et une expression régulière fausse, trouvée par la mesure.** La première
version de cette ligne n'a rien changé : `/\b[àa]\s+droite\b/` ne s'accroche
**jamais** à un « à » accentué, parce que la frontière de mot de JavaScript ne
connaît que `[A-Za-z0-9_]`. C'est exactement pourquoi `cslOu`, vingt lignes
plus haut, préfixe sa chaîne d'une espace au lieu d'employer `\b`. Le même
piège, deux fois, dans le même fichier.

**Deuxième défaut : la dictée vocale jetait ce qu'elle ne modélisait pas.**
Elle réécrit la phrase entendue sous sa forme canonique ; tout le reste tombait
au passage, sans un mot :

```
« trace le segment ab EN ROUGE »      → « Trace le segment [AB] »
« place le point a EN HAUT À GAUCHE » → « Place le point N »   (!)
```

Le second mérite son point d'exclamation : le « a » du nom était sauté comme
s'il était le « à » d'une tournure, puis « en » était lu comme la lettre N. Le
point s'appelait N et se posait au centre.

La règle qui existait déjà pour « tel que » s'étend donc aux couleurs, aux
styles et aux places : **quand le moteur en sait plus que nous, on ne s'en
mêle pas** — la phrase passe entière. La recomposition continue de servir là où
rien ne se perd : c'est elle qui écrit les crochets et les parenthèses du cours.

**Troisième défaut, et il n'a été trouvé que par un sabotage qui ne rougissait
pas.** On avait ajouté une résolution de lettre pour le passe-plat : le mot
suivant « point » ou « centre » devenait sa lettre. Le sabotage qui la retirait
ne faisait rien rougir — ce qui accuse toujours la sonde. En mesurant pour de
bon : **le moteur résout déjà « place le point CE »**. « Ce », « ces » et
« se » donnent tous C, sans notre aide. La moitié « point » était du code mort,
et doubler ce que le moteur sait faire est exactement la faute qui avait fait
jeter la grammaire vocale entière la veille.

Mais la moitié « centre » manquait vraiment : « cercle de centre CES » posait
un centre **neuf** nommé A à côté du C qui était sur la feuille. On n'a donc
gardé que ce mot-là.

Et une seconde fois le sabotage a corrigé la sonde : « le centre prend
n'importe quelle lettre » ne rougissait pas, parce que « ces » n'a qu'une
lettre possible — la figure n'y change rien. Il faut un homophone **ambigu**
pour mesurer qu'on regarde la feuille : « se », qui peut être C ou S.

**Un ajout aussi retiré pour la même raison** : « en » avait été rangé parmi
les petits mots pour qu'il ne soit plus lu comme la lettre N. Rien ne le
mesurait une fois la règle des places posée — et il cassait « la médiatrice de
[NP] » dictée « de en pé ». Un ajout qu'aucune sonde n'exerce est du poids mort,
même quand il part d'une bonne intention.

**Ce qui est dit au lieu d'être fait en douce.** « Trace un point à droite de
A » situe par rapport à un objet ; le logiciel ne sait pas encore calculer cette
place. Il ne trace plus de droite — mais il ne pose pas non plus le point en
silence : il dit que cette place n'a pas été honorée et rappelle celles qu'il
suit. Poser la figure en ignorant la demande sans rien dire serait le défaut
que ce journal combat page après page.

Onze sabotages, onze rouges — dont « la place lue reste un mot » (sept rouges),
« la dictée recompose malgré la couleur » (huit), et « la réparation emporte
aussi les vraies droites » (quatre), celui qui garde les droites légitimes :
(AB), (d), [AB), les deux d'un coup et les parallèles.

---
### « J'aimerais bien un micro allumé en continu et qui réagit au mot clef GéoMaster »

La demande disait trois choses, et la troisième était la plus importante :
*« on donne alors la consigne et visuellement on voit qu'il est en consigne. »*
Un micro allumé en permanence dans une salle de classe pose une question qui
n'est pas technique — savoir, à tout instant, s'il écoute.

**Ce qui a failli être construit, et pourquoi c'était une faute.** La première
version écrite ici était une grammaire vocale complète : elle lisait la phrase,
en tirait un cercle ou une perpendiculaire, et les posait elle-même sur la
figure. Elle fonctionnait. Vingt et une phrases mesurées, toutes justes.

Elle a été jetée entière.

GéoMaster sait déjà exécuter une consigne **écrite** — c'est la case « Écrivez
ce que vous voulez tracer » du premier écran, et elle comprend quinze formes, y
compris *« Trace un triangle ABC tel que AB = 5 cm, AC = 4 cm et BC = 3 cm »*,
qu'elle construit à la règle et au compas si on le lui demande. Une grammaire
vocale qui construit de son côté pose une **seconde sorte d'objets** sur la même
feuille, avec ses propres défauts, ses propres oublis, et deux endroits à tenir
à jour pour chaque nouveauté. Le jour où le moteur écrit apprend le losange, la
voix, elle, l'ignore encore.

Mesure qui a tranché, faite avant d'écrire une ligne de plus — on donne au
moteur existant les phrases que la grammaire vocale prétendait savoir faire :

| phrase écrite | moteur existant |
|---|---|
| `Trace un cercle de centre A et de rayon 5 cm` | ✓ Cercle de centre A de rayon 5 cm |
| `Trace la perpendiculaire à (AB) passant par C` | ✓ Perpendiculaire à (AB) passant par C |
| `Trace la médiatrice de [AB]` | ✓ Médiatrice de [AB] |
| `Place le milieu de [AB]` | ✓ D est le milieu de [AB] |
| `Trace un triangle ABC tel que AB = 5 cm…` | ✓ Triangle ABC |

Quinze formes essayées, quinze comprises. **Il n'y avait rien à réécrire.** Ce
qui manquait n'était pas un moteur, c'était un traducteur : le moteur attend
« 5 cm », l'oreille entend « cinq centimètres » ; le moteur attend « C », la
classe dit « ces ».

**Ce qui a été construit à la place.** La dictée ne construit rien. Elle écrit.

```
« dessine un cercle de centre ces et de rayon cinq centimètres »
                            ↓
« Trace un cercle de centre C et de rayon 5 cm »
                            ↓
          le moteur des consignes écrites
```

Et la phrase dictée entre dans la **même liste** que celles tapées à la main :
même exécution, même historique, même compteur des phrases incomprises. Mesuré :
une consigne dictée laisse une ligne « Trace le segment [AB] » à l'état `ok`,
écrite comme on l'aurait tapée.

**Ce qu'elle ne comprend pas, elle ne le jette pas.** Une phrase inconnue passe
telle quelle au moteur, les nombres remis en chiffres. C'est ainsi que *« trace
un losange »* — mot que la dictée ignore — produit un losange EFGH, et que
*« trace un triangle abc tel que ab égale cinq centimètres… »* devient `trace un
triangle abc tel que ab = 5 cm…` et construit le triangle. **La dictée hérite de
tout ce que le moteur apprendra**, sans qu'on y touche.

Un défaut attrapé là : `un` devenait `1`. « trace **un** triangle » → « trace
**1** triangle ». L'article est un nombre en français ; il ne se chiffre que
devant une unité, de sorte que « de rayon un centimètre » vaut bien 1 cm.

**Les homophones.** Une classe ne dit pas des lettres, elle dit des mots : *ces*,
*se*, *elle*, *j'ai*, *eau*, *euh*. La règle retenue est de préférer **la lettre
qui est déjà sur la figure** — mesuré aux deux bouts : « cercle de centre **se** »
donne C sur une figure qui porte un C, et S sur une figure qui porte un S. Et le
« à » de « perpendiculaire **à** AB » n'est pas pris pour le point A, ni le
« de » de « segment **de** A à B » pour le point D.

**L'état qui se voit.** Trois aspects, et le milieu est celui qui compte :

- **éteint** — rien du tout, et c'est l'état au chargement ;
- **veille** — une pastille pâle, un point qui bat lentement, « dites
  “GéoMaster” » ;
- **en consigne** — la pastille s'ouvre, prend la couleur du thème, le point
  devient rouge et bat en onde, **et la feuille elle-même s'entoure d'un halo
  rouge**. Mesuré sur l'élément : 3 px de `rgb(255, 92, 92)`.

Le halo n'est pas une coquetterie. Une pastille en haut de l'écran se regarde ;
la feuille, on l'a déjà sous les yeux. Le sabotage « le halo est une classe sans
effet » — bordure mise à zéro, classe toujours posée — a bien rougi : la sonde
mesure des pixels peints, pas un nom de classe.

**Ce qui n'est pas mesuré, et qui est dit franchement.** La reconnaissance
elle-même appartient au navigateur. La sonde ne sait pas parler ; elle entre par
`GM_VOIX.entendu(texte, finale)`, le seuil où la parole est déjà devenue du
texte. Tout ce qui est en aval — le mot-clé, les trois états, la dictée, la
construction — se mesure sans micro. Ce qui est en amont ne se mesure pas ici :
ni le son, ni la qualité de la transcription, ni le réseau.

**Et le prix, qui n'est pas technique.** « Allumé en continu », avec la
reconnaissance du navigateur, veut dire que le son de la classe part en continu
chez l'éditeur du navigateur. C'est pourquoi le micro est **éteint au
chargement**, pourquoi il faut un geste pour l'allumer, et pourquoi la première
fois le logiciel le dit en toutes lettres au lieu de s'allumer en silence. Le
sabotage « le micro est allumé dès le chargement » fait rougir trois mesures.

Le bouton se retire de la barre là où le navigateur ne sait pas écouter : une
commande qui ne peut rien faire n'a rien à faire dans une barre d'outils. La
promesse hors-ligne du fichier unique tient — tout le reste de GéoMaster
fonctionne sans réseau ; seule cette case-là n'y arrive pas, et elle le dit.

Treize sabotages, treize rouges — dont « le mot-clé n'est plus exigé : tout
réveille », « la dictée court-circuite le moteur et prétend avoir fait »
(cinq rouges), et « ce qu'elle ne comprend pas est jeté au lieu d'aller au
moteur » (six rouges).

---
### « Lorsque le résultat tombe juste, pas la peine de laisser 2 décimales »

Et, dans la même phrase : *« fais comme les calculatrices normales, laisse un
certain nombre de chiffres »*, puis *« n'écris pas le résultat tout de suite,
ou mets une option »*.

#### Ce qui était faux

Le réglage « Décimales » était figé sur **2**. Un périmètre de 6 cm s'écrivait
donc « 6,00 cm », une aire juste « 8,00 cm² », et un tiers « 0,33 » — ce
qu'aucune machine n'affiche. L'option « Auto » existait depuis le début et
personne ne l'avait jamais vue, parce qu'elle n'était pas celle qui était
cochée.

Une calculatrice de collège ne compte pas les décimales : elle tient un
**nombre de chiffres**. Dix. Et elle laisse tomber les zéros qui ne disent
rien.

| ce qu'on tape | avant | maintenant |
|---|---|---|
| `périmètre(ABC)` | 13,66 cm | 13,65685425 cm |
| `12/4` | 3,00 | 3 |
| `1/3` | 0,33 | 0,3333333333 |
| `2/3` | 0,67 | 0,6666666667 |
| `0,1+0,2` | 0,30 | 0,3 |
| `123456789×1000` | 123456789000,00 | 1,23456789×10¹¹ |

Le dernier chiffre est arrondi, comme sur la machine ; au-delà de dix
milliards et en deçà du milliardième, on passe à la puissance de dix, écrite
en exposant. **Et le réglage n'a pas disparu** : qui demande deux décimales
les obtient toujours — c'est mesuré, parce qu'une correction qui emporte le
réglage qu'elle corrige est une régression.

#### Un détail qui a coûté dix minutes

Le « + » de `e+11` survivait : la table des exposants donnait la chaîne vide
pour ce signe, et `HAUT[c] || c` retombait sur le caractère d'origine, la
chaîne vide étant fausse en JavaScript. L'écran affichait « ×10**+**¹¹ ».

#### Le résultat attend qu'on le demande

Une machine ne répond qu'à « = ». L'écran se tait donc tant que la ligne n'a
pas été validée — **et dès qu'on la modifie, il se tait de nouveau.** C'est la
même règle qu'il y a quelques jours, sous une autre forme : *un écran qui
garde une réponse périmée ment.* Un résultat qui reste affiché pendant qu'on
change l'expression est exactement ce cas-là.

L'état en haut de l'écran se tait aussi : « DEG · **EXACT** » et l'unité
annonçaient la nature du résultat avant qu'on ait appuyé sur la touche.

Le mode « à mesure » reste à un clic dans Outils, et les deux réglages — les
décimales et le moment — se retiennent d'une séance à l'autre.

#### Et l'onglet Figure ne suit pas la machine

Mesuré en le changeant : la liste des longueurs s'est mise à écrire
« 5,656854249 cm » pour un trait que la feuille annonce « 5,7 cm » à côté. Dix
chiffres sur une longueur relevée au pixel n'ont aucun sens. **Une mesure
n'est pas un calcul** : la liste arrondit au centième et laisse tomber les
zéros — « 4 cm », « 5,66 cm ».

#### Une sonde que j'allais corriger dans le mauvais sens

Deux mesures sont restées rouges après le changement : le texte posé sur la
figure disait toujours « AB+BC = 8,00 cm ». J'ai commencé par corriger la
sonde — et c'est elle qui avait raison : elle pose ce texte en demandant
**explicitement** deux décimales, justement pour vérifier que le réglage est
respecté. « 8,00 cm » était la bonne réponse.

**Sabotages mesurés, dix sur dix rouges :** le résultat affiché sans qu'on le
demande, 2 ; l'écran qui garde le dernier au lieu de se taire, 3 ; le réglage
reparti sur deux décimales, 14 ; les zéros inutiles gardés, 10 ; dix chiffres
ramenés à quatre, 5 ; la puissance de dix écrite à plat, 2 ; le choix non
retenu, 1 ; l'état qui trahit le résultat avant validation, 1 ; le nombre de
décimales demandé ignoré, 1 ; l'onglet Figure repassé aux dix chiffres, 1.

---

### « Pourquoi ne reprends-tu pas l'affichage de calculatrice sur git ? »

La capture montrait une ligne de calcul où le signe **+** était empilé en
numérateur au-dessus d'un 5, et, sous l'écran, le message « *« / » arrive sans
nombre devant* ». Puis, dans la foulée : *« il faut aussi 4 flèches de
direction pour se déplacer »*, et *« et même les puissances qui sont mal en
exposant »*.

Trois reproches, une seule cause.

#### Ce que je faisais, et pourquoi ça ne pouvait pas marcher

J'éditais une **chaîne de caractères**. La touche a/b ne pouvait donc qu'écrire
`/` à l'endroit du curseur, et le dessin, en relisant cette chaîne, empilait ce
qu'il trouvait devant le slash. Ce qu'il trouvait, après « + », c'était le
« + ». D'où un opérateur posé en numérateur.

Sur une chaîne, aucun des trois reproches n'a de remède :

- **une fraction** n'a pas de « cases » : il n'y a qu'un texte et un endroit
  où l'on écrit, donc rien ne peut dire « ici, il manque le dénominateur » ;
- **les flèches ▲ et ▼** n'ont aucun sens : il n'y a pas de haut dans
  « 3+4 » ;
- **l'exposant** ne peut pas être tenu par la structure, puisqu'il n'y en a
  pas — il n'est qu'un `^` dans du texte.

#### Ce que le dépôt « calculatrice » fait, et que j'aurais dû reprendre

Il n'édite pas une chaîne : il édite un **arbre**. Une fraction est un nœud à
deux cases, une racine un nœud à une case, et le curseur **descend dedans**.
Une case vide se dessine en pointillés ; celle où l'on écrit est pleine.

C'est la technique qui a été reprise, et rien d'autre : aucun habillage, aucune
table de modèle, aucun clavier de marque. Les six machines émulées dans ce
dépôt-là sont des produits réels ; on ne les copie pas.

Deux modules nouveaux, `GM_EDIT` (l'arbre et les gestes) et `GM_VUE` (le
dessin, le texte, et la relecture d'un texte en arbre). Le texte reste la
vérité pour le **moteur** : l'arbre se sérialise dans `#calcInput`, que tout le
reste du logiciel lit comme avant — les étiquettes posées sur la figure, le
ruban, les sondes. Le champ est devenu un **miroir en lecture seule**, avec son
curseur à la bonne place ; on y tape par le clavier physique, qui écrit dans
l'arbre.

#### Les quatre flèches n'ajoutent pas une rangée

« n! » et « Ans » quittent le clavier pour le tiroir fx, qui portait déjà la
première et porte maintenant la seconde. **Trente-neuf touches avant,
trente-neuf après** : le panneau garde sa taille, et la croix est lisible —
◀ ▲ ▶ sur la première rangée, ▼ juste sous ▲. `Ans` reste par ailleurs sur
(−) en seconde fonction.

#### L'exposant : la règle était écrite, et ne faisait rien

`.gmc-pw` portait `vertical-align: super`. Cette propriété n'agit que dans une
boîte **en ligne** ; depuis que les fractions s'empilent, la ligne de calcul est
une boîte **flex**, où `vertical-align` n'a aucun effet. Le 2 de 3² restait donc
sur la ligne. On le remonte maintenant soi-même — la même remarque est écrite
en commentaire au-dessus de la même règle dans le dépôt « calculatrice ».

Mesuré, et c'est la seule façon honnête de le mesurer : le milieu de
l'exposant est **4,8 px plus haut** que celui du 3, et il est écrit en 11 px
contre 20.

#### Trois défauts trouvés en mesurant, pas en relisant

1. **Une parenthèse qu'on n'a pas fermée se refermait toute seule.** En
   relisant « (2+3 », l'arbre en posait une à la fin : l'écran montrait
   « (2+3) » et répondait 5 à qui venait d'écrire une expression incomplète.
   C'est exactement le défaut corrigé il y a quelques jours dans l'ancien
   rendu, revenu par la porte du nouveau modèle — et c'est la sonde d'alors
   qui l'a repris.
2. **La touche `)` ajoutait une parenthèse** au lieu de sortir du bloc : un
   bloc n'a plus de parenthèse à fermer. Elle termine maintenant ce qu'on
   écrivait, et n'écrit une vraie parenthèse que hors de tout bloc.
3. **Le geste exact de la capture**, rejoué sur les vraies touches : après
   « 5² », la touche a/b avalait le **carré tout seul** et laissait son 5
   dehors — l'écran montrait un « ² » en numérateur et la machine répondait
   « ^ arrive sans nombre devant ». Un exposant appartient à sa base ; on
   remonte donc jusqu'à elle, et c'est 5² qui monte.

Et un quatrième, vu sur une capture d'écran que j'ai prise pour vérifier mon
propre travail : **deux curseurs**. Une racine qui contient une fraction est
active elle aussi, et chaque bloc actif dessinait le sien. Seul le plus profond
le fait désormais.

#### Deux fois, c'est la sonde que le sabotage a accusée

- « ÷ pose une fraction empilée » **ne rougissait pas** : ma mesure appelait
  l'action `car:/` au lieu d'appuyer sur la **touche**. On interroge l'ouvrage,
  pas la méthode — la sonde clique maintenant sur `÷` et sur `a/b` par leur
  libellé.
- « la flèche ▼ quitte le clavier » faisait **tomber** la sonde : elle mesurait
  la position d'une touche absente. Une sonde doit rougir, jamais tomber.

**Sabotages mesurés, dix sur dix rouges :** la fraction qui n'avale plus rien,
4 ; la fraction qui avale tout, opérateur compris — le défaut de la capture —,
2 ; les cases vides non dessinées, 2 ; l'exposant rendu à `vertical-align`,
1 ; ▲ et ▼ muettes, 2 ; ⌫ qui emporte le contenu du bloc, 1 ; ÷ qui empile,
1 ; l'exposant avalé sans sa base, 2 ; chaque bloc dessinant son curseur, 1 ;
la flèche ▼ retirée du clavier, 2.

---

### « 3,5 + 1 » répondait 6

*« La calculatrice est un peu désuète. »*

Avant de la redessiner, je lui ai posé les cinquante expressions qu'un élève de
collège tape vraiment. Onze lignes étaient fausses ou muettes. Les deux
premières sont les pires :

    3,5 + 1   →  6          0,5 × 4  →  20

La virgule française était lue comme le séparateur d'arguments. « 3,5+1 »
devenait trois nombres, et la machine répondait quelque chose. **Pas une
erreur : une réponse.** Un élève qui écrit son nombre à la française obtenait
un résultat faux sans le moindre signal — et il n'avait aucune raison de se
méfier, puisqu'il venait de taper ce qu'on lui apprend à écrire.

Les autres se taisaient, ce qui est moins grave et plus visible :
`round(3,14159 ; 2)` — deux expressions régulières qui se marchaient dessus —,
`-3^2` — JavaScript *refuse* `-3 ** 2` —, `2π`, `2(3+4)`, `AB²`, `PGCD(12;18)`,
et `Angle(A, B, C)` dès qu'on mettait des espaces. Deux mentaient franchement :
`1/0` rendait `Infinity`, `√(-1)` rendait `NaN`.

**Et l'écran gardait les réponses périmées.** Mesuré au clavier : on tape
`2+2`, il affiche 4 ; on tape `(2+3`, il affiche toujours 4 ; on tape `pipo`,
il affiche toujours 4. L'ancienne `calculate()` ne touchait pas à l'écran quand
l'évaluation échouait, de sorte que le résultat précédent restait là comme s'il
répondait à la question qu'on venait de poser. C'est le défaut qui traverse ce
journal, dans sa forme la plus nue : faire quelque chose de plausible sans dire
qu'on a ignoré la demande.

La cause commune tient en deux lignes de l'ancien code : une pile de
remplacements de texte, puis `new Function('return ' + expr)`. Ce n'est pas un
moteur de calcul, c'est une suite de paris sur l'écriture de l'élève.

À la place, un lexique et une descente récursive. Trois conséquences :

- **la virgule est décimale entre deux chiffres, séparatrice partout ailleurs**,
  donc `3,5+1` et `round(3.14159,2)` coexistent — et une virgule en *tête* de
  nombre n'est décimale que là où un opérande est attendu, sans quoi le « ,2 »
  de `round(3.14159,2)` redevient 0,2 et la multiplication implicite répond 1 ;
- **chaque erreur a un nom**, écrit sous le résultat : « le point D n'existe pas
  sur la figure », « il manque une parenthèse fermante », « division par zéro »,
  « A tout seul n'est pas une longueur : écrivez AB » ;
- **les longueurs portent une unité, et le degré se propage** : `AB` en cm,
  `AB×BC` en cm², `AB/BC` sans unité, `√(AB²+BC²)` en cm, `∠ABC` en degrés. La
  calculatrice répondait « 9.20 » — point décimal, aucune unité — pendant que
  la figure, dans la même fenêtre, disait « 4,80 cm ».

#### La fraction qu'il ne fallait pas proposer

Le moteur sait rendre les formes exactes : `7/2`, `11/12`, `4√2`, `3π/2`,
`√2/2`. La première version les proposait partout, et la sonde a sorti ceci :

    périmètre(ABC) = 13,656854…   →   « 47321/3465 »

C'est juste à 1e-9 près, et c'est une absurdité. Une longueur lue sur la figure
est une **mesure** : elle tombe toujours près d'une fraction à quatre chiffres,
parce qu'il y en a cent millions. La même étourderie faisait annoncer « 3/2 »
à qui tapait simplement `1,5`.

On ne propose donc une fraction que si l'élève a **divisé**, et jamais sur une
valeur venue de la feuille. Les radicaux et les multiples de π restent — ils
sont gardés par une revérification à 1e-9 qu'une mesure quelconque ne passe
pas : `2^100` ne devient pas un multiple de π, `√2+√3` ne devient pas un
radical fabriqué. C'est la leçon déjà écrite dans l'autre dépôt, où `2^100`
s'affichait « 4,03e+29 π » : une forme exacte ne se devine pas sur le résultat,
elle se déduit de ce que l'expression **contenait**.

#### Un sabotage qui ne rougit pas accuse la sonde

Le premier sabotage de la virgule n'a rien fait rougir. J'ai d'abord cru la
sonde solide et le code robuste ; c'était faux des deux côtés. J'avais désarmé
la règle de la virgule *en tête de nombre*, pas celle qui court *à l'intérieur*
d'un nombre — deux règles différentes, au même endroit du lexique. Visé
correctement, le même sabotage sort 6 rouges, et celui de la virgule de tête 1.
Sans cette vérification, j'aurais écrit dans ce journal que la sonde protégeait
une chose qu'elle ne regardait pas.

**Sabotages mesurés** : virgule décimale ôtée du lexique, 6 rouges ; virgule de
tête non gardée, 1 ; écran qui garde la réponse périmée, 3 ; longueurs privées
de leur degré, 9 ; fraction inventée sur une mesure, 3 ; erreur privée de son
nom, 1 ; texte vivant privé de son unité, 4.

**Et le coût, puisqu'on remplace du code qui marchait :** 5,3 µs par évaluation
de `AB+BC`, contre 6,8 µs pour l'ancienne pile d'expressions régulières. Le
moteur à jetons est plus rapide que ce qu'il remplace — et la feuille n'est plus
relue une fois par texte vivant et par image, mais une fois par image.

---

### Ce qui faisait « vieillot » n'était pas la couleur, c'était la sérigraphie

*« C'est plus joli mais ça fait vieillot. »*

La première maquette avait de vraies touches : relief, liseré, biseau, et la
seconde fonction imprimée en ambre au-dessus de chacune. J'avais pris la
demande — « des boutons un peu plus réalistes » — au pied de la lettre, et
obtenu une machine de 1995. Le verdict est tombé en six mots.

Ce qui date n'est pas la couleur : **c'est la sérigraphie**. Quarante petits
libellés au-dessus de quarante touches, qu'on ne lit jamais et qui remplissent
l'écran de bruit. Une calculatrice les imprime parce qu'elle n'a pas le choix :
le plastique ne change pas. Un écran, lui, peut changer.

Alors rien n'est imprimé. Appuyer sur **2nde** remplace le libellé *sur* la
touche — 26 touches changent de visage, mesuré — et la couche retombe après une
seule frappe, comme sur une vraie machine. Et tout ce qui ne tient pas sur le
clavier vit dans le tiroir **`fx`** : 34 fonctions rangées par thème et
cherchables. « pgcd » en laisse une, « racine » en laisse trois, un mot inconnu
le dit. C'est là que tient « un peu plus de fonctions » sans charger l'écran.

#### Les couleurs ne sont pas les siennes

*« Et surtout le mode en fonction du mode choisi pour GéoMaster. »*

Le panneau n'a donc pas de mode clair ni de mode sombre à lui : il lit les
jetons `--f-fond`, `--f-encre`, `--f-trait`, `--f-tete`, `--f-pale` que porte
déjà toute fenêtre, et suit les neuf habillages. Seul l'accent est défini chez
lui, parce qu'un bleu lisible sur du papier ne l'est plus sur une ardoise :
neuf valeurs posées une à une, jamais calculées.

Deux mesures ont corrigé mon premier jet. La touche « = » portait du blanc sur
l'accent clair des thèmes sombres : **2,2:1**, illisible ; elle garde maintenant
un bleu plein, 4,65:1. Et `.panel-header` — qui, vérification faite, **ne sert
qu'à la calculatrice** — gardait son bleu nuit en dur : une barre bleu marine
coiffait le panneau vert de « craie ». Les autres fenêtres lisaient `--f-tete`
depuis toujours.

#### La parenthèse qu'on n'avait pas tapée

L'écriture naturelle est construite à partir des mêmes jetons que le moteur
calcule : la fraction s'empile, la racine porte sa barre, l'exposant monte. Ce
que l'élève tape reste du texte — c'est ce qui laisse marcher le clavier de
l'ordinateur, la sélection et le copier-coller — et ce qu'il voit est dessiné
par-dessus, le champ devenant transparent.

Premier rendu, premier mensonge : « (2+3 » s'affichait **« (2+3) »**, bien
fermée, pendant que la ligne du dessous disait qu'il manquait une parenthèse
fermante. Le rendu fermait les groupes par confort d'écriture. L'écran
contredisait le message d'erreur dans la même fenêtre, et c'est l'écran qu'on
croit. Il ne dessine plus que ce qui a été tapé.

Le curseur, lui, est posé **au jeton** : chaque jeton sait où il commence dans
le texte, donc on sait devant lequel le dessiner — et à l'intérieur d'un nombre,
entre quels chiffres.

#### Deux choses que la sonde a vues et moi pas

La vue « Calcul » était bornée à 300 px comme les listes des deux autres
onglets. Le clavier en fait 312 à lui seul : **la rangée des pastilles de la
figure tombait hors du panneau**, invisible et incliquable. La sonde mesure
maintenant que toute commande du panneau est dans ses bords.

Et la touche π insérait `Math.PI`, hérité du temps où l'expression finissait
dans un `new Function`. Le nouveau moteur ne sait pas lire ça — il décomposerait
« Math » en points. Une touche qui écrit du JavaScript dans une expression de
collège : ça ne pouvait survivre qu'invisible.

#### Ce qu'on n'a pas écrit : les coordonnées

La maquette annonçait un bloc « POINTS : A (0 ; 0), B (4 ; 0) ». Il n'existe
pas, et c'est volontaire : **GéoMaster n'a pas de repère**. Donner des
coordonnées aurait demandé d'inventer une origine, et une origine inventée est
exactement le défaut que ce journal suit de page en page. L'onglet Figure
annonce ce que la feuille porte vraiment : longueurs, angles, périmètres,
aires.

**Sabotages mesurés** : les onglets ne cachent plus rien, 2 rouges ; la touche π
qui réinsère `Math.PI`, 1 ; 2nde qui reste enfoncée, 3 ; la recherche qui ne
filtre plus, 3 ; la parenthèse fermante toujours dessinée, 1 ; la barre de titre
en dur, 3 ; la vue Calcul bornée à 300 px, 2 ; le panneau qui ne suit plus la
figure, 4.

---

### Ce n'était pas l'épaisseur qui datait, c'était le liseré

*« Je trouve que les touches ça fait un peu vieux, tu peux me faire des
maquettes ? »* — puis, les quatre maquettes plates envoyées : *« Ça manque un
peu de relief. »*

Les deux phrases n'en font qu'une. Trois jours plus tôt, les touches en relief
avaient été jugées « vieillottes » et j'en avais conclu : plus de relief du
tout. C'était la mauvaise moitié de la leçon. Ce qui datait, c'était le
**liseré** — le filet gris d'un pixel autour de chaque touche, le biseau clair
en haut, le biseau foncé en bas, la recette des boîtes à boutons de 1995. Pas
l'épaisseur. On peut poser une touche sur une base de trois pixels sans
dessiner un seul trait.

Quatre reliefs, donc, au choix dans **Outils → Réglages**, et le choix se
retient d'une séance à l'autre : **Socle** (la touche repose sur une base et
s'y enfonce), **Élevée** (une ombre portée, un dégradé très court, la touche
se creuse à l'appui), **Douce** (le relief ne vient que de la lumière, pas un
seul trait) et **Bombée** (le dessus capte la lumière, le bas garde son
ombre). La **Plate** d'avant reste dans la liste. Socle par défaut : c'est le
seul dont le relief survit au vidéoprojecteur, où une ombre à 16 % s'écrase.

#### Deux jetons plutôt que trente-six règles

Quatre reliefs sur neuf habillages, écrits à la main, font trente-six blocs à
corriger un par un. Ils n'en font aucun : les quatre ne connaissent que
`--gmc-ombre` et `--gmc-lustre`, deux jetons posés une fois par famille de
thème — un noir à 16 % sur fond clair, à 60 % sur fond sombre, le blanc en
regard. Chaque relief se dessine avec ces deux-là et suit les neuf habillages
sans les nommer.

Au passage, la touche « = » **ne connaît plus sa hauteur**. Elle valait 72 px
en dur, c'est-à-dire deux rangées plus l'écart — un nombre à refaire à chaque
relief qui change l'un ou l'autre. Une case de grille s'étire d'elle-même sur
les deux rangées qu'elle occupe.

#### Le reflet qui effaçait le signe « = »

Le lustre qui bombe une touche grise est un blanc à 95 %. Posé sur une touche
**bleue**, il en blanchit le haut — et le signe « = », blanc lui aussi,
disparaissait dans son propre reflet. Vu à l'œil sur la planche de contrôle,
puis mesuré : **3,89:1** contre le haut de la touche. Les touches qui portent
déjà une couleur pleine ont donc reçu un lustre fixe et faible, 26 % d'abord.

La sonde a refusé celui-là aussi : **3,94:1 sur les habillages sombres**. Le
bleu plein y valait 4,65:1 nu — exactement la barre — et le moindre reflet le
faisait passer dessous. Ce n'est pas le lustre qu'il fallait éteindre, c'est le
bleu qu'il fallait assombrir : `#2f6fe4` est devenu `#1f55c8`, 6,58:1 nu. Avec
le lustre ramené à 10 % : **5,45:1 sur les habillages clairs, 5,33:1 sur les
sombres, 17,40:1 en fort contraste**, le pire des cinq reliefs à chaque fois.

#### Une sonde qui tombe n'est pas une sonde qui échoue

Pour mesurer qu'une touche répond au doigt, la sonde tient vraiment la souris
enfoncée dessus et relit son dessin. Première version : elle est **tombée** —
`Cannot read properties of null` — parce que la section d'avant l'avait laissée
sur l'onglet Outils, où la touche « 8 » n'a plus de boîte. Une sonde doit
échouer, pas tomber : elle revient maintenant sur l'onglet Calcul, et si la
touche reste introuvable elle le dit en rouge au lieu de casser la suite.

**Sabotages mesurés** : le réglage retiré des Outils, **3 rouges** ; le relief
choisi qui n'est plus posé sur le panneau, **12** ; « socle » qui ne réagit
plus à l'appui, **1** ; le lustre remonté à 26 %, **4** ; le choix qui ne se
retient plus, **2** ; « douce » qui dessine la même ombre que « socle », **1**.

**La suite entière** : 181 sondes vertes en 846 s. Version `2026-12-22 · 9h`.

---

### Rien ne sortait de la racine : c'est la sortie qui manquait

*« J'aimerais le même fonctionnement que la fx-92 : par exemple la racine
carrée de 3² + 5², là, après avoir écrit 3², ça sort de la racine, alors qu'on
sort avec la flèche. »*

J'ai failli corriger ce qui n'était pas cassé. **Mesuré avant de toucher à
quoi que ce soit** : rien ne sortait de la racine. `√(3²+5²` dessine bien les
deux carrés SOUS la barre — le DOM le dit, `.gmc-rcb` contient tout. Ce qui
manquait, c'était la **sortie**. La touche `√` n'écrivait que `√(`, une
parenthèse que rien ne refermait : l'expression ne se calculait jamais et
l'écran répétait « il manque une parenthèse fermante après racine » jusqu'à ce
qu'on aille chercher la touche `)` au clavier. Sur une machine de collège le
bloc est refermé d'avance, et l'on en sort avec ▶.

Chaque bloc s'ouvre donc fermé, et le curseur se pose dedans — un signe `▮`
dans la table dit où, et n'entre jamais dans le texte. `√ 3 x² + 5 x² ▶ + 1`
écrit `√(3²+5²)+1` et répond 6,83. Les trente fonctions suivent la même règle.
Deux conséquences qu'il a fallu traiter :

- **La parenthèse fermante ne se double pas.** Taper `)` devant celle qui est
  déjà là la franchit, comme sur une fx-92.
- **Un exposant ne porte pas ses parenthèses.** Depuis que `xⁿ` ouvre un bloc,
  `3^(2+5)` est ce qu'on tape ; l'écran montrait « 3 » surmonté de « (2+5) »,
  parenthèses comprises. Elles délimitent, elles ne se lisent pas. Idem pour un
  dénominateur.

#### Le message était faux, et il était rouge

*« Ne mets pas la remarque en rouge. »* Une racine qu'on vient d'ouvrir n'est
pas une faute, c'est une phrase en cours ; le rouge criait à l'erreur à chaque
touche. Reste une encre sourde, mesurée et non choisie : **6,89:1** sur
l'écran clair, **7,96:1** sur le sombre, là où le gris des « ≈ » ne vaut que
3,5:1.

Et le texte lui-même mentait. `√` seul écrit maintenant `√()`, auquel la
machine répondait **« une parenthèse fermante est en trop »** — il n'y en a ni
une de trop ni une qui manque : il n'y a rien dedans. Elle dit « il n'y a rien
dans √() », en citant le signe tel qu'il a été tapé, pas son nom interne.

#### Le tiroir se refermait sur son lecteur

*« On ne peut sortir de la partie Fx, l'input est vraiment grand. »* La touche
`fx` qui ouvre le tiroir vit DANS le clavier, et le tiroir cache le clavier :
une fois ouvert, **plus un seul bouton ne le refermait**. Il porte sa propre
sortie, Échap la fait aussi, le champ de recherche est passé de 30 à 22 px de
haut, et les pastilles de la figure ne défilent plus sous le titre
TRIGONOMÉTRIE — sur la capture envoyée, « AB » et « DE » tombaient juste
dessous, comme si c'étaient des fonctions trigonométriques.

*« Il faudrait des exemples et un peu d'aide. »* Six exemples en tête du
tiroir, tirés de **la feuille ouverte** : `√(AB²+BC²)`, `périmètre(ABC)`,
`aire(ABC)` quand la figure les porte, et seulement sinon `PGCD(12;18)` ou
`1/3+1/6`. Un exemple qui cite AB quand il n'y a pas de point A n'apprend rien.
Toucher l'exemple l'écrit, le calcule et referme le tiroir.

#### Trois réglages de plus, et aucun écran de plus

*« Avoir l'aperçu de quelques touches, permettre un bord, et pouvoir aussi
poser une expression. »* Quatre vraies touches `.gmc-t` sous la liste
déroulante : choisir « Bombée » n'est plus choisir un mot. Le bord est un
contour d'un pixel tiré vers l'intérieur — il ne déplace aucune touche et se
pose par-dessus les cinq reliefs. Et ce qu'on pose sur la feuille se choisit
enfin : l'expression et le résultat (comme avant), le résultat seul — pour
l'élève qui relève une mesure — ou l'expression seule, pour le professeur qui
écrit l'énoncé et laisse chercher.

#### Deux défauts de mes outils, pas du logiciel

La sonde est **tombée** deux fois au lieu d'échouer : une fois parce qu'une
section l'avait laissée sur l'onglet Outils, une fois sur un aperçu vide passé
à `getComputedStyle`. Pire, mon banc de sabotage ne lisait que la sortie
standard : il annonçait tranquillement « 0 rouge » sur une sonde écroulée. Un
sabotage qui ne rougit pas accuse la sonde — encore faut-il que le banc sache
la voir tomber.

Et deux sabotages ont dû être réécrits parce qu'ils visaient à côté : les
exemples citent la figure par deux sources indépendantes, les longueurs ET les
polygones ; couper l'une laisse l'autre répondre. Il faut couper les deux pour
que l'affirmation devienne fausse.

**Sabotages mesurés** : `√` qui n'ouvre plus qu'une parenthèse, **4 rouges** ;
le curseur posé hors du bloc, **4** ; l'exposant qui reprend ses parenthèses,
**1** ; la remarque redevenue rouge, **3** ; le tiroir privé de sortie, **2** ;
les pastilles repassées sous les fonctions, **1** ; les exemples coupés de la
figure (les deux sources), **1** ; l'aperçu jamais construit, **4** ; la pose
qui écrit toujours tout, **1** ; le texte vivant qui oublie le mode choisi,
**2**.

**La suite entière** : 181 sondes vertes en 910 s. Version `2026-12-22 · 10h`.

---

### Le griffonnage soudé à un segment qu'il ne touchait pas

Elle a envoyé sa figure, sans un mot. Quarante objets : douze points, quatre
segments, sept encres, dix-sept animations d'instruments. Tout se charge, le
rejeu lit les quarante d'un seul appui, aucune erreur. Et au milieu de l'écran,
une masse grise de boucles qui couvre la moitié droite de la feuille.

**Ce n'est pas le griffonnage qui est en cause, c'est ce à quoi il tient.** Il
compte 874 points, il a été tracé en plein vide — et il est **ancré au segment
[AB]**, qui passe à 220 px de son centre, en mode « deux » : son repère est ce
segment. Mesuré : déplacer B de 209 px fait passer le griffonnage de 704×696 à
**1386×1281**. Il enfle avec le segment, parce que c'est ce qu'on lui a demandé
sans le savoir.

**La cause est une portée sans plafond.** Quand on lève le stylo, le logiciel
cherche ce que l'encre annote : il prend le centre du tracé, son rayon, et
regarde ce qui tombe dans `rayon + 35 px`. Cette proportionnalité a une bonne
raison, écrite dans le code : un arc de codage *entoure* son sommet, il est
donc à distance de lui par construction, et une portée fixe le manquait. Mais
elle a un effet qu'on ne voit qu'à la grande échelle : **plus le griffonnage
est gros, plus il cherche loin.** C'est l'inverse du bon sens — un grand
griffonnage a moins de chances d'être la marque de quelque chose, pas plus.

Plus bas, une seconde règle tranche entre « marque » (taille fixe) et
« étendue » (grandit avec l'objet) à 35 % de l'objet. Elle est juste pour une
accolade qui court sous le segment. Mais elle n'avait **pas de haut** : une
encre couvrant **360 %** du segment était rangée parmi les étendues, et c'est
le segment qui se mettait à la tirer.

**La règle a maintenant un haut : au-delà de deux fois l'objet, l'encre n'est
pas une marque de cet objet.** Elle reste où elle a été tracée, en coordonnées
de feuille. Et les figures déjà enregistrées portent les ancres d'hier : on les
détache **à l'ouverture**, sans bouger l'encre d'un pixel — on la relit d'abord
dans le monde avec son ancre, on la repose ensuite en coordonnées de feuille.
Ce second passage attend que toutes les entités soient câblées, parce que
l'ancre d'une annotation peut être rangée après elle et que ses extrémités
n'existeraient pas encore.

**La sonde tient les deux moitiés, et c'est tout l'intérêt.** Un griffonnage
quatre fois plus grand que le segment reste libre et ne bouge plus d'un pixel
quand on déplace le segment ; une accolade à la taille du segment reste
accrochée et grandit avec lui, de 380 à 760 px. Sans cette seconde moitié, on
aurait « corrigé » en supprimant purement et simplement l'ancrage. Contre la
version d'avant : quatre rouges — le griffonnage passait de 1016×600 à
**3326×2740**, et celui qui venait d'un fichier de 840×480 à **4854×4190**.

### La règle qui pivote sur A et ne voit pas B

*« Je pose 2 points A et B. Je mets la règle qui s'aimante sur le A, et quand
je la tourne elle ne s'aimante pas sur le B. J'aimerais que ça le fasse. »* —
*« La roue des points se met en route quand on appuie longtemps sur la lettre
du point (sinon ça apparaît trop souvent). »*

**Mesuré d'abord, le geste exact.** Règle posée par son zéro sur A, on prend la
poignée et l'on balaie quarante-cinq degrés en quarante pas : le bord passe au
plus près à **3,5 px de B** et poursuit sa route sans rien sentir. La cause est
nette. L'aimant de rotation existait, mais il ne regarde que la **distance de
la souris aux points** — et pendant qu'on tourne, la souris est à l'autre bout
de la règle, sur la poignée, à quatre cents pixels de B. Il est fait pour
*viser* un point avec le curseur, pas pour *pivoter* vers lui.

**Deux mesures ont donné la forme de la correction.** Le zéro de la règle est
son centre de rotation ; et c'est aussi le seul endroit où elle s'aimante sur
un point — posée par son zéro sur A, elle s'y colle au pixel ; posée par son
milieu, elle reste à 7 px et ne colle pas. Règle posée sur A, elle **pivote**
donc autour de A, et la seule chose qu'on cherche alors est un second point.
C'est tout ce que fait la règle nouvelle : quand un point est sous son zéro,
tourner rabat le bord sur la direction d'un autre point.

**L'écart se mesure en pixels au point visé, pas en degrés.** En degrés, un
point lointain serait plus collant qu'un point proche — un demi-degré vaut
quatre pixels à cinq cents et deux à deux cent cinquante — ce qu'aucune règle
de bois ne fait. On attrape donc sous 15 px et l'on tient jusqu'à 30, les
mêmes nombres que les deux autres aimants du logiciel. Mesuré : le dernier pas
libre était à 23,4 px de B, le bord passe ensuite **par** B pendant cinq pas,
et lâche à 30,4. La sonde tient les deux moitiés : un aimant qui ne lâche pas
empêcherait de viser ailleurs.

**Et la couronne de lettres demande maintenant qu'on insiste.** Une seule
touche l'ouvrait, ce qui était juste tant que le mode tableau n'avait pas de
crayon en main ; depuis, les lettres entourent les points qu'on vise, on les
frôle en traçant, et la couronne venait couvrir la figure au milieu d'une
construction — *« sinon ça apparaît trop souvent »*. C'est un appui long, le
même geste que les touches de la barre : 450 ms, annulé par le moindre
glissement de plus de dix pixels et par le relâché. Le geste bref n'appartient
plus à la lettre : il retourne à la feuille, où il pose un point ou tire un
trait **depuis** le point. Mesuré sur les trois gestes : appui de 120 ms, rien
ne s'ouvre et la feuille porte toujours ses 17 objets ; appui de 700 ms, les
vingt-six lettres paraissent ; glissement de 160 px parti de la lettre, rien ne
s'ouvre et un segment naît. Quand l'appui long aboutit, le geste en cours est
abandonné et les points qu'il a fait naître repartent avec lui : on demandait un
nom, pas un point de plus.

**La sonde s'est trompée de point pendant dix minutes.** Elle vidait la feuille
puis rangeait l'équerre — et ranger un instrument laisse sa trace sur la
feuille. Le « B » qu'elle mesurait était en réalité le A, décalé d'un rang, à
zéro pixel du bord de la règle : elle annonçait fièrement quarante pas sur
quarante. Elle range maintenant les instruments d'abord, vide ensuite, et
désigne B par son nom et non par son rang.

### Le zéro d'un trait qui n'existe pas

*« J'ai trouvé un petit bug : quand tu poses un point, le 0,0 de la règle
s'affiche puis disparaît. »*

Mesuré avant de chercher, en espionnant ce que la toile **écrit** : le doigt
posé sans bouger, elle portait `0.0` dans sa petite boîte blanche, juste
au-dessus du point ; au relâché, plus rien. Ce n'était pas la règle — la règle
d'aide avait été retirée du mode tableau l'avant-veille, et la sonde confirme
qu'aucune de ses douze graduations ne paraît plus. **C'est la longueur du trait
en cours**, celle qu'on lit au milieu du segment pendant qu'on le tire. Posée
au milieu d'un segment de longueur nulle, elle s'écrit sur le point lui-même,
et elle annonce zéro.

Le défaut n'est pas l'affichage d'un zéro : c'est qu'**il parle d'un trait qui
n'existera pas**. Le logiciel sait déjà où est la frontière — au relâché, sous
dix pixels, le geste pose un point et ne trace rien. Le nombre, lui, ne
connaissait pas cette frontière et se mettait à parler dès le premier pixel. Le
seuil est maintenant écrit **une seule fois**, sous le nom `GM_SEUIL_TRACE`, et
les deux endroits s'y réfèrent : une seconde valeur ailleurs aurait fini par
s'en écarter, et l'on serait revenu au même mensonge, décalé de trois pixels.

**La sonde ne mesure pas le seuil**, ce qui ne ferait que recopier le code.
Elle mesure l'**accord** entre ce qu'on lit pendant le geste et ce que le geste
laisse, geste par geste : 0 px → rien / point · 6 px → rien / point · 20 px →
« 0.4 » / segment · 300 px → « 6.0 » / segment. Un nombre affiché sans segment
au bout est un mensonge ; un segment tracé sans son nombre serait une perte. Les
deux moitiés comptent. Contre la version d'avant : **« 0.0 » / point** aux deux
premiers gestes, deux rouges.

Le séparateur décimal, lui, n'a pas bougé — et c'est une correction que je
n'ai **pas** faite après l'avoir mesurée. Ce nombre s'écrit avec un point là où
le reste du logiciel écrit une virgule, ce qui se voit. Mais le segment **posé**
affiche `10.0` lui aussi : mettre une virgule au nombre lu pendant le geste
l'aurait fait diverger de celui qu'on lit après, c'est-à-dire exactement la
règle que le commentaire de cette ligne-là défend depuis des mois. Le point et
la virgule se corrigeront ensemble, ou pas du tout.

### Douze appuis pour une figure de dix-neuf objets

*« L'animation bloque sur le tracé de chaque point, il faut relancer le play. »*
— *« Enlève le titre en haut. »* — *« Avoir l'épaisseur serait quand même pas
mal. »*

Elle a joint sa figure, et c'est elle qui a tout dit. **Dix-neuf objets, aucune
consigne attachée** — et `bornesEtapes()` rendait `[0, 1, 2, 3, 7, 9, 11, 12,
14, 16, 17, 19]` : **douze crans**. Le ▶ s'arrêtait donc à 1, puis à 2, puis à
3, puis à 7. Rien ne bloquait : la lecture faisait exactement ce qu'on lui
avait demandé, douze fois de suite.

L'erreur est ancienne et elle est de conception. Une figure **sans étapes
posées** se découpe tout de même en crans, un par objet, pour que les flèches
« étape précédente / suivante » avancent d'un geste. C'est juste pour les
flèches, qui existent pour cela. **C'est absurde pour le ▶**, qui est le geste
de « montre-moi la construction ». La règle est désormais écrite : **pas de
consigne, pas d'étape — on lit tout.** Mesuré sur sa figure : un seul appui, et
les dix-neuf objets se posent. La sonde le mesure sur son triangle — arrêt à 24
pour 24 objets, alors que les flèches y comptent 23 crans ; sur la version
d'avant, elle s'arrêtait à 1.

**Le bandeau du haut a eu trois vies, et aucune ne valait le haut de l'écran.**
Fixe d'abord, il affichait la consigne attachée à l'étape ; éditable ensuite,
parce qu'elle n'avait « pas la main sur le titre du haut » ; optionnel enfin,
parce qu'il n'avait pas toujours lieu d'être. Il est retiré. Au tableau, ce qui
est écrit est écrit **au tableau**, de la main du professeur — pas dans une
boîte de texte qui prend trente pixels de hauteur de lettre sur la figure. Le
rang reste, lui : c'est le « 3/7 » de la barre du bas, qui dit où l'on en est
sans rien poser au-dessus de la figure. La sonde ne mesure pas l'absence d'une
boîte, ce qui ne prouverait rien : elle **compte ce qui occupe encore le
premier tiers de l'écran**, consignes attachées ou non. Zéro.

**Et l'épaisseur est revenue, avec le pointillé, sous la même touche.** Ce sont
les deux réglages du même objet : le trait. La touche des pointillés ouvre
maintenant une petite modale au-dessus d'elle — la forme déjà prise par les
réglages du rejeu et par ceux des noms, et l'on n'invente pas une troisième
façon d'ouvrir un réglage. Plein ou pointillés, fin / moyen / épais, et rien
d'autre : 430 × 166 px, posés à 12 px au-dessus de la barre, centrés sur le
bouton.

**Un piège y attendait, et il valait la mesure.** Le crayon allumé se
reconnaissait à sa couleur **et** à son épaisseur. Le feutre rouge se serait
donc éteint dès qu'on épaissit son trait, et l'on n'aurait plus su avec quoi
l'on écrit. Le crayon en main se reconnaît maintenant à sa **couleur seule**.
La sonde mesure l'épaisseur sur le **trait posé** et non sur le réglage — 6 px
annoncés, 6 px dans le segment tracé à la souris — et vérifie dans le même
souffle que le feutre rouge est resté allumé.

Les neuf mesures neuves passent au rouge sur la version d'avant, sans une
exception.

### Une règle qui paraît sans qu'on l'ait prise

*« Quand je clique dans le mode spécial pour faire apparaître un point, ne fais
pas apparaître la règle. »*

Mesuré avant de chercher : le doigt posé sur la feuille, le dessin portait
**douze graduations** sous le curseur ; au relâché, zéro. C'est une règle
dessinée **en aide** pendant le geste de création — elle n'existe pas comme
objet, elle ne part ni dans le fichier ni dans le lien, elle accompagne le
tracé pour dire qu'on trace « à la règle ».

Dans l'éditeur, elle est juste : on trace à main levée et le logiciel montre
l'instrument qu'il imite. **Au tableau, elle ment.** Les instruments y sont de
vrais objets qu'on sort de la barre, qu'on pose, qu'on fait glisser ; une règle
qui paraît sous le doigt sans qu'on l'ait prise fait croire à toute la classe
qu'elle est en jeu — et l'on se demande ensuite pourquoi elle ne se déplace
pas.

Elle ne paraît donc plus dans le mode tableau. La sonde compte les graduations
que le dessin porte **pendant l'appui**, des deux côtés : **zéro au tableau,
douze hors du tableau**. La seconde moitié compte autant que la première — on
retire une aide là où elle gêne, pas partout.

### On entrait au tableau les mains vides

*« J'ai l'impression que ça ne marche pas, le fait de poser un point quand rien
n'est dessiné. »*

C'était vrai, et la raison est embarrassante parce qu'elle vient d'une
correction précédente. Le mode tableau **verrouille la flèche** : au tableau on
construit, on ne déplace pas. Mais c'est la flèche qu'on avait en main en
entrant — l'outil par défaut du logiciel. Sur une feuille vide, un appui
tombait donc dans un outil verrouillé : **zéro point**, mesuré. Avec une figure
déjà là, on prenait un crayon avant de faire quoi que ce soit et l'on ne
rencontrait jamais le trou ; c'est précisément pourquoi la sonde ne l'avait pas
vu — elle choisissait toujours un outil avant de mesurer.

**On entre maintenant avec un crayon en main.** Le segment prend la place de la
flèche : un appui pose son point, un glissement tire son trait. Un outil de
tracé déjà choisi n'est pas touché. Mesuré sur une feuille vide : 1 point né,
1 point visible — contre 0 sur la version d'avant.

**Et la sonde a mal frappé avant de bien frapper.** Son premier appui était
lancé à la main, sans le mouvement de souris qui le précède d'ordinaire : il
posait **deux** points. Elle aurait signalé un défaut qui n'appartenait qu'à sa
façon de taper. Elle frappe maintenant à la vraie souris, et compte 1.

**Un passage n'est choisi que si quelqu'un l'a choisi.** En réparant le ▶, j'ai
trouvé l'autre moitié du même piège : `loopEndIndex` traîne parfois la taille
d'une figure plus ancienne — mesuré, 3 pour une figure qui en compte 16 — et le
▶ se serait mis à rejouer un passage que personne n'avait demandé. Les bornes
repartent donc de la figure entière à chaque entrée dans le mode, et le ▶ ne
joue un passage que si une poignée a été tirée.

### Le point qu'on pose, le passage qu'on choisit, et la lettre

*« Le point posé devrait fonctionner même si trait sans point est activé. »* —
*« Rajouter un bouton d'affiche ou non des noms des points : mets une icône
lettre, et quand on appuie dessus on peut aussi choisir le mode. »* — *« Le play
ne fonctionne pas entre les crans du switch. »*

**Un point qu'on pose n'est le point de personne.** La bascule « traits sans
points » cachait tout point neuf — y compris celui qu'on venait de poser
exprès : on appuyait sur la feuille et rien n'apparaissait. Elle cachait au
mauvais moment. Elle ne cache plus à la naissance : on retient les points nés
**dans le geste en cours**, et c'est un **trait terminé** qui efface les siens,
eux seuls. Un appui qui ne produit aucun trait laisse donc son point, visible et
nommé ; un trait tiré d'un bout à l'autre naît nu. Mesuré des deux côtés :
bascule allumée, un appui pose 1 point et il est visible ; un glissement pose
2 points, 0 montré, 0 nommé, et le segment est bien là.

**Le play ignorait les bornes qu'on venait de poser.** On plaçait les deux
poignées sur un passage, on appuyait sur ▶ — et la lecture repartait d'où elle
en était, jusqu'à l'étape suivante, sans rien savoir du passage choisi. Mesuré
sur la version d'avant : bornes posées à 4 et 8, **départ à 0, arrêt à 5**. Dès
que les poignées ne tiennent plus la figure entière, elles **désignent** ce
qu'on veut voir : le ▶ joue ce passage-là — départ à 4, arrêt à 8.

**Et la lettre.** Une touche « A » dans la barre, et la même forme que les
réglages du rejeu : une petite modale au-dessus d'elle, trois lignes — les
lettres (afficher / masquer), leur rangement (automatique / à la main), la
marque du point (croix / disque / point fin). Les trois réglages **existaient
déjà** dans la palette de style ; on les amène au tableau, on ne les réécrit
pas. La sonde ne croit pas le drapeau sur parole : elle compte les lettres que
la **feuille** porte — neuf avant, zéro après « Masquer », neuf de nouveau
après « Afficher ».

**Vingt touches, et la barre a maigri de quatre pixels.** À 58 px la barre
débordait et « Quitter » tombait sur une seconde rangée — or c'est *une* barre
qu'on veut. Les touches passent à 54 px, ce qui est encore deux fois la pulpe
d'un doigt. En dessous, il faudrait en retirer une plutôt que de les rétrécir :
la sonde tient ce plancher.

### Le rejeu dans une modale, et la couronne resserrée

*« Je n'aime pas du tout le play qui prend de la place : il faudrait cliquer
sur le play et avoir une petite modale au-dessus, avec juste un slider qui
place le début, la fin, et la boucle et la vitesse. »* — *« Le cercle de
lettres doit être plus petit. »*

**Un réglage qu'on touche une fois par leçon ne doit pas occuper l'écran toute
l'heure.** Le curseur de rejeu a vécu une version dans la barre, sur une
seconde rangée : cinquante pixels de haut en permanence, pris sur la feuille,
pour deux bornes qu'on pose au début d'une démonstration et qu'on ne retouche
plus. La barre revient à **une seule rangée de 83 px**, et les réglages
s'ouvrent dans une petite modale de 520 × 166, **juste au-dessus du bouton qui
l'a ouverte** — pas au milieu de l'écran : on regarde l'endroit où l'on vient
d'appuyer. Elle se referme dès que la main retourne à la feuille, parce qu'un
réglage qu'on oublie de fermer finit par couvrir la figure, ce que ce mode
cherche précisément à éviter.

**Un seul appui fait les deux.** Le ▶ lance la lecture ET ouvre les réglages :
demander un appui pour lire et un autre pour régler aurait coûté un geste à
chaque fois.

**Une piste, deux poignées, et l'on voit ce qu'on choisit.** Les deux curseurs
se superposent sur le même rail et ne sont transparents qu'à leurs poignées —
sans cela celui du dessus avalerait tous les appuis et l'autre serait
intouchable. La poignée qu'on tient **amène la figure à son étape** : au début
si l'on tient le début, à la fin si l'on tient la fin. Sans cela on choisit un
passage à l'aveugle, et les deux poignées ne servent plus qu'à poser deux
nombres. La tête de lecture et la zone retenue se dessinent en pourcentage de
la piste, seule façon qu'elles restent sur les poignées quand la fenêtre
change. S'y ajoutent la boucle et trois crans de vitesse — 0,5×, 1×, 2× : ceux
de l'interface élève, pas une seconde échelle.

**La couronne de lettres passe de 536 px de diamètre à 411.** Les vingt-six
pastilles se touchent sur le cercle : leur taille en fixe le rayon. À 44 px
au lieu de 56, la couronne cesse de couvrir la figure qu'on est en train de
renommer, et chaque lettre reste deux fois plus large qu'une pulpe de doigt.
La sonde tient les deux bouts : plus petite qu'avant, et jamais sous 44.

**Mesuré en passant, et laissé tel quel** : un simple appui sur la feuille nue
pose son point **dès l'appui**, pas au relâché — la figure suit le doigt
pendant le glissement qui suit, et pour un clic franc cela ne se distingue pas.
Et un geste commencé **sur** un instrument appartient à l'instrument, crayon en
main ou non : mesuré avec le segment, le stylo et la droite, la règle se
déplace de 136 px et **rien n'est tracé**. Ce qui reste à trancher, c'est le
« près de » : la trace le long d'une règle commence à quelques pixels de son
bord, et élargir la prise de l'instrument mangerait précisément ce geste-là.

### Un pixel séparait « ça tient » de « ça ne tient pas »

*« Quand je trace un trait perpendiculaire et que je veux bouger l'équerre pour
prolonger, elle ne semble pas glisser au trait que j'ai tracé. »*

L'aimant existait pourtant, et il marchait. Mesuré sur une équerre posée le
long du segment qu'elle venait de tracer, en la tirant vers le bas avec une
dérive latérale croissante :

| dérive de la main | ce que fait l'équerre |
|---|---|
| 8 px | elle glisse sur le trait, à 0 px |
| 14 px | elle glisse sur le trait, à 0 px |
| **16 px** | **elle lâche** — origine à 16 px du trait |
| 20 px | elle lâche |

**Quinze pixels d'un côté, seize de l'autre.** Un pixel séparait l'outil qui
tient de l'outil qui part, et aucune main ne tient un pixel — surtout au doigt,
debout, devant une classe. Vu de l'utilisatrice, cela ne ressemble pas à un
seuil : cela ressemble à un aimant qui n'existe pas, parce qu'on ne le
rencontre qu'une fois sur deux.

Le remède était déjà écrit, douze lignes plus haut, pour le rail de la règle —
et pour exactement la même raison, notée alors dans le code : *« l'équerre
lâchait la règle au moindre tremblement de la main ; un aimant qui prend de
trop loin agace, un aimant qui lâche aussitôt ne sert à rien »*. L'hystérésis
qui tenait les instruments entre eux ne tenait pas les instruments sur les
**traits**. Elle les tient maintenant : on prend la ligne à 15 px, on ne la
lâche qu'à 30.

Mesuré après correction, dans la sonde de l'aimant : elle glisse dès qu'on
l'approche, elle tient à 8, 16 et 25 px de dérive, et elle **lâche à 45** —
car on veut aussi pouvoir partir. Sur la version d'avant, la même sonde rougit
à 16 et à 25.

Cela vaut pour les trois instruments qui se posent sur un trait — la règle,
l'équerre et le compas — puisque c'est le même aimant. La règle du logiciel ne
change pas, seulement son endurance : **prendre de près, lâcher de loin.**

### Le tableau se règle, et la vue élève se laisse enfin déplacer

*« Le mode projecteur ne doit pas forcément être activé. »* — *« Enlève la
couleur jaune. »* — *« Pour le bouton play, je préfère qu'on puisse
sélectionner avec un slide ; on peut choisir en boucle et sélectionner les
limites. »* — *« Le titre du haut doit rester optionnel. »* — *« Il faudrait
juste un bouton pour partager en lien. »* — *« Il faudrait avoir les pointillés
et l'outil pour tracer librement. »* — *« Dans exporter pour l'élève, on ne peut
bouger le canvas, il faudrait pouvoir le faire, et non pas autoriser la
modification de point. »*

**Le mode n'allume plus la projection.** Il le faisait au nom du « on est vu de
loin », et c'était décider à la place de quelqu'un : deux réglages
indépendants, deux boutons voisins, chacun pris quand on en veut. Mesuré :
facteur 1 avant d'entrer, 1 au tableau.

**Le pas-à-pas devient un curseur.** Les deux flèches restent — elles sautent
d'étape en étape, ce que fait la télécommande de présentation — mais on tire
maintenant la construction là où l'on veut, et la boucle est une **bascule**
dont les deux bornes sont deux curseurs visibles. Elle a demandé trois appuis
le temps d'une version : début, fin, arrêt. C'était trois gestes pour un
choix, et surtout on ne voyait jamais le passage retenu. Une borne ne passe
pas l'autre : on pousse celle qu'on ne tient pas plutôt que de refuser le
geste. Tout cela tient dans la **même barre** — deux rangées d'un seul
bandeau, le rejeu au-dessus des outils, et non deux barres.

**La cible fait 28 px, le trait 10.** Un curseur haut de dix pixels se rate au
doigt. On lui donne la hauteur de sa poignée et l'on dessine le rail dans sa
piste, sans quoi la zone touchable ne fait que l'épaisseur du rail. La sonde
mesure désormais deux promesses au lieu d'une : les **touches** font 56 px au
moins, les **curseurs** 28 px de haut et 200 px de long — les confondre faisait
dire « la plus petite cible fait 10 px » d'une barre de mille pixels de long.

**Le bandeau reste optionnel.** Vide, il n'est plus une bande blanche en haut
de l'écran mais une petite invite posée au milieu : assez visible pour qu'on
sache où appuyer, assez discrète pour qu'on puisse ne jamais s'en servir.

**Un bouton pour le lien**, et c'est le lien ÉLÈVE qu'il donne : devant une
classe, ce qu'on partage est une figure à regarder. Il se fabrique là où tous
les autres se fabriquent — un seul endroit, sinon deux liens finissent par
différer.

**Les pointillés sortent de l'ombre.** L'appui long sur un crayon les posait
déjà, mais un geste caché n'existe pas : la bascule est sous les yeux, et elle
agit sur le crayon en main. À côté, le tracé libre — le stylo qui souligne,
entoure, barre.

**Et la vue élève se laisse enfin déplacer.** C'est le plus net de la série,
parce que le logiciel faisait exactement l'inverse de ce qu'il promettait. Le
commentaire du lien dit depuis toujours : *« la figure s'ouvre dans l'interface
élève, non modifiable »*. Mesuré dans l'aperçu, sur la version d'hier : un
sommet tiré de 89 px **se déplaçait de 89 px**, et la feuille, elle, **ne
bougeait pas d'un pixel**. Un doigt posé n'importe où déplace maintenant la
feuille, et rien d'autre ne bouge — 0 px pour le point, 89 pour la vue. La
branche qui déplace les points n'est même plus atteinte : celle du panoramique
rend la main avant.

**La sonde s'est prise les doigts dans sa propre mesure**, et cela valait d'être
noté : une lecture en cours **verrouille l'interface** — c'est la règle du
logiciel — et les tracés qui suivaient dans la sonde ne créaient donc rien du
tout. Zéro point né, zéro segment : tout était rouge sans qu'aucun défaut
existe. Elle repose la lecture avant de tracer.

### Une porte à soi, une réglette, et le play qui s'arrête où il faut

*« Il faut en faire une autre icône pour aller à ce nouveau mode. »* — *« Ce
serait bien d'avoir le bouton play avec les bornes. »* — *« La possibilité de
tracer des traits sans points, car là on a forcément les points. »* — *« Je
n'ai pas la main sur le titre du haut. »* — *« Ne fais qu'une barre en bas, pas
deux barres. »* — *« Une barre allongée qui prend tout le bas. »*

**Le mode tableau a sa propre porte.** Il était le troisième cran du bouton
projecteur, pour ne pas charger la barre du haut. C'était une économie mal
placée : éteindre la projection — un réglage qu'on allume et qu'on éteint vingt
fois dans une heure — obligeait à traverser le tableau, où le bouton est caché.
Le projecteur a retrouvé ses deux crans, mesurés, et le mode a son icône à
côté — la barre du haut passe donc de vingt-deux boutons à vingt-trois, et
c'est une sonde qui l'a signalé : le compte est là pour qu'un bouton de plus
soit une **décision** et non une dérive. Celui-ci a été demandé ; il a fallu
déplacer le nombre à la main, en écrivant pourquoi. Entrer allume la projection, sortir rend exactement ce qu'on avait
trouvé : 1 avant, 2,2 pendant, 1 après. C'est le mode qui règle cela, puisque
celle qui y est ne peut plus atteindre le bouton.

**Une réglette, d'un bord à l'autre.** Les instruments, les crayons et les
commandes ont d'abord été deux îlots flottants, puis une pastille centrée, puis
cette barre qui prend tout le bas. Entre les deux, une mesure instructive : une
boîte `fixed` posée à `left: 50 %` **n'a plus que la moitié de l'écran** pour se
déployer, sa largeur « au contenu » se calculant de son bord gauche au bord de
la fenêtre. Elle se repliait donc en trois rangées dans 660 px, alors que son
contenu en demande 1340 et que l'écran en offre 1400. La sonde compte
maintenant les îlots du bas — **un seul**, 1400 × 83, et dix-huit cibles dont la
plus petite fait 58 px.

**Le bandeau s'écrit.** Il montrait la consigne de l'étape sans jamais
permettre de l'écrire, alors qu'au tableau on invente l'exercice devant la
classe. Une touche ouvre la ligne, Entrée la pose, Échap l'abandonne, une ligne
vidée la retire. Le texte va là où le bouton « Étape » du panneau le met déjà —
même règle d'index, même enregistrement, donc même lien de partage : deux
règles différentes auraient mis deux consignes à deux endroits pour le même
geste. Vide, le bandeau **invite** au lieu de disparaître : un bandeau caché ne
se touche pas.

**Le play s'arrête à l'étape suivante**, et l'appui long lit toute la
construction. Les étapes sont celles qui donnent déjà le « 3/7 » de la barre —
on n'invente pas une seconde façon de découper la figure. Deux défauts mesurés
pendant la construction, et tous deux instructifs :

- **L'arrêt dépassait la borne d'un objet** — 11 pour une borne à 10. Un
  contrôle posé *à côté* de la boucle d'animation arrive toujours trop tard :
  l'index avance de **deux** d'un coup après une animation d'instrument. Or
  cette avance-là consulte déjà une limite. L'arrêt passe maintenant par cette
  limite, et il tombe sur 5 puis 10 exactement.
- **Le clic qui suit l'appui long annulait l'appui long** : sur ▶, le long
  lançait la lecture complète et le clic la mettait aussitôt en pause — index 4
  sur 16. Deux écouteurs posés séparément se déclenchent dans l'ordre où on les
  a écrits, et le second arrive trop tard pour empêcher le premier. Les deux
  gestes d'une touche sont donc branchés **ensemble**, par une seule fonction.

**Des traits sans points.** Le logiciel savait déjà le faire — la « droite sans
points » — mais pour un seul outil, en réécrivant le même geste à quatre
endroits. C'est maintenant une bascule, posée au **seul endroit où un point
naît** : elle vaut d'un coup pour le segment, la droite, la demi-droite et le
cercle. Mesuré : par défaut deux points naissent, visibles et nommés ; bascule
allumée, deux points naissent encore — il en faut pour tenir le trait — mais
**aucun n'est montré ni nommé**, et le segment, lui, est bien là. Un point
**déjà posé** n'est jamais touché : on ne fait pas disparaître ce qu'un autre
geste a mis sur la feuille.

**Et le message du logiciel avalait les traits.** Remonté au-dessus de la
barre, il couvrait une large bande du bas de la feuille — et il interceptait le
pointeur : un tracé commencé là ne créait plus rien du tout. C'est la sonde qui
l'a vu, en mesurant 6 objets avant et 6 après un geste qui aurait dû en poser
trois. Un message se lit, il ne se touche pas.

### Vingt-six lettres autour du point, et le prime

*« Oui, il faut le nom des points que je peux modifier. »* — *« Il faut pouvoir
ajouter le ′. »*

Renommer un point se faisait d'un double-clic sur sa lettre, qui ouvrait un
champ de saisie de 40 px. Deux choses manquent au tableau : le clavier, et la
précision. Viser deux fois de suite la même lettre à bout de bras ne marche
pas, et il n'y a rien pour taper. **Une touche sur la lettre ouvre donc les
vingt-six autour d'elle**, en pastilles de 56 px, et l'on touche celle qu'on
veut. La couronne ne vit que le temps du geste — c'est la règle de tout ce
mode.

**Les lettres déjà prises se voient avant d'être touchées.** Le logiciel refuse
depuis toujours deux points du même nom : il fait clignoter celui qui le porte.
C'est juste, mais découvrir le refus après coup, devant une classe, ne l'est
pas. Les lettres occupées sont donc grisées — et elles font quand même
clignoter leur point si on les touche, pour qu'on voie **où** elles sont. La
sonde ne recopie pas la liste : elle la **calcule** depuis la feuille et la
compare à ce que la couronne grise, parce qu'une liste écrite à la main
vérifierait ma mémoire plutôt que le logiciel.

**Le prime fait un autre nom, et c'est tout son intérêt.** Mesuré : sans le
prime, huit lettres sont grisées ; le prime posé, **plus aucune** — A′ n'est pas
A. On peut donc nommer A′ à côté de A, ce qui est exactement ce qu'on fait au
tableau quand on construit l'image d'une figure. Et le refus tient dans l'autre
sens : retirer le prime de A′ rendrait A, qui est pris — le point reste A′ et
l'autre clignote.

**Un renommage s'annule, maintenant.** En cherchant où brancher la couronne,
j'ai mesuré ce que faisait l'ancien chemin : renommer par le champ de saisie
**ne laissait aucune trace dans l'historique** — pile à 2 états avant, 2 après.
Conséquence mesurée sur une feuille où l'on venait de tracer [AB] puis de
renommer A en Z : **un seul Ctrl+Z retirait le segment ET rendait le nom A**.
Deux changements pour une annulation, alors que « un geste, un Ctrl+Z » est une
règle de ce logiciel, qui a sa propre sonde. La couronne enregistre son état ;
le champ de saisie aussi, désormais.

**La couronne lâche un point qui disparaît.** Un Ctrl+Z remplace toute la liste
par des objets relus, la gomme en retire un, « tout effacer » les retire tous :
la couronne tiendrait alors un fantôme et renommerait un point qui n'est plus
sur la feuille. Elle se referme donc dès que son point n'est plus dans la
liste — vérifié à la fin du dessin, là où l'on sait ce que la feuille porte
vraiment.

Hors du tableau, rien ne change : une touche sur une lettre la prend pour la
déplacer, deux ouvrent le champ. La couronne est un geste de tableau.

### La trousse du tableau, et le trou qu'elle bouche

*« C'est un mode ultra simplifié de constructions, et ce n'est pas rien
puisque tu ajoutes les crayons : il faut penser aux couleurs, au style. »*

Le mode tableau livré la veille avait un défaut que sa sonde ne pouvait pas
voir, parce qu'elle vérifiait ce que j'avais écrit et non ce qu'on pouvait
faire : **l'écran nu cachait aussi la colonne des instruments.** Une règle déjà
posée sur la feuille se manipulait — c'était mesuré — mais aucune ne pouvait
plus en sortir. Le mode des constructions ne permettait pas de construire. La
trousse n'est donc pas un ornement ajouté au mode : c'est ce qui le rend
utilisable.

**Onze touches, et pas une de plus.** Quatre instruments — règle, équerre,
rapporteur, compas —, six crayons, une gomme. Compté à l'écran : **62 cibles en
mode ordinaire, 15 au tableau, et la plus petite fait 60 px de haut.** Le mode
ne promet pas quatre cibles, il promet peu de cibles et des cibles grosses ; la
sonde exige maintenant les deux ensemble, parce que l'une sans l'autre ne veut
rien dire.

**Les couleurs sont celles du logiciel**, pas une palette inventée pour
l'occasion : `this.COLORS` servait déjà la palette de style, et deux listes de
couleurs finissent toujours par diverger. Chaque crayon porte en plus son
**épaisseur**, parce qu'au tableau on ne règle pas une épaisseur, on prend un
crayon : le gris est fin, c'est le trait de construction ; les feutres sont
épais, ce sont les traits qu'on montre. Mesuré jusqu'au bout — pris le feutre
rouge, le segment tracé à la souris est `#c0392b` à 3 px, et non pas « le
réglage dit rouge ».

**L'appui long met un crayon en pointillés et l'y laisse.** Un crayon de
construction reste un crayon de construction : le pointillé appartient au
crayon, pas au logiciel. L'échantillon dessiné sur la touche change avec lui —
`stroke-dasharray` « 6 5 » mesuré sur le bouton, deux valeurs de pointillé dans
le trait posé — car une trousse où l'on ne voit pas ce qu'on tient ne sert à
rien à trois mètres.

**Le crayon allumé est celui dont le style est POSÉ, pas celui qu'on a cliqué.**
La couleur peut venir d'ailleurs : d'un lien rouvert, d'un Ctrl+Z, de la palette
avant d'entrer. Montrer un crayon « en main » qui ne trace pas de cette
couleur-là serait exactement le genre de ✓ qui ment, et ce journal en est
plein. Vérifié en posant la couleur **du dehors**, comme le ferait la palette :
le crayon vert s'allume tout seul, sans qu'on l'ait touché. Pour la même
raison, entrer au tableau ne prend aucun crayon : la couleur en cours est celle
d'avant — `#000000` à 2 px avant, `#000000` à 2 px après.

**La gomme ne reste pas armée.** Un second appui la repose, et reprendre un
crayon la désarme : au tableau, un outil qui efface et qu'on croit rangé est le
plus coûteux de tous. C'est la même raison qui fait qu'un crayon pris alors que
la flèche était en main passe au segment — la flèche ne fait plus rien ici, et
prendre un crayon veut dire qu'on va tracer. Mais si un outil de tracé est déjà
en main, on n'y touche pas : **le crayon change la couleur, pas l'intention.**

**Deux îlots plutôt qu'une barre.** Les crayons sont à gauche, là où la main qui
écrit les prend ; « Quitter » est à l'autre bout de l'écran, aussi loin que
possible du geste qu'on répète. Une seule barre les aurait mis côte à côte.

**Et la trousse ne coûte rien tant qu'on ne va pas au tableau** : ses onze
touches ne sont créées qu'à la première entrée dans le mode. Mesuré : 0 avant,
11 après. Onze cibles de plus dans la page, c'est onze cibles de plus pour tout
ce qui la parcourt — à commencer par la recherche de commandes, qui s'était déjà
fait prendre la veille par le « Annuler » de la barre.

Reste l'anneau de lettres : renommer un point d'un geste au tableau, prime
comprise. C'est le dernier pas.

### Un mode tableau, sans un bouton de plus

*« En fait ta maquette c'est un mode spécial avec vraiment peu de choses sur du
one shot. »* — *« On dessine et on ne peut pas bouger les points. »*

La maquette dessinée la veille n'était pas une autre interface : c'était un
**état** de celle-ci, celui du professeur devant sa classe. Elle est devenue un
mode, et ce qu'il fallait trouver d'abord, c'est par où l'on y entre. Un bouton
de plus en haut, c'était exactement ce qu'on ne voulait pas — la barre en porte
déjà vingt-deux. L'appui long du projecteur était pris, il règle le
grossissement. Reste le **cran** : le bouton projecteur en a maintenant trois,
normal → projeté → tableau, et le troisième ne coûte rien à l'écran.

**Ce que la classe voit alors, compté et non supposé.** La sonde ne croit pas
une feuille de style sur parole : elle dénombre les cibles réellement visibles —
tout ce qui se clique, boîte non nulle, dans le cadre du navigateur. **62 en
mode ordinaire, 4 au tableau** : annuler, étape précédente, étape suivante,
quitter. La feuille reprend la place : 1292 × 899 px devient 1400 × 950 sur une
fenêtre de 1400 × 950, c'est-à-dire tout l'écran.

**La figure ne saute pas.** L'en-tête et la colonne d'outils libèrent 50 px de
haut et 90 de large ; sans rien faire, la figure aurait glissé d'autant, au
moment même où l'on dit « regardez ». On mesure le cadre avant et après, et on
rend à la vue ce que le gabarit lui a pris : le sommet A reste à (527 ; 351),
**0 px d'écart**, à l'aller comme au retour. Le retour compense à son tour, si
bien qu'un panoramique fait AU tableau est conservé en sortant — on ne restaure
pas une vue enregistrée, on compense un gabarit.

**Le verrou ne tient que la flèche.** Tiré de 143 px à la souris, un sommet se
déplace de **0 px** au tableau et de **143 px** hors du tableau : les deux
moitiés comptent, car « 0 px » est aussi ce que mesure une sonde qui n'a pas
réussi à attraper son point. Mais on construit toujours : un tracé à la souris
fait passer la feuille de 6 à 9 objets, et la règle, prise par sa zone de
déplacement, suit la main **126 px pour un geste de 126 px**. C'était la demande
expresse : *« il faut vraiment que les outils soient comme si on manipulait
comme les outils de base de GéoMaster qui sont vraiment tops »* — ils n'ont pas
été retouchés, le verrou est posé en amont, dans la seule branche de l'outil
flèche.

Il est posé **avant** la remise à zéro du rejeu, et c'est délibéré : un appui de
trop sur la feuille ne doit pas rallumer d'un coup la figure qu'on dévoile étape
par étape. Le bandeau du haut dit où l'on en est — pas un texte de son cru, mais
celui qui est **attaché à l'étape**, le même que la barre de lecture affiche en
petit et que le lien de la séance transporte ; entre deux marques, c'est la
dernière posée qui parle. Ses lettres font **34 px**, et le message du logiciel,
posé à 30 px du bas, passe maintenant au-dessus de la barre : c'est lui qui dit
comment sortir.

**Deux dégâts collatéraux, trouvés par la suite et pas par moi.**
`probe-tableau.js` éteignait la projection en rappelant le bouton : avec trois
crans, ce second appui entre au tableau — et comme le bouton y est caché, l'appui
long qui suivait tombait sur un rectangle de taille nulle. Trois lignes de la
sonde disent désormais « éteins » en toutes lettres ; c'est le compte des crans
qui est mesuré ailleurs, à la souris. L'autre est plus instructive : la touche
« Annuler » de la barre du tableau passait **devant le vrai Ctrl+Z** dans la
recherche de commandes. Le logiciel avait déjà rencontré cette panne, au même
endroit et pour la même raison — la barre des transformations fermée, dont le
commentaire dit exactement cela. La règle existait ; il a suffi d'y inscrire la
nouvelle barre.

**Ce qui n'est pas fait, et qu'il ne faut pas croire fait.** Le plateau de
crayons — sept crayons posés comme des objets, l'effaceur, l'appui long qui
passe du trait plein au pointillé — et l'anneau de lettres qui renomme un point
au doigt, prime comprise, sont les deux pas suivants. Et une question reste
ouverte : éteindre la projection demande maintenant Échap ou « Quitter », le
bouton n'étant plus là pour un troisième appui. C'est le prix du cran gratuit ;
si l'habitude résiste, l'entrée du mode peut déménager sans rien changer
d'autre.

### Ce qui répondait « oui » en faisant autre chose

Une phrase qui répond « oui » en traçant autre chose est **pire qu'une phrase
refusée** : rien à l'écran ne prévient. Trente-cinq phrases de collège ont été
passées au banc, et neuf faisaient exactement cela. Cinq sont réparées :

- *« Trace un triangle et sa droite d'Euler »* traçait le triangle **et une
  droite quelconque**. Elle passe maintenant par les trois centres — déterminant
  mesuré nul, et OH ÷ OG = 3. Sur un triangle équilatéral elle est **refusée** :
  les trois centres sont confondus, c'est le seul cas où cela arrive.
- *« Trace deux cercles sécants »* traçait **un** cercle. Il y en a deux, et
  leurs deux points d'intersection sont posés — vérifiés à 0 pixel des deux
  cercles. *« Tangents »* donne le point de contact.
- *« Partage l'angle ABC en quatre angles égaux »* répondait « Angle ABC
  marqué ». Quatre angles de 28,5°, mesurés égaux. Et **en trois, c'est
  refusé** : la trisection à la règle et au compas est impossible, et le refus le
  dit — c'est un théorème (Wantzel, 1837), pas une limite du logiciel.
- *« Trace un agrandissement du triangle ABC de rapport 2 »* retraçait le même
  triangle par-dessus. AB = 4 cm devient A′B′ = 8 cm.
- *« Trace un demi-cercle de diamètre [AB] »* traçait le cercle **entier**.

Puis un second passage, sur un corpus de **214 phrases** écrites par des lecteurs
indépendants du code — dix de plus :

- *« Trace un hexagone régulier inscrit dans un cercle de rayon 3 cm »* répondait
  **« De quel triangle ? »** puis traçait un cercle inscrit. « Le **cercle**
  inscrit dans le triangle » et « un **hexagone** inscrit dans un cercle »
  emploient le même mot pour deux figures opposées. Et le rayon donné était pris
  pour un côté — juste par accident pour l'hexagone, faux pour tous les autres.
  Le côté vaut maintenant 2 R sin(180°/n), vérifié : 3 cm, 2,3 cm, 4,24 cm et
  5,2 cm pour l'hexagone, l'octogone, le carré et le triangle équilatéral.
- *« Trace un cylindre de rayon 2 cm et de hauteur 5 cm »* répondait **« Écrivez
  *Trace la hauteur issue de A dans le triangle ABC* »**. Le cylindre, le cône et
  la sphère sont maintenant **refusés en disant pourquoi** — il y faudrait des
  ellipses — et le refus indique ce qu'on sait faire : leur patron.
- Le **prisme droit**, lui, ne demande pas d'ellipse : il se dessine, à base
  triangulaire, carrée, pentagonale ou hexagonale. Les arêtes cachées sont
  décidées au produit scalaire contre la fuyante, pas à l'estime.
- *« Explique pourquoi les médiatrices d'un triangle sont concourantes »*
  **construisait** le centre du cercle circonscrit : la règle du croisement
  voyait « médiatrices » et « concourantes », pas « Explique pourquoi ». Une
  phrase de raisonnement ne construit rien, quel que soit son sujet.
- *« Colorie le disque de centre A en rouge »* fabriquait un **second cercle** et
  réclamait un rayon : le verbe de remplissage passait après le bâtisseur de
  cercles. Un disque se colorie maintenant — c'est la figure des diagrammes
  circulaires et des fractions.

Le reste est listé dans [`IDEES.md`](IDEES.md), en tête, parce que c'est le plus
urgent.

### « 323 utilisateurs » n'était pas 323 personnes

*« 323 utilisateur(s), dont 284 actif(s) ces 30 derniers jours — ça veut dire que
des utilisateurs différents ? »*

Non. Et le relevé l'affirmait pourtant, en toutes lettres, exactement comme ce
fichier : **« le nombre de clés est le nombre d'utilisateurs »**. C'était faux
**dans les deux sens à la fois**.

| | |
| --- | --- |
| une personne, **plusieurs** clés | poste de classe + ordinateur de maison + téléphone = 3 ; Chrome et Firefox sur la même machine = 2 ; vider les données du site en fabrique une neuve ; le navigateur peut l'effacer tout seul |
| **plusieurs** personnes, une clé | un tableau de salle partagé par six professeurs = 1 ; un ordinateur de classe = 1 ; et quand le navigateur refuse le stockage, **toutes** les installations se rangent sous la même clé `anonyme` |

L'identité tient dans un `localStorage`, cloisonné par navigateur, par profil et
par adresse — et **rien ne recoupe deux clés**. C'est voulu : le relevé ne
transporte ni adresse IP, ni empreinte, ni compte. La discrétion est tenue ; la
précision du chiffre en est le prix, et c'est un échange qu'il faut dire.

**Mesuré plutôt que supposé**, dans un vrai navigateur :

| ce qu'on fait | ce que compte le relevé |
| --- | --- |
| deux onglets, deux fenêtres | **1** installation |
| deux profils de navigateur | **2** |
| vider les données du site | **+1**, la même personne compte deux fois |
| stockage refusé (navigation privée stricte) | identifiant `anonyme` — **toutes** fondues en une |
| le lien de partage, côté élève | **0** — ni installation, ni chargement, ni consigne |
| un fichier ouvert en local (clé USB) | **0** — l'identifiant n'est même pas créé |
| fermer avant **8 secondes** | **0** — le relevé part après ce délai |

**Et le total ne peut que monter** : aucune clé n'expire ni n'est supprimée. Les
323 sont un cumul depuis la mise en service — le 9 septembre 2026, soit 33 jours
—, pas une population. C'est aussi ce qui explique le ratio : **284 sur 323,
c'est 88 %**, et il ne mesure pas la fidélité. Presque toute l'histoire du
compteur tient dans la fenêtre de 30 jours ; pour en sortir, il aurait fallu
s'arrêter dans les trois premiers jours.

**« Ces 30 derniers jours » en comptait 31.** La borne est obtenue en retranchant
30 jours puis en tronquant au jour, et la comparaison est un `>=` : J-30 était
inclus, ce qui fait 31 dates distinctes. On retranche maintenant 29 — aujourd'hui
plus les 29 jours précédents —, et `probe-usages-serveur.js` pose un relevé par
jour de J-0 à J-31 puis exige d'en voir **exactement 30** tomber dans la fenêtre.

**Le relevé dit maintenant ce qu'il compte**, et ce qu'il ne compte pas :

```
323 installation(s) — un navigateur sur un appareil, pas une personne
dont 284 ayant servi ces 30 derniers jours
911 chargement(s) de page
…
CE QUE CES CHIFFRES NE COMPTENT PAS
  · l'usage hors connexion : clé USB, fichier local, salle sans réseau
  · les élèves qui ouvrent le lien de partage — zéro, par construction
  · le logiciel affiché dans un cadre (ENT, Moodle, aperçu)
  · une visite de moins de huit secondes
  · ce qu'une installation fait le jour où elle sert pour la dernière
    fois : le relevé part au début de la journée, pas à la fin
ET UNE INSTALLATION NE DISPARAÎT JAMAIS : le total ne peut que monter.
```

La note est écrite **dans le relevé** plutôt que dans un fichier d'à côté, parce
que c'est là qu'on le lit. Une mise en garde qu'il faut aller chercher ne sert à
rien.

**Et le serveur n'avait jamais été exécuté par personne.** `probe-usages.js`
tenait le côté logiciel — ce qui se compte sur la machine, et surtout ce qui n'en
part pas. Les quarante lignes du Worker, elles, n'étaient couvertes par aucune
sonde : la phrase que lit le professeur était la seule du projet que rien ne
vérifiait. `probe-usages-serveur.js` le charge maintenant pour de vrai, dans un
bac à sable, avec un faux espace clé-valeur, et exerce ses deux routes. Elle
**échoue 12 fois** sur la version d'avant.

### Une statistique qui n'arrive pas ressemble à une absence d'utilisateurs

Le point de chute posé, le relevé est resté **à zéro** — et le logiciel
répondait pourtant `déjà`, c'est-à-dire *« j'ai envoyé aujourd'hui »*. Deux
défauts se cachaient derrière ce désaccord, et le second rendait le premier
définitif.

**Le jour se marquait avant l'arrivée.** `sendBeacon` rend *vrai* dès que la
requête est **mise en file**, pas quand elle arrive. Le verrou « une fois par
jour » se posait donc sur un envoi non confirmé : perdu en route, il n'était
retenté que le lendemain — et indéfiniment jamais, si la cause durait. Le jour
ne se marque désormais que sur **accusé de réception** ; un refus ou un silence
laisse la journée intacte, et la prochaine ouverture réessaie.

**Et l'envoi partait en `application/json`.** Une requête inter-origines qui
annonce ce type n'est pas « simple » : le navigateur exige d'abord un **vol de
reconnaissance** (`OPTIONS`), et s'il échoue — extension, pare-feu
d'établissement, proxy scolaire, tous fréquents là où ce logiciel sert — la
requête est abandonnée **sans un mot**. En `text/plain`, il n'y a plus de vol du
tout : le paquet part droit. Le serveur lit le corps en JSON quoi qu'annonce
l'en-tête.

La sonde ne voyait rien de tout cela, car elle montait **un seul** serveur et
postait sur lui-même : même origine, aucune règle inter-origines exercée. Or le
vrai montage l'est par nature — la page vient de `github.io`, le point de chute
est un `workers.dev`. Elle monte maintenant **deux** serveurs sur deux origines,
vérifie qu'**aucun** `OPTIONS` n'est reçu, et joue la panne du point de chute
pour tenir que la journée n'est pas brûlée.

Enfin le relevé porte une ligne `remontée :` qui dit l'état du dernier envoi —
`envoyé`, `refusé 503`, `injoignable`, `pas encore tentée`. Sans elle, un tuyau
bouché est indiscernable d'un logiciel que personne n'utilise, et l'on tire la
mauvaise conclusion en toute confiance.

### Le crayon ne quitte jamais la règle

*« Parfois quand tu traces une droite, la règle est trop courte, le crayon est
dans le vide. »*

Mesuré : la règle fait 400 px, soit **8 cm**. Un côté de carré de 12 cm en fait
600 — le crayon sortait de 200 px. Et la parallèle courait sur **1 400 px** le
long d'une équerre de 400, trois fois et demie trop loin. Celle-là, c'est la
correction précédente qui l'avait introduite : en faisant enfin *tracer* la
parallèle, on avait étendu le trait de ±700 px pour qu'il naisse d'un bout et
coure jusqu'à l'autre. Un geste absent réparé par un geste impossible.

Deux règles, tirées de ce qu'on fait vraiment sur une feuille.

**Une droite ne se trace jamais en entier.** On fait un trait de la longueur de
la règle, on la lève, et la convention fait le reste. Le crayon parcourt donc la
portée de l'instrument, pas plus — et la droite paraît entière ensuite. C'est le
cas où l'on ne glisse pas, et c'est ce qui évite que l'animation s'éternise.

**Un segment trop long se trace en plusieurs fois.** On trace ce que la règle
couvre, on la fait glisser, on continue. Et **pas à fleur** : elle se repose en
chevauchant ce qu'on vient de tracer — trois centimètres, un quart de sa
longueur. La raison est géométrique avant d'être esthétique : à fleur, rien ne
garantit que la suite du trait soit dans le prolongement.

Combien de fois ? Avec 8 cm de règle et 3 cm de chevauchement, chaque nouvelle
pose avance de 5 cm :

| Longueur du trait | Glissements |
|---|---|
| jusqu'à 8 cm | aucun |
| 12 cm | un |
| 18 cm | deux |

Une feuille A4 fait 21 cm de large : l'immense majorité des traits n'en demande
aucun. Et la dernière pose se **cale sur la fin du trait**, pour que la règle ne
dépasse pas dans le vide au dernier coup — ce qui, au passage, ne peut
qu'augmenter le chevauchement.

**Ce qu'il fallait mesurer n'est pas le nombre de glissements.** C'est que le
crayon reste sur l'instrument. La sonde parcourt donc l'animation image par
image et calcule, à chacune, l'abscisse du crayon *depuis l'origine de la règle
telle qu'elle est posée à cet instant*. C'est ce relevé — et lui seul — qui a
démasqué le défaut suivant : la perpendiculaire pose sa règle en C **tournée de
180°**, et le plan, qui prenait l'axe de l'objet et non celui de l'instrument,
envoyait le crayon à −400 px de l'origine. Derrière la règle, donc dans le vide
de l'autre côté. Le compte des passes était juste, la pose était fausse.

### Le lien garde la vue dans laquelle on travaille

*« Quand on fait créer un lien partageable, il faudrait pouvoir garder la vue
dans laquelle on travaille. »*

Le cadrage était déjà dans le lien : le code de la figure porte un bloc
`¦VIEW:zoom;x;y;largeur;hauteur`, et la relecture le rangeait bien de côté. Mais
la fonction qui l'applique n'était appelée que dans la branche du **mode
lecture** — le cadrage faisait tout le voyage, écrit, compressé, transporté,
décompressé, relu, pour être **jeté à l'arrivée**.

Mesuré sur une vue de travail à zoom 2,3 centrée sur le point (516, 361) de la
feuille :

| lien | zoom | centre du monde | feuille visible |
| --- | --- | --- | --- |
| élève (`?mode=lecture&fig=`) | 2,49 | (516, 361) | 562 px |
| ordinaire (`?fig=`) | 1 | **(646, 450)** | **1292 px** |

**Ce qui est gardé, c'est la portion de feuille, pas le zoom.** Le zoom est remis
à l'échelle de la fenêtre qui ouvre : 2,3 devient 2,49 quand la barre d'outils
disparaît et que le canevas s'élargit, et 1,25 sur un écran deux fois plus
étroit. Le nombre change *pour que* le cadrage ne change pas — dans les trois
cas, 562 px de feuille et le même point au centre de l'écran.

Les liens déjà distribués qui ne portent pas de bloc `VIEW` s'ouvrent comme
avant, au cadrage par défaut.

### La consigne aussi trouve son point d'arrivée au bout du trait

*« Quand un segment est dessiné sans outils à partir de deux points, les deux
points apparaissent puis le segment. On a fait un comportement inverse en tracé,
je crois. »*

Exactement — et la moitié de la phrase importe autant que l'autre, car il y a
**deux situations et une seule était fausse**.

La règle avait été posée pour le geste à la main : on pose A, on couche la
règle, on trace, et B est ce qu'on **trouve** à la graduation. Le chemin des
consignes ne l'avait jamais suivie :

| | ordre des objets |
| --- | --- |
| outil segment, à la main | Point(A) · Segment · **Point(B)** |
| « Trace le segment [AB] » | Point(A) · **Point(B)** · Segment |

Pire : aux instruments, la même phrase ne sortait **aucune animation**. « Avec
les instruments de géométrie » était coché, et rien ne distinguait la
construction de celle sans outils — la règle ne se couchait même pas. Le segment,
la droite et la demi-droite donnent désormais :

`Point(A) · règle qui trace · le trait · Point(B) · règle rangée`

**L'autre bord est tenu aussi.** Deux points *déjà* posés qu'on relie restent
avant le trait : ils existaient vraiment avant, et les faire paraître après
serait le mensonge inverse.

### La barre de style cachait les lignes qu'on venait d'écrire

*« Quand on écrit plusieurs lignes et que la barre de style du texte va en bas —
car normalement elle va en haut, mais comme on est en haut du canevas elle va en
bas —, elle cache les lignes en dessous. »*

La barre se pose au-dessus de la ligne de saisie. Quand il n'y a pas la place —
une écriture près du **haut** du canevas —, elle passe dessous. Or elle n'était
placée **qu'à l'ouverture**, sur un champ d'**une seule ligne** : chaque ligne
tapée ensuite poussait le champ *sous* elle.

| lignes écrites | ce qui disparaissait |
| --- | --- |
| 2 | 0,6 ligne |
| 3 | 1,6 ligne |
| 5 | **2,6 lignes** |

On écrit sans voir ce qu'on écrit. La barre suit maintenant le champ, qui est
mesuré à chaque fois qu'il change de taille — zéro pixel caché, de une à six
lignes.

**Un `ResizeObserver` plutôt qu'un écouteur de frappe.** La hauteur du champ ne
change pas qu'en tapant : elle change aussi quand on **grossit la police**, qu'on
met en **gras**, qu'on change de police, ou qu'une ligne se replie toute seule.
Une seule prise les couvre toutes, là où il aurait fallu se brancher sur cinq
commandes — et en oublier une. Mesuré : passer de 14 à 60 px cachait **11 044 px²**
de texte, et aucun écouteur de clavier ne l'aurait vu.

**Et quand le texte est plus haut que l'écran**, la barre ne tient nulle part. Le
pincement final la ramenait alors tout en bas, c'est-à-dire **sur la dernière
ligne — là où est le curseur**. Elle se pose désormais en haut de la bande
visible : on écrit par le bas, c'est le haut qu'on peut couvrir.

`probe-barre.js` tenait déjà le **débord** — la barre reste dans l'écran, le
panneau d'aide ne la recouvre pas. Personne ne regardait si elle restait hors du
**champ**, et elle n'était éprouvée que sur des textes d'une ligne. Les quatre
nouvelles épreuves mesurent l'**aire commune** des deux rectangles, qui est
exactement ce que l'utilisateur ne voit plus. Elles échouent **3 fois sur 4** sur
la version d'avant.

**Une de mes épreuves mesurait le vide.** La dernière — « un texte plus haut que
l'écran renvoie la barre en haut » — passait aussi sur l'ancienne version, où la
barre tombait à **−1 204 px** : entièrement hors de la fenêtre. « Plus haut que »
était vrai, et ne voulait rien dire. Elle exige maintenant les deux : dans
l'écran, **et** dans son tiers supérieur.

### Un énoncé entier, et il doit donner Batman

*« Ça ne fonctionne pas. C'est pas terrible, c'est censé donner Batman. »*

Vingt-quatre lignes collées dans le panneau des consignes. Quinze passaient — et
les autres ne refusaient pas : **elles répondaient « ok » en faisant autre
chose.** C'est la seule façon dont un logiciel de construction peut vraiment
tromper : la figure est fausse, et rien ne le dit.

Quatre silences, mesurés un par un sur ce qui se posait *vraiment* sur la
feuille, jamais sur ce que la réponse annonçait.

**1. Une phrase coupée en trois, dont deux morceaux partaient ailleurs.**
« Elle coupe la droite (HX) en I, la droite (MY) en O et la droite (d) en G » ne
posait que **I**. Les deux autres morceaux ne tombaient pas dans le vide : le
découpeur de phrases les prenait pour des consignes neuves — « la droite » en
commence une, d'ordinaire — et ils repartaient vers le traceur de droites, qui
**traçait (MY) et (d) par-dessus elles-mêmes**. Réponse : « I — croisement ·
Droite (MY) · Droite (d) », `ok`.

Le pire vient après. O et G n'existaient pas ; les lignes suivantes les citaient,
et « la droite (OP) » les faisait alors **naître comme points libres posés
n'importe où**. Toute la figure se bâtissait sur des points inventés, sans un
seul refus. Le verbe « coupe » régit toute la phrase : elle ne se coupe plus, et
chaque « cible en NOM » est traitée.

Un garde-fou : **un seul verbe**. « La droite (EC) coupe (MY) en N **et** la
droite (FD) coupe (MX) en L » est bien faite de deux consignes, chacune avec son
objet coupant. Le nombre de « coupe » départage les deux phrases — et j'ai cassé
ce cas-là une première fois avant de le mesurer.

**2. Les lettres étaient lues dans l'ordre du texte.**
« Placer X et Y tels que **HXMY** soit un losange » rendait un losange **XYHM** :
les lettres se ramassaient au fil de la phrase — X, Y, H, M —, et H et M
sortaient **voisins** alors que l'énoncé les veut **opposés**. Un quadrilatère
s'écrit en juxtaposant ses sommets dans l'ordre du contour : ce groupe-là est la
figure, et il est le seul à dire quel sommet touche quel autre.

**3. Deux sommets opposés connus, c'est une autre construction.**
Le bâtisseur général pose la forme idéale sur les points existants **par
similitude** — ce qui suppose qu'ils sont voisins. Résultat mesuré : côtés de
8,67 et 5,01 cm, diagonale 5 au lieu de 11, annoncé « Losange XYHM », `ok`.

Les diagonales d'un losange se coupent **en leur milieu et à angle droit** : X et
Y sont donc sur la perpendiculaire à [HM] en son milieu, à la moitié de l'autre
diagonale. La seconde donnée s'écrit de trois façons, et les trois sont dans les
manuels — l'autre diagonale (`XY = 11 cm`), un côté (`HX = 7 cm`, d'où la
demi-diagonale par Pythagore), ou rien du tout si la figure est un **carré**, où
les deux diagonales sont égales. Hors de ces trois cas, la figure n'est pas
déterminée et c'est refusé. Il ne reste alors qu'une liberté — de quel côté tombe
le premier nommé —, et l'énoncé la donne : *« placer X du côté gauche »*.

**4. Deux figures et une ligne ouverte.**
« Trace les triangles GHI **et** JHK » n'en traçait qu'un : le découpage ne coupe
que devant ce qui commence une consigne, et « JHK » ne commence rien. Et « la
ligne polygonale EADOLMNPCBF » n'était pas comprise du tout — une ligne
polygonale n'est pas un polygone : **elle ne se referme pas**, onze sommets font
dix segments.

| | avant | après |
| --- | --- | --- |
| lignes de l'énoncé qui passent | 15 / 24 | **24 / 24** |
| points construits | 12 — dont 5 inventés | **24, tous calculés** |
| côtés du losange HXMY | 8,67 et 5,01 cm | **6,04 cm, les quatre** |
| sa diagonale XY | 5 cm | **11 cm** |

**Et c'est la symétrie qui juge.** `probe-batman.js` ne lit pas les messages : il
relève les vingt-quatre points, vérifie les mesures écrites dans l'énoncé, puis
exige que les **onze paires** de lettres se répondent de part et d'autre de la
verticale par H. Écart maximal mesuré : **0 px**. Une seule erreur en amont fait
basculer tout un côté, et un logo symétrique ne s'obtient pas par hasard sur
vingt-quatre points construits les uns sur les autres.

Les deux arcs sont le même juge, en plus sévère : l'arc de centre M par V et W
n'existe que si MV = MW. Avant, c'était **3,2 cm contre 38,22**.

**Puis le corrigé du professeur est arrivé.** Quinze pages, construites pas à
pas : le rectangle, la médiatrice de [HM], le losange, les droites, puis la tête
de Batman au feutre. La figure du logiciel lui correspond trait pour trait.

**Mais une figure peut « avoir l'air bien » et être fausse de deux millimètres**,
et une sonde qui se contente de regarder ne vaut pas mieux. Les vingt-quatre
points sont donc **recalculés à part, dans la sonde, sans le logiciel** :
A=(0,0), B=(8,0), C=(8,10), D=(0,10) en centimètres, l'énoncé suivi à la lettre,
et une seule fonction d'intersection de vingt lignes. Les deux listes doivent
coïncider.

C'est la différence entre « la sonde est d'accord avec le logiciel » — ce qui ne
prouve rien — et « le logiciel est d'accord avec la géométrie ».

| | |
| --- | --- |
| écart maximal sur les 24 points | **0,0009 cm** |
| le point le plus éloigné | T |

*Et une précision sur l'image que j'avais montrée la veille : elle paraissait
incomplète, les deux côtés de la tête manquant. Ce n'était pas la figure, c'était
ma façon de la photographier — je masquais tout ce qui précédait l'étape 11, donc
aussi [AD] et [BC], que la ligne polygonale REPREND au lieu d'en tracer de
nouveaux. Le défaut était dans le script de capture, pas dans le logiciel.*

**Un effet de bord assumé.** « Place le point D tel que ABCD soit un
parallélogramme » répondait « Parallélogramme **DABC** » — l'ordre du texte, là
encore. Il répond maintenant « Parallélogramme **ABCD** ». La figure était déjà
juste ; c'est son nom qui ne l'était pas, et `CONSIGNES.md` a été régénéré.

### « De centre H » : la lettre était lue, puis jetée

*« Tracer un rectangle ABCD de centre H tel que : AB = 8 cm, BC = 10 cm… »*
*« Il n'arrive pas à faire de centre H. » — « Et il se trompe sur les longueurs. »*

Deux défauts dans une seule phrase, et tous deux **silencieux** : la réponse
disait « Rectangle ABCD », `ok`, et rien d'autre.

**Le centre était ignoré.** Le « de centre H » ne traçait rien et ne refusait
rien. Écrit sur sa propre ligne, c'était pire :

| ce qu'on écrivait | ce qu'on obtenait |
| --- | --- |
| `Trace un rectangle ABCD de centre H` | « Rectangle ABCD » — **pas de H** |
| `Place le centre H du rectangle ABCD` | « **Rectangle HABC** » — un second rectangle |
| `Place H le centre de ABCD` | « Point H placé » — **à 28 px du centre** |

Le mot « rectangle » suffisait à envoyer la deuxième phrase au bâtisseur de
figures, qui prenait le H pour un cinquième sommet. Trois formulations, trois
façons de dire qu'on avait fait ce qu'on n'avait pas fait.

**Le centre d'un quadrilatère est le croisement de ses diagonales**, et celui
d'un polygone régulier le centre de son cercle circonscrit. Les trois
formulations le posent maintenant au pixel près, et « le point d'intersection
des diagonales de ABCD » — la formule du manuel — y mène aussi.

**Et un quadrilatère quelconque n'en a pas.** Ses diagonales se coupent, mais ce
point n'a aucune des propriétés qu'on attend d'un centre : la phrase est refusée,
avec la formule qui donne le croisement si c'est lui qu'on voulait. Quand
l'énoncé ne nomme pas la figure, elle est **mesurée** : quatre sommets dont les
diagonales ont le même milieu forment un parallélogramme — c'est le théorème, et
il suffit ici.

### La seconde longueur était inventée

`AB = 8 cm et BC = 10 cm` donnait 8 cm et **4,96**. En faisant varier les deux, la
cause saute aux yeux : **BC ne dépendait que de AB**. Elle valait 0,62 × AB — le
rapport du rectangle par défaut — quelle que soit la valeur écrite.

| | AB voulu | BC voulu | BC obtenu |
| --- | --- | --- | --- |
| | 8 | 10 | 4,96 |
| | 8 | 3 | 4,96 |
| | 4 | 2 | 2,48 |

Le lecteur de mesures nommées existait pourtant. Mais il exige la chaîne
**entière** — les quatre côtés et une diagonale. C'est juste pour un quadrilatère
quelconque, où rien d'autre ne fixe la forme, et **de trop pour un rectangle,
dont le nom donne déjà les angles** : deux côtés adjacents suffisent. Le
parallélogramme était dans le même cas (8 et 3 rendaient 8 et 5,56) ; son
inclinaison, elle, n'est pas donnée par la phrase et n'a pas bougé.

**Et les mots comptent plus que la place.** « de largeur 3 cm et de longueur
8 cm » rendait un rectangle de 3 sur 1,86 : la première valeur lue devenait la
longueur, et les deux mots n'étaient jamais regardés.

### Trois autres défauts, trouvés en suivant l'énoncé ligne à ligne

L'exercice entier a été joué, les vingt-quatre lignes, et relu sur ce qui se
posait vraiment sur la feuille — pas sur ce que la réponse annonçait.

- **« Placer E le milieu de [AH], F le milieu de [BH] et M le milieu de [DC] »**
  n'en posait **qu'un**, et répondait « E est le milieu de [AH] » sans un mot sur
  les deux autres. La règle du pluriel ne se déclenchait que sur le mot
  « milieux » ; cette phrase-là écrit « le milieu » trois fois. Le nom se cherche
  maintenant **devant le crochet** et non collé à lui — une seule règle lit les
  deux formulations.
- **« Tracer la droite (d) parallèle à (AB) passant par H »** perdait le `(d)` :
  la droite naissait anonyme. Deux lignes plus loin, « Elle coupe la droite (d)
  en G » ne trouvait plus aucune droite `d`, retombait sur la dernière tracée —
  elle-même — et refusait : « Un objet ne se coupe pas lui-même. » **Un refus
  juste sur une figure fausse**, ce qui est la pire espèce : rien n'indique où est
  l'erreur. La branche voisine, celle où la droite de référence porte un nom,
  savait déjà nommer sa fille ; celle-ci, non.
- **« l'arc de cercle de centre M d'extrémités E et F »** réclamait « … de rayon
  3 cm » — un rayon qui est écrit dans la phrase : c'est ME. La forme « de E à F »
  était lue, « d'extrémités E et F » non. Et « le **petit** arc » rendait parfois
  le grand : l'écart entre les deux angles sort d'`atan2` et pouvait dépasser un
  demi-tour. Si les deux extrémités ne sont pas à la même distance du centre,
  **aucun arc ne passe par les deux**, et les deux longueurs sont dites — mais
  seulement pour « d'extrémités X et Y », car c'est ce mot-là qui affirme que les
  deux points sont *sur* l'arc. « de A à B » dit autre chose : le rayon vient de A
  et B ne donne qu'une direction. J'avais mis la règle trop large, et c'est
  `probe-enonce.js` qui a refusé une phrase déjà en service.

Le compte, sur l'exercice complet : **22 lignes sur 24** se tracent, contre 15
avant. Les deux qui restent refusent, et elles refusent pour une vraie raison.

### Ce qui n'est pas fait, et qui est écrit dans la sonde

**« Placer X et Y tels que HXMY soit un losange, XY = 11 cm »** rend un losange
**XYHM** — H et M voisins au lieu d'opposés — et ignore `XY = 11 cm` : mesuré,
HX = 8,67 cm pour XM = 5,01, et la diagonale vaut 5 au lieu de 11. La réponse dit
« Losange XYHM », ce qui nomme l'ordre employé mais annonce une réussite.

C'est une construction qui n'existe pas : **deux sommets opposés connus et une
diagonale donnée**. Tant qu'elle n'existe pas, `probe-centre-et-longueurs.js` ne
fait pas échouer la suite dessus — elle **imprime la mesure** à chaque passage, et
dit ce qu'il faudrait pour que la section devienne une épreuve. Une sonde qui tait
ce qui ne marche pas ne sert à rien ; une sonde qui exige ce qui n'a jamais existé
non plus.

### Les dix autres refus réels, un par un

Le relevé donne les dix-sept phrases refusées avec leur nombre d'occurrences ;
en les additionnant on retombe exactement sur dix-sept. On les tient donc
**toutes** — pas un échantillon. Trois sont de vrais refus (« coucou »). Huit
tenaient à un mot mal tapé (section suivante). Voici les six autres.

**« Fais moi la symétrie centrale par rapport au point O de la figure ABCDEFGHI »
(×2).** Mesuré sur feuille vierge, la réponse était **« Point O placé »** : le
logiciel lisait « par rapport au point O » comme « place le point O », faisait
autre chose que ce qu'on demandait, et **ne refusait pas**. C'est le pire des
trois sorts. Deux causes :

- le mot **« symétrie »** n'était pas un déclencheur de transformation — seuls
  « symétrique », « image de », « translation » et « rotation » l'étaient ;
- l'objet était **du mauvais côté du séparateur** : la phrase dit le *centre*
  d'abord, la *figure* ensuite, et toute la lecture attendait l'inverse.

La phrase est donc remise dans l'ordre que le reste sait lire, et le logiciel le
dit. Deux gardes pour ne pas retourner une phrase déjà correcte : la tête ne doit
nommer **aucun** point, et ce qui suit le « de » final doit être un groupe d'au
moins **deux** majuscules — une figure s'écrit en juxtaposant ses sommets, un
centre est une lettre seule. Et le texte du centre est gardé **tel quel** : « par
rapport à (EF) de la figure ABC » est une symétrie *axiale*, et n'en garder que le
E en ferait une symétrie centrale. En mesurant, un second cas du même genre est
apparu : « Trace la symétrie axiale par rapport à (AB) de la figure ABC »
répondait **« Droite (AB) »** — il traçait une droite.

**« Trace la médiatrice de [ACB] » (×2).** Celle-ci **doit** rester refusée : un
segment a deux extrémités. Mais le refus rappelait comment on écrit une médiatrice
sans dire ce qui n'allait pas, devant une phrase qui a l'air juste. Il nomme
maintenant la faute :

> `[ACB]` porte 3 lettres : un segment n'en a que deux, ses deux extrémités.
> Vouliez-vous [AC], [AB], [CB] ?

**« … et l'angle de sommet D mesure 30° » (×1).** « en D » et « EDF » étaient lus,
« de sommet D » non — alors que la même tournure était déjà admise pour « isocèle
de sommet A ». La sonde mesure l'angle **sur la figure** : un triangle tracé avec
l'angle ignoré aurait la même réponse.

**« Tracer ABC tel que AB = 7cm ; BC = 8cm et AC = 6cm » (×1)**, sans le mot
« triangle ». Trois côtés déterminent un triangle et un seul. **À quatre lettres
on se taît** — « ABCD tel que AB = 5, BC = 3, CD = 5, DA = 3 » est un rectangle
comme un parallélogramme aplati, et choisir pour le professeur serait deviner.

**« trace une droite (d) et un point A qui n'est pas sur (d) et la parallèle à (d)
passant par A » (×1) marche aujourd'hui.** Ce refus vient d'une version
antérieure : les 51 ouvertures encore sur `2026-09-09 · 10h` rappellent que ces
dix-sept refus se sont accumulés sur dix-huit versions.

### Sept refus sur dix-sept tenaient à un mot mal tapé

Le relevé d'usage donne les phrases que le logiciel **n'a pas comprises**, et il
les donne toutes : sur 448 ouvertures, 104 consignes faites et 17 refusées. Sept
des dix-sept sont la même phrase, recopiée d'une feuille d'exercice :

> « Tracer le **traingle** ABC tel que : AB = 7 cm ; BC = 8 cm et AC = 6 cm »

On aurait pu accuser quatre choses à la fois. Mesuré en n'en changeant qu'**une**
à la fois — la seule façon de savoir laquelle casse la lecture :

| ce qu'on enlève | comprise ? |
| --- | --- |
| rien (la phrase réelle) | non |
| « traingle » → « triangle » | **oui** |
| l'infinitif → « Trace » | non |
| les deux-points après « tel que » | non |
| les points-virgules → virgules | non |
| tout sauf l'infinitif | **oui** |

L'infinitif, les deux-points, les points-virgules et le « 7cm » collé passaient
donc **déjà**. Le seul obstacle était le mot mal tapé. Avec « paralléle » (une
fois), **huit des dix-sept refus réels** tiennent à une faute de frappe.

**Une seconde lecture, et deux décisions qui se tiennent.**

1. **On ne corrige qu'après un refus.** La phrase est d'abord lue telle qu'elle
   est écrite ; ce n'est que si le logiciel n'a rien compris qu'il tente une
   seconde lecture. Une phrase qui marche ne peut donc pas être réécrite dans son
   dos — c'est la seule garantie qui vaille, et elle ne dépend d'aucune liste.
   Et si la phrase corrigée échoue à son tour, c'est le refus **d'origine** qui
   est rendu : aucun mot que personne n'a écrit n'apparaît à l'écran.
2. **Le vocabulaire est tiré du catalogue**, pas écrit à la main. Les 218 phrases
   de `window.GM_CATALOGUE` sont celles que le logiciel sait faire : leurs mots
   sont exactement les mots qu'il connaît — 157 mots de six lettres et plus. Une
   liste recopiée à côté se périmerait au premier ajout, et personne ne s'en
   apercevrait.

**Et il le dit** : « Orthographe : j'ai lu « traingle » → « triangle ». »
Corriger en silence serait lui faire dire qu'il a compris une phrase qu'il n'a
pas lue.

**La transposition compte pour une faute.** « traingle » → « triangle » échange
deux lettres voisines : au sens de Levenshtein c'est une distance **deux**, et une
correction qui ne compterait que les lettres changées, ajoutées ou retirées ne
l'attraperait pas — or c'est la faute de frappe la plus banale qui soit.

**L'accent, lui, n'était presque jamais un obstacle**, et il fallait le mesurer
avant de croire le contraire : *trapeze*, *regulier*, *equilateral*, *isocele*,
*parallelogramme*, *mediatrice*, *arete*, *tetraedre*, *carree* passaient déjà.
La seule phrase qui achoppait est « une paralléle à (d) ».

**Deux limites, mesurées et écrites plutôt que masquées.** Sur 68 mots courants
absents du catalogue, quatre sont réécrits, dont un à tort — « partie » →
« partir » ; la conséquence est bornée par la règle 1. Et une phrase qui réussit
n'est pas relue, même de travers : « Place le **mileu** I de [AB] » pose un
*point* I — et l'annonce ainsi, « Point I placé », sans mentir, mais sans faire
le milieu.

### Le crayon suivait l'autre bord de l'équerre

*« Je traçais une parallèle et le crayon monte toujours, il ne va pas sur le bon
côté de l'équerre. »* — *« En fait le crayon suit la direction de la droite
tracée (et là en l'occurrence c'est avec l'équerre). »*

Le geste est celui-ci : on couche la règle, on pose l'équerre contre elle, on la
fait **glisser** jusqu'au point, et l'on trace le long de l'autre bord de
l'équerre. Les deux instruments sont sortis en même temps et **ils se touchent** :
c'est là que tout se joue.

**La règle n'a qu'un bord gradué, et tout avait été écrit pour elle.**
`planRegle` — qui dit où le crayon en est le long de l'instrument — faisait
partir son axe de l'angle du widget, c'est-à-dire du **grand** côté de l'équerre.
Or la parallèle se trace le long du **petit**, celui qui reste libre une fois
l'équerre glissée contre la règle. Relevé au rejeu, équerre posée en (900, 500)
tournée d'un demi-tour, trait **vertical** en x = 900 :

| | avant | après |
| --- | --- | --- |
| crayon à t = 0,3 | (780, **500**) | (900, 425) |
| crayon à t = 0,6 | (660, **500**) | (900, 350) |
| crayon à t = 0,9 | (540, **500**) | (900, 275) |

Le trait montait, le crayon filait à l'horizontale, jusqu'à **360 px** du trait
qu'il était censé tracer — le long du bord posé sur la règle. Et chaque bord a sa
portée : le grand fait `width`, le petit `height` ; prendre `width` pour les deux
fait courir le crayon dans le vide.

**Et l'équerre n'était reconnue qu'à moitié.** `getNearbyWidget` cherchait son
petit côté en y **négatif** — hors du triangle — et bornait le grand à `height`
au lieu de `width`. Mesuré sur une équerre de 400 × 250 :

| point du bord | avant |
| --- | --- |
| grand côté, x = 200 | `setsquare` |
| grand côté, x = 300 | `null` *(le côté fait 400)* |
| petit côté, y = 120 | `null` *(jamais, nulle part)* |

Ne reconnaissant pas l'équerre, le logiciel se rabattait sur **la règle d'à côté**
et orientait le crayon par rapport au corps de la règle. La règle, elle, n'a pas
changé d'un pixel : son crayon court toujours le long de son unique bord gradué,
et la sonde tient ce bord-là aussi.

### Un geste, un Ctrl+Z

*« Les undo parfois embarquent 2 étapes. »*

**La pile contient les états d'APRÈS chaque action** : `undo()` dépile le dernier
et rend le précédent. Or la moitié des outils n'enregistraient que l'état
d'**avant**, celui pris à l'appui — et comme cet état est justement celui qu'a
laissé le geste précédent, `saveState` l'écartait comme doublon. Le geste
n'entrait alors **jamais** dans l'historique, et le Ctrl+Z suivant remontait d'un
cran de trop : il défaisait deux gestes.

Mesuré, gestes à la souris sur feuille vide :

| geste | objets | états poussés |
| --- | --- | --- |
| clic de point | 1 | **0** — jamais enregistré |
| glissé de segment | 3 | **2** — deux Ctrl+Z pour un geste |
| angle (3 clics) | 4 | 2 |
| polygone (5 clics) | 9 | 5 — jamais le dernier |

Deux symptômes opposés, une seule cause : **deux conventions mélangées dans la
même pile**. Un geste qui n'enregistrait que son départ ne poussait rien quand le
geste précédent avait fait son travail — et deux quand il ne l'avait pas fait.
D'où le « parfois ».

**Une ligne par outil aurait réparé les quatre connus et laissé le cinquième pour
plus tard.** La règle tient donc en un seul endroit : si des objets sont nés et
qu'aucun glissé n'est en cours — un glissé finit au relâchement, qui enregistre
déjà —, on enregistre l'arrivée. L'outil ajouté demain n'aura pas à y penser.

Les outils à plusieurs clics comptent **par clic** : un polygone de quatre sommets
se défait en quatre Ctrl+Z. C'est un choix, pas une conséquence, et la sonde le
vérifie explicitement.

### Le pot de peinture visait ce qui passait derrière

*« Le mode peinture ne fonctionne pas sur un point qui est au bout d'un segment
par exemple. »*

Et c'est bien « par exemple » : le défaut ne tenait pas à ce point-là mais à la
règle de désignation. La peinture prenait le **dernier objet de la liste** qui
touche le doigt — or un segment est créé *après* ses deux extrémités, et un
polygone après ses côtés. Mesuré, un clic pile sur A :

```
sous le doigt : Point(A), Segment      →      désigné : Segment
```

Le point n'arrivait jamais son tour, quels que soient le zoom et la précision du
clic. Un point **libre**, lui, se peignait parfaitement — c'est ce qui rendait le
défaut si déroutant à décrire.

Le reste du logiciel sait déjà désigner : `closestPoint`, le point visible le plus
proche dans la tolérance de clic, décide du déplacement et de la sélection. La
peinture s'en sert désormais comme eux. C'est aussi ce qu'on attend d'un pot de
peinture : on vise la petite chose, pas celle qui passe derrière.

### Le cadran de position revient, derrière le pli

*« Où est le cercle de positionnement ? » — « Oui, derrière le pli. »*

Il avait été supprimé avec le reste quand le menu du point pesait 437 px, au
motif que **le nom se déplace au doigt** : on l'attrape sur la feuille et on le
pose. L'argument tenait, mais il demandait de **viser une lettre de 14 px** — au
tableau blanc, ce n'est pas le même geste que viser un cadran de 60. Les deux
façons ne se valent pas, et le pli permet de garder la seconde sans la payer tous
les jours.

| | |
| --- | --- |
| menu replié | **232 px** — inchangé |
| menu déplié | 334 → **413 px** |

Le cadran revient **tel qu'il était**, commentaires compris : `touch-action: none`
et la sortie par `pointercancel` avaient été écrites après un défaut mesuré — au
doigt, le navigateur prenait le glissement pour un défilement, s'appropriait le
pointeur, et le cadran restait collé au doigt bien après le relâchement. Les
réécrire de mémoire, c'était refaire le défaut.

**La sonde ne regarde pas s'il paraît : elle le tire.** Elle piège `fillText` et
relève où la lettre tombe sur la feuille — (500, 383) avant, (517, 400) après
avoir amené le bouton à droite. Un cadran qui tourne sans que le nom bouge aurait
passé n'importe quelle vérification écrite sur `labelAngle`.

**Et il a révélé un menu ouvert sur un fantôme.** En vérifiant qu'un glissement
vaut bien **un** Ctrl+Z, la mesure a montré autre chose : après l'annulation,
`entities.includes(selectedObject)` rend **false**. `deserialize` ne modifie pas
les objets, il en fabrique de nouveaux — le menu restait ouvert sur l'objet
disparu, et le cadran affichait son angle pendant que le nom, à l'écran, était
revenu au sien. **Le logiciel montrait un état qui n'existait plus.** Le menu se
referme donc sur une annulation.

Ce défaut était vrai de **tout** le menu bien avant le cadran — l'œil, la
couleur, le nom décrivaient tous un objet mort. C'est le cadran qui l'a rendu
visible, parce qu'il est la seule commande qui **montre** un état au lieu de le
subir. Un bouton qui ne dit rien peut mentir longtemps.

### Le pli n'est plus une flèche, c'est une barre

*« Je trouve ça un peu moche, la petite flèche pour étendre le menu contextuel,
idem pour la flèche du menu de style. »*

Le reproche était esthétique, la mesure l'a rendu fonctionnel. Le chevron du menu
contextuel était un caractère `⌄` dans un bouton de **20 × 20 px**, posé dans le
coin haut-droit ; celui de la palette, le même, à cheval sur la poignée de
déplacement. **Au tableau blanc interactif, un doigt couvre bien davantage** — et
les deux boutons visaient précisément le coin où le geste est le moins sûr.

Quatre dispositions ont été dessinées avant de choisir. Celle retenue est une
**barre pleine largeur en bas du panneau**, fond gris doux, chevron centré :

| | avant | après |
| --- | --- | --- |
| cible dans le menu contextuel | 20 × 20 px | **168 × 30 px** |
| cible dans la palette dépliée | 20 × 20 px | **184 × 30 px** |
| cible dans la palette repliée | 20 × 20 px | **36 × 30 px** |

**Elle coûte 38 px de hauteur**, et c'est le prix assumé : le menu du point passe
de 194 à 232 px replié, de 296 à 334 déplié. Une cible qu'on rate ne vaut pas les
pixels qu'elle économise.

Trois choix accompagnent la forme :

- **la barre est en bas, pas en haut.** C'est un tiroir : on voit qu'il y a
  quelque chose *en dessous*, et le chevron dit dans quel sens on tire ;
- **le chevron est un tracé, plus un caractère.** `⌄` et `⌃` ne se ressemblent pas
  d'une police à l'autre, et aucun des deux ne grossit proprement ; un `<svg>`
  commun aux trois barres les rend identiques partout. La sonde vérifie ce point
  en comptant les `<svg>`, pas en lisant le texte ;
- **les trois barres sont la même.** Une seule règle CSS, `.barre-pliage`, et une
  seule méthode qui dessine le chevron dans le bon sens. La palette repliée en
  reçoit une aussi, large de 36 px seulement parce que la palette l'est — mais
  pleine largeur tout de même, et c'est ce que la sonde mesure.

**Et 30 px ne suffisaient pas au doigt.** `probe-cibles-doigt.js` tient 32 px
pour le minimum touchable, et a signalé la barre de la palette repliée dès le
premier passage : 36 × **30** px. Elle monte donc à **34 px sur pointeur
grossier** — téléphone comme tableau blanc interactif —, et reste à 30 à la
souris, où rien n'a jamais eu besoin de grossir.

**La sonde mesure chaque barre dans son propre état.** La première version les
relevait toutes les deux d'un coup : celle de la palette repliée vivait alors dans
un panneau en `display:none`, rendait 0 × 0 px — et **passait**. Une sonde qui
mesure du vide ne dit rien du logiciel.

### Et une petite flèche rend les options retirées

*« Rajoute aux menus contextuels juste une petite flèche comme le menu de style,
pour étendre le menu contextuel à toutes les options. »*

Le ménage de la section suivante avait fait tomber le menu du point de 352 à
194 px. Mais **« ça me sert très peu » n'est pas « jamais »** : la flèche rend ces
réglages sans les imposer.

| | |
| --- | --- |
| replié, à l'ouverture | **194 px** |
| déplié d'un appui | 296 px |

*La flèche a depuis été remplacée par une barre pleine largeur — voir la section
précédente ; le menu mesure aujourd'hui 232 px replié, 334 déplié.*

Trois décisions, et la troisième est celle qu'on oublie :

- **le menu naît replié** et retient le dernier choix d'une ouverture à l'autre —
  même mécanique que la palette, et pour la même raison : c'est une habitude de
  travail, pas un réglage à reprendre à chaque objet ;
- **ce qui se déplie fonctionne.** La sonde ne regarde pas si les rangées
  *paraissent* : elle **clique** dedans et vérifie que le point passe en disque et
  que son nom grandit. Un bouton sans action vaut moins que pas de bouton ;
- **la flèche ne paraît que s'il y a quelque chose à déplier.** Un segment n'a pas
  de rangée repliée ; un chevron qui n'ouvre rien serait pire que pas de chevron.

**Le cadran, lui, a fini par revenir** — derrière ce pli, et sur demande : voir
la section plus haut. Il n'y était pas au moment où cette flèche a été posée.

**Un piège de CSS, noté pour qui relira.** `.ctx-plus { display:none }` ne repliait
**rien** : `.menu-row { display:flex }` est déclarée plus bas dans la feuille, à
spécificité égale, et c'est la dernière qui gagne — le menu restait à 296 px au
lieu de 194. Le sélecteur porte donc `#contextMenu` devant, et ce n'est pas du
zèle.

### Le menu du point : 437 px pour trois réglages qu'on n'utilise pas

*« Je trouve le menu contextuel du point un peu lourd. »* — *« Ce qui me sert très
peu, c'est de changer croix, rond, pixel, la taille, et le rond du nom du
point. »*

Mesuré avant de proposer quoi que ce soit :

| | taille | contrôles |
| --- | --- | --- |
| point | 352 px | 21 |
| **milieu** | **437 px** | **29** |
| segment | 324 px | 28 |

Sept dispositions ont été montrées. Celle qui a été retenue n'est pas un
réarrangement : c'est un **retrait**, et chaque pièce est partie pour sa propre
raison.

**Le cadran de position du nom (62 px).** Mesuré avant de couper, et c'est la
mesure qui a décidé : le nom se déplace **déjà** en l'attrapant sur la feuille.

```
avant le glissé   labelAngle −1,571 · isManuallyPlaced false
après le glissé   labelAngle  2,356 · labelDistance 56,6 · true
                  et le POINT n'a pas bougé
```

Le cadran ne faisait donc rien que la manipulation directe ne fasse mieux : on
voit où l'on pose, au lieu de viser un disque de 60 px — et au tableau, viser
petit est précisément ce qu'on veut éviter. Soixante lignes de glissement, de
capture de pointeur et de rattrapage du `pointercancel` tactile sont parties avec
lui, ainsi que son CSS.

**Croix / disque / pixel (34 px) — mais la palette d'abord.** J'avais écrit que
ce réglage « existait déjà dans la palette » : c'était **faux à moitié**. La
palette ne l'appliquait qu'aux points **à venir**, et c'est précisément pourquoi
le menu portait sa propre rangée. Elle s'applique maintenant à l'objet
sélectionné, comme le trait plein/pointillé le fait depuis toujours — et c'est
seulement à cette condition que la rangée pouvait partir sans rien coûter.

**La taille du nom (34 px).** La seule perte assumée : la palette règle la taille
de *tous* les noms, le menu réglait *un* nom.

**L'œil du nom** n'est pas parti : il a rejoint la lettre, c'est le même sujet, et
cela supprime une rangée de plus.

| | avant | après |
| --- | --- | --- |
| point | 352 px · 21 contrôles | **194 · 16** |
| milieu | 437 px · 29 | **279 · 24** |

**Trois choses trouvées en chemin**, qu'on n'allait pas chercher :

- l'interrupteur « Points » de la palette gardait un **bleu pâle** là où celui du
  trait a une pastille blanche — `setGlobalPointStyle` peignait ses boutons en
  dur, ce qui écrasait le CSS du segment. Deux formes pour une même chose, à deux
  rangées d'écart ;
- la rangée des tailles s'affichait aussi pour un **texte**, où elle **ne faisait
  rien** : `textSize-inc/dec` ne touchaient qu'un *Point* ;
- `probe-cadran.js` gardait le cadran, et surtout son vieux défaut tactile. Elle
  n'a pas été effacée en silence : elle devient `probe-nom-au-doigt.js`, qui tient
  le geste de remplacement et vérifie que le cadran ne revient pas — ni son
  élément, ni son habillage.

### Choisir, ou agir : deux natures, deux formes

*« Rien ne me convainc. »*

Sept dispositions ont été montrées avant celle-ci, et **les six premières
partageaient la même hypothèse fausse** : garder six rangées de carrés identiques
et les ranger autrement. Aucune ne convainquait, et la raison était ailleurs que
dans les marges.

La barre **repliée** plaît parce qu'elle montre un **état** — la couleur en
cours, le trait en cours, le chiffre. Le panneau déplié, lui, alignait
**vingt-deux icônes muettes** où rien ne distinguait un choix d'une action.

Or tout n'est pas de même nature :

- « croix, disque, pixel » est un choix **exclusif** — un seul peut être vrai ;
- « rayons X », « codage auto », « objets cachés » sont des bascules
  **indépendantes**.

Les premiers deviennent un **interrupteur segmenté** — une piste grise, une
pastille blanche qui se déplace ; les secondes gardent des carrés séparés.
L'alignement devient alors une *conséquence* au lieu d'un effort.

**La forme s'est trouvée en deux corrections, et les deux comptent.**

1. **Les intitulés ont été essayés, puis retirés.** Chaque groupe a d'abord porté
   son nom — Couleur, Trait, Points, Noms, Affichage — et c'est sous cette forme
   que la disposition a été choisie. À l'usage ils ne gagnaient pas leur place :
   le panneau passait de 361 à **507 px** pour nommer des rangées qui se lisent
   seules, des ronds colorés et des traits. Sans eux il tient en **312 px**, soit
   *moins* que l'original.
2. **Trois cases bordées ne sont pas un interrupteur.** Côte à côte, elles se
   lisaient encore comme trois boutons, et l'on pouvait croire en enfoncer
   plusieurs. Une piste avec une pastille qui se déplace ne laisse aucun doute :
   il n'y a qu'une position à la fois. C'est la forme que tout le monde connaît,
   et elle dit la règle sans un mot.

**Trois choses sont tombées d'elles-mêmes.**

- **L'aperçu d'épaisseur.** C'était un *faux* bouton — `pointer-events:none` —
  posé au milieu de vrais, et il disait ce que le curseur et le chiffre disent
  déjà. Mesuré : il coûtait 42 px sur une rangée qui en a 184, et le curseur
  tombait à **16 px de large**, à peine plus que son propre bouton. En le
  retirant de la page j'ai d'abord laissé le code qui le cherchait, derrière un
  `if` qui empêchait tout plantage — donc invisible pour toujours ;
  `probe-commandes.js` l'a vu.
- **L'agrandissement de la pastille sélectionnée.** Le `scale(1.15)` la peignait
  *hors* de sa boîte : quand la couleur choisie était la première de la rangée,
  elle dépassait de 2 px à gauche — un défaut qui **se déplaçait avec la
  sélection**. L'anneau suffit à désigner, et il ne déborde pas.
- **La grille**, qui n'a jamais été un style de point, rejoint les réglages
  d'affichage.

Les pastilles passent de 22 à **27 px**. La barre **repliée est identique pixel
pour pixel** : elle n'a pas été touchée.

### La palette dépliée ne s'alignait sur rien

*« La toolbar de style, je la trouve très déséquilibrée (sauf quand elle est
réduite, je la trouve parfaite). »*

La remarque désigne exactement le contraste : repliée, une seule rangée ;
dépliée, six rangées. Mesuré, panneau de 212 px, distance du premier contrôle au
bord du contenu :

| rangée | avant | après |
| --- | --- | --- |
| couleurs | 28 px | 14 |
| épaisseur | 14 px *(et le nombre débordait de 8 px à droite)* | 14 |
| grille de 4 | 33 px | 14 |
| grille de 5 | 14 px | 14 |
| grille de 4 | 33 px | 14 |

Cinq marges différentes dans un panneau large comme la main. Chaque rangée était
**centrée** avec un écart fixe : sa largeur dépendait donc du nombre de boutons,
et rien ne tombait en face de rien. Les boutons gardent une **taille constante** —
les étirer donnerait 44 px sur une rangée et 32 sur la suivante, ce qui serait
pire — et la rangée s'écarte jusqu'aux deux bords.

### « Bug de longueur » : trois autres lecteurs divisaient encore par 50

Une capture, et un rapport de 1,25 qui saute aux yeux : le crayon est à la
graduation **4,1** de l'équerre, l'étiquette du trait annonce **5,1**. 5,1 / 4,1 =
1,25 = 1 / 0,8 — le facteur du carreau Seyes, déjà rencontré.

On avait corrigé **les instruments** (voir la section suivante). Mais la
conversion pixels → centimètres était **éparpillée**, et trois autres lecteurs
divisaient encore par 50 en douce. Le premier est celui qu'on a sous les yeux
*en traçant* :

| sur cahier, un trait de 4 cm | dit |
| --- | --- |
| pendant le geste | **5,0** |
| une fois posé | 4,0 |
| lu sur l'équerre | 4 |

Trois réponses pour un seul trait, et c'est la fausse qu'on regarde pendant qu'on
trace. Les deux autres :

- la **règle-fantôme** dessinée sous le trait gravait ses traits tous les 50 px et
  les numérotait `i/50` — le même nombre en dur que les quatre instruments
  portaient avant. Elle contredisait donc la vraie règle posée à côté d'elle ;
- la **calculatrice** : `AB` valait 5 pour un segment que la figure appelait
  4,0 cm, et `AB+BC` répondait **8,75** au lieu de 7.

**Ce que ce second tour a appris.** Ce n'était pas « un instrument à corriger »
mais une conversion dispersée dans le fichier. Elle tient maintenant dans une
seule fonction, `gmCm()`, et la sonde ne cherche plus les lecteurs un par un :
elle relève **tous les nombres écrits sur le canevas** dans une même situation sur
les deux papiers, et exige que la même figure — la même *en centimètres* — donne
les mêmes nombres. C'est ce relevé qui a trouvé les trois, et non une lecture du
code ; c'est ce filet qui attrapera le quatrième.

Les instruments restent **hors du filet**, et pour une raison : une règle de
600 px porte moins de centimètres sur du Seyes. C'est la conséquence assumée, et
elle est vérifiée à part — la règle-fantôme va jusqu'à 12 sur papier blanc et
jusqu'à 9 sur cahier.

### Le compas et l'équerre ne mesuraient pas la même chose

*« Bug découvert entre le compas et l'équerre, problème de longueur. De mémoire,
un carreau Seyes, c'est 0,8 cm. »*

La mémoire est bonne, et c'est elle qui rend le défaut visible. Sur fond
**cahier**, GéoMaster pose une échelle de 0,8 : le carreau Seyes vaut 8 mm, donc
un centimètre vaut **62,5 pixels** et non 50. La figure le savait, le compas le
savait. Les instruments gravaient leurs traits tous les 50 px en les appelant
« 1 », « 2 », « 3 » :

| une même longueur de 150 px | sur quadrillage | sur cahier |
| --- | --- | --- |
| le segment dit | 3 cm | 2,4 cm |
| le compas dit | 3 cm | 2,4 cm |
| la règle gravait | 3 cm | **3 cm** — 25 % de trop |

Un élève qui reporte une longueur au compas puis la relit à la règle trouvait
deux réponses. C'est la faute la plus coûteuse dans un cahier : elle ne se voit
qu'au moment où l'on compare, c'est-à-dire pendant l'exercice.

La cause tenait en une ligne, **répétée quatre fois** — règle et équerre, chacune
à l'écran et à l'export : `const mm = 5; const cm = 50;`. Un nombre en dur là où
il fallait une division. Les quatre comptent maintenant en **millimètres** et non
en pixels : avec 62,5 px par centimètre, aucun test de divisibilité sur les
pixels ne pouvait retomber juste.

Conséquence assumée : sur cahier, la règle de 400 px porte **6 graduations et non
7**. C'est le même objet sur une feuille dont l'échelle a changé — comme une
vraie règle posée sur du Seyes, où un centimètre couvre un carreau et quart.

### Le crayon traçait la parallèle du mauvais côté

*« Lorsque j'ai tracé une parallèle — une droite, un point, puis l'équerre qui
glisse le long de la règle —, lors du replay le crayon a dessiné du mauvais
côté. »*

Mesuré, et c'était pire que de travers : le trait ne touchait **pas du tout** le
côté où se trouve la figure. Compté dans deux fenêtres posées à 200 px de C,
pendant tout le tracé :

| avancement | côté de B | côté opposé |
| --- | --- | --- |
| 15 % | **0** | 125 |
| 99 % | **0** | 133 |

La parallèle se traçait entièrement dans le vide de la feuille, à l'opposé du
segment dont elle est parallèle — c'est-à-dire là où l'œil ne peut pas comparer
les deux droites, ce qui est pourtant tout l'objet de la figure.

**La cause tient à la main de l'équerre.** Son bord de tracé est son côté +x ; le
côté qui monte le rail est ce bord tourné d'un quart de tour, et c'est *lui* qui
doit pointer vers C, sans quoi l'instrument glisserait à travers la règle. Selon
le côté de la droite où tombe C, le bord de tracé vaut donc +AB ou −AB : **une
fois sur deux il part à l'envers**. C'est aussi pourquoi le défaut a survécu — la
moitié des figures était juste.

Deux choses qu'on ne pouvait pas changer : le crayon ne recule pas (il ne court
que dans le sens de l'instrument, sinon il tracerait derrière la règle, dans le
vide) et l'équerre ne se retourne pas (le modèle n'en a qu'une main, là où le
carton d'une trousse se retourne).

**Reste la pose.** Le recul de l'équerre décide de la portion de droite que le
trait couvre ; il était fixe, il est maintenant choisi pour que cette portion
tombe le long du segment de référence. Le geste ne change pas, la pose seule
change :

| portion couverte, en px depuis C, dans le sens A→B | avant | après |
| --- | --- | --- |
| C au-dessus de (AB) | −270 … +130 | −151 … **+249** |
| C en dessous | −130 … +270 | −60 … **+340** |

### Le symbole qu'on ne trouvait pas, et le clavier qui n'en avait aucun

*« Il n'y a pas le symbole n'appartient pas pour le texte. »*
*« Je trouve ça galère de taper pour avoir un symbole, on pourrait pas avoir
quelque chose de plus pratique ? »*

La seconde phrase est la vraie. Le composeur connaît ∉ depuis toujours —
`\notin` est dans sa table — mais il fallait le **savoir** : l'aide aux formules
offrait ∈ sans ∉ et ≤ sans ≥, et le bouton de la barre du texte qui s'appelle
« Ouvrir le Clavier Mathématique » ouvrait quarante-huit touches de lettres et de
chiffres, **sans un seul symbole mathématique**.

Le clavier a donc une **page de symboles**, atteinte par la touche à gauche de la
barre d'espace — là où les téléphones mettent « 123 ». Quarante symboles, un
appui, et **aucun bouton de plus à l'écran** : la touche vit à l'intérieur d'un
clavier qu'on ouvrait déjà.

| | |
| --- | --- |
| ∈ ∉ ⊂ ∪ ∩ ∅ ≤ ≥ ≠ ≈ | ∥ ⊥ ∠ ° ′ π ∞ ± × ÷ |
| → ← ⇒ ⇔ … · ∗ ≡ ∼ ∝ | α β γ δ θ λ µ σ ω Δ |

Ils s'insèrent **tels quels**, et non sous leur commande : écrire `\notin` ferait
basculer *toute* la ligne en composition mathématique, et « le point A
n'appartient pas à (d) » y perdrait son allure de phrase. La liste est tirée de
celle du composeur, si bien qu'elle ne peut pas diverger.

### Où sont les symboles ??

Bonne question, et elle est arrivée **après** la correction : les symboles
étaient là, derrière un bouton qui portait un **dessin de clavier** — un
rectangle, quatre points, une barre d'espace. À 16 px, dans une barre où tout le
reste est une lettre (B, I, S, ?), ce rectangle bleu ne dit rien du tout.

Un bouton qui ouvre des symboles montre un symbole. Il affiche maintenant
**∉ ≤**, se lit de loin, et ne peut pas être pris pour autre chose. Un appui, et
la page des symboles est ouverte — pas le clavier de lettres, qui n'est pas ce
qu'on vient y chercher : sur un ordinateur il y a un vrai clavier, et sur une
tablette celui du système s'ouvre tout seul dès qu'on touche le champ.

Trois états, un seul geste : fermé, il ouvre les symboles ; ouvert sur les
lettres, il y bascule ; ouvert sur les symboles, il referme. Sans le deuxième, le
bouton pressé pendant que le clavier montre l'alphabet refermerait tout — et l'on
se demanderait une seconde fois où sont les symboles.

### Suivre le symbole jusqu'au bout a révélé deux autres choses

**L'export TikZ détruisait toute formule.** Il protégeait chaque caractère
spécial par une barre oblique, d'un bloc — or `\\` ne protège pas la barre
oblique en LaTeX : c'est un **saut de ligne**. Compilé pour voir, plutôt que
raisonné :

| ce qu'on écrit | ce que le PDF montrait |
| --- | --- |
| `A \notin D` | Anotin D |
| `\frac{a}{b} \le 30\degree` | frac{a}{b}le 30degree |
| `(AB) \parallel (CD)` | (AB)parallel (CD) |

Une formule de GéoMaster **est** du LaTeX, à trois commandes près : `\degree` et
`\deg`, que LaTeX ne connaît pas sans paquet, et `\par` — qu'il connaît, et qui
est un changement de paragraphe. Elle part donc en mode mathématique telle
quelle. Les lettres accentuées, **interdites en mode mathématique**, sont mises à
l'abri par mot entier : `unit\mbox{é}s` compile, mais coupe le mot en trois
morceaux composés différemment.

**Le PDF, lui, ne portait aucun symbole** — c'était le dernier maillon
cassé. La police embarquée, Instrument Sans, a les lettres et les accents, pas
les mathématiques. À l'écran et dans le SVG cela ne se voyait pas : le navigateur
descend sa pile de polices **glyphe par glyphe** et remplace ce qui manque. jsPDF
choisit **une** police par passage de texte et écrit le glyphe « absent » pour
tout le reste — lequel ne dessine rien. « A ∉ D » sortait « A   D », et le texte
du PDF, celui qu'on cherche au Ctrl+F, ne portait que
`A   D  a   b  ( A B )   ( C D )`.

### La police porte maintenant les symboles

Les quarante symboles qui manquaient sont pris dans **DejaVu Sans**, réduits à
ces seuls glyphes, ramenés de 2048 à 1000 unités par cadratin — l'échelle de
l'hôte — et **fusionnés** dans la police embarquée. Les sept qu'Instrument Sans
possédait déjà (× ÷ · ° → ← …) gardent son dessin : c'est pourquoi le degré des
angles, lui, sortait bien depuis toujours.

Coût : **1 Ko sur 178**, parce qu'on n'embarque que quarante dessins.

Fusionner plutôt qu'ajouter une seconde police, c'est toute l'affaire : une pile
de familles dans le SVG ne servirait à rien, jsPDF ne sachant pas en descendre
les marches. Il aurait fallu découper chaque texte en passages — lettres ici,
symboles là — et recalculer leurs abscisses.

La police fusionnée s'appelle **GeoMaster Sans**, et ce nom est une condition :
l'OFL réserve « Instrument Sans » aux versions non modifiées, et la licence
Bitstream Vera de DejaVu n'autorise l'ajout de glyphes qu'à condition de
renommer sans « Bitstream » ni « Vera ». Les deux licences sont reproduites dans
le fichier, comme l'une et l'autre l'exigent, et une sonde les y tient.

Le garde-fou qui nommait les symboles perdus reste, et **se tait tout seul** : il
n'interroge pas une liste, il demande au document s'il sait écrire ce qu'on lui
donne. Il reparlera le jour où un caractère venu d'ailleurs traversera la
feuille.

### Un carré qui n'en est pas un, annoncé « ✓ Carré »

*« Regarde ce qu'il a fait. D'ailleurs si ce n'est pas possible, il faut
expliquer pourquoi (avec une modale). »*

Sur une feuille portant déjà un carré ABCD et un cercle de centre E,
`trace un carré BCDE` répondait **✓ Carré BCDE** et reliait les quatre points
tels qu'ils étaient :

| | côtés | angles |
| --- | --- | --- |
| ce qui était tracé | 8 · 8 · 12,6 · 20,4 cm | 11° · 90° · 72° · 30° |
| ce qu'un carré exige | quatre fois la même | quatre fois 90° |

C'est la faute la plus grave que ce logiciel puisse commettre — dire qu'il a
fait ce qu'il n'a pas fait —, et elle avait ici sa propre porte d'entrée, que
`probe-dit-vrai` ne pouvait pas voir : cette sonde-là vérifie qu'un carré
**existe**, pas qu'il est carré.

La cause tenait en deux lignes. La forme idéale était calculée, puis **jetée
pour tout sommet déjà nommé** :

```js
const deja = this.cslPointNomme(noms[i]);
if (deja) return deja;              // le nom, et rien de la forme
```

Ce n'était donc pas l'affaire d'une phrase bizarre : **toute** figure nommant un
point déjà posé sortait fausse. « Trace un carré ABCD » avec A et B sur la
feuille rendait 8, 6,9, 3 et 6,5 cm ; le pentagone ABCDE, 8, 7,2, 3, 3 et 8 cm.
Le seul cas juste était le cas sans aucun point.

**Deux points ne contredisent jamais un carré** : ils en fixent le côté, et la
figure se construit dessus — c'est le cas courant, « je pose A et B, trace le
carré ABCD », qui rendait lui aussi n'importe quoi. À partir du troisième la
figure est surdéterminée : ou bien les points s'y prêtent, ou bien aucun carré
n'a ces sommets-là. La forme idéale est donc posée sur les sommets déjà là **par
similitude** — translation, rotation, et l'échelle que donne leur écart —, dans
les deux retournements ; on garde le meilleur et l'on compare ce qui reste. À un
pixel près : accepter « presque un carré » serait recommencer la même faute en
plus discret.

### Alors on refuse, et l'on dit pourquoi

Une version intermédiaire traçait la figure à côté, sous des lettres libres,
plutôt que de refuser. Elle ne bloquait jamais rien — et répondait à une question
que personne n'avait posée : on demande « un carré BCDE », on reçoit un carré
GHIJ. Entre une figure juste qui répond à côté et un refus qui explique, c'est le
refus qui apprend quelque chose. **Rien n'est tracé, rien n'est effacé, rien
n'est déplacé.**

Le bandeau de la consigne tient une ligne — assez pour « Quels sommets ? », pas
pour dire qu'un carré est géométriquement impossible sur *cette* feuille. Un
refus qui n'enseigne rien ne vaut guère mieux qu'un mensonge, alors la modale
nomme le sommet en cause, donne les deux distances — celle qu'il a, celle qu'il
devrait avoir — et dit trois façons d'avancer :

> **Carré BCDE : impossible sur cette feuille.**
>
> B et C sont déjà posés, à 8 cm l'un de l'autre. Un carré BCDE est entièrement
> déterminé par ces deux sommets-là : il exige tous les autres à des endroits
> précis.
>
> - **E** est à 20,4 cm de B ; le carré le demande à 8 cm — il est à 20,4 cm de
>   la place qui lui revient.
>
> **Rien n'a été tracé**, et aucun de vos points n'a bougé.
>
> Trois façons d'avancer : effacer ou déplacer E, puis relancer la consigne ;
> écrire « Trace un carré » sans nommer les sommets ; ou relier vos points tels
> qu'ils sont avec « Trace le polygone BCDE », qui ne promet rien sur leur forme.

C'est la réponse qui transporte l'explication et l'interface qui l'affiche : le
catalogue rejoue ses 218 phrases sans qu'une seule fenêtre s'ouvre.

**Le prix est réel**, et il est payé plutôt que caché : « Trace un carré ABCD de
3 cm de côté » ne marche plus sur une feuille où A, B et C sont déjà pris par
autre chose. Six entrées du catalogue ont reçu la feuille vide qu'elles
supposaient — elles ne demandaient aucun point préalable —, et `probe-patrons`
vérifie maintenant les deux faces : la phrase sur feuille libre, le refus sur la
feuille encombrée.

### Deux autres mensonges, trouvés en mesurant

Sur feuille vide, aux instruments — donc sans rapport avec le signalement, et
invisibles jusque-là :

| aux instruments | côtés | angles |
| --- | --- | --- |
| losange ABCD | 3 · 3 · 3 · **5,2** | 30 · 60 · 60 · 30 |
| pentagone ABCDE | 3 · **3,5 · 3,5 · 3,5** · 3 | 144 · 54 · 108 · 108 · 54 |
| hexagone ABCDEF | 3 · 3 · 3 · 3 · 3 · 3 | 120 · **60** · 120 · 120 · 120 · **60** |

Le losange : `cslBatir` distribue les lettres dans l'ordre où les points
naissent, et la construction au compas fabrique D avant C — le contour lu
A-B-C-D se croisait. Les lettres se donnent maintenant **par la place occupée**,
non par l'ordre de fabrication.

Le pentagone et l'hexagone : leurs bâtisseurs partent du **cercle circonscrit**,
le segment qu'on leur donne va du centre à un sommet, et on leur donnait [AB],
deux sommets voisins — **A devenait le centre**. L'hexagone cachait la faute
mieux que tous, son côté valant son rayon : six longueurs égales, et seuls les
angles disaient que le contour se croisait.

### Le stylo magique n'écrivait rien — sur une feuille blanche

*« Le stylo magique n'écrit rien mais donne la figure finale. »*

Et ce n'était pas le stylo magique. L'aperçu du geste — le trait bleu qui se
forme sous le doigt pendant qu'on dessine — était tracé tout en haut du rendu,
**avant `drawGrid()`**. Sur un quadrillage, la grille ne fait que poser des
lignes, et le trait survivait entre elles. Sur fond blanc, `drawGrid()` ne pose
rien : il **repeint la feuille entière**. L'aperçu passait dessous.

Mesuré pendant le geste, pixels d'encre sur une bande de 360 × 40 que le trait
traverse :

| outil | quadrillage | points | isométrique | blanc |
| --- | --- | --- | --- | --- |
| stylo magique | 1903 | 1296 | 2813 | **0** |
| croquis | 1903 | 1296 | 2813 | **0** |
| stylo | 1341 | 722 | 2212 | **0** |

Trois outils, un seul fond. Ce n'était donc pas une panne du stylo magique,
c'était une panne de la feuille blanche — et c'est aussi, dix jours plus tard,
la réponse à *« le tracé libre ne s'affiche pas en temps réel »*, signalé
alors et jamais reproduit faute d'avoir essayé sur la bonne feuille.

Le bloc est passé en dernier, juste avant la sélection : un geste en cours
passe au-dessus de tout, comme la main au-dessus de la feuille.

### Les lettres d'un croquis se rangent dehors

*« Quand tu places les lettres (sur un rectangle par exemple), utilise le
placement magique qui fait que la lettre est bien placée. »*

Tous les chemins de création rangent leurs lettres — le segment tracé à la
main, le polygone, l'angle, la parallèle. `finirCroquis` était le seul à ne
pas le faire : les quatre sommets d'un rectangle esquissé gardaient l'angle par
défaut, **droit au-dessus du point**. A et B tombaient juste par accident,
étant en haut ; C et D se posaient **dans** la figure, sur leurs propres
marques d'angle droit.

Le rangement branché, la moitié du défaut restait — parce que le rangement
lui-même ne savait pas répondre. `computeBestLabelAngle` ne connaissait que
deux cas : le sommet d'un `Polygon`, où il suit la bissectrice vers le dehors
(la bonne réponse), et **tout le reste**, où il ne regardait qu'**un seul
trait** et posait la lettre perpendiculairement, sans rien savoir du côté où
est le dedans.

Or un croquis ne fabrique pas de `Polygon` : il pose quatre points, quatre
segments et quatre angles droits. Le trou valait donc pour toute figure faite
trait par trait — au stylo magique comme à la règle. Deux traits qui se
rejoignent suffisent pourtant à désigner le dehors : c'est ce que fait
maintenant la règle générale, et les quatre lettres sortent chacune par son
coin — −135, −45, 45, 135.

**On ne range que ce qu'on vient de poser.** Ranger toute la feuille
déplacerait les lettres qu'on a écartées à la main sur une figure d'à côté, et
celles-là, personne ne les a mises là par hasard. Le rangement se fait avant
l'enregistrement de l'état, pour que l'annulation les retrouve à leur place.

### Ne pas dire qu'on a fait ce qu'on n'a pas fait

C'est la faute la plus grave que ce logiciel puisse commettre, et la seule que
l'élève ne voit pas : répondre « oui » et dessiner autre chose. `IDEES.md` la
mettait en tête de liste depuis le début — et elle y est restée, parce
qu'**aucune sonde ne la tenait**. Tout ce qui a été corrigé ces jours-ci l'a été
parce qu'une sonde le mesurait ; cette classe-là n'avait pas de garde-fou, et
c'est exactement pour cela qu'elle a survécu.

Mesuré, sur un triangle ABC déjà tracé :

| Ce qu'on écrit | Ce qui se passait |
|---|---|
| `Trace deux triangles semblables` | « Triangle DEF » — **un seul** |
| `Trace un angle égal à l'angle ABC` | « Angle ABC marqué » — rien de neuf |
| `Trace les carrés de Pythagore…` | « Carré ABCD » — **un** carré, au hasard |
| `Trace un losange à partir de deux cercles` | « Losange DEFG » — **zéro cercle** |
| `Trace la symétrie axiale d'un carré` | « Carré DEFG » — ni axe ni image |
| `Trace une droite graduée` | « Droite (d) » — sans une graduation |

La règle que tient désormais `probe-dit-vrai.js` : **quand le logiciel répond
oui, ce que la consigne promet littéralement doit être sur la feuille.** Un
nombre écrit — « deux cercles » — se compte ; un genre nommé se cherche ; on ne
juge rien d'autre, ni le beau ni le juste, seulement le promis.

Et **le refus est une réponse acceptable** : une phrase refusée ne ment pas, à
condition de dire ce qu'on peut écrire à la place. Les six refusent maintenant,
et chacune propose la tournure qui marche. Le jour où l'une de ces constructions
existe, la ligne change de camp toute seule — la sonde vérifie alors la figure au
lieu du refus. La liste ne peut plus vieillir en silence.

La même règle passe sur les **205 phrases du catalogue**. C'est ce balayage qui a
trouvé, sur feuille vide, `Place le centre du cercle circonscrit O au triangle
ABC` répondre « C — centre du cercle circonscrit de **OAB** » : les noms sont
relevés dans l'ordre d'apparition, O venait en tête, le triangle inventé devenait
OAB et la lettre qui restait allait au centre. La figure était juste, les noms
tous faux, et la réponse l'affirmait tranquillement.

### Le nom du logiciel, et la porte qu'il y a derrière

*« J'aimerais entre le Géomaster en haut à gauche et l'input du fichier un écart
un peu plus grand, et quand on passe la souris sur Géomaster, un dégradé animé du
nom ; et 7 clics dessus met en mode développeur. »*

L'écart passe de **4 à 18 px** — la largeur d'une lettre. De loin, « GÉOMASTER »
et « Sans titre » se lisaient comme une seule ligne, et l'on ne voyait pas où
finissait la marque et où commençait le nom du document.

Le dégradé du nom existait, mais fixe. Au survol il devient un ruban de trois
longueurs qui défile derrière les lettres — la première et la dernière couleur
sont la même, sans quoi la boucle sauterait à chaque tour. Une animation sans fin
n'est pas pour tout le monde : sous `prefers-reduced-motion`, le dégradé reste et
cesse seulement de défiler.

**La porte existait déjà** : sept clics sur la date de version, en petit dans
l'aide, ouvrent le cabinet de curiosités — d'où l'on atteint le relevé des usages
et le banc d'essai des phrases. Ce qui est nouveau, c'est une **seconde serrure
sur la même pièce**, et là où l'on peut l'atteindre : le nom est en haut à gauche
de la première seconde à la dernière, la date n'existe que si l'on a pensé à
ouvrir l'aide. La mécanique est commune — deux implémentations auraient divergé
au premier réglage.

Les règles de la maison tiennent toujours, et c'est ce que la sonde mesure plutôt
que le compte de sept : **un secret ne touche pas à la figure** (on dessine, on
ouvre, on referme, la figure est au même objet près) ; **une série lente n'ouvre
rien**, car sans la fenêtre de 2,5 s sept clics étalés sur une minute finiraient
par ouvrir la porte et l'on n'y comprendrait rien ; et le curseur **ne promet pas
de lien** — c'est le dégradé qui invite, et lui seul.

### Le texte tombe sur le curseur, pas en dessous

*« L'endroit où on écrit le texte est décalé par rapport au curseur. Il faut que
cela tombe précisément. »*

La correction précédente avait aligné la saisie et le texte validé **l'un sur
l'autre**, au pixel, sans se demander si les deux tombaient au bon endroit. Ils
n'y tombaient pas. Mesuré, l'encre par rapport au point cliqué :

| taille | haut | bas | centre |
|---|---|---|---|
| 16 px | +4 | +17 | +10,5 |
| 64 px | +15 | +59 | +37 |

Entièrement **sous** le clic, et d'autant plus bas que la police est grosse. On
posait le coin haut-gauche de la ligne sur le point cliqué ; or le I du curseur
de frappe a son point chaud **en son milieu**, comme tout curseur de saisie.
C'est la ligne d'écriture qui doit l'enjamber, exactement comme le trait
clignotant d'un champ de texte.

Le champ remonte donc d'une **demi-ligne**, mesurée sur lui-même une fois la
police appliquée plutôt que calculée : une police au dessin différent donnerait
une autre hauteur de ligne pour la même taille.

**Ce qu'on mesure ensuite n'est pas « le centre de l'encre vaut zéro ».** Ce
serait faux, et pour une bonne raison : « ppp » n'a que des jambages et pèse vers
le bas, « ABC » n'a que des capitales et pèse vers le haut — +3,5 et −1,5 à la
même taille. Ce qui doit être vrai de toute chaîne, c'est que l'encre **enjambe**
le clic et que son centre n'en soit jamais loin.

### Un curseur qui survit au premier mouvement de souris

*« Pour le texte, quand on va sur le canvas, on a toujours le pointeur de la
souris. »*

Le I avait bien été posé — mais au mauvais endroit. Le curseur se **recalcule à
chaque mouvement** de souris, dans le gestionnaire de survol, et celui-ci
repartait d'un `default` écrit en dur. Tout ce qui ne figurait pas dans sa courte
liste d'outils de tracé perdait le sien dès le premier pixel parcouru.

Ils étaient **onze** dans ce cas, mesuré après un déplacement réel : le texte, le
stylo, le croquis, la gomme et tous les outils magiques. La croix annoncée au
clic sur le bouton s'effaçait avant qu'on ait le temps de la voir.

**Et la sonde disait vert.** Elle lisait le curseur juste après le choix de
l'outil, où il est toujours juste. Mesurer le bon fait au mauvais instant est la
façon la plus sûre de passer à côté ; elle mesure maintenant après un vrai
déplacement, pour les quatorze outils, et refuse qu'aucun retombe sur la flèche
par oubli.

Plutôt qu'allonger la liste — et en oublier un le mois prochain —, le survol
**repart du curseur que l'outil a demandé**. Un outil ajouté demain gardera le
sien sans qu'on ait à l'inscrire nulle part. Les priorités connues sont intactes :
le corps d'un instrument l'emporte toujours, et sur un texte déjà posé c'est la
main qui s'affiche — car le clic ne l'écrit pas, il le prend pour le déplacer.

### L'icône du texte appartient enfin à sa famille

*« Je trouve que l'icône du texte n'est pas très parlante, fais-m'en une
cohérente. »*

Toute la barre d'outils est dessinée **au trait** : `stroke="currentColor"`,
épaisseur 2, `fill="none"`. L'icône du texte était la seule faite d'une **lettre
composée** — un `<text>` rempli — et, avec la flèche du pointeur, l'une des deux
seules sans trait. Une lettre composée ne suit pas l'épaisseur de ses voisines,
ne se règle pas, et dépend d'une police présente ; agrandie, le A tombait en
masse pleine au milieu d'un alphabet de traits fins. S'y ajoutaient un petit
carré flottant en haut à droite et un point que la jambe du A avalait : deux
détails qui ne disaient rien et se lisaient comme des poussières à 24 px.

**Ce qui ne clochait pas, et qu'il fallait mesurer avant de l'écrire.** À l'œil,
l'ancienne icône paraissait « plus lourde ». La part d'encre dit le contraire :
4,9 % de la vignette contre 5,6 % pour le T, dans une famille qui va de 5,6 à
9,6 %. Ce n'était donc pas une question de quantité d'encre mais de
**répartition** — une masse pleine contre des traits.

Le **T à empattements** est le signe universel de l'écriture. Ses deux crochets
du haut comptent : sans eux, un T nu se confondrait avec le ⊥ de la
perpendiculaire, deux boutons plus haut dans la même colonne et fait des deux
mêmes traits, une barre et un fût. Mesuré : 69 % des pixels encrés diffèrent
entre les deux vignettes.

Et l'aide en ligne montre le même dessin. Elle sert à retrouver un bouton du
doigt ; elle ne peut pas en montrer un autre.

### Le texte se pose où on l'a vu

*« Pour le texte, j'aimerais avoir le curseur de tape plutôt qu'une croix pour
voir où le texte ira, et quand on le valide il est légèrement décalé. »*

**Le curseur, d'abord.** Une croix *vise* un point. L'outil texte n'en vise pas
un : il ouvre une ligne d'écriture, et le I du curseur de frappe la montre,
debout, à l'endroit exact où la première lettre se posera. Tous les autres outils
gardent leur croix.

**Le décalage ne se voit pas dans les nombres.** Le champ de saisie et le texte
validé tombent sur les mêmes coordonnées — écart de boîte nul, mesuré à quatre
zooms. C'est pourquoi toutes les vérifications de coordonnées passaient depuis
toujours. Il fallait regarder l'**image** : deux captures, l'une pendant la
frappe, l'autre après validation, redonnées à la page qui sait les décoder, et
comparées pixel à pixel. Même largeur, même hauteur, même nombre de pixels
encrés — et le texte validé **remontait de 2 px à 16, de 6 px à 40**.

**Et c'est pourquoi on ne corrige pas d'une constante.** Deux pixels à 16 et six
à 40, cela ressemble à « 0,15 fois la taille » — et cette règle serait fausse à
la première police au dessin différent. On **aligne les deux lignes de base**,
chacune mesurée là où elle est : côté champ par une boîte de hauteur nulle
alignée sur la ligne de base, côté feuille par la différence des deux ascendantes
d'encre. Rien à refaire le jour où la police change.

Un piège, rattrapé par la mesure et pas par le raisonnement : le témoin posé à la
**fin** du champ mesure la **dernière** ligne. Sur un texte de deux lignes, la
correction faisait descendre le tout de 67 px. C'est la première ligne qui
s'ancre au clic, et c'est elle qu'il faut mesurer.

### Une droite qui a deux points n'a pas besoin de (d)

*« Une droite qui a deux points G et H par exemple n'a pas besoin de s'appeler
(d). »*

C'est la notation du cours : cette droite-là s'appelle (GH), et lui coller (d) à
côté de G et de H donne **deux noms au même objet sur la même feuille**. Le nom
(d) reste indispensable à la droite *sans* points — celle de l'outil « droite
sans points », ou celle dont les extrémités sont des croisements anonymes : sans
lui, l'énoncé dirait « Trace une droite » et rien ne pourrait s'y rapporter.

En le corrigeant, une autre ligne est apparue — et elle venait de la correction
précédente. Depuis que le point d'arrivée se range *après* le trait qui le
révèle, l'énoncé le lisait dans cet ordre :

```
1. Place le point A.
2. Trace la droite (AB).
3. Place le point B tel que AB = 8,4 cm.
```

Une figure doit être **constructible** : on ne trace pas (AB) avant d'avoir B. Le
dessin garde l'ordre de la main ; la lecture remet chaque extrémité devant l'objet
qui la nomme. C'est le seul endroit où les deux ordres diffèrent, et c'est normal
— l'un montre un geste, l'autre le fait refaire.

### À la main aussi, le point d'arrivée se trouve au bout du trait

*« Quand je dessine un segment avec la règle (outil segment), je dessine un point
A puis je trace le trait et j'obtiens le point B. Normalement à l'outil, j'ai le
point A, je trace et je fais glisser la règle jusqu'au bout du segment puis je
place le point, ce n'est pas le cas. »*

Les consignes écrites venaient d'être corrigées sur ce point ; l'outil à la main,
non. Mesuré — règle sortie, un trait tiré le long de son bord :

```
0 Point A · 1 Point B · 2 ToolAnimation[ruler] · 3 Segment
```

B était rangé **avant même que la règle se couche**. Au rejeu, les deux points
étaient donc là dès la première image et le trait venait les relier : le geste
montré n'était celui de personne.

**La règle, elle, glissait déjà.** C'est la moitié de la phrase, et il fallait la
vérifier avant de corriger quoi que ce soit : le trait mesuré fait 690 px pour
une règle de 400, et le plan de tracé compte bien **trois poses**. Ce n'était donc
pas le glissement qui manquait — c'était le point posé d'avance, qui donnait la
réponse avant la construction et rendait le glissement inutile à regarder.

Le point va donc après l'objet tracé, et jamais entre l'animation et lui : le
rejeu dessine le trait en cours en regardant l'entité qui suit immédiatement
l'animation, et s'il y trouve un point, le crayon court à vide.

Deux pièges que le comptage ne montre pas. **Un point accroché n'est pas un point
neuf** : quand le trait arrive sur un point déjà posé, rien n'est créé, et le
déplacer le sortirait de l'ordre où l'élève l'a mis. Et **le doigt est un autre
chemin de code** — la branche tactile sort par un `return` avant la branche
souris, c'est déjà elle qui avait autrefois privé la tablette du crayon au rejeu.
Une correction faite d'un seul côté passerait toutes les vérifications à la
souris ; la sonde ouvre donc un second navigateur, tactile, et refait le même
trait au doigt.

Reste une chose, mesurée et laissée telle quelle : pendant le tracé **vivant**,
le crayon peut sortir de la règle — 690 px le long d'un instrument de 400 — parce
que c'est le doigt de l'élève qui mène, et que faire glisser l'instrument sous sa
main serait une autre décision. C'est au rejeu que le geste se remet d'aplomb.

### Une médiatrice se construit au compas

*« J'ai mis : Trace un triangle ABC tel que AB = 5 cm, AC = 4 cm et BC = 3 cm et
ses médiatrices. J'ai eu cela, ce qui clairement n'est pas ce qu'il fait aux
instruments : "Pose l'équerre : son bord contre la droite (AB), son angle droit
sur ?. Trace le long de l'autre bord." »*

Deux mensonges dans la même ligne, et le second est le pire.

**Le point d'interrogation**, d'abord : c'est le milieu de [AB], calculé,
invisible, sans lettre. Le programme allait chercher la tournure générale de la
perpendiculaire — « passant par … » — et n'avait rien à mettre dans le trou. Un
énoncé qui demande de poser l'équerre sur un point qu'il ne sait pas nommer ne se
refait pas.

**Et surtout, ce geste n'avait pas lieu.** Mesuré sur la phrase, instruments
sortis : les trois médiatrices tenaient en trois objets — trois
`PerpendicularLine`, zéro animation, zéro arc. Rien ne bougeait à l'écran, les
droites paraissaient d'un coup, pendant que le texte décrivait une équerre posée
et une règle couchée. Le logiciel annonçait un geste qu'il ne faisait pas — et il
savait pourtant le faire, puisque « Trace la médiatrice de [AB] » sort le compas
depuis toujours.

La correction est de n'en avoir qu'une. Le triangle passe maintenant par la même
`cslPoserMediatrice` que la phrase seule : quatre arcs — deux depuis chaque
extrémité, du même écartement —, les deux croisements, et la règle qui joint.
Mesuré après : **douze arcs de plus que le triangle seul**, quatre par
médiatrice, et trois coups de règle pour joindre les croisements. Le programme,
lui, n'a plus besoin de décrire l'équerre : il reconnaît la figure et écrit
« Trace la médiatrice de [AB] », ce qui est à la fois plus court et plus vrai.

Le « ? » disparaît aussi **sans** les instruments, où la médiatrice reste une
perpendiculaire posée au milieu : il n'y a pas de geste à décrire, mais il y a
toujours un milieu sans nom, et le mot « médiatrice » le dit sans avoir à le
nommer.

**Le garde-fou.** Reconnue trop largement, la règle se retourne : « Trace la
perpendiculaire à (AB) passant par C » devenait « Trace la médiatrice de [AB] »
dès que C tombait au milieu de [AB]. Vrai, et pourtant faux comme énoncé — C
disparaissait de la consigne qui le nomme. La reconnaissance ne vaut donc que
pour un point **sans lettre** : quand la lettre existe, c'est elle qu'il faut
écrire.

### Le point d'arrivée se trouve, il ne se pose pas

*« Quand on trace un long segment avec la règle qui s'allonge, il faut dessiner
le point final qu'à la fin du tracé ; là tu mets les deux points et tu traces. »*

Sur une feuille, on pose A, on couche la règle, on trace — et B est ce qu'on
**trouve** à la graduation, au bout du geste. Le poser d'avance, c'est donner la
réponse avant la construction : le rejeu montrait deux points déjà là et un trait
qui venait les relier, ce qui n'est le geste de personne. Le troisième sommet
d'un triangle suivait déjà cette règle — il naît du croisement de deux arcs de
compas — ; le second, non. Et le rectangle et le parallélogramme posaient leurs
**trois** premiers sommets d'un coup avant de sortir le moindre instrument.

**Tout le piège est dans l'ordre.** Le rejeu dessine le trait en cours en
regardant l'objet qui *suit* immédiatement l'animation. Glisser le point
d'arrivée **entre** l'animation et son segment, et c'est lui que le rejeu
trouve : la règle se couche sur une feuille blanche, le crayon court pour rien,
et le segment paraît d'un coup à la fin. C'est très exactement ce qui avait fait
poser le point *avant* le geste — une correction qui en défait une autre sans
rien casser au comptage. Le point va donc **après** le segment : l'animation
garde son trait juste derrière elle, et le point vient en dernier.

Le même bâtisseur sert au doigt : quand l'élève a cliqué trois points, ils
existent pour de bon avant qu'on trace, et les ranger une seconde fois les
dédoublerait. Seul l'appel venu d'une phrase dit au bâtisseur quels sommets
restent à trouver ; les constructions magiques ne changent pas.

La sonde tient les trois choses sur neuf figures : un seul point visible quand
l'instrument sort, aucune animation de tracé suivie d'un point, et — gelée image
par image — le point d'arrivée absent à mi-course comme à 98 %, présent une fois
le trait fini. Les deux premières peuvent être vertes et la troisième fausse :
c'est la troisième qu'on voit à l'écran.

### Une droite se note (d), pas d

*« Pour le nom des droites sur le canvas, tu oublies les parenthèses autour. »*

Les parenthèses ne sont pas une décoration : elles **disent** qu'on parle d'une
droite. A est un point, (d) est une droite, [AB] un segment — c'est le premier
accord de notation qu'on demande à un élève, et le logiciel ne le tenait qu'à
moitié. Sur la feuille il n'y avait que la lettre ; l'énoncé rédigé trois
centimètres plus bas, lui, écrivait bien « la parallèle à (d) ». Deux notations
pour le même objet, sur le même écran.

Deux niveaux, et tout tient à ne pas les confondre. Le nom **rangé** reste
« d » : c'est ce qu'on tape pour renommer, ce que les phrases citent, ce que les
fichiers portent. Ce qui s'**écrit** est « (d) ». Les ajouter au nom stocké
aurait donné « ((d)) » au premier aller-retour, et « la parallèle à (d) » ne
trouverait plus rien.

Trois conséquences, dont aucune n'allait de soi :

- **La zone de préhension suit le texte.** Le nom se prend au doigt pour le faire
  glisser le long de la droite, et la zone était un disque de 16 px. Avec les
  parenthèses le texte fait 20 px de large : les deux tiers seraient restés hors
  de prise.
- **La méthode devait être recopiée sur la parallèle et la perpendiculaire.**
  Elles ne descendent pas de `LinearObject` : leurs méthodes de nom leur sont
  recopiées une à une. En oublier une ne se voit pas — elle lève au rendu, et
  comme les bâtisseurs dessinent en construisant, « Trace deux droites
  parallèles » répondait *« Je n'ai pas su faire ça »*. Un défaut d'affichage se
  déguisait en défaut de langue, et c'est la suite de sondes qui l'a démasqué.
- **Le SVG n'emportait pas le nom du tout.** Mesuré : un SVG exporté d'une figure
  portant (d) et A ne contenait qu'un seul texte, « A ». La droite arrivait
  anonyme dans le document où l'on colle la figure à côté de l'énoncé qui la
  nomme. Ce n'était pas une régression — il n'y avait jamais été.

Et une politesse : on voit « (d) » sur la feuille, donc on le retape avec ses
parenthèses. Le champ de renommage les retire.

### Une phrase qui nomme une droite peut l'inventer

*« Quand on dit : trace une parallèle à (d) passant par A — et que les objets
n'existent pas, tu les crées. »*

Deux phrases qui demandent la même chose, deux réponses opposées. Sur une feuille
vide, « Trace la parallèle à **(AB)** passant par C » posait A, B, C *et* la
droite (AB), et le disait. « Trace la parallèle à **(d)** passant par A »
répondait *« À quelle droite ? »*.

Or c'est la seconde qu'on écrit en préparant un exercice : une droite qu'on nomme
(d) n'a précisément pas à passer par des points qu'on nommerait. Et le refus
n'apprenait rien — il conseillait « … à (AB) passant par C », c'est-à-dire de
renoncer à la notation qu'on venait de choisir.

**La cause était dans le lecteur de phrases, et elle était invisible.** Les noms
de droite sont filtrés par une liste de mots courts — « de », « du », « et »,
« la »… — pour que « la droite du milieu » ne donne pas une droite nommée « du ».
La lettre **d** figure dans cette liste, à cause du « d' » élidé. Le filtre
s'appliquait *partout*, y compris entre parenthèses : « (d) » ne produisait donc
aucun nom, et il n'y avait rien à chercher ni à créer. Entre parenthèses il n'y a
pourtant aucune ambiguïté — on n'écrit pas « (de) ».

La droite se pose maintenant là où l'on regarde, et **c'est dit** :

```
La droite (d) n'existait pas : elle a été tracée.
Le point A n'existait pas : il a été placé.
```

Poser sans le dire serait pire que refuser : on croirait avoir tracé la parallèle
à une droite qu'on avait en tête, alors qu'elle vient d'être inventée. Et quand
tout existait déjà, on ne dit rien — une remarque qui paraît à tort est une
remarque qu'on cesse de lire.

Le point A tombe à 104 px de (d), jamais dessus : une parallèle à (d) passant par
un point de (d) serait (d) elle-même. La parallèle est **accrochée** à la droite
qu'on vient de créer, pas à une copie de ses coordonnées. Et l'énoncé rédigé
ensuite redonne la figure en trois lignes qui se suffisent.

La modification du lecteur est prouvée **étroite** : comparée à la version d'avant
sur cinq phrases, la seule réponse qui change est celle de « (d) ».

### Une parallèle doit savoir à quoi elle est parallèle — et s'en souvenir

*« Cannot read properties of null (reading 'x') — en traçant la parallèle puis
après en voulant une construction magique. »*

Le fichier de secours envoyé avec le message portait la réponse, à une ligne
près :

```json
{"type":"ParallelLine","id":"33vhtb38p","color":"#000000","p1Id":"r516ybkx6"}
```

**Pas de `refLineId`.** La parallèle savait par où elle passe ; elle ne savait
plus à *quoi* elle est parallèle.

On lui passait `{p1: a, p2: b}` — un objet fabriqué pour l'occasion, qui
n'appartient pas à la figure et n'a donc pas d'identité. Or un enregistrement ne
sait écrire que des **renvois** : « ma référence est l'objet n° 7 ». Il n'avait
rien à écrire, le champ valait `undefined`, et il disparaissait du fichier.

Trois conséquences, de la plus discrète à la plus brutale :

- la parallèle **copiait** deux points au lieu de s'accrocher à la droite ;
- rouverte, elle n'avait plus de référence du tout — mesuré : une parallèle
  avant l'enregistrement, **zéro** après ;
- et l'enregistrement **suivant** plantait. Sur le fichier envoyé, la version
  d'avant lève `Cannot read properties of undefined (reading 'id')` dès qu'on
  redemande le code compact — c'est-à-dire **à la sauvegarde automatique**, donc
  sans rien faire de particulier. C'est très probablement ce qui s'est passé.

La référence est maintenant une **vraie entité** dès qu'il en existe une : la
droite (d) nommée, ou la droite (AB) si elle est tracée. Quand il n'y en a pas —
« la parallèle à (AB) » ne demande pas de tracer (AB) — les deux formats
d'enregistrement écrivent à défaut les **deux points** de la référence, qui ont
une identité, eux. Ceinture et bretelles : les constructions d'aujourd'hui
donnent une vraie droite, mais les fichiers d'hier n'en ont pas, et un fichier
ne se relit qu'une fois — mal.

Une précision qui a coûté un aller-retour : on ne prend que la **droite**, pas le
segment qui joindrait les deux mêmes points. La phrase a écrit « (AB) », donc la
droite, et l'énoncé rédigé ensuite doit redire ce qu'on a demandé —
« perpendiculaire à la droite (AB) », pas « au segment [AB] ». La sonde des
énoncés l'a signalé aussitôt.

Enfin, un trait orphelin ne doit plus emporter la figure : une référence perdue
rend deux points nuls au lieu de lever, l'appelant sait déjà les reconnaître, et
le reste vit. Le fichier de secours se relit, et tout ce qu'on peut lui demander
ensuite marche.

La sonde qui garde tout cela **échoue douze fois** sur la version d'avant.

### L'équerre n'était pas trop opaque : elle était peinte trois fois

*« Rends l'équerre de manière globale un peu moins opaque. »*

On cherchait un réglage de couleur ; c'était une **addition**. Mesuré : la
méthode `draw()` de chaque instrument était appelée **trois fois par image** —
deux passes anciennes, plus la passe ordonnée par z-index, celle qui décide
lequel est au-dessus et qui sert aussi à l'export.

Or trois couches translucides ne font pas une couche translucide : à 0,5 chacune
il reste **0,88** d'opacité. Baisser le réglage n'y pouvait rien — trois fois
moins opaque restait presque opaque. Le thème demandait 0,85, le pixel valait
0,88, et personne ne pouvait comprendre pourquoi en lisant la table des thèmes.

Chaque instrument ne se peint plus qu'une fois, et un plafond commun à tous les
thèmes — y compris ceux qui n'existent pas encore — tient l'équerre à 0,5.
Ce n'est pas un goût de décorateur : **l'équerre est l'instrument qu'on regarde
à travers**. La règle se pose à côté du trait ; l'équerre se pose dessus, elle
couvre l'angle qu'on vérifie et le point qu'on vise. Un gabarit doit se regarder
à travers. Mesuré sur un trait noir vu au travers : **8 % du contraste avant,
45 % après**. Et trois fois moins de travail à chaque image.

### La parallèle n'était pas tracée : elle paraissait

*« Pour la parallèle, tu oublies de tracer la parallèle… »*

Le crayon court le long de la règle pour un segment ou une droite — jamais pour
une parallèle ni une perpendiculaire. Le test qui déclenche le tracé progressif
exigeait un `LinearObject`, un `Segment`, une `Line` ou une `Ray`, et une
`ParallelLine` n'est **aucun des quatre** : elle descend de `GeometryObject`,
parce qu'elle n'a pas deux extrémités mais un point et une direction.

Et c'est précisément ce qui la faisait rater deux fois : même admise dans la
liste, son `p2` est nul, et le crayon n'avait nulle part où aller. Il fallait
lui demander son second point, puis étendre de part et d'autre — une droite est
infinie, le trait doit naître d'un bout et courir jusqu'à l'autre.

L'équerre glissait donc jusqu'à C, puis le trait apparaissait d'un coup. Tout le
geste était montré **sauf celui qui fait la figure**. Mesuré maintenant : 700 px
à mi-course, 1 400 px à la fin, pour la parallèle comme pour la perpendiculaire.

La sonde **fige l'état** au lieu de courir après l'animation — on pose l'index de
rejeu, le drapeau d'animation et l'avancement à la main, on demande un rendu, et
l'on regarde les traits réellement dessinés. Guetter une image au vol pendant un
rejeu donne des mesures qui dépendent de la vitesse de la machine : on l'a payé
en cherchant ce défaut-ci, et deux mesures successives ont conclu l'inverse l'une
de l'autre avant qu'on s'en aperçoive.

### Ce qui devient faux quand la droite porte un nom

*« J'ai mis "trace une droite (d)" et "un point A qui n'est pas sur (d)" et
"trace la parallèle à (d) passant par A". J'ai l'impression que ça ne
fonctionnait plus avec les outils. »*

Trois défauts se cachaient dans ces trois phrases, et chacun aurait suffi à
gâcher la figure.

**Un chemin de code qui ignorait le réglage.** « La parallèle à (AB) » sortait
l'équerre et la règle ; « la parallèle à (d) » ne sortait rien. Mesuré : six
animations d'un côté, **zéro** de l'autre, la case « avec les instruments »
cochée dans les deux cas. Ce n'était pas un réglage qui ne prenait pas, c'était
la branche « la droite de référence porte un nom » qui posait le trait
directement, sans jamais regarder le réglage — et la perpendiculaire avait le
même trou.

**Une négation lue à l'envers.** « Place un point A qui n'est pas sur (d) »
répondait *« A sur (d) »* et posait le point **dessus**, à 0,0 px de la droite.
Le mot « sur » suffisait à décider ; la négation qui le précède n'était jamais
regardée. Rien n'est plus grave dans un logiciel qui exécute des phrases : faire
l'inverse de ce qui est écrit, en annonçant qu'on l'a fait. Et la conséquence
était en cascade — A sur (d), la parallèle à (d) passant par A *est* (d).

**Et un point libre qui tombait sur le trait.** Celui-là n'avait été signalé par
personne, et c'est le plus sournois. « Trace une droite (d) » passe par le
centre de la vue, et le placement libre posait le point suivant exactement là :
« Place un point A » le déposait à 0,0 px de (d). Le point avait l'air contraint
sans l'être, et la figure mentait sans qu'une seule phrase soit fausse. Un point
libre n'est tenu par rien : il ne doit avoir l'air de rien. Il évite désormais
les droites comme les segments, à 42 px près.

### La ligne d'accueil propose les instruments, et s'efface quand on dessine

*« Dans l'énoncé qui apparaît au démarrage, on a ou pas la possibilité de mettre
les outils pour voir l'animation ? Il faudrait que si on clique ailleurs sur le
canvas, la ligne qui s'ouvre au début disparaisse. »*

On ne l'avait pas — la case n'existait que dans la barre éclair. C'est pourtant
là qu'on écrit sa toute première phrase, donc là qu'on découvre le logiciel ; et
ce qu'il a de particulier n'est pas de tracer un triangle, c'est de le tracer
**à la règle et au compas, en montrant le geste**. Ne pas proposer la case au
premier écran, c'était réserver l'essentiel à ceux qui fouillent. Elle est là,
32 px de cible au doigt, et partage la mémoire de la barre éclair : cochée une
fois, cochée partout.

Quant à l'invitation, elle ne prenait déjà pas les clics — ils la traversaient —
mais elle **restait**, posée au milieu du dessin qu'on commençait dessous. Elle
ne disparaissait qu'une fois un objet créé ou un outil pris. Elle s'efface
maintenant au premier contact avec la feuille, et « tout effacer » la redonne :
feuille neuve, invitation neuve.

Ce n'est pas contradictoire avec la barre de l'énoncé, qui elle ne se ferme plus
d'un clic à côté. Celle-là contient du texte qu'on a **écrit** ; celle-ci est une
proposition. On écarte une proposition d'un geste ; on ne jette pas un travail
d'un geste.

### La parallèle : l'équerre ne doit pas viser le point

*« L'équerre écrase la règle, en gros les outils se superposent. Quand on trace
la parallèle à (AB) passant par C, on n'est pas obligé qu'un côté de l'angle
droit passe par C quand on place l'équerre le long de (AB) ; il faudra juste que
quand on glisse l'équerre, ça touche le point C. »*

Deux défauts, et le même point les causait tous les deux : les deux instruments
étaient posés en **F**, le pied de la perpendiculaire menée de C.

**L'équerre était donc déjà alignée sur C avant de glisser** — et c'est un
contresens complet. Poser son angle droit exactement au pied de la
perpendiculaire suppose qu'on sache déjà tracer cette perpendiculaire, donc
qu'on sache faire ce que la leçon cherche à apprendre. En classe on pose
l'équerre **n'importe où** le long de la droite ; c'est le glissement qui amène
le bord sur C, et c'est tout l'enseignement du geste. Elle part maintenant
130 px en arrière du pied : elle ne vise rien, et le bord arrive sur C parce
qu'il ne peut pas faire autrement. Mesuré dans cinq configurations : 130 px du
pied au départ, **0,000 px** du bord à l'arrivée.

**Et la règle était sous l'équerre.** L'orientation de celle-ci n'était pas
choisie : son grand côté partait dans le sens de A vers B, quel qu'il soit, donc
son corps tombait tantôt du côté de C, tantôt de l'autre. Le sens est maintenant
déterminé par C — le second côté de l'angle droit pointe vers lui, puisque c'est
de ce côté qu'il faut glisser — et la règle se pose contre ce côté, son corps de
l'autre côté du rail. La sonde calcule le recouvrement réel des deux corps (un
triangle rectangle de 400 × 250, un rectangle de 400 × 60, aux poses exactes) et
exige **zéro**, C au-dessus comme en dessous, A et B échangés, droite oblique.
Elles se touchent le long d'une arête, comme sur une vraie table.

La perpendiculaire, elle, n'avait pas le défaut : elle **range l'équerre avant**
de sortir la règle, les deux ne sont jamais dehors ensemble. C'est vérifié
aussi, pour que personne ne répare un jour ce qui n'est pas cassé.

### Une droite a un nom, et son nom va au bord

*« Donne un nom aux droites — écris le nom le plus proche possible d'un bord,
soit droite, soit gauche, au plus logique. Comme cela dans l'énoncé, on peut
avoir "trace une droite (d)". »*

Le nom se posait au second point. Sur un segment c'est son extrémité, donc sa
place ; sur une **droite**, le second point n'est qu'un point de passage
arbitraire — le plus souvent au milieu de la figure, là où il y a le plus de
monde. Au tableau, on écrit (d) au bout du trait, contre le bord de l'ardoise,
parce que c'est le seul endroit sûrement vide.

C'est donc là qu'il va : le logiciel cherche par où la droite **sort du cadre**
et pose son nom juste avant la sortie. Laquelle des deux ? La droite — on lit de
gauche à droite et le nom se trouve au bout du regard. Sauf quand la droite est
plutôt verticale : « à droite » n'y veut plus rien dire, et c'est en haut qu'on
l'écrit. Mesuré : le nom sort à 1 253 px d'un cadre de 1 292, et à 34 px du haut
pour une droite presque verticale. Ce n'est que le défaut — dès qu'on a fait
glisser le nom soi-même, la place choisie l'emporte, et elle voyage avec la
figure.

Le cadre se déduit du **contexte de dessin**, pas de la vue courante : c'est ce
qui le rend juste à l'export aussi, où l'image a son propre cadrage et ignore
tout du zoom de l'écran. Avec un piège mesuré au passage : à l'écran, le canevas
fait 3 000 × 2 000 et déborde volontairement — c'est le conteneur qui le rogne.
S'y fier aurait posé le nom mille pixels hors de l'écran.

**Et le nom ne remplace pas les deux points.** C'est le piège de cette
demande-là : écrire « Trace la droite (d) » après avoir placé A et B rend
l'énoncé **inconstructible** — rien ne dit plus par où passe (d), et l'élève
trace la première droite venue. L'énoncé dit donc les deux :

```
Place les points A et B tels que AB = 6,5 cm.
Trace la droite (AB), que l'on note (d).
```

Quand l'outil « droite sans points » a effacé les extrémités, il n'y a rien à
citer — et « Trace une droite (d). » est alors exactement juste : n'importe
laquelle convient, c'est ce que l'énoncé doit dire.

### Trois médiatrices, pas deux

*« Pour la médiatrice dans la bibliothèque ou la construction magique, trace les
3, pas deux seulement. »*

Le cercle circonscrit n'en traçait que deux, et pour une raison qui se défend :
dès qu'elles se coupent, le centre est trouvé. Mais ce n'est pas le compte qu'on
enseigne ici. Le théorème dit que les trois médiatrices d'un triangle sont
**concourantes**, et la troisième est la seule à le montrer — tracée, elle passe
par le point déjà obtenu et l'élève la voit arriver ; absente, il n'y a rien à
démontrer, seulement deux traits qui se croisent comme deux traits quelconques.

Elle ne sert pas à placer O : ce sont toujours les deux premières qui le
définissent. Vérifié qu'il reste juste — OA = OB = OC à 218 px, et encore
191/191/191 après avoir tiré A de 80 px. L'exemple de la bibliothèque a été
**régénéré par le bâtisseur corrigé**, en repartant des positions exactes des
trois sommets de l'ancien : ces figures-là ne s'écrivent pas à la main, elles
sont la sortie de leur constructeur.

### La barre de l'énoncé ne se sabote plus elle-même

*« Si on clique hors de la zone de "écris l'énoncé", la barre disparaît. »*

Elle se refermait comme toutes les fenêtres du logiciel — sauf que les autres ne
contiennent rien qu'on ait **écrit**. On tape une phrase de quinze mots, la main
glisse, le clic tombe à deux centimètres de la boîte, et tout disparaît. Une
fenêtre qui ne demande qu'un choix peut se fermer d'un clic à côté : on n'y perd
rien. Une fenêtre qui porte du travail en cours ne le peut pas.

Il reste deux sorties, toutes deux délibérées : la croix et Échap. Avec une
seconde porte qu'il a fallu rouvrir : tant qu'un clic à côté refermait la barre,
le foyer ne pouvait pas quitter le champ sans qu'elle disparaisse, et un Échap
branché sur le seul champ suffisait. Maintenant qu'elle reste, le foyer peut
être ailleurs — Échap écoute donc depuis la page. En fermant une porte, on en
avait condamné une deuxième.

### Le bouton du rangement auto disait le contraire de la vérité

*« Active le rangement auto on/off en on. »*

Il l'était déjà : c'est lui qui écarte le nom d'un point du trait qui passe
dessous, et il naissait actif. Mais **son bouton naissait éteint** — le logiciel
affichait l'inverse de ce qu'il faisait, et le premier appui, qu'on croyait
allumer, éteignait. L'état ne s'écrit plus qu'à un seul endroit, appelé au
démarrage comme à chaque bascule. Au passage, prendre un nom à la main éteint
désormais le mode **pour de bon**, et pas seulement en apparence.

### Un milieu déjà là ne se double pas

*« J'ai tracé une médiatrice, j'ai donc obtenu le milieu du segment, le point
s'est appelé O. Lorsque j'ai cliqué sur l'icône milieu puis sur O, le logiciel a
créé un point D puis a codé. Je ne veux pas de création de point si un point est
déjà le milieu, par contre je veux bien le codage. »*

C'est exactement ce qui se passait : **deux points superposés** au même endroit,
deux fois le même codage, et une figure qui dit deux fois la même chose. Le clic
tombait d'ailleurs sur le *segment* — O est dessus —, si bien qu'on ne pouvait
même pas s'en sortir en visant mieux.

L'outil Milieu regarde maintenant si quelqu'un occupe déjà la place, de deux
façons : **par construction**, quand le point a déjà les deux extrémités pour
parents, ou **par position**, quand il tombe au milieu à la distance d'accrochage
près. Dans les deux cas il garde ce point-là et se contente de poser le codage
qu'on venait chercher. Trois conséquences :

- le milieu **nommé** (le vôtre) reste, et reçoit sa marque ;
- le milieu **caché** — une médiatrice laisse le sien en point de construction —
  se **montre** et prend un nom, au lieu de disparaître sous un second point ;
- un point simplement **posé là** devient un vrai milieu : il dépend désormais du
  segment et le suit quand on tire sur une extrémité.

### Et le menu contextuel le propose

*« Quand on a un point et que celui-ci est le milieu d'un segment, on pourrait
proposer le codage du milieu dans le menu contextuel. »* Il ne le proposait qu'aux
points **construits** comme milieux. Un point posé à la main au milieu d'un trait
n'avait rien : on voyait bien que c'était le milieu, on ne pouvait pas le dire.

Il l'a. Et le coder fait de lui un vrai milieu — c'est nécessaire autant que
juste : le codage se dessine à partir des deux parents, sans eux il ne
s'afficherait pas du tout, et un point posé là par hasard ne resterait pas au
milieu dès qu'on tire sur une extrémité. Un point qui dit « je suis le milieu »
doit l'être.

### « Tout effacer » efface vraiment, et n'emporte rien avec soi

*« Quand on met tout effacer, si l'animation est en route, ça bloque la prochaine
session. De plus quand on met tout effacer les outils se rangent. »*

Deux choses, et la première est un **gel**. « Tout effacer » vidait la feuille
sans prévenir le rejeu qui tournait dessus. Mesuré, juste après l'effacement :
`isPlaying` et `isLocked` restaient **vrais sur une feuille vide**, le curseur
affichait « interdit », et l'interface était gelée le temps que le moteur
s'aperçoive qu'il n'a plus rien à jouer. Ctrl+Z, lui, appelle depuis longtemps la
fonction qui arrête proprement le rejeu **avant** de toucher à l'historique ;
« tout effacer » ne l'appelait pas — c'est pourtant le même besoin. Il l'appelle
maintenant : aussitôt après l'effacement, plus rien ne joue, plus rien n'est
verrouillé, et la construction suivante se rejoue jusqu'au bout.

Et la table est nette : les quatre instruments **se rangent** avec la figure. Une
feuille vide sur laquelle traînent la règle, l'équerre, le rapporteur et le
compas n'est pas une feuille vide.

### La flèche et la main, au clavier

*« Y a-t-il des raccourcis pour la souris ou la main ? Si oui mets en tooltip
aussi, si non fais-en. »* Il n'y en avait pas — pour les deux outils sur lesquels
on revient après **chaque** tracé, et qu'il fallait chaque fois retraverser
l'écran pour reprendre.

- **S** comme **S**électionner : la flèche.
- **M** comme **M**ain : faire glisser la feuille.

Les initiales, en français, pour n'avoir rien à retenir — et écrites dans
l'infobulle des deux boutons, car un raccourci que personne ne découvre n'existe
pas. Pas d'espace pour la main, quoi qu'en dise l'habitude des logiciels de
dessin : ici la barre d'espace avance la construction d'une étape, c'est ce que
renvoie une télécommande de présentation et cela sert au tableau. Et comme toute
touche d'une seule lettre, elles ne font rien tant qu'un champ a le foyer — taper
« ms » dans une consigne écrit « ms ».

### Un seul outil allumé à la fois

*« L'icône segment reste toujours allumée. »* Elle l'était. La ligne qui éteint
l'outil précédent épargnait tous les boutons dont l'identifiant commence par
`btn-`, pour ne pas éteindre les quatre instruments quand on change d'outil de
tracé. Mais les instruments ne portent pas cette classe-là — ils ont la leur,
que rien ici ne touche. **L'exception ne protégeait donc personne**, et elle
attrapait le seul outil de tracé qui ait un identifiant : le segment. Passé du
segment au cercle, on voyait deux icônes allumées, et celle du segment ne
s'éteignait plus jamais — ni en changeant d'outil, ni en cliquant ailleurs.

### La visite tient dans un téléphone

*« La présentation de l'aide et la démo aide est vraiment pas adapté au
téléphone. »* Trois défauts, dont un grave.

**La visite se jouait hors de l'écran.** Elle est composée pour une feuille de
1292 px de large, et ses gestes visent des points écrits en clair — le B de la
première étape est à x = 890. Un téléphone en montre 390 : la moitié de la visite
tombait donc hors champ, et l'on regardait une feuille vide pendant que la main
travaillait à côté. La vue est maintenant posée **une fois, au début de chaque
étape**, de façon que la scène — mesurée sur les douze étapes, la plus large étant
la médiatrice et ses arcs — tienne tout entière dans ce qui reste visible, barre
de la visite déduite. Sur un écran d'ordinateur le zoom vaut 1 et rien ne change ;
sur un téléphone la même visite se joue à 0,40, mais elle se joue **en entier**.

**La barre cachait ce qu'elle désignait.** Sur téléphone les outils de tracé sont
dans une bande *en bas* de l'écran — exactement là où elle se pose. On montrait
donc des icônes invisibles, et le principe « on voit où on appuie » tombait. Elle
passe en haut quand ce qu'on désigne est en bas. Elle prend aussi toute la largeur
et **garde sa phrase** : elle était rangée sur une ligne comme sur un ordinateur,
et le commentaire avait été purement supprimé — une visite guidée sans commentaire
n'est plus qu'un film muet.

**Les cinq onglets débordaient** : 413 px demandés pour 354 disponibles, et
« Démonstration » — l'onglet de la visite, justement — était coupé au bord, sans
rien pour dire qu'il fallait faire glisser. Ils passent à la ligne, trois puis
deux. Le bouton « ▶ Lancer la démonstration » est remonté **avant** le sommaire :
il était sous douze lignes, donc invisible sans faire défiler, alors que c'est
précisément ce qu'on vient chercher. Et l'aide des instruments, dont le dessin de
240 px et le texte côte à côte débordaient de 22 px, empile les deux.

### La trousse se lit d'un tenant

*« Pour l'aide sur les instruments, il faut mettre les 4 instruments les uns à la
suite des autres : l'équerre est toute seule en bas. »* Elle l'était : on lisait
le compas, le rapporteur, la règle — puis le stylo, le croquis et le document de
fond — et l'équerre enfin, après trois blocs qui n'ont rien à voir avec la
trousse. Les quatre se suivent maintenant, chacun avec son dessin.

### Un quart de tour se dit « perpendiculaire »

> *« Place l'image D de B par la rotation de centre A et d'angle 90° dans le sens
> inverse des aiguilles d'une montre. »*
> *« Parler de rotation de 90°, c'est compliqué : parle plutôt de
> perpendiculaire. »*

La phrase était exacte, illisible, et surtout elle ne disait pas **comment
faire**. Un quart de tour autour de A, c'est la perpendiculaire à (AB) en A et la
même longueur reportée dessus — deux gestes que l'élève connaît :

> Trace la perpendiculaire à (AB) passant par A, puis place D sur cette
> perpendiculaire tel que AD = AB *(un quart de tour dans le sens inverse des
> aiguilles d'une montre)*.

Le sens reste dit, entre parenthèses, parce qu'il y a bien deux points sur cette
perpendiculaire et qu'il faut choisir. Et — *« en fait tu as tracé d'abord [AB],
puis la perpendiculaire à (AB) passant par A »* — **on ne nomme (AB) que si (AB)
existe** : la phrase regarde la figure, et commence par *« Trace [AB], puis… »*
tant que le trait n'y est pas. Deux points posés ne font pas une droite ; c'est
l'ordre qu'observe déjà l'énoncé du carré. Un demi-tour, lui, **est** une symétrie
centrale : autant l'appeler par son nom — *« Place le symétrique D de B par
rapport au point A. »* Un angle quelconque reste une rotation, il n'y a rien de
plus simple à en dire.

Le sommaire affiché dans l'aide est écrit **à partir** des étapes : une ligne
ajoutée au programme s'ajoute toute seule à l'aide. La figure en cours est mise de
côté au départ — on prévient — et **remise en place à l'objet près** à la sortie,
avec le cadrage, la vitesse de rejeu, le style du crayon et les réglages du tiroir
magique.

### Une droite se déplace, et elle garde sa pente

*« Pourrait-on bouger une droite (on garde sa pente) ? »* On ne le pouvait pas :
on ne prenait que ses extrémités — ce qui la fait **pivoter**, pas glisser — et
pour la translater il fallait déplacer A puis B du même vecteur, à la main, sans
se tromper. Mesuré : tirée par son milieu, la droite ne bougeait pas d'un pixel.

On la prend maintenant par son **trait**, et ses deux points partent ensemble :
la pente est conservée *par construction*, puisque le vecteur est le même pour
les deux. Deux garde-fous : seuls les traits dont les deux extrémités sont
**libres** se prennent ainsi — une droite bâtie sur un milieu ou sur un
croisement appartient à ce qui la porte — et le cadre de sélection survit, il
naît toujours d'un appui dans le vide.

Au passage, une zone morte disparaît : **au milieu exact d'un segment**, l'aimant
du milieu offrait un point que le curseur ne sait pas déplacer, et le clic ne
faisait donc rien du tout. C'est justement là que la main va chercher le trait.

### Les icônes des transformations parlent la même langue

Les cinq pictogrammes ne partageaient aucune grammaire : les uns en aplats pâles
à 30 % d'opacité, les autres au trait ; certains montraient la figure et son
image, d'autres seulement l'appareil de la transformation. Et à 20 px, des
pointillés « 2 2 » deviennent de la bouillie — la symétrie centrale n'était plus
qu'une tache.

Une règle pour les cinq : **la figure au trait plein, son image en pointillés**, et
l'appareil de la transformation — un axe, un centre, une flèche, un arc, un
rayon.

La rotation fait exception, et c'est mesuré : un triangle en pointillés traversé
par l'arc devient un gribouillis à la taille réelle. **Trois marques tiennent
dans 20 px, pas quatre** — elle montre donc la figure, le centre et l'arc, qui dit
déjà le mouvement. L'homothétie a perdu l'un de ses deux rayons pour la même
raison.

### L'angle droit n'est pas un objet de plus

*« J'ai deux angles droits !!!! »* — deux petits carrés superposés au même
croisement, décalés de quelques pixels. Puis le diagnostic, qui valait mieux que
le mien : *« C'est quand tu traces une perpendiculaire d'un schéma et que l'on
met un angle. Il ne faut pas qu'il y ait les deux : l'angle droit est un dessin
particulier de l'angle. »*

Exactement cela. La perpendiculaire code déjà son coin ; on repose un angle au
même endroit ; et comme il vaut 90°, il se dessine lui aussi en petit carré. Deux
objets pour une seule chose à dire.

Une première garde comparait les sommets au **demi-pixel** — seul un recouvrement
exact était vu. Or personne ne clique au pixel près : mesuré, **un pixel** d'écart
suffisait à faire réapparaître les deux carrés. La garde prend maintenant la
distance d'accrochage de l'application, celle à laquelle un point s'attrape à la
souris : ce qui est « le même point » pour la main est le même point pour la
figure. Les côtés doivent s'accorder à 6° près — ce qu'un sommet posé à la main
décale déjà, et très loin des 90° qui séparent les quatre angles d'un croisement.

Et le geste n'est pas perdu pour autant : ce que le nouvel angle dit de **plus** —
sa couleur, sa valeur affichée, son remplissage — passe sur celui qui est déjà
là. Un seul angle, mais c'est bien le sien.

`tests/probe-angle-unique.js` tient les deux bouts : un coin déjà codé n'accepte
pas de second angle jusqu'à 10 px d'écart, tandis que les angles complémentaires,
adjacents, supplémentaires, opposés par le sommet — et les quatre angles d'un
croisement — vivent tous, parce que leurs côtés sont différents.

### L'arc s'affiche là où le compas l'a tracé

*« Pour le dessin du triangle et ses médiatrices, l'endroit où le compas trace
les arcs de cercle et les arcs de cercle ne sont pas au même endroit. »* Vrai, et
c'était une régression du jour même : en portant l'écartement de la médiatrice de
0,7 × AB à AB, j'avais laissé à **0,7** le rapport qui recalcule l'arc quand la
figure bouge. Le compas tournait à un rayon, le trait s'affichait à un autre.

Le geste et la trace sont deux objets distincts, et rien n'oblige le second à
suivre le premier — sauf une règle, désormais dans l'audit : **toute animation de
tracé au compas doit être suivie d'un arc de même centre et de même rayon**, au
pixel près. Sept figures vérifiées à chaque exécution.

### Un bouton allumé doit se voir allumé

*« Le crayon est on mais il n'est pas montré actif, comme s'il était off. »* Le
bouton naissait bleu et disait « Crayon (ON) » — les deux écrits en dur dans le
HTML — mais la classe `active`, celle qui dessine le fond du bouton enfoncé,
n'était posée que par le dock élève, qui ne s'exécute pas sur la page du
professeur. Trois façons de dire « allumé », dont deux seulement au rendez-vous ;
il fallait éteindre puis rallumer pour qu'il ait l'air de ce qu'il était depuis
le début.

L'apparence se déduit maintenant de l'état, en un seul endroit, appelé à
l'ouverture comme au clic. `tests/probe-crayon-actif.js` vérifie les trois
marques **ensemble** — classe, couleur, infobulle : une apparence à moitié juste
est un mensonge à moitié.

### Le numéro de l'épaisseur ne déborde plus de sa case

Il portait `width: 14px`, mais c'est un élément flex : le curseur voisin le
comprimait et sa case tombait à **8 px**. Le chiffre, qui en fait quatorze,
débordait par la droite et venait se coller au bord du panneau — mesuré à **1 px**
du bord, quand toutes les autres rangées s'arrêtent 15 à 34 px avant. `flex: 0 0
auto` lui rend sa case entière, et le curseur cède les quelques pixels qu'il
prenait en trop.

### On ne reporte que ce qu'on a d'abord pris

*« Pour la translation, il manque à un moment le fait que le compas prend
l'écartement entre l'origine du vecteur et le point dont on veut faire
l'image. »* C'est le geste fondateur du compas, et il est en deux temps : on
**pose** la pointe sur un point et la mine sur un autre — voilà l'écartement, et
il vaut une longueur qui existe sur la figure — puis on **porte** ce même
écartement ailleurs. Le second geste ne se justifie que par le premier. Un compas
qui s'ouvre tout seul au centre de l'arc qu'il va tracer fait apparaître une
longueur venue de nulle part.

D'où une règle, et un audit qui l'applique à tout — `tests/audit-ecartement.js` :

> Chaque fois que l'écartement du compas **change**, il doit changer à un endroit
> où la longueur existe : la pointe sur un point de la figure, la mine sur un
> autre, à la bonne distance et dans la bonne direction.

Garder l'écartement pour reporter dix fois est légitime — c'est même tout
l'intérêt. Ce qui ne l'est pas, c'est de l'obtenir sans le prendre. **26 cas** sur
les vingt et une constructions magiques et dix-huit consignes au compas :

- **la translation** ouvrait le compas au centre de l'arc, de 10 px au rayon
  voulu. Elle prend maintenant DE sur le vecteur, puis DP entre l'origine et le
  point — les deux longueurs que la propriété du parallélogramme met en jeu ;
- **la médiatrice** ouvrait « aux sept dixièmes de AB » — une longueur que rien
  ne porte et qu'aucun élève ne saurait régler. Elle prend AB : la longueur du
  segment lui-même, qui dépasse toujours la moitié, et dont les deux arcs se
  croisent aux sommets des triangles équilatéraux de [AB]. Même correction pour
  les deux médiatrices du cercle circonscrit et celles du yin-yang ;
- **la bissectrice** ouvrait à `60` — soixante pixels. Elle prend le plus court
  des deux côtés de l'angle, puis la distance entre les deux intersections ;
- **le pentagone** passait de l'écartement du nombre d'or (268 px) à celui du
  côté (282 px) en se déplaçant, sans montrer où la nouvelle longueur avait été
  prise ;
- **la spirale du carré** faisait grandir son rayon de côté en côté, mais le bout
  de la spirale n'était qu'une paire de coordonnées : l'écartement se prenait
  entre le sommet et *rien*. Le bout est maintenant un point de la figure ;
- **les étoiles et les polygones inscrits** ne montraient pas la prise du rayon
  sur `[O, bord]` avant le premier report.

**Deux gestes légitimes, pas un.** On peut aussi *ouvrir le compas à une mesure*
que l'énoncé donne en centimètres, réglée sur la règle graduée : c'est le geste
du triangle 5-3-4. Il introduit une longueur venue du dehors et doit donc se
**déclarer** — l'audit l'accepte et le compte à part. Un triangle *équilatéral*,
lui, reporte le côté qu'il vient de tracer : il le prend sur [AB].

Restent deux écartements **déclarés faute de mieux**, et c'est plus honnête que
de les taire : le sixième du rayon des deux points du yin-yang, qui est une
proportion du dessin et non une longueur de la figure ; et les parts du rayon de
base des dessins au compas, dont le programme écrit dit déjà comment on les
obtient — *« construis le milieu d'un rayon à la médiatrice »* — mais dont
l'animation saute encore le partage.

### Les sommets d'une étoile se construisent, ils ne se placent pas

*« Pour les étoiles, les points sont placés sur le cercle mais arbitrairement,
pas en utilisant le compas et les arcs de cercle. »* C'était exactement cela. Les
sommets dépendaient bien du cercle — ils y glissaient — mais leur position venait
d'une seule ligne :

```js
const ang = -Math.PI / 2 + k * 2 * Math.PI / n;
```

Une division de 2π. Rien sur la feuille ne disait d'où ils sortaient, et l'on ne
pouvait pas refaire le geste : c'est un dessin qui a l'air juste, pas une
construction.

**Deux gestes suffisent à presque tout**, et ce sont ceux qu'on fait à la main.
*Reporter* l'écartement de proche en proche — le rayon se reporte six fois
exactement sur le cercle, c'est le fait élémentaire dont sortent l'hexagone, le
triangle et la rosace. Et *couper un arc en deux* par la médiatrice de sa corde,
qui passe par le centre : de six on passe à douze, de quatre à huit, de cinq à
dix. Le côté du pentagone, lui, se construit au **nombre d'or** — le milieu du
rayon perpendiculaire, un arc jusqu'au premier sommet — puis il se reporte.

Chaque sommet est désormais le **croisement** de son arc et du cercle. Seul le
tout premier point du tour est posé : il faut bien commencer quelque part.

| branches | sommets construits | au tracé | agrandi | déplacé |
|---|---|---|---|---|
| 5 | 4 / 5 | 72° | 72° | 72° |
| 6 | 5 / 6 | 60° | 60° | 60° |
| 8 | 7 / 8 | 45° | 45° | 45° |
| 10 | 9 / 10 | 36° | 36° | 36° |
| 12 | 11 / 12 | 30° | 30° | 30° |

**Ce qui ne se construit pas ainsi ne se construit pas du tout.** Sept, neuf et
onze parts sont impossibles à la règle et au compas — c'est le théorème de
Gauss-Wantzel, pas une limite de l'outil. Le logiciel le dit et sort le
rapporteur : *« Attention : partager un cercle en 7 ne se fait PAS à la règle et
au compas […]. Les 7 sommets sont donc placés au RAPPORTEUR, de 51,4° en 51,4°. »*
Se taire laisserait croire que tout se construit.

**Un arc dessiné court reste un cercle entier pour le croisement.** Quand on
reporte un écartement on n'encre qu'un bout d'arc, mais le point cherché est le
croisement de deux *cercles*. En bornant le croisement au trait visible, un
déplacement un peu vif faisait sortir le point de sa fenêtre : mesuré, une étoile
à douze branches déplacée de 70 px perdait trois sommets et ses écarts passaient
de 30° à 15°–60°.

**Sans les instruments, la figure et rien d'autre.** La construction existe
toujours — c'est elle qui tient les sommets — mais elle ne se montre qu'à qui a
demandé les instruments.

Les **polygones inscrits** avaient le même défaut, et sont passés par le même
chemin : l'hexagone, le carré et le triangle équilatéral inscrits gardent
maintenant 60°, 90° et 120° après qu'on a agrandi puis déplacé leur cercle.

Reste la **rosace**, dont les six centres de pétale sont encore posés à l'angle.
Là, ce sont les pétales eux-mêmes qui font le report — l'arc d'un pétale va d'un
voisin à l'autre — et les prendre pour croisements suppose de traiter leurs
extrémités, où le calcul est fragile. Le geste est juste, son écriture ne l'est
pas encore.

### Le lien porte la figure, pas sa relecture

L'énoncé engendré est un **texte relu** sur la figure — le panneau le dit
lui-même, *« relu sur la figure, se met à jour tout seul »*. J'avais commencé à
épingler cette relecture dans le code de partage, et à moitié : sur les trois
marques ajoutées le même jour, **une seule voyageait**. Le lien rendait donc un
énoncé qui n'était ni celui de l'auteur ni une relecture honnête. Mesuré à
l'ouverture d'un lien :

| figure | par lien |
|---|---|
| hexagone | identique |
| pentagone | *régulier de 5,6 cm de côté* → *tel que BC = 5,7 cm, CD = 5,6 cm, DE = 5,7 cm…* |
| rosace | la ligne « rosace à six pétales » disparaît |
| cercle circonscrit | *la médiatrice de [AB]* → *la droite précédente* |

La bonne réponse n'est pas d'emporter l'étiquette, c'est de rendre la figure
**lisible** — pour que celui qui ouvre le lien retrouve l'énoncé par le même
chemin que celui qui l'a tracée. Trois corrections, et le lien contient
maintenant *moins* qu'avant :

**Le pentagone perdait son « régulier » parce que la figure n'arrivait pas
entière.** Deux décimales suffisent à une position, pas à un angle : le cinquième
de tour, 1,25664 rad, était transmis 1,26 — 0,19° d'écart, répété quatre fois.
Ce n'est pas une question d'énoncé, c'est la géométrie qui était tronquée. Un
angle et un rapport voyagent désormais à six décimales.

**Les points d'appui du nombre d'or portent le gris des traits de
construction.** `estTraceDeConstruction` reconnaît déjà un trait à son gris et à
ses pointillés ; il reconnaît maintenant aussi un point. La couleur, elle, voyage
depuis toujours : celui qui ouvre le lien voit exactement ce que l'auteur voyait,
et **pour la même raison**.

**La médiatrice se reconnaît au lieu de porter une étiquette** — perpendiculaire
à [AB], passant à moins d'un demi-pixel de son milieu. Au passage, la médiatrice
magique ne se relit plus *« Trace la droite (??) »* mais *« Trace la médiatrice
de [AB] »*.

Et la queue d'un point se rogne jusqu'au bout : trois champs qui valent zéro pour
l'immense majorité des points traînaient dans chaque lien. Le code de partage du
cercle circonscrit est passé de **1 503 à 1 460 octets** — plus court qu'avant,
avec un meilleur énoncé.

Reste la signature d'un motif décoratif — rosace, yin-yang, octogramme, escargot.
Elle **ne voyage pas** : rouverte par lien, la rosace redevient ce qu'elle est
vraiment, un cercle et six arcs. C'est moins joli, et ce n'est pas faux — c'est
déjà la position tenue pour les dessins au compas. La reconnaître par la
géométrie confondrait l'hexagone avec elle : ses six arcs de construction, de
même rayon et centrés sur le cercle, sont exactement le motif d'une rosace.

`tests/probe-lien-enonce.js` vérifie les deux moitiés : sept figures dont l'énoncé
est **identique** après un aller-retour par le lien, et le code de partage lui-même
relu pour s'assurer qu'il ne contient **aucun mot d'énoncé**.

### Un carré et ses diagonales reste un carré

La détection de polygone demandait des sommets de degré 2. Les diagonales les
portent à 3 : la figure la plus banale du collège était décrite trait par trait,
et sa construction aux instruments devenait *« les arcs se croisent en D »* avec
un écartement de **4,2 cm** — la diagonale, ce nombre qu'aucun manuel n'écrit et
dont l'élève ne comprend pas d'où il sort.

On cherche donc aussi le **contour** : l'enveloppe convexe des points restants,
quand tous ses côtés sont tracés. Le carré redevient un carré, ses diagonales
sont dites pour ce qu'elles sont, et l'équerre reprend sa place.

Même correction pour trois points libres : **quand l'angle est droit, on le dit
à l'équerre** au lieu de croiser deux arcs dont l'un mesure la diagonale. Un
triangle quelconque, lui, garde ses deux arcs.

### Un cercle de 3 cm reste un cercle de 3 cm

Un cercle se retient par son centre et un point du bord qui règle le rayon. Ce
second point est libre et caché : en tirant le **centre**, il restait sur place
et le rayon changeait. Mesuré : *« le cercle de centre A et de rayon 3 cm »*
passait à **4,7 cm** après 80 px de déplacement. Ce n'est pas un déplacement,
c'est une déformation. La poignée de rayon suit maintenant le centre — sauf si
elle porte un nom ou sert ailleurs sur la figure, auquel cas elle appartient à la
figure et pas au cercle.

### Le « ? » qui n'existait pas

Quand la barre éclair ne comprenait pas une phrase, elle répondait *« Le « ? »
de la barre donne la liste de ce que je sais faire »* — et il n'y avait **aucun
« ? » dans cette barre**. La réponse envoyait chercher un bouton absent. Il y en
a un, à côté de « Tracer » : il ouvre le panneau des consignes sur la liste des
exemples, tous cliquables.

### Le décor de saison, et ce qu'il y a derrière

*« Quand on s'approche d'une fête, on peut rajouter un élément de décor sur
l'accueil : une citrouille, une chauve-souris, une toile d'araignée. »*
Puis, aussitôt : *« Mais quand on clique dessus, il faut pouvoir avoir la
construction, on est d'accord. »* Et enfin : *« Il faut pouvoir aussi cacher ce
décor. »*

Trois phrases, et la deuxième change tout : ce n'est plus un ornement, c'est une
**porte d'entrée**. À l'approche d'une fête, trois petits dessins paraissent sur
la feuille vide ; un clic sur l'un d'eux écrit l'énoncé dans le panneau des
consignes et le trace.

**La rangée centrée était un piège, et ce sont les chiffres qui l'ont dit.**
Quatre traitements graphiques ont été dessinés, puis montrés à des lecteurs à
qui l'on n'avait rien dit, avec une seule question : *nommez ces trois dessins.*
Les quatre jeux ont été reconnus **3 sur 3** — citrouille et toile avec 10 de
sûreté sur 10, la chauve-souris avec 8, qui reste le motif fragile. Mais sur la
POSE, le verdict a été unanime et contraire : **quatre juges sur quatre** ont
condamné la rangée centrée au-dessus de l'invitation. L'un l'a chiffrée : le
décor pesait **35 431 pixels d'encre contre 2 831** pour « Écrivez ce que vous
voulez tracer » — douze fois et demie —, avec un contraste de **Δ54 à Δ62**
contre le fond, quand le quadrillage lui-même n'est qu'à **Δ10**. Une décoration
doit se tenir au niveau de la grille ; celle-là était six fois au-dessus, et
elle précédait l'invitation dans l'ordre de lecture.

Pire que le poids : la **forme**. Trois motifs de masse égale, régulièrement
espacés, centrés juste au-dessus d'un champ de saisie, c'est la géométrie exacte
d'une rangée de boutons de suggestion — et dans un logiciel dont toutes les
autres surfaces sont des grilles d'icônes, cela faisait un quatrième amas de
commandes. Au tableau numérique, un élève serait allé taper sur la citrouille.

Ils sont donc partis aux bords, à trois tailles franchement inégales et sans axe
commun : **la toile dans l'angle, coupée par le bord** — c'est là que vivent les
vraies toiles —, la chauve-souris petite et haute, la citrouille posée en bas.
Le milieu de l'écran appartient à la feuille et à la phrase. Et puisqu'on peut
cliquer dessus, la fausse affordance que craignaient les juges est devenue une
vraie : au survol, le motif reprend sa pleine encre, grandit d'un rien et
annonce ce qu'il fera.

**Le bloc ne prend pas les clics ; les motifs seuls en prennent.** C'est la même
règle que l'invitation, et pour la même raison : un décor posé sur une feuille
vide mangerait sinon le premier clic de qui veut dessiner à la main. La sonde ne
le croit pas sur parole, elle interroge le point le plus dangereux — le centre
du bloc — et exige que `elementFromPoint` y réponde `geoCanvas`.

**Un clic écrit avant de tracer.** Les douze lignes de la citrouille vont se
ranger **une par une** dans le panneau des consignes, qui s'ouvre, puis sont
exécutées : on voit le texte qui a produit la figure, on peut le modifier, le
rejouer aux instruments, le donner aux élèves. Rien n'est fait en douce. Et si
une ligne échoue, le logiciel le dit : *« 10 lignes sur 12 — voyez le panneau
des consignes »*. Une figure incomplète sans un mot, ce serait le logiciel
laissant croire qu'il a fait ce qu'on lui demandait.

**On peut l'éteindre, et ça tient.** Une croix paraît au survol, à côté du
motif ; elle éteint le décor pour de bon, et le réglage survit au rechargement.
Le chemin du retour est dit au moment même où l'on éteint : l'aide, onglet
Général, où une seule ligne a été ajoutée — il n'y a pas de panneau de réglages
dans GéoMaster, et ce n'était pas une raison pour en créer un.

Le décor suit la vie de l'invitation, exactement : feuille vide, pas de mode
lecture, pas d'outil en main, pas écarté d'un clic. Il y ajoute deux refus
propres : **jamais dans un cadre** — un GéoMaster encastré dans un cahier en
ligne n'a pas à fêter Halloween chez l'hôte — et jamais s'il a été éteint. Au
téléphone, où la zone utile tombe à **278 px de large**, il n'en reste qu'un :
et c'est l'emblème qu'on garde, pas le plus discret, puisque chaque motif est
une porte et qu'en fermer deux sur trois reviendrait à réserver les
constructions aux grands écrans.

**Les trois portes, au programme de 6e.** *« Les constructions sont au collège
et donnables à des 6e — tu t'embarrasses peut-être un peu niveau difficulté,
non ? Garde la toile, que l'on peut faire sans homothétie. »* C'était juste, et
net : la première toile employait des **rotations de 22,5°** et des
**homothéties de rapport 1,4**, qui sont des notions de **troisième**. Tout a
été refait avec les seules notions de sixième.

La citrouille était déjà au bon niveau — 12 lignes : trois cercles de même
rayon aux centres alignés, milieu d'un segment, intersection de deux cercles,
report d'une longueur, symétrie axiale, disque, demi-cercle.

La toile tient en **9 lignes et ne mesure rien** : un octogone régulier inscrit
dans un cercle, ses huit rayons, puis trois séries de **milieux** qui donnent
les trois anneaux intérieurs. Pas une seule longueur à la règle graduée — un
élève la refait au compas et à la règle non graduée.

La chauve-souris tient en **19 lignes** et c'est une leçon de symétrie axiale.
Un rectangle de 12 × 7 sert de **cadre** : tout s'y accroche. Deux milieux
donnent l'axe, des longueurs **rondes** (1 ; 1,5 ; 2,5 ; 3,5 ; 4,5 cm) placent
les points de l'aile, trois milieux affinent le bord, on trace **une
demi-chauve-souris**, et une seule ligne renvoie **les cinq symétriques d'un
coup**.

**Le déroulé est devenu un critère.** *« Je n'ai pas vu ta construction,
j'aimerais bien voir le déroulé avant de valider. »* Une planche d'une vignette
par ligne, à cadre constant, a donc été fabriquée — et elle a condamné la
première chauve-souris mieux qu'aucun raisonnement : **treize vignettes sur
quatorze ne montraient que des croix rouges éparpillées**. L'élève plaçait
douze points en recopiant des décimales (7,3 cm, 2,1 cm, 8,4 cm…) sans rien
voir apparaître, puis la figure entière surgissait d'un coup à la ligne 14.
C'est l'inverse d'un exercice de construction. Une construction dont onze
vignettes sur douze sont identiques est un mauvais exercice, et cela se voit
d'un coup d'œil quand on les pose côte à côte.

Un juge a aussi vu que les quatre demi-cercles censés festonner le bord des
ailes **pendaient hors de la silhouette** : le polygone s'arrêtait sur la
droite, et les arcs flottaient en dessous en trait seul, comme des boucles
décoratives. Ils ont été retirés ; le bord festonné passe par les points
eux-mêmes.

Elles ont été choisies par comparaison : trois tentatives indépendantes par
motif, exécutées pour de bon, puis départagées par un juge qui avait les images
sous les yeux — et qui a superposé les silhouettes au dessin de départ,
**95,3 % de recouvrement** pour la chauve-souris retenue contre 93,2 et 89,8
pour les deux autres. Les trois auteurs s'étaient notés 7,5 ou 8 sur 10 ; le
juge a jugé ces notes trop généreuses, pour les six.

**La figure est amenée sous les yeux.** Mesuré sur un portable de classe
(1366 × 768), sans recadrage : la chauve-souris ne tenait qu'à **76 %** dans
l'écran — on cliquait sur une chauve-souris, on recevait un bout d'aile. La vue
se cale donc sur la figure, mais seulement si la feuille était vide : on ne
déplace pas la vue de quelqu'un qui travaillait déjà.

**Noël, la deuxième fête.** Du 1er au 25 décembre : un **flocon** dans
l'angle, un **paquet cadeau** en haut, un **sapin** en bas — c'est lui
l'emblème, donc celui qui reste seul sur téléphone. Mêmes aplats sourds que la
citrouille, même traitement.

Les trois constructions sont au programme de 6e, comme celles d'Halloween. Le
**sapin** (10 lignes) est bâti sur un triangle isocèle construit au compas :
comme SA = SB et que I est le milieu de [AB], la droite (IS) est la médiatrice
de [AB] — donc l'axe de symétrie de toute la figure, obtenu sans équerre. Les
largeurs des étages se reportent sur les côtés, les hauteurs sur l'axe, et une
seule ligne de symétrie axiale donne les sommets de gauche. Le **cadeau**
(16 lignes) fait travailler les parallèles et le partage symétrique d'un
segment : les deux rubans sont des bandes posées de part et d'autre du milieu.
Le **flocon** (17 lignes) part de l'hexagone régulier au compas — où le côté
égale le rayon, qui est *le* fait à faire découvrir en 6e — et ses six branches
reçoivent leurs barbes par reports égaux.

Pour le flocon, une solution a été explicitement écartée : deux triangles
équilatéraux superposés donnent une **étoile de David**, qui n'a rien à faire
sur l'écran d'accueil d'un logiciel d'école publique. Ce sont de vraies
branches barbelées.

Et la sonde a validé Noël **sans qu'une seule ligne de contrôle soit écrite** :
elle parcourt la table, donc toute fête ajoutée est éprouvée le jour où elle
entre.

**Pâques, la troisième fête.** Quinze jours avant le dimanche de Pâques
jusqu'au lundi férié : un **lapin** dans l'angle, une **cloche** en haut — dans
la tradition française ce sont les cloches qui apportent les œufs, et c'est un
motif au moins aussi juste que le lapin — et un **œuf décoré** en bas, qui est
l'emblème et reste donc seul sur téléphone. Deux jeux ont été dessinés, tous
deux reconnus **3/3** par un lecteur à qui l'on n'avait rien dit ; le retenu est
le plus léger (1 173 octets contre 1 780, cinq tours de correction contre
douze) et son lapin est mieux nommé — du second, le juge dit que le bas du
corps « se lit tout aussi bien comme un bonnet à pompon ».

### La date de Pâques se calcule, elle ne s'écrit pas dans une table

Les autres fêtes tombent le même jour chaque année : deux bornes `MM-JJ`
suffisent. Pâques, non. C'est le dimanche qui suit la première pleine lune
après l'équinoxe de printemps, et d'une année à l'autre l'écart atteint cinq
semaines — le **28 mars en 2027**, le **16 avril en 2028**. Une table figée
ferait paraître le décor au mauvais moment une année sur deux, et personne ne
s'en apercevrait avant le jour même.

Le comput grégorien (Meeus / Jones / Butcher) est de l'arithmétique pure, sans
astronomie ni table. Une fête peut donc déclarer, au lieu de ses bornes, qu'elle
se compte **à partir de Pâques** : tant de jours avant, tant de jours après. Le
même mécanisme servira au Carnaval (47 jours avant), à l'Ascension (39 jours
après) et à la Pentecôte (49 après).

**La sonde ne compare pas le calcul à une liste de dates recopiées** — une
liste fausse et un code faux se valideraient l'un l'autre. Elle vérifie
d'abord **deux théorèmes**, qui ne dépendent d'aucune mémoire et valent pour
toute année : Pâques est **toujours un dimanche**, et tombe **toujours entre le
22 mars et le 25 avril**. Éprouvé sur **501 années**, de 1700 à 2200. Les seize
dimanches de Pâques connus ne viennent qu'ensuite, en confirmation — et ils
concordent.

Et la table, elle, a dû apprendre à compter : **les collisions de dates se
cherchent maintenant année par année, sur vingt ans**, avec des bornes
calculées. Une fenêtre mobile n'occupe pas les mêmes jours d'une année à
l'autre : deux fêtes qui ne se touchent pas en 2027 peuvent se chevaucher en
2030. Le contrôle précédent comparait des bornes **indéfinies** pour une fête
mobile — il ne trouvait donc jamais rien. Il mesurait le vide.

**Voir Noël en octobre.** *« Comment je fais pour tester de façon future ? »*
Sans réponse, il fallait changer l'horloge de la machine pour vérifier un décor
qui ne paraîtra que dans deux mois. Cela se dit maintenant dans l'adresse, là
où ce logiciel dit déjà le mode lecture et la figure partagée — et sans rien
ajouter à l'interface :

| | |
| --- | --- |
| `?decor=noel` | la fête nommée, quel que soit le jour |
| `?decor=12-10` | comme si l'on était le 10 décembre |
| `?decor=non` | aucun décor |

Un nom inconnu **ne se tait pas** : il répond la liste des fêtes connues. Celui
qui écrit `?decor=paque` au lieu de `?decor=paques` doit l'apprendre tout de
suite, pas croire le décor cassé. Et un décor demandé dans l'adresse passe
par-dessus la croix d'extinction : on ne force un décor que pour le regarder.

Les trois dessins pèsent **2,6 ko de SVG**, écrits dans la page, sans image ni
requête.

**Deux défauts ont été attrapés en chemin, et ils étaient tous deux dans l'outil
de mesure.** L'infobulle « Tracer une citrouille » s'ouvre par le haut et
recouvrait la croix, qui était posée au-dessus du motif : on proposait d'éteindre
le décor avec un bouton masqué au moment précis où l'on venait de le faire
paraître. Et au téléphone, une croix de 32 px se plantait dans une citrouille de
45. La sonde ne comparait le décor qu'aux **commandes du logiciel**, jamais à
lui-même ; deux éléments du décor qui se marchent dessus sont pourtant un défaut
comme un autre — et c'est celui qu'on voit en premier.

### Le nom demandé n'était pas le nom posé

Le quatrième anneau de la toile refusait de se tracer : *« Je ne connais pas
H' »*. Mesuré sur un cas minimal, la cause était ailleurs que là où l'erreur
s'affichait :

| ce qu'on écrit | ce que le logiciel pose |
| --- | --- |
| `Place le milieu M' de [AB]` | **M'** — le nom est tenu |
| `Place les milieux P' de [AB] et Q' de [AC]` | **P, Q** — les apostrophes ont disparu |

Et le message disait « Milieux : P, Q » : la vérité sur ce qu'il avait **fait**,
jamais qu'il avait **ignoré les noms demandés**. La ligne qui parlait de P'
échouait trois lignes plus bas, loin de la cause. Le singulier tenait son nom ;
seul le pluriel mentait.

La cause tient en une frontière de mot. La règle qui cherche le nom écrit
devant le crochet était `/\b[A-Z]'{0,2}\b/` : le `\b` **final** exige une
frontière après l'apostrophe, or ni `'` ni l'espace ne sont des caractères de
mot — il n'y en a donc jamais, et `A'` ne pouvait matcher que `A`. Les deux
`\b` sont remplacés par des gardes qui regardent les lettres : rien avant,
rien après, ce qui laisse passer l'apostrophe et refuse toujours de couper
`AB` en deux.

C'est le défaut type de ce logiciel, et le plus coûteux : **faire quelque chose
de plausible sans dire qu'on a ignoré la demande.**

Et un troisième défaut de sonde, plus instructif : **j'ai failli corriger un
défaut qui n'existait pas.** La sonde du cadrage prenait, pour chaque arc, la boîte du **cercle
entier** — alors qu'on n'en trace qu'un morceau. Elle annonçait « la toile ne
tient qu'à 57 % dans l'écran » pour une toile qui y tenait tout entière. Le
logiciel, lui, échantillonne chaque arc sur sa portion réelle depuis toujours
(`getSceneBounds`) ; c'est à lui qu'on demande désormais l'emprise. Le vrai
défaut était ailleurs, plus petit et bien réel : la chauve-souris à 76 %.

### « J'ai deux angles droits !!!! » — la deuxième fois

Le défaut était revenu, et il se montrait en grand : l'image d'accueil du dépôt
portait trois coins codés **deux fois**, un petit carré vert de 16 px et un noir
de 12 px emboîtés, décalés de 4 px.

Ce qui rend cette entrée instructive, c'est que le cahier de bord gardait déjà
la plainte, le diagnostic — *« l'angle droit est un dessin particulier de
l'angle »* — et une correction. Elle avait été posée sur la **mauvaise paire** :
`addEntity` fusionne deux objets `Angle` entre eux, or le carré noir n'est pas
un objet. La perpendiculaire le peignait elle-même, à chaque image, et rien ne
pouvait le voir. Une garde qui ne regarde que les objets ne protège de rien
contre un dessin.

La correction évidente — « supprimer le carré de la perpendiculaire » — a été
réfutée par la mesure, et c'est le plus intéressant :

| | peint par | taille | recalculé ? |
| --- | --- | --- | --- |
| le noir | `PerpendicularLine.draw` | 12 px | **à chaque image**, depuis la droite de référence |
| le vert | `Angle.draw` | 16 px | jamais : trois points mémorisés |

L'`Angle` de la médiatrice avait pour troisième point un repère dont le parent
était le **milieu** — or on ne projette pas sur un point, donc il ne bougeait
jamais. En tirant un sommet d'un triangle 7/6/5, les trois angles passaient de
`90, 90, 90` à `130,7 ; 317,1 ; 90`. Un angle droit qui affiche « 317° » n'est
plus un codage, c'est une erreur affichée en grand. Supprimer le carré noir,
c'était garder le menteur et jeter celui qui dit vrai.

Trois corrections, donc. La perpendiculaire ne peint son carré que si **aucun
angle n'en dessine un** au même coin, le long des deux mêmes droites — et la
garde s'auto-corrige : un angle qui cesse d'être droit ne dessine plus de carré,
la perpendiculaire reprend le sien, le coin n'est jamais nu. Le repère de la
médiatrice est maintenant un sommet **tourné d'un quart de tour** autour du
milieu : la relation que `Point.update` rejoue à chaque geste. Et la tangente,
dont le troisième côté n'était même pas un point de la figure — deux coordonnées
calculées une fois —, reçoit le même traitement.

**La tolérance a été corrigée par la sonde, contre moi.** J'avais pris 12 px,
la distance d'accrochage de la main. Faux : sur un triangle presque isocèle
(7 / 6,9 / 5), le pied d'une hauteur tombe à 6,9 px du milieu d'un côté, et
comme une hauteur et une médiatrice d'un même côté sont **parallèles**, la
comparaison des directions ne les sépare pas. Six équerres tombaient à cinq —
la hauteur perdait sa seule marque. Elle est à 2 px : ces deux équerres-là sont
calculées par la même construction, au même point exact, jamais posées à la
main.

La sonde qui manquait au dépôt **tire sur la figure**. Elle espionne le pinceau
plutôt que les entités : tout chemin de trois points à bras égaux et
perpendiculaires est une équerre, d'où qu'elle vienne, ramenée en coordonnées
écran par la matrice du contexte. A/B contre la version d'avant : 13 rouges,
dont le détail dit exactement la capture d'écran — `{"bras":[16,12],
"couleurs":["#008000","#000000"]}`.

### Le cercle des neuf points, et le générateur qui mangeait le code

Question d'un professeur sur les réseaux : *« Ça marcherait avec le cercle des
neuf points ? »* Mesuré avant de répondre — et la réponse était **pire qu'un
refus** :

| ce qu'on écrit | ce que le logiciel répond | ce qu'il fait |
| --- | --- | --- |
| `Trace le cercle des neuf points du triangle ABC` | *Triangle ABC* | il retrace le triangle |
| `Trace le cercle d'Euler du triangle ABC` | *Droite d'Euler de ABC* | la **droite** ; le mot « cercle » est ignoré |
| `Trace le cercle de Feuerbach du triangle ABC` | *Triangle ABC* | rien |

Trois façons de poser la même question, trois réponses rassurantes et fausses.
C'est la faute que ce dépôt traque depuis le début, et elle ne se voit que si
l'on essaie.

Le cercle existe maintenant, et il porte bien **neuf** points : les trois
milieux des côtés, les trois pieds des hauteurs, les trois milieux de [AH],
[BH] et [CH]. Un cercle « des neuf points » qui n'en montrerait que trois ne
tiendrait pas sa promesse. La sonde calcule les neuf **elle-même**, à partir des
seuls sommets, et vérifie trois choses distinctes : que ces neuf points
théoriques tombent sur le cercle tracé, que le logiciel ait posé un point à
chacun des neuf endroits, et qu'exactement neuf des points posés soient sur le
cercle. Puis le théorème deux fois de plus : le rayon vaut la moitié de celui du
cercle circonscrit, le centre est le milieu de [OH]. Écart mesuré : **0 px** sur
un rayon de 89,3 px.

**Et une de mes lignes mentait** : `ck('le rayon vaut la moitié', true, …)` — un
vert qui ne mesure rien. Le rayon circonscrit est maintenant calculé.

Mais le plus gros était ailleurs, et c'est la suite de sondes qui l'a dit :
*« window.GM_PAQUES is not a function »*. En ajoutant la phrase au catalogue,
j'ai relancé `tests/catalogue.js` — et il a **effacé 239 lignes** d'`index.html`,
le calcul de la date de Pâques et toute la table des décors de saison. Le
générateur remplace tout ce qui se trouve entre ses deux bornes ; son propre
commentaire le dit. Quelqu'un avait écrit ce bloc **à l'intérieur** de la zone
engendrée, et il y a dormi jusqu'à la première régénération.

Rien n'a signalé la perte : le fichier restait du JavaScript valide, la page se
chargeait, les consignes marchaient. Seules deux sondes sur cent quarante-six
sont tombées. Un générateur qui efface du code qu'il n'a pas écrit doit
**s'arrêter**, pas obéir : il vérifie désormais que la région ne contient que
son préambule et la ligne du tableau, et refuse en nommant ce qu'il allait
détruire. Éprouvé en y glissant une fonction : refus, et la fonction est
toujours là.

### Le crayon qui refaisait le trait à l'envers

*« J'ai dessiné un segment AB en utilisant la règle, j'ai commencé au 6 cm
(point A) puis est allé au 0 (point B) et lors du rejeu, le crayon est allé du B
au A donc de 0 à 6. »*

Mesuré avant de toucher au code. Règle posée bien horizontalement, graduation 0
en x = 300, graduation 6 en x = 600 ; glissé du 6 vers le 0. La **mémoire était
juste** — `p1` = A en x = 600, `p2` = B en x = 300, exactement l'ordre du geste.
Le défaut était donc dans le rejeu, et pour le voir il fallait regarder non pas
le plan mais l'**encre** : en enveloppant `moveTo` et `lineTo` de la toile
pendant l'animation, le premier trait posé allait de x = 300 vers x = 320. Le
crayon partait bien du 0 et montait vers le 6, sous les yeux de l'élève qui
venait de faire l'inverse.

La cause tenait en une ligne de `planRegle` :

```js
sA = absc(cible.p1); sB = absc(cible.p2);
if (sB < sA) { const k = sA; sA = sB; sB = k; }
```

Le sens du geste était lu, puis jeté une ligne plus loin. Non par négligence :
tout l'escalier d'après — la pose de l'instrument, le chevauchement de trois
centimètres, l'avance du crayon qui ne recule pas — avait été écrit dans un seul
sens, et l'échange était le prix payé pour n'avoir à l'écrire qu'une fois.

Il n'y avait donc pas à choisir entre les deux. Tout se compte maintenant depuis
l'endroit où le crayon se pose : `r` va de 0 à L **le long du geste**, l'escalier
reste écrit une seule fois, et l'on ne revient en abscisse d'instrument qu'à la
dernière ligne. La règle, elle, se pose toujours par son origine : un geste à
rebours la lui fait reculer d'une portée. Vérifié sur un trait de 14 cm tiré du
14 vers le 0 — plus long que la règle, donc **trois poses** : le crayon ne quitte
l'instrument sur aucune des 101 images, et ne revient jamais sur ce qu'il a déjà
tracé.

**Mais une droite construite n'a pas de sens, elle a un axe.** En étendant la
correction aux droites, la sonde du glissement est tombée : 100 images à rebours
sur 101, pour la perpendiculaire. Elle pose sa règle en C **tournée d'un
demi-tour** — l'ordre de ses deux points est alors un résultat de calcul, pas un
geste, et le lire comme un geste renvoyait le crayon au bout de la règle. Le sens
n'est donc suivi que si l'animation garde la trace d'une vraie main. Et la sonde
du glissement comptait les reculs en abscisse d'instrument : un trait fait du 6
vers le 0 descend sans reculer d'un millimètre, c'est le geste qui dit où est
l'avant. Elle le compte maintenant dans le bon repère, et refuse de mesurer si le
plan ne dit pas le sens — sans lui, `(crayon − départ) × sens` vaut `NaN`, et
`NaN < x` est faux : la ligne serait passée au vert en n'ayant rien mesuré.

### Où est l'horloge ?

La question est la réponse. L'horloge de la séance précédente ne s'allumait que
par une phrase — « Affiche l'horloge » — pour ne pas ajouter un bouton à une
bande d'en-tête déjà longue de 1028 px pour 390 visibles au téléphone. Le
raisonnement était bon et la porte introuvable : **une porte qu'on ne trouve pas
n'est pas une porte.**

Elle a donc son icône, et pas un bouton de plus pour autant : c'est le **même**
qui porte le petit cadran quand l'heure est rangée et l'heure quand elle est
affichée, un clic passant de l'un à l'autre. L'en-tête ne grandit que de 33 px au
bureau et 34 au téléphone — la sonde des cibles au doigt refuse toute commande sous
32 px, et elle l'a dit à 30 —, et la classe `top-btn` la fait paraître dans « toutes
les commandes » — c'est par là qu'on la trouve quand la bande déborde. Mesuré :
aucune commande de l'en-tête n'est recouverte, l'heure affichée est l'heure
JUSTE, un second clic rend le cadran, et quatre secondes d'horloge n'écrivent
toujours que ce qu'elles doivent.

Deux sondes ont mordu au passage, et elles avaient raison toutes les deux.
`probe-cibles-doigt.js` refuse toute commande de moins de 32 px au téléphone :
mon icône en faisait **30 × 34**, et cela ne se voyait pas à l'œil. Elle fait
maintenant 34 px de côté. Et `probe-repere.js` compte les boutons de l'en-tête
pour qu'un bouton de plus soit une **décision** et non une dérive : il y en a
vingt-deux, le compte est mis à jour en disant pourquoi.

Enfin, c'est ma propre sonde de l'horloge qui mentait un peu : elle exigeait
ZÉRO écriture en quatre secondes. Juste neuf fois sur dix, faux la dixième —
celle où la minute change pendant la mesure, et où une écriture est exactement
ce qu'on demande à une horloge. Elle relève désormais la minute avant et après,
et exige ce que le temps écoulé justifie.

### La cible qui fuyait celui qui la vise

*« Quand la loupe est en route et au-dessus, je ne peux plus l'enlever ou la
décrocher. »*

La sonde de la loupe était verte sur toute la ligne, et le bouton était hors
d'atteinte à la main. Il faut dire pourquoi, parce que la leçon vaut pour toutes
les autres : `locator.click()` de Playwright **remesure la boîte de l'élément
juste avant de frapper**. Il le suit donc où qu'il aille. Une main, elle, vise
d'abord et avance ensuite. Toute la différence entre un test qui passe et un
logiciel qui marche tient dans ces deux ordres-là.

En visant d'abord, le défaut saute aux yeux. Le bouton de la loupe vit dans une
boîte flexible avec la bulle. Bulle rangée dans le coin, elle occupe la boîte et
pousse le bouton à **(1242, 525)** ; bulle partie suivre le curseur, elle quitte
le flux et le bouton retombe à **(1296, 698)**. Or elle part suivre le curseur
dès qu'on bouge la souris sur la feuille, et elle revient se ranger dès qu'on en
sort — c'est-à-dire **à l'instant précis où l'on tend la main vers le bouton**.
Il sautait de 173 px vers le haut sous le curseur qui arrivait ; le clic tombait
sur la feuille, et la loupe ne s'éteignait plus.

La correction tient en deux mots de style. `flex-direction: column-reverse`
mettait la bulle en bas et le bouton au-dessus — l'inverse de ce que disait son
propre commentaire, *« Bouton en bas, bulle au dessus »*, depuis toujours. En
`column`, la boîte grandit vers le haut depuis son coin et le bouton reste posé
sur ce coin quoi qu'il arrive. Et `align-items: flex-end` plutôt que `center` :
centré, le bouton se décalait encore de 54 px quand la bulle, large de 158,
prenait ou quittait sa place.

La sonde vise désormais à la souris nue, et compare les **centres** : le bouton
grossit de 10 % au survol, ce qui déplace son coin de 2,5 px sans qu'il ait bougé
d'un pouce. Éprouvée contre la version d'avant : six rouges, dont les deux qui
disent la phrase du professeur — « un clic à la main la décroche » et « un second
clic l'éteint ».

### Un nombre qui flottait

*« Je trouve que l'affichage des longueurs sur les segments est un peu éloigné
du segment. »*

Mesuré à l'encre, en comptant les pixels vides entre le trait et le bas du
nombre : **15 px au-dessus, 10 px en dessous**. Les deux côtés ne disaient donc
pas la même chose, et c'était le côté par défaut — celui qu'on voit — qui était
le plus loin. L'impression était juste, et chiffrable.

L'écart au-dessus passe de −15 à −11 : onze pixels de vide, autant qu'en
dessous. Pourquoi pas moins ? Parce qu'au milieu du segment, là même où le
nombre s'écrit, se trouve la **marque de codage** — le petit trait qui dit que
deux côtés sont égaux. Elle monte à 6 px du trait. À −11 il reste 5 px entre
elle et le bas du nombre ; à −9, il n'en resterait que 3, et le cache blanc du
nombre commencerait à lui ronger la pointe. Approcher sans toucher : c'est toute
la question, et c'est elle qui fixe la limite.

La sonde ne vérifie pas que l'écart vaut −11 — un réglage recopié dans une sonde
ne mesure rien, il répète le code. Elle tient ce qu'on voit : moins de 13 px de
vide, les deux côtés égaux à 2 px près, le trait jamais effacé par le cache
blanc, et la marque de codage aussi haute avec le nombre que sans lui.

Une figure déjà enregistrée garde l'écart qu'elle porte : c'est sa mise en page à
elle, et un lien de partage la restitue telle quelle. Le bouton « mesure
au-dessus » la ramène à la nouvelle.

### La gravure qui enflait dans une place qui ne bougeait pas

*« En mode projection, les chiffres des instruments de géométrie font de gros
pâtés, j'aimerais bien aussi pouvoir agrandir le rapporteur comme on peut le
faire avec la règle ou l'équerre. »*

Les deux phrases n'en font qu'une, et c'est tout l'intérêt de la remarque.

Le mode projection multiplie par 2,2 **toute** police et **toute** épaisseur
posée sur la toile. C'est juste pour la figure : un trait qu'on dessine, une
lettre qu'on écrit n'ont pas de voisins à toucher, et il faut les voir du fond
de la classe. C'est faux pour un instrument, dont la géométrie, elle, ne grossit
pas d'un pixel : la gravure enfle dans une place qui reste la même.

Mesuré sur ce qui est **vraiment peint** :

| | sans projection | en projection |
| --- | --- | --- |
| degrés du rapporteur | 11 px | **24,2 px** |
| recouvrement « 100 » / « 110 » | aucun | **13,6 px** |
| encre sur la ligne des graduations de la règle | 40 % | **80 %** |

Quatre-vingts pour cent d'encre, c'est la définition d'un pâté : les traits du
millimètre, larges de 3,3 px tous les 5 px, ne laissent plus que 1,7 px de blanc
et se rejoignent en une bande noire.

**Un piège, et il aurait suffi à rendre la sonde aveugle.** Le mode projection
remplace l'accesseur `font` du contexte, et son getter rend la valeur
**d'origine**, pas celle qui est posée sur la toile. Lire `ctx.font`, c'est lire
ce que le code a demandé, jamais ce qui est peint : une sonde qui s'y fierait
aurait vu « bold 11px » et conclu que tout allait bien. On passe par le
descripteur du prototype.

La correction est une règle, pas un réglage : **le corps de l'instrument garde
son épaisseur de projection** — un contour n'a personne à toucher, et il faut
bien le voir — **mais sa gravure est rendue à sa taille vraie**. Et pour lire les
chiffres de loin, on fait ce qu'on ferait avec un vrai instrument : on en prend
un plus grand.

D'où la seconde phrase, qui était la vraie demande. La règle s'allonge par son
bout, l'équerre par ses deux côtés ; le rapporteur n'avait aucune prise. Son
demi-disque est pourtant entièrement pris — le centre déplace, la couronne
tourne — mais la **semelle**, cette bande de 15 px sous le diamètre, ne servait à
rien : la zone y rendait `null`. Ses deux extrémités tombent exactement là où
l'on prendrait un vrai rapporteur pour l'étirer. On le tire de 180 à 320 px de
rayon, sa gravure suit (11 → 19,6 px), les degrés ne se marchent toujours pas
dessus parce que la place entre deux crans a grandi d'autant, et le rayon voyage
dans le lien de partage comme celui du compas.

### Un petit signe grossit tout entier, ou il se remplit

*« Peut-être que ça fait gros quand même, la projection — pas pour le rapporteur
mais pour le reste. »*

Le mode projection épaissit le **trait**, et rien d'autre. Sur une droite c'est
exactement ce qu'il faut : elle n'a pas de voisin à toucher, et il faut la voir
du fond de la salle. Sur un signe de six pixels, le trait mange le dessin.

Et la sonde du mode projection ne pouvait pas le voir : elle mesurait
l'**épaisseur**, et vérifiait même qu'elle augmentait. Ce qu'il fallait mesurer,
c'est la **forme** — la boîte du signe et son taux de remplissage. Une croix à
37 % d'encre est une croix ; à 59 %, c'est un carré.

| | sans projection | en projection |
| --- | --- | --- |
| croix d'un point | 14×14 | **16×16**, mais 72 px d'encre → 150 |
| carré de l'angle droit | 22 % plein | **53 %** |
| codage « ‖ » | deux barres | **une seule**, épaisse |
| deux arcs d'angle | deux bandes | **une seule** |

Les deux dernières lignes sont les pires, et un taux de remplissage ne les
aurait pas dites : un codage double devenu simple n'est pas un codage abîmé,
c'est un **autre codage**. Deux barres posées à ±2 px et tracées à 4,4 px
d'épaisseur se recouvrent ; deux arcs distants de 5 px aussi. La sonde compte
donc les **bandes d'encre** le long d'une traversée.

La correction est la même règle que pour les instruments, appliquée au dessin :
un signe se lit à sa forme, donc il est dessiné à l'échelle du mode projection —
trait **et** géométrie. La croix passe de 14×14 à 30×30 en gardant son taux
d'encre, le carré de l'angle droit de 17×17 à 38×38, les marques de codage
doublent d'écart en même temps que d'épaisseur.

Une exception, et elle est voulue : **l'arc d'angle garde son rayon**. Un codage
d'angle qui doublerait de taille irait se poser sur la figure. C'est son écart
qui grandit, juste assez pour que deux arcs restent deux.

Le signe est mesuré **seul** : la scène est rendue sans lui, puis avec, et seuls
les pixels qui ont changé comptent. Le trait qui le porte n'entre jamais dans le
calcul — sans cette précaution, c'est lui qu'on mesure.

### 2,2 était un chiffre écrit dans le code

*« On pourra pas gérer le coefficient de multiplication avec un slide par un
appui long sur le projecteur ? Ton avis »*

Mon avis, mesuré avant de le donner : oui, et jusqu'à **3,5**, pas davantage.

Le coefficient 2,2 n'était pas une vérité, c'était une valeur écrite une fois. Un
grand téléviseur au fond d'une petite salle et un vidéoprojecteur fatigué au fond
d'une grande n'ont pas les mêmes besoins. Et l'appui long **est déjà la grammaire
du logiciel** : la main, le segment, le croquis et le stylo ouvrent tous leurs
options par ce geste. Même geste, même sens, et aucun bouton de plus.

**Pourquoi 3,5.** Ce n'est pas le recouvrement des lettres qui casse en premier —
l'écart d'une lettre à son point suit le coefficient, donc les lettres s'écartent
en grossissant et s'évitent. Ce qui casse, c'est l'**attache** :

| coefficient | lettre à … de son point | lettres égarées |
| --- | --- | --- |
| 1 | 17 px | aucune |
| 2,2 | 37 px | aucune |
| 3,5 | 60 px | aucune |
| **4** | 68 px | **3 sur 15** |

« Égarée » veut dire : posée plus près d'un **autre** point que du sien. Elle ne
désigne plus rien. Mesuré sur un triangle avec cercle inscrit, hauteurs et
médianes — une figure comme on en fait vraiment. La borne est tenue dans le code,
au seul endroit où le nombre entre dans le logiciel : une borne qu'on peut
dépasser n'est pas une borne.

**Un piège, trouvé en mesurant.** Un appui long finit par un lâcher, et un lâcher
est un clic. Sur les outils de la barre, le clic qui suit ne fait que
resélectionner l'outil déjà choisi : il ne se voit pas. Sur le projecteur il
**bascule** — on maintenait le bouton, le panneau s'ouvrait en allumant la
projection pour qu'on voie ce qu'on règle, et le doigt qu'on lève l'éteignait
aussitôt. Le clic qui suit l'ouverture est donc avalé.

**Et une réserve que je me suis faite à moi-même** : l'appui long existe partout
dans la barre d'outils, **nulle part dans l'en-tête**. Celui-ci est le premier,
donc introuvable sans son infobulle — exactement le problème de l'horloge, deux
jours plus tôt. Le réglage vit donc aussi dans l'aide, onglet Général, avec la
mesure qui justifie sa borne. Une porte qu'on ne trouve pas n'est pas une porte ;
une seule porte, c'est déjà une de trop peu.

### Une réponse exacte, et à côté de la question

Deux phrases d'un énoncé réel, et deux refus qui disaient vrai sans rien dire
d'utile. C'est une faute plus sournoise que le mensonge : le logiciel ne prétend
pas avoir fait ce qu'il n'a pas fait — il répond juste à une **autre question**
que celle posée.

**1. Le côté écrit deux fois.**

> Trace un triangle RST tel que ST = 7,5 cm, RT = 5 cm et RT = 3,5 cm

RT est écrit deux fois ; c'est [RS] qu'on voulait écrire la seconde fois. La
seconde valeur écrasait la première **sans un mot**, il ne restait plus que deux
côtés, et la réponse était : *« Avec deux longueurs, il me faut un angle — celui
entre elles, ou celui qui fait face à l'une d'elles. »* Tout est vrai dans cette
phrase, et elle envoie chercher un angle au lieu de la faute de frappe.

Le logiciel garde maintenant trace du doublon, et c'est lui qu'il raconte :
*« Vous donnez deux fois [RT] : 5 cm, puis 3,5 cm. Et [RS] n'est pas donné — est-ce
lui que vous vouliez nommer ? »* Le côté est répété **dans l'ordre où il a été
écrit** : on relit sa propre phrase, pas une notation qui lui ressemble. Répéter
la même longueur ne gêne personne ; se contredire est une faute.

**2. Le milieu est donné, c'est un bout qui manque.**

> Placer le point V tel que T soit le milieu de [UV]

Réponse : *« Je ne connais pas V. »* Exact — et V est précisément le point qu'on
demande de **placer**. C'est le défaut rapporté par un professeur sur les réseaux
(« il ne connaît pas le point A ») : la phrase est lue comme un état de la figure
au lieu d'un ordre. Toutes les autres tournures de ce lecteur posent le milieu à
partir de ses deux bouts ; celle-ci fait l'inverse, et c'est la **symétrie
centrale**.

V est donc construit comme une relation, pas comme une position : on tire U de
120 px, et T reste le milieu de [UV] — écart mesuré **0,00 px**. Un point juste
une fois est un point faux dès le premier glissement.

**3. Et une troisième, que la sonde a trouvée toute seule.** En vérifiant que je
n'avais pas cassé les tournures voisines, *« Place les milieux de chaque côté »*
répondait *« De quoi ? Écrivez "Place le milieu I de [AB]" »* — en renvoyant à la
tournure qu'on venait précisément de ne pas vouloir écrire. Elle tombait dans le
lecteur des milieux nommés, qui cherche des crochets. Le singulier distributif
est la façon ordinaire de dire « tous » en français ; il dit la même chose que
« des côtés ». Vérifié : le défaut existait déjà avant mes corrections — ce
n'était pas une régression, c'était un trou.

Catalogue régénéré : **231 phrases**, aucune en échec.

### Deux demi-tours valent un tour complet

*« Quand je trace un segment [AB] en commençant par la droite et avec le B à
gauche et que je demande d'afficher la mesure en haut, ça s'affiche en bas — et
d'ailleurs c'est collé. Quand je dessine de gauche à droite tout va bien. »*

Une seule ligne causait les deux symptômes, et la raison est jolie.

Un trait tiré vers la gauche écrirait son nombre à l'envers. On retourne donc le
repère d'un demi-tour pour qu'il se lise. Seulement ce demi-tour **change déjà le
côté** — l'axe des y tourne avec lui — et l'écart était retourné une **seconde**
fois par-dessus, pour « compenser ». Deux retournements : le nombre revenait d'où
il était parti, c'est-à-dire du mauvais côté.

Mesuré, même segment, même bouton « Dessus » :

| sens du tracé | où l'encre tombe |
| --- | --- |
| de gauche à droite | −21 à −12 px (au-dessus) |
| de droite à gauche | **+2 à +10 px** (en dessous) |

Et « collé » est le mot juste, pas une impression. Le nombre est posé sur sa
**ligne de base** : −11 au-dessus et +20 en dessous laissent le même blanc, parce
que les chiffres montent au-dessus de la base et ne descendent pas sous elle. Un
écart prévu pour le haut, appliqué en bas, pose donc le nombre à **1 px** du
trait.

Trois endroits corrigés ensemble — le dessin, la boîte que le double-clic vise,
et l'export SVG. Les séparer aurait donné un nombre qu'on modifie ailleurs qu'où
on le lit, ou un écran et un PDF qui ne montrent pas la même figure.

La sonde compare les deux dessins **pixel à pixel** : un nombre à l'envers ne
donnerait pas la même image, et aucune mesure de position ne l'aurait dit.

### Un geste qui n'existait pour personne

*« Quand on fait un undo, les traits que j'avais mis cachés réapparaissent. »*

Deux causes, et il fallait les deux — corriger une seule n'aurait rien changé.

**Cacher ne passait pas par `saveState`.** Mesuré : l'historique restait à **un
seul état** après avoir caché un côté. Le geste n'existait tout simplement pas
pour l'historique ; le Ctrl+Z suivant sautait par-dessus et revenait à l'état
d'avant — celui où le trait était visible.

**Et « hidden » n'était écrit nulle part dans l'état enregistré.** Même en
enregistrant le geste, revenir à un état, quel qu'il soit, aurait tout rendu
visible. Le défaut était donc plus large que le rapport : relevé sur les trois
allers-retours, un trait caché reparaissait au Ctrl+Z, **dans le lien de
partage** et **dans le fichier enregistré**. Une figure préparée le dimanche, avec
ses traits d'aide rangés, rouvrait le lundi avec tout en vue.

Les trois sont réparés ensemble : l'état enregistré porte le drapeau — et comme
l'historique et le fichier passent tous deux par là, les deux sont servis d'un
coup — et le lien compact gagne un bloc `¦CACHES:` qui porte le **rang des lignes
émises**, pas celui des objets : un objet sans type n'écrit pas de ligne, et
c'est sur les lignes que la relecture compte. Un lien d'avant n'a pas ce bloc :
il se relit exactement comme avant.

**Deux fois, la sonde a failli ne rien mesurer.** D'abord parce que le drapeau
ne prouve rien : ce qui compte, c'est qu'il n'y ait pas d'encre à l'endroit du
trait, et c'est cela qu'elle compte. Ensuite parce que `deserialize` **rend** la
liste des objets, il ne la pose pas : ma première mesure l'appelait sans prendre
son résultat, laissait une feuille vide, et concluait « aucun objet caché » —
vrai, et vide de sens. Elle relit maintenant comme le fait l'ouverture d'un
fichier, et exige de retrouver les trois segments avant de conclure sur l'un
d'eux.

### L'unité choisie reste choisie

*« Quand on met l'unité cm avec le clic droit, ce serait cool que si j'utilise
encore le menu contextuel pour mettre la longueur sur un segment, la même unité
d'avant s'affiche. »*

Mesuré : on met « cm » sur [AB], il écrit **10 cm** ; on affiche la longueur de
[CD] juste après, il écrit **10.0**. Chaque segment repartait de rien, et il
fallait refaire le tour des unités — mm, cm, dm, m — à chaque trait d'une figure
qui en compte douze. Choisir une unité, c'est choisir une façon d'écrire, pas
décorer un segment.

Le logiciel retient donc le dernier tour d'unité, et le pose sur la longueur
suivante. **Trois règles l'encadrent, et elles comptent autant que la mémoire :**

- on ne pose l'unité retenue **que si la longueur vient de paraître** — rappuyer
  sur « Dessus » ne doit pas ajouter une unité à un nombre qui n'en avait pas ;
- on ne touche **jamais** à un segment qui porte déjà la sienne ;
- le souvenir **ne vit que le temps de la séance** : rouvrir une figure partagée
  ne doit pas lui coller une unité que son auteur n'a jamais écrite.

La sonde ne lit pas le champ `lengthUnit` : elle espionne `fillText` et lit le
**texte vraiment écrit sur la toile**. C'est lui qu'on voit, et c'est lui qui a
menti.

Et elle dit ce qu'elle vaut. Sur ses huit lignes, **une seule** distingue l'avant
de l'après — celle de la demande. Les autres sont des gardes : elles passaient
déjà, et leur travail est d'empêcher que la mémoire, une fois là, ne déborde sur
ce qu'elle n'a pas à toucher. Une ligne en particulier — « revenir à *aucune* se
transmet aussi » — donne le même `null` dans les deux versions, pour deux raisons
opposées ; la sonde le dit en toutes lettres plutôt que de laisser croire qu'elle
prouve quelque chose.

### La date tient dans la largeur de l'heure, et pas autrement

*« Pour l'horloge rajoute la possibilité d'avoir la date (en dessous), fais-le en
cycle. On conserve le design et la longueur. »*

Trois états sous un seul bouton : le cadran, l'heure, l'heure et la date — puis
l'on range. C'est le cycle de la loupe, qui en a déjà trois : on ne lit pas une
infobulle en plein cours, on appuie jusqu'à voir ce qu'on veut.

**« On conserve la longueur » est une contrainte, pas un goût** — et c'est elle
qui a décidé de la forme de la date. Mesuré dans la police du bouton : l'heure
« 09:11 » occupe 45 px pour 50 px de place utile.

| ce qu'on pourrait écrire dessous | largeur |
| --- | --- |
| `09/11/26` en 10 px | **48 px** — tient |
| `9 nov.` en 11 px | 40 px — tient, mais sans le jour ni l'année |
| `lun 9/11` en 10 px | 48 px — tient le 9, plus le 19 |
| `lun 09/11` en 10 px | 54 px — déborde |

Le jour de la semaine est ce qu'on écrirait au tableau, et c'est précisément ce
qui ne passe pas : `lun 09/11` demande 54 px, et le réduire à 9 px l'aurait rendu
illisible pour gagner quatre pixels. `09/11/26` tient — et tient **toujours** :
la police est à chasse fixe et la date fait huit signes quel que soit le jour.
Relevé après coup : 64 px de large avec l'heure, 64 px avec la date, 34 px de
haut dans les deux cas. La bande d'en-tête ne bouge pas d'un pixel.

Deux détails qui n'en sont pas. Le réglage retenu compte maintenant jusqu'à
trois, mais les versions d'avant écrivaient « oui » : un réglage « oui » rouvre
donc sur l'heure seule plutôt que de se perdre, et la sonde l'exige. Et la date
se lit comme l'heure — relevée avant et après la lecture — parce qu'une séance
qui traverse minuit n'est pas une raison de déclarer l'horloge fausse.

### Deux drapeaux pour une même chose

*« Dans la lecture ça n'enregistre pas non plus quand on passe de visible à
invisible. »*

Le « non plus » était juste, et plus littéralement que je ne l'avais vu. Le
logiciel a **deux façons de faire disparaître un objet** : `hidden`, posé par le
« masquer » du menu contextuel — réparé la semaine dernière — et `visible`, posé
par **l'œil de la liste des objets**, celle qu'ouvre le tiroir de la barre de
lecture. Le second portait exactement les deux mêmes défauts :

- l'œil ne passait pas par `saveState` : mesuré, l'historique restait à **un seul
  état** après l'avoir fermé ;
- et `visible` n'était écrit **que pour les points**. Un point invisible
  survivait donc au Ctrl+Z et au lien ; un segment, non. La médiatrice gardait
  ses deux points d'appui cachés, et l'on perdait le trait qu'on venait de
  masquer — deux comportements opposés pour le même geste, sur la même figure.

Même correction que pour `hidden` : l'œil enregistre, l'état porte le drapeau
pour **tous** les genres d'objets, et le lien compact gagne un bloc `¦INVIS:`
jumeau de `¦CACHES:`. Un lien d'avant n'a ni l'un ni l'autre : il se relit comme
avant, et la sonde l'exige pour les deux.

**Deux précautions, dans la sonde, qui ont changé le résultat.** Elle **clique
sur l'œil** au lieu d'écrire `visible = false` : écrire le champ à la main
contourne précisément le `saveState` qu'on veut mesurer — ma première mesure
faisait cela, et donnait « rien n'a changé » après la correction. Et elle ouvre
le panneau avant de chercher la ligne, parce que la liste ne se remplit que
lorsqu'il est ouvert : sur un panneau fermé, elle cherchait un œil dans une liste
vide, ne cliquait rien, et le disait vert.

---

### Le rapporteur annonçait 59 et traçait 58,6

*« Comment améliorer le rapporteur et le tracé et le blocage une idée ? »*

La question était ouverte, alors j'ai mesuré au lieu de répondre. Trois choses
sont sorties, et aucune ne se voyait en lisant le code.

**1. Le logiciel écrivait un nombre et en traçait un autre.** Rapporteur bloqué
sur un sommet, on tire la demi-droite : l'écran annonce « 121° / 59° » pendant
tout le geste, on lâche, et l'angle de l'objet créé mesure **58,6°**. Un demi-
degré. C'est exactement l'erreur qu'on passe une année à apprendre à l'élève à
ne pas faire — lire 59 et tracer autre chose — et le logiciel la commettait en
lui affichant le contraire. L'affichage arrondissait pour être lisible ; le tracé
gardait la direction de la souris au radian près. Les deux pris séparément
avaient l'air justes.

Et un second défaut doublait le premier : l'extrémité de la demi-droite était
**capturée par tout point passant à moins de 10 px**. La demi-droite visait alors
ce point au lieu de la graduation lue. Viser un point, c'est le travail de
l'outil demi-droite ; le rapporteur, lui, fait un angle d'une mesure donnée.

La direction se cale donc sur le **degré entier lu depuis le zéro du
rapporteur** — pas depuis l'horizontale, sans quoi le nombre dépendrait de
l'inclinaison de l'instrument — et le fantôme et le trait définitif passent tous
les deux par là. Le second point se pose sur ce degré, à la distance où l'on a
tiré.

**2. Le centre s'aimantait au sommet, mais le zéro restait où il était.** Lâché à
9 px de O, le centre tombait à **0,00 px** : cela marchait déjà. Mais la
graduation 0 était relevée à 0° alors que le côté [OA] était à **−20°**. Il
fallait donc coucher le zéro sur le côté à l'œil, en faisant tourner
l'instrument — c'est-à-dire rater la mesure avant d'avoir commencé à tracer.

Maintenant, posé sur un sommet, le rapporteur **couche son zéro sur un côté qui
part de ce sommet**, celui qui demande la plus petite rotation : celui vers
lequel on allait de toute façon. Un segment compte par ses deux bouts — [OA] vu
de O pointe vers A — une demi-droite seulement par son origine, puisqu'elle ne
part pas de son bout.

**3. Le cadenas était un préalable invisible.** La zone « tracer » n'existe que
rapporteur bloqué. Sans l'avoir armé, tirer depuis le centre déplaçait
l'instrument : on croyait tracer un angle, on promenait le rapporteur. Quatre
gestes pour un angle, dont un qu'aucun élève ne pouvait deviner.

*« Il faudrait un peu que le cadenas soit automatique, qu'en penses-tu ? »* —
oui, et pas comme un mode de plus : **comme une conséquence**. On lâche
l'instrument sur un sommet, il s'y pose, son zéro se couche, et il se bloque. Le
cadenas reste à sa place pour le libérer d'un clic, et il montre l'état : sans
cela on aurait un instrument qui refuse de bouger sans dire pourquoi.

**La pose ne dépend plus de l'aimant.** C'était lui qui amenait le centre pile
sur le point, et il se coupe d'un bouton. Poser un rapporteur sur un sommet est
le fait de l'instrument, non d'un réglage : il cherche donc lui-même le sommet le
**plus proche** dans un rayon de 12 px — le plus proche, et non le premier venu
dans la liste des objets — et s'y installe.

**Ce que la sonde a dû apprendre à faire.** Elle ne regarde pas le trait fantôme :
elle **lit le nombre écrit à l'écran** pendant le geste, puis mesure l'angle de
l'objet créé, et exige que ce soit le même. Deux fois elle a failli ne rien
prouver. En comparant l'annonce à l'**arrondi** du tracé, elle refaisait
elle-même la correction qu'on venait d'écrire : verte sur la version fautive, où
58,6 arrondi donne bien 59. Puis, en ne lisant que la première occurrence de
« ° », elle manquait la seconde lecture — les deux graduations tiennent dans
**une seule chaîne**, « 121° / 59° » — et criait au défaut sur un logiciel juste.

Elle refait enfin tout le geste **aimant éteint**, et elle tient le symétrique de
tout le reste : **lâché dans le vide, l'instrument reste libre.** Un aimant qui
prend toujours ne se distingue pas d'un instrument coincé. Éprouvée contre la
version d'avant : **9 rouges**.

> **TOUT CECI A ÉTÉ RETIRÉ LE MÊME JOUR, À LA DEMANDE DE L'UTILISATEUR.**
> *« Enlève le blocage automatique du rapporteur, il se place dans le mauvais
> sens, enlève ces petits changements sur le rapporteur, ça ne me va pas du
> tout. »* Puis : *« ce que tu as fait aujourd'hui pour le rapporteur, il faut
> l'annuler. »*
>
> Les trois changements sont défaits — le degré entier, le second point posé sur
> le rayon, et la pose automatique avec son cadenas — et la sonde qui les
> gardait est supprimée. Le rapporteur se déplace, se bloque et trace comme
> avant.
>
> **Ce que je n'avais pas mesuré, et qui décide de tout : le sens.** Mes mesures
> portaient sur un seul cas — un sommet O, un côté [OA] à −20° — et dans ce
> cas-là coucher le zéro sur le côté le plus proche tombait bien. Un rapporteur
> ne se pose pas « sur un côté » : il se pose sur un côté **et d'un côté**, et
> c'est l'élève qui choisit lequel, selon l'angle qu'il veut lire. En décidant
> pour lui — par la plus petite rotation, ce qui n'est pas un critère de
> géométrie mais un critère de paresse de calcul — l'instrument se retournait
> une fois sur deux. J'avais mesuré la pose, pas le SENS de la pose ; une mesure
> juste sur un seul cas n'est pas une mesure.
>
> Le reste de la leçon tient, et c'est pour cela que l'entrée reste ici :
> l'écart entre le nombre annoncé et le nombre tracé était réel, mesuré à 0,4°,
> et il n'est pas corrigé. Il le sera autrement — sans décider à la place de
> celui qui tient l'instrument, et en mesurant les deux sens.

---

### Le centre qu'on calcule, et le centre qu'on construit

*« Normalement tu ne dois pas les perdre si tu construis l'orthocentre avec les
perpendiculaires, car les points d'intersection suivent les mouvements. »*

C'était exact, et le logiciel ne s'en servait pas. Tout le mécanisme existait :
`Point.update` recalcule n'importe quel point dont les **deux parents sont des
objets** — c'est le croisement — et `getIntersections` croise les
perpendiculaires comme les segments. Le bâtisseur de centres, lui, finissait sur
un `new Point(o.x, o.y, nom)` **sans parents**. Il posait une coordonnée là où il
fallait une relation, puis répondait « au croisement des hauteurs ».

**Ce que cela coûtait, mesuré, le sommet A tiré de 150 px à la souris :**

| ce qui était promis | ce qu'on mesurait après le geste |
|---|---|
| l'orthocentre, au croisement des trois hauteurs | à 155,89 / 43,95 / 129,31 px des trois hauteurs |
| le centre de gravité, sur les trois médianes | à 52,14 / 10,76 / 35,81 px |
| le centre du cercle circonscrit, à égale distance des sommets | 278,59 / 285,72 / 285,72 px |
| le centre du cercle inscrit, à égale distance des côtés | 72,18 / 127,71 / 221,13 px |
| le cercle circonscrit, passant par les trois sommets | un sommet à 7,13 px du cercle |
| le cercle inscrit, tangent aux trois côtés | débordant de −55,53 à +93,41 px |
| le cercle des neuf points | **un** des neuf points dessus |

**Une seule famille de droites ne suivait pas, et il fallait la réparer
d'abord : les bissectrices.** Les hauteurs, les médiatrices et les médianes
suivaient déjà parfaitement (0 px) — une perpendiculaire se recalcule, un milieu
aussi. La bissectrice, elle, partait vers un bout **calculé une fois pour
toutes** : le sommet suivait la main, le bout restait planté, et la demi-droite
ne partageait plus l'angle en deux. Mesuré, 40,65° / 17,10° / 16,16° d'écart
après le geste. Son bout porte maintenant une relation, comme le pied d'une
hauteur.

**Les centres naissent donc d'un croisement.** En mode détaillé, les trois
droites sont tracées et le point prend deux des siennes : c'est la construction
du manuel, et c'est elle qui montre pourquoi les trois concourent. Sinon on
construit deux droites **invisibles** : la figure reste celle qu'on a demandée —
mesuré, poser l'orthocentre n'ajoute que **137 pixels d'encre**, un point et sa
lettre — mais le point est tenu par la géométrie et non par une coordonnée.

**Trois leçons de sonde, dans la même journée.**

D'abord, elle doit mesurer la **propriété**, pas la position. Comparer un point à
une cible calculée comme le logiciel la calcule, c'est se demander si deux
copies du même calcul sont d'accord. « À égale distance des trois sommets » ne
tombe pas juste par hasard.

Ensuite, elle s'est trompée de droite. Ma distance à la hauteur était un produit
en croix — qui mesure la distance à la **parallèle** au côté passant par le
sommet. Elle a crié au défaut (219, 310, 318 px) sur un orthocentre pile au
croisement des trois hauteurs, et elle m'a fait écrire de faux chiffres sur la
version d'avant avant que je ne m'en aperçoive. Une sonde qui se trompe de droite
accuse le juste.

Enfin, deux de ses mesures **passaient au vert sur la version fautive** : les
trois centres de la droite d'Euler étaient alignés et OH valait bien 3 × OG. Pour
la pire des raisons — les trois points ne bougeaient pas du tout. Une figure
gelée reste cohérente avec elle-même ; elle a seulement cessé d'être celle du
triangle. On exige donc de chacun des trois qu'il soit **encore** le centre qu'il
prétend être.

### Et par le lien de partage, les hauteurs changeaient de côté

En vérifiant que la nouvelle relation survivait au partage, l'orthocentre est
revenu à 164 px d'une de ses hauteurs. Ce n'était pas la relation : c'était le
lien, et le défaut l'attendait depuis longtemps.

Une hauteur s'appuie sur une droite de référence **sans identité** — un couple de
points, pas un objet de la feuille. Le lien compact l'écrit donc par les deux
rangs de ces points, et un commentaire affirmait les avoir mis « en fin de
ligne ». Ils étaient en 7 et 8, c'est-à-dire **dans les cases de `nomT` et
`nomD`** : la position du nom le long de la droite et son écart, que le lecteur
réclame à ces places et que la table des défauts documente (7 : 1, 8 : 14). Le
résolveur relisait donc `nomDroite` et le premier rang.

Mesuré : les trois hauteurs d'un triangle partagées par lien revenaient
**« A⊥(AB) », « B⊥(AC) », « C⊥(AA) »** au lieu de « A⊥(BC) », « B⊥(CA) »,
« C⊥(AB) ». La première faisait **164°** avec [BC] au lieu de 90° ; la troisième
était perpendiculaire à une droite réduite à un point. Et le rognage de queue de
ligne menaçait en plus d'avaler un rang valant 1 ou 14 — précisément les défauts
de ces deux cases.

Les deux rangs sont passés en 9 et 10, derrière les champs que le lecteur
attend. **Les liens de l'entre-deux sont repêchés** : si les cases 9 et 10 sont
absentes et que 7 et 8 désignent vraiment deux objets de la figure, on les lit
comme des rangs — un `nomT` est un rapport, pas un rang. Sans ce repêchage,
corriger le format aurait fait disparaître les perpendiculaires des liens déjà
partagés. La sonde garde un de ces liens **en dur** et exige qu'il s'ouvre.

Là encore, mesurer l'angle droit ne suffisait pas : une perpendiculaire relue
avec la mauvaise référence fait quand même 90° **avec cette référence**, et deux
des trois passaient au vert. La sonde exige le bon côté — la hauteur issue de A
perpendiculaire à (BC), et pas à autre chose.

---

### L'unité choisie survit à la séance

*« Oui, garde l'unité de longueur. »*

Le souvenir existait déjà, mais il mourait avec la page : on réglait « cm » une
fois, et au rechargement suivant — ou le lendemain — il fallait refaire le tour
mm/cm/dm/m sur le premier segment de la figure. Une façon d'écrire les longueurs
est un réglage de la classe, pas une décoration de séance. Il se range donc dans
le navigateur, comme l'horloge.

**Ce qui est intéressant, c'est ce que j'avais écrit pour défendre l'oubli.** Le
commentaire disait : *« le souvenir ne vit que le temps de la séance : rouvrir une
figure partagée ne doit pas lui coller une unité que son auteur n'a pas
écrite »*, et une sonde l'exigeait. Or cette garantie ne venait pas de l'oubli.
Elle vient des deux autres règles, qui n'ont pas changé : on ne pose l'unité
retenue QUE si la longueur vient de paraître, et JAMAIS sur un segment qui porte
déjà la sienne. Oublier en plus ne protégeait personne — cela faisait seulement
retravailler l'utilisateur à chaque ouverture. Une précaution qui ne protège de
rien est un défaut comme un autre.

**Et la sonde qui gardait cette règle se trompait de mesure.** Elle rechargeait
la page après un *tour complet* des unités — qui ramène précisément à
« aucune » — puis vérifiait qu'aucune unité n'était héritée. Elle aurait vu
« rien » même d'un logiciel qui se souvient parfaitement : elle mesurait un null
qui venait du choix, pas de l'oubli. Elle choisit maintenant « cm » pour de bon
avant de recharger, et exige que le premier segment de la séance suivante
l'écrive.

**Une garde pour finir.** Le champ `gm_unite` est écrit dans le navigateur de
l'utilisateur, pas par nous : il peut contenir n'importe quoi. La valeur relue
est donc vérifiée contre la liste des unités, et la sonde y met « parsec » pour
voir — une unité qu'on ne sait pas lire doit laisser le logiciel sans
préférence, et non poser une unité inventée sur la figure.

---

### La limite du compas, c'était le bord du canevas

*« Je l'utilise au quotidien en classe ; et j'ai eu quelques bugs de textes qui
disparaissent quand je me déplace dans la page ; des traits de compas qui ne
veulent pas se faire car ils atteignent une sorte de limite et l'enregistrement
des séances n'est pas toujours évident. »* — une professeure, qui a conseillé le
logiciel à une collègue laquelle a eu les mêmes ennuis.

Trois plaintes. J'en ai reproduit une, et elle en cachait une plus large.

**Le compas.** `pointermove` était écouté **sur le canevas seul** — alors que
`pointerup`, lui, l'était sur la fenêtre. Tout geste cessait donc d'avancer dès
que le pointeur passait sur la barre du haut, sur un panneau flottant, ou sortait
de la fenêtre. Le compas est l'instrument qui le paie le plus cher : sa mine
décrit un cercle, et un cercle de 8 cm de rayon ne tient pas dans la hauteur
visible d'une feuille projetée.

Mesuré, un tour complet tenté à la main :

| écartement | la mine sort du canevas à | arc obtenu |
|---|---|---|
| 4 cm | jamais | 360° |
| 8 cm | 88° | 360° |
| 14 cm | 4° | **rien du tout** |
| 18 cm | 4° | **24°** pour 170° tournés |

La ligne à 8 cm explique pourquoi le défaut paraissait capricieux : un saut
d'angle de moins d'un demi-tour **se rattrape** à la rentrée du pointeur, si bien
que le cercle se referme quand même. Selon l'écartement et la place du centre, le
même geste marchait ou ne marchait pas, sans raison visible.

La capture du pointeur règle cela d'une ligne, et pour **tous** les gestes à la
fois — le compas, le stylo, la règle, un point qu'on déplace. C'est d'ailleurs ce
que faisaient déjà, chacun pour soi, le cadran du nom d'un point, la poignée des
fenêtres flottantes et le menu circulaire : trois endroits qui avaient rencontré
le problème et l'avaient réglé localement, sans que personne ne remonte à la
cause commune.

**Et la correction a ouvert un piège, qu'il a fallu refermer.** Rien ne bornait
l'écartement du compas. Le geste se suivant désormais hors de la fenêtre, une
seule traction donnait **50,4 cm de rayon**, molette d'ouverture et mine à 1 500
px hors de l'écran : un instrument qu'on ne pouvait plus ni refermer ni employer.
L'écartement s'arrête donc là où la molette sortirait de ce qu'on voit, dans la
direction où l'on tire — un vrai compas ne s'ouvre jamais plus loin que le bras
qui l'ouvre. Plafonner à 20 cm n'aurait pas suffi : à 20 cm, compas posé à gauche
de la feuille, la molette tombait encore 39 px au-delà du bord.

**J'ai mis un plancher qui n'avait rien à faire là.** En posant la borne du haut,
j'ai ajouté un minimum de 15 px « pour empêcher l'écartement nul ». La suite l'a
rattrapé en une sonde : il en existe une qui ouvre exprès le compas à **9 px**,
pour vérifier qu'un segment de 6 px ne lui vole pas sa petite ouverture. Un
écartement minuscule est le choix de celui qui tient l'instrument ; personne ne
s'en était plaint, et je n'avais rien à y changer.

**Deux mesures de la sonde se trompaient de grandeur.** Elle comptait d'abord les
points du tracé au stylo pour y chercher un trou : or le stylo **simplifie** son
tracé, deux segments droits se rangent en quatre points, et le « trou de 290 px »
qu'elle dénonçait n'était que la droite entre deux sommets. Ce qui se mesure,
c'est jusqu'**où** l'encre est montée — au-dessus du bord de la feuille, ou
arrêtée dessus. Et elle mesurait la fermeture du compas **à la suite** du geste
d'ouverture, en partant d'une molette que ce geste venait de déplacer : elle
mesurait un enchaînement, pas une fermeture.

**Les deux autres plaintes, je ne les ai pas reproduites, et je le dis plutôt que
de corriger au hasard.** Les textes : quatre textes posés sur la feuille, la
feuille déplacée de 2 400 px à la molette — les quatre s'écrivent encore ; un
texte tapé pendant que la feuille bouge se pose quand même, à l'endroit cliqué.
Le dessin d'un texte ne dépend d'ailleurs d'aucune donnée de la fenêtre. Il reste
des pistes — le mode « page » d'un document importé, un texte en cours de frappe
qu'un clic ailleurs valide — mais aucune n'est mesurée, et une correction non
mesurée dans ce fichier est une régression qui s'ignore.

---

### Le compas rejoué à l'envers

*« Quand je rejoue une animation, le compas ne va pas dans le sens où j'ai tracé
initialement. »*

Le défaut était écrit dans le code, en toutes lettres, par moi, avec sa raison :

> *Le rejeu redessine l'encre telle qu'elle est : un seul balayage d'une borne à
> l'autre, dans le sens croissant.*

Il y a quelques semaines, l'encre du compas s'effaçait quand on revenait sur ses
pas : l'arc suivait la position courante de la mine et se rétractait. La
correction fut de ne garder que les deux **bornes** de la rotation — la plus
petite et la plus grande —, si bien que repasser sur son trait ne l'enlève plus.
C'était juste. Mais deux bornes rangées de la plus petite à la plus grande ne
disent plus **de quel bout la main est partie**, et l'animation recevait ces
bornes dans cet ordre-là.

Mesuré, un arc tracé de 0° vers −88° : arc gardé « −88° → 0° », animation
« −88° → 0° ». À mi-rejeu la mine était bien à −44° — tout avait l'air normal —
mais l'encre se remplissait de −88° **vers** 0° : le trait naissait au bout où le
geste s'était terminé. Une correction qui jette une information en passant, et le
commentaire qui l'annonce sans voir ce qu'il annonce.

On note donc le signe du **premier** mouvement de la mine. Revenir sur ses pas
ensuite ne change pas le bout d'où l'on est parti : l'encre couvre tout ce que la
mine a visité, et le rejeu part d'où la main est partie. L'arc lui-même ne change
pas d'un iota — ses deux bornes rangées décrivent exactement la même encre —, et
la sonde l'exige, sans quoi on aurait réparé le rejeu en déplaçant le trait.

**Et un second défaut se cachait derrière le premier.** Le dessin du rejeu passait
à `ctx.arc` le drapeau de l'arc rangé, toujours horaire. Or
`ctx.arc(…, 0, −0,77, false)` ne dessine pas 44° : il part de 0 et va **en avant**
jusqu'à −0,77, soit **316°** — l'arc complémentaire. Corriger le sens de
l'animation sans corriger ce drapeau aurait donc donné un rejeu qui *vide* le
grand arc au lieu de remplir le petit : un défaut plus spectaculaire que celui
qu'on venait de réparer. Les deux moitiés étaient nécessaires.

**Un chiffre mesuré plutôt qu'affirmé.** J'avais écrit « 316° avant la
correction » dans le détail de la sonde. C'était faux : sur la version d'avant,
cette ligne-là passait au vert — 44° dessinés, depuis le mauvais bout. Les 316°
n'apparaissent que si l'on corrige le sens **sans** le drapeau. Je l'ai vérifié
en remettant ce seul drapeau, et la sonde dit maintenant ce qu'elle mesure. Une
sonde qui annonce un chiffre qu'elle n'a pas relevé est du même ordre que le
logiciel qui annonce 59 et trace 58,6.

---

### La droite qui se rejouait à l'envers le lendemain

Troisième dossier de la liste des restes, et celui qui touche directement
quelqu'un qui **enregistre ses séances pour les rejouer en classe**.

Un segment tracé à la main garde son sens pour toujours : ce sens est porté par
l'**ordre de ses deux points**, et tous les chemins d'enregistrement gardent cet
ordre. Une droite, non. Elle n'a pas deux bouts, elle a un axe — et c'est un
drapeau, posé sur l'animation, qui dit « ceci vient d'une vraie main, suis sa
direction ». Ce drapeau n'était écrit **nulle part** : ni dans le fichier `.json`,
ni dans le lien compact.

Mesuré, une droite tracée du 6 cm vers le 0 :

| | avant | après |
|---|---|---|
| à chaud | 600 → 400 (juste) | 600 → 400 |
| après le fichier `.json` | **400 → 600** | 600 → 400 |
| après un lien de partage | **aucun crayon** | 600 → 400 |

La troisième ligne cachait un second défaut, plus gros que le premier : le lien ne
gardait pas non plus **ce qu'une animation est** — une pose d'instrument, ou un
tracé. Le rejeu n'affiche de crayon que pour un tracé ; une séance rouverte depuis
un lien montrait donc la règle glisser puis le trait paraître d'un coup, pour
toutes les droites. Le lecteur du `.json`, lui, répare ce champ depuis longtemps,
par une règle grossière — toute pose d'un des quatre instruments est tenue pour un
tracé. Le lien l'écrit maintenant franchement, et retombe sur cette vieille règle
pour les liens d'avant.

**Trois mesures fausses avant la bonne.** C'est la vraie histoire de cette
journée, et elle vaut mieux que la correction.

Ma première mesure lançait le rejeu, attendait quatre secondes et demie, et
prenait « le premier trait de crayon venu ». Elle annonçait que même **à chaud**
le sens était faux sur la version d'avant, et juste sur la corrigée — alors que je
n'avais touché à rien de ce qui joue en direct. J'ai relevé les entrées du plan de
pose des deux côtés : **identiques** (sens = −1, de 400 vers 0). C'était donc le
hasard du temps. Sans ce contrôle, j'aurais annoncé à l'utilisateur un défaut qui
n'existait pas, et je me serais attribué une correction imaginaire. On fige
désormais l'avancement à la main — un quart, trois quarts — et l'on compare.

Puis le filtre. À la hauteur de la règle, il se pose **trois sortes de traits**,
que j'ai fini par relever une à une : la droite finie, dessinée d'un bord du monde
à l'autre (−100 → 3100) ; les **croix des deux points**, longues de 10 px ; et le
crayon, qui part d'un bout fixe et s'allonge. Mon premier filtre (« plus de 20 px
à la bonne hauteur ») attrapait la droite entière — relevé « 300600 → −299400 », un
trait de six cents mille pixels que la sonde déclarait vert parce qu'il allait,
par chance, dans le bon sens. Le deuxième attrapait une croix, et donnait
« 305 » aux deux avancements. Le troisième garde ce qu'un crayon peut poser :
plus de 30 px, moins que la portée de la règle, le plus long de ceux-là.

Deux parasites, deux faux verts, et une fois un faux rouge. Une sonde qui ne sait
pas exactement quel trait elle regarde ne mesure pas un logiciel : elle mesure un
dessin.

---

### L'encre qui était là depuis le début

*« Les dessins à main levée ne sont pas enregistrés dans le bon ordre dans
l'historique, ils apparaissent même au début alors qu'on les a faits à un autre
moment. »*

La première moitié de la phrase est une hypothèse, et elle était fausse : l'ordre
enregistré est juste. Mesuré, après un segment, un trait au stylo et un second
segment, la liste porte Point, Segment, Point, **Annotation**, Point, Segment,
Point — exactement l'ordre des gestes. La seconde moitié, en revanche, décrit
précisément ce qui se voyait, et c'est elle qui m'a mené à la cause.

Ce n'était pas l'enregistrement : c'était le **dessin**. Au-delà de la limite de
lecture du rejeu, les annotations étaient repoussées dans la liste des objets à
dessiner. Mesuré : rejeu arrêté AVANT le premier objet, le trait à main levée
comptait déjà **786 pixels d'encre**, et ce nombre ne changeait plus d'une étape à
l'autre.

**Et c'était une décision, écrite ici en toutes lettres :**

> *L'encre n'est pas une étape de construction : elle commente la figure finie.
> Elle reste donc visible pendant le rejeu, quelle que soit la position du curseur
> de lecture.*

Cette phrase est vraie d'un seul usage : une figure terminée qu'on annote, puis
qu'on rejoue pour montrer sa construction en gardant les commentaires sous les
yeux. Elle est fausse de tous les autres, et notamment du plus courant : une
séance où l'on trace, on commente, on trace encore. Dans ce cas-là le logiciel
montrait, dès la première image, une remarque écrite vingt minutes plus tard.

L'encre reprend donc son rang, comme tout le reste. Et la sonde mesure **les deux
bords** de la règle : l'encre ne paraît pas avant son rang, et elle est bien là
après — au bout du rejeu, hors rejeu, et à l'export. Une correction qui ferait
disparaître l'encre du rejeu entier passerait la première exigence et raterait la
seconde ; c'est exactement le genre de demi-correction que ce fichier collectionne.

La mesure est en **pixels par bandes de la feuille**. Compter les objets de la
liste n'aurait rien dit — la liste était déjà juste. C'est ce qu'on VOIT qui était
faux, et une plainte d'utilisateur porte toujours sur ce qu'on voit.

---

### L'encre s'écrit

Dans la même journée que l'entrée précédente, et c'est sa suite naturelle : une
fois l'encre remise à son rang dans le rejeu, elle y **surgissait** d'un coup.
Tout le reste de la figure se montre en train de se faire — la règle glisse, le
compas tourne, le crayon court le long de l'instrument — et le trait à main levée,
seul, apparaissait fini. Or dans une leçon rejouée, c'est souvent lui qui porte
l'explication : la flèche qui désigne, le mot souligné.

Il s'écrit donc, du premier point au dernier.

**La durée suit la longueur, pas le nombre de points.** Un tracé est allégé avant
d'être rangé — tolérance d'un demi-pixel à l'écran —, si bien que ses points sont
serrés dans les courbes et très espacés dans les lignes droites. Avancer « d'un
point par image » ferait filer le crayon dans les droites et le ferait ramper dans
les virages. On mesure donc la longueur parcourue, et l'on coupe le trait à la
fraction voulue, en interpolant le dernier bout.

**Deux réglages de sonde faux avant le bon, et le second est instructif.** Le
relevé chronométré — celui qui vérifie que le vrai rejeu emprunte bien ce chemin —
ne surprenait le trait en cours d'écriture que **deux fois**. Une sonde qui ne
tient qu'à la vitesse de la machine finit par rougir sans raison. J'ai donc
ralenti la lecture : de 300 ms à 900 ms par étape. Résultat mesuré : **zéro
relevé**. Ralentir la lecture ralentit surtout l'ARRIVÉE jusqu'au trait, et ma
fenêtre d'échantillonnage de trois secondes expirait avant qu'il ne commence. La
bonne réponse était l'inverse de l'évidence : garder la lecture vive, et regarder
deux fois plus souvent, deux fois plus longtemps. Quatre relevés, stables sur deux
passages.

Et ce qui est réellement garanti ne tient pas à ce relevé : l'avancement est imposé
à la main — un quart, trois quarts — et l'on compte l'encre. 187 pixels sur 786,
puis 587. Le chronomètre ne sert qu'à montrer que le chemin est emprunté.

---

### Dix figures qui ne tenaient qu'une fois

*« Le triangle équilatéral par consigne n'est équilatéral qu'une fois. »*

Mesuré, et la plainte était plus large qu'elle ne le disait. Les **dix** figures
que les consignes savent bâtir posaient des points libres, sans aucune relation :

| figure | tirée par un sommet |
|---|---|
| équilatéral 4 cm | 1,89 / 4 / 2,5 cm, angles 131° 28° 21° |
| carré 3 cm | 1,17 / 3 / 3 / 4,66 cm, angles 62° 149° 90° 59° |
| rectangle 5 × 3 | angles 100° 111° 90° 59° |
| pentagone régulier | deux angles sur cinq perdus |
| triangle rectangle en A | l'angle droit devenu 172° |

Le logiciel annonçait « Carré ABCD » et montrait un quadrilatère quelconque au
premier geste de l'élève.

**La relation nécessaire existait déjà.** Les figures magiques s'appuient depuis
des semaines sur « tourner autour d'un centre, avec un rapport » — une rotation
d'angle fixe suivie d'un agrandissement de rapport fixe. Tout sommet au-delà des
deux premiers est l'image du second par cette transformation autour du premier :
une seule règle, uniforme, pour les dix figures, et les deux premiers sommets
deviennent les poignées. Tirer une poignée tourne et redimensionne la figure
entière, qui garde tous ses angles et tous ses rapports de côtés. C'est exactement
ce que son nom promet, et rien de plus.

**Et cette règle a cassé un invariant que le logiciel croyait vrai.** Un
commentaire l'écrivait en toutes lettres : *« un point construit sur DEUX points
est un milieu — c'est la seule chose que Point.update() sache faire de deux
parents »*. C'est faux depuis les figures magiques, et mon changement l'a rendu
faux partout : une image par rotation a elle aussi deux points pour parents, sa
source et son centre. Trois endroits en dépendaient, et la suite les a trouvés
tous les trois :

- `estMilieu` proposait le codage du milieu au sommet C d'un carré ;
- `milieuDejaLa` **réutilisait le sommet C comme milieu de [AB]** : « Trace la
  droite des milieux du triangle ABC » répondait « Droite des milieux (CD) » et
  annonçait « 2,5 cm vaut la MOITIÉ de 4 cm » — une phrase fausse, écrite au
  tableau ;
- et une sonde comptait ces sommets parmi les milieux, les trouvant à 125 px du
  milieu de leur côté.

Le sous-type tranche désormais, comme dans `Point.update()` lui-même.

**La sonde a failli déclarer dix figures conformes sans en bouger une.** « Écart
max 0° » est aussi ce qu'on lit d'une figure immobile. J'ai donc ajouté la mesure
du déplacement — et c'est elle qui a montré que mes dix gestes ne prenaient rien :
l'outil qui déplace s'appelle `move`, et mon `setTool('select')` ne lève aucune
erreur et ne déplace rien. Treize lignes vertes sur du vide, que seul ce
garde-fou-là distinguait de treize lignes vertes sur du vrai.

**Un centième de pixel, enfin.** Une sonde de voyage exigeait les coordonnées au
centième près après enregistrement. Or un point tenu par une relation est
RECALCULÉ à la lecture, et les coordonnées rangées sont quantifiées : le sommet G
revenait à 341,46 au lieu de 341,45, soit un cinq-millième de centimètre. Exiger
le chiffre au bit près interdirait à la figure de tenir sa forme ; les points se
comparent donc à 0,05 px près, et tout le reste — noms, codages, remplissages,
angles, énoncé — reste exigé à l'identique.

### Une rangée, et un curseur qui compte les étapes

« On reste sur une rangée. » Et : « le player avec le trait et les disques du
slider c'est bizarre. » Deux remarques, deux mesures, deux défauts dont aucun
ne se voyait depuis la fenêtre où je travaillais.

**La barre ne débordait pas : elle se repliait.** Mesurée à cinq largeurs, la
trousse du tableau tenait sur une rangée de 79 px à 1400 — et sur **deux
rangées de 139 px à 1280, 1024 et 900**, sur **trois rangées de 199 px à
768**. Aucune touche ne débordait, aucune ne rétrécissait : elles font 54 px
partout. C'est la feuille qui payait, un cinquième de l'écran au pire. Les
touches rétrécissent donc par paliers plutôt que la barre ne s'enroule — 54,
48, 44, 40, 36 px — et la mesure dit où les paliers tombent : le contenu fait
1294 px à 54 px de touche, 1130 à 48, 1030 à 44, 930 à 40, 853 à 36. **Une
seule rangée de 1920 à 881 px**, la cible du doigt tenant 44 px — la limite
basse d'une cible tactile — tant que la fenêtre fait 1100 px ou plus. En
dessous de 881 px il reste deux rangées, mais de 99 px au lieu de 199.

**Quatre-vingt-dix positions pour douze étapes.** Sur sa figure témoin — 89
objets, 12 étapes aux objets 0, 3, 4, 5, 8, 9, 15, 24, 43, 62, 82, 89 — les
deux poignées du rejeu allaient de 0 à 89 par pas de 1. On tirait le disque sur
huit crans sans que rien ne bouge, puis la figure sautait. Le curseur indexe
désormais les **bornes d'étape** : douze crans pour douze étapes, un repère
dessiné sous le rail, et chaque position déplace vraiment la figure.

**Le trait noir n'était pas un défaut d'affichage : c'était la tête de
lecture.** Quatre pixels de large, vingt-six de haut, et **au repos elle se
garait à 491 px d'un rail qui finit à 493** — collée au disque de droite.
Pendant la lecture elle bougeait bien, mesurée de 25 à 67 px en cinq secondes ;
personne ne pouvait le deviner. Elle disparaît maintenant quand la figure est
entière et que rien ne joue, et pendant la lecture elle se voit de loin :
orange sur un rail bleu, cernée de blanc, la pointe au-dessus. Les deux disques
se distinguent enfin — creux pour le début, plein pour la fin — par la clarté
et pas seulement par la teinte.

**Et la sonde a trouvé ce que je ne cherchais pas.** En rembobinant pour de
bon, la poignée de début a réveillé un défaut qui dormait : `bornesTableau`
sautait à une étape sans éteindre le drapeau d'animation d'instrument.
`animateLoop` appelait alors `applyInterpolation` sur un point, lisait
`widgetType.endsWith` d'un objet qui n'en a pas, et la lecture mourait d'une
exception — ▶ allumé, figure immobile, aucune trace à l'écran. Deux gardes :
le saut éteint l'animation comme le fait le pas-à-pas, et ce qui n'est pas une
animation ne s'interpole pas. Ce défaut-là existait avant ces deux corrections ;
il fallait une poignée qui rembobine vraiment pour le rencontrer.

**La sonde, des deux côtés.** Elle ne croit pas une règle de style : elle
compte les **ordonnées distinctes** des vingt touches à sept largeurs, et
mesure la cible du doigt — une rangée obtenue avec des touches de 24 px serait
une rangée perdue. Pour le curseur, elle pose une figure dont elle connaît les
bornes et vérifie que **chaque cran amène la figure à un état différent** : un
curseur juste en apparence qui rendrait deux fois le même état n'aurait rien
réglé. Et la tête de lecture se mesure dans ses deux états, cachée au repos,
visible ET mobile pendant la lecture. Éprouvée contre la version d'avant : dix
rouges, aucune exception.

### L'instrument décide, pas le mode

« Mais du coup, quand on a le mode libre, on ne peut tracer des segments sur
la règle quand on démarre de 0. J'aurais bien aimé. »

Et, quelques jours plus tôt : « Dans la vraie vie on n'active pas un mode
crayon quand on veut être libre — on trace. » La seconde phrase explique la
première. Le mode libre était un interrupteur : allumé, tout devenait de
l'encre ; éteint, tout redevenait de la géométrie. La règle posée sur la
feuille n'avait pas voix au chapitre.

**Mesuré.** Règle sortie, mine posée sur la graduation 0, glissée le long du
bord sur 300 px : le stylo libre laissait une `Annotation`. De l'encre, et rien
d'autre — pas de points, pas de longueur lue pendant le geste, pas de crayon au
rejeu. Le **même geste**, outil segment en main, donnait `Point`,
`ToolAnimation(trace, ruler)`, `Segment`, `Point`. Pour un trait à la règle il
fallait donc éteindre le mode, tracer, le rallumer : trois gestes pour un
trait, et le détour devant la classe.

**La bande était déjà là, personne ne la lisait.** `getNearbyWidget` connaît
depuis toujours le voisinage d'un instrument — relevé au navigateur : seize
pixels de part et d'autre du bord, cinquante de rab à chaque bout, donc la
graduation 0 en fait partie et même un peu avant. Seul le tracé de segment la
consultait. C'est elle qui décide maintenant : mine posée dedans, le mode libre
s'efface **le temps d'un trait** et revient de lui-même au doigt levé. Pas de
bouton de plus, pas de mode de plus — l'instrument décide, comme un vrai.

**Les deux moitiés comptent, et la seconde davantage.** Un mode qu'on perdrait
en traçant serait pire que le détour qu'il remplace. Le gestionnaire du doigt
levé sort par une vingtaine de `return` différents : la main levée est donc
rendue dans un `finally`, un seul endroit qu'aucun chemin ne peut oublier — et
jamais tant qu'une extrémité attend son second appui, un trait commencé restant
un trait. Prendre un outil soi-même annule l'emprunt : aucun trait en suspens ne
garde la main levée en gage. Et la touche du stylo **reste allumée** pendant
l'emprunt, parce que le mode n'est pas éteint : il laisse passer un trait.

**Ce qui ne change pas, et qui est vérifié autant que le reste.** À 330 px de
la règle, le stylo écrit toujours. Le **corps** de la règle se déplace toujours
sous la mine libre — 85 px mesurés — parce qu'une mine ne traverse pas le
plastique, elle le pousse. La règle **rangée**, le même geste au même endroit
redonne de l'encre : la règle de l'instrument ne vaut que s'il y a un
instrument. L'équerre, elle, suit la même loi par ses deux côtés, et l'éditeur
comme le tableau.

**Ce que ça ne répare pas.** La règle ne guide toujours rien : le trait va d'où
l'on appuie à où l'on lâche, sans être rabattu sur le bord. Ce défaut-là est
mesuré depuis plusieurs jours — 28 px de flottement — et reste entier. Et un
appui bref dans la bande pose désormais un **point** là où il posait un point
d'encre : c'est ce que fait l'outil segment, donc ce que veut dire «
l'instrument décide », mais c'est un changement, et il se dit.

`probe-instrument-decide.js` éprouve les deux moitiés en vingt-sept contrôles.
Contre la version d'avant : **douze rouges**, sans planter.

### Une cible fantôme, et les deux côtés de l'angle droit

« Quand le stylo libre s'approche du 0 de la règle ou de l'équerre, il faut
voir la cible fantôme pour comprendre qu'on peut tracer. Et sur l'équerre il
faut que ça fonctionne avec les deux côtés de l'angle droit. »

La veille, l'instrument s'est mis à décider : mine libre posée contre la règle,
c'est un segment qui sort. La règle marchait. **Elle ne se voyait nulle part.**

**Mesuré, et le chiffre est zéro.** Mine libre en main, curseur promené au ras
du bord : la toile était *rigoureusement identique* — pas un pixel ne changeait
entre « loin du bord » et « sur le bord ». Il fallait avoir lu la règle pour
s'en servir, ce qui est une autre façon de dire qu'elle n'existait pas.

Une cible paraît donc au survol : un bout du bord qu'on suivrait, un anneau sur
le point visé, et le crayon — le même, à la même inclinaison que celui qu'on
verra dès qu'on appuiera. **Avec un halo blanc dessous**, parce que la cible se
pose sur le bord de l'instrument, c'est-à-dire sur un trait noir au milieu des
graduations : la première version, grisée, s'y confondait exactement. Elle était
là et on ne la voyait pas, ce qui revient à ne pas l'avoir mise.

**Une seule fonction répond à la question.** `cibleInstrument()` est consultée
par l'appui — pour emprunter l'outil segment — **et** par le dessin, pour
montrer la cible. Deux fonctions auraient fini par diverger, et une cible qui
paraît là où rien ne se trace est pire que pas de cible : elle promet. La sonde
balaie **330 points** de part et d'autre du bord et exige l'accord partout.

**Et la cible ne se montre qu'au survol d'un pointeur qui survole vraiment.** Un
doigt n'a pas de survol : son dernier point serait resté affiché indéfiniment
après le lever — le piège où l'anneau d'aimantation était déjà tombé. Au doigt
elle n'a d'ailleurs rien à apprendre : l'élastique du segment paraît dès le
contact.

**Les deux côtés de l'angle droit marchaient déjà — sauf au bout.** Mesuré :
grand côté et petit côté donnaient bien `Point`, `ToolAnimation(trace,
setsquare)`, `Segment`, `Point`. Mais les poignées d'agrandissement sont des
disques de 30 px centrés sur les bouts, et **la moitié de chaque disque
débordait du côté de la feuille**. Mine posée à 8 px au-dessus du grand côté, à
u = 385 sur 400, et glissée vers l'intérieur : **l'équerre passait de 400 à
200 px de large**, sans rien tracer. On voulait un trait, on rétrécissait son
instrument. Les vingt-cinq derniers pixels de chaque côté étaient perdus — et le
petit côté tombait de 250 à 90 px de haut par le même chemin.

La poignée garde maintenant tout son disque **du côté du triangle**, et pas un
pixel du côté de la feuille. Vérifié des deux mains : les deux côtés se tracent
jusqu'au bout sans que l'équerre bouge, et la poignée prise côté triangle
agrandit toujours — 400 → 275 px, avant comme après. Une correction qui aurait
emporté la poignée coûterait plus qu'elle ne rapporte.

**La sonde a d'abord planté au lieu d'échouer.** Sur la version d'avant,
`cibleInstrument` n'existe pas : l'appel jetait une exception et emportait toute
la sonde, les contrôles suivants n'étaient même plus posés. Un manque se
raconte, il ne tue pas. `probe-instrument-decide.js` compte désormais
trente-sept contrôles ; contre la version d'avant : **huit rouges**, sans
planter.

### Bouger un outil n'est pas une étape

« Quand on bouge un outil, le compteur d'étape (35/35) laisse place à un espace
blanc. »

**Mesuré, figure de huit points.** Le compteur disait `8/8`. La règle déplacée
de quatre-vingts pixels, il ne disait plus **rien** — une case vide à la place du
seul endroit de la barre qui dise où l'on en est.

**Pourquoi.** Déplacer un instrument ajoute une `ToolAnimation` aux entités :
c'est ainsi, et c'est voulu, que le rejeu saura reposer la règle au bon endroit.
La position courante passait donc de 8 à 9. Mais les bornes d'étape ne comptent
que les objets CONSTRUITS — une animation n'en est pas un — et s'arrêtaient à 8.
Le rang était cherché par égalité : rien à 9, donc − 1, et − 1 s'affichait en
vide. La même chose en déplaçant un simple point, qui ajoute la même sorte
d'animation. Et le défaut épargnait précisément les figures qui portent des
consignes d'étape, dont les bornes incluent toujours le dernier objet : il ne
frappait que les figures bâties en direct devant la classe.

**Une position n'a pas à TOMBER sur une borne : elle est APRÈS une borne**, et
c'est celle-là qu'il faut nommer. Bouger sa règle n'est pas construire, donc le
compteur doit continuer à dire `8/8` — ni se vider, ni se mettre à compter une
étape de plus. Le curseur du rejeu comptait déjà ainsi, pour son propre compte ;
le compteur et le message d'étape passent par la **même fonction**, de sorte
qu'ils ne puissent plus se contredire.

**Et la sonde a trouvé la suite du défaut.** Une fois le compteur réparé, elle
exigeait qu'un pas en arrière affiche `7/8` : il affichait `8/8`. « Précédent »
cherchait la dernière borne avant **10** et trouvait 8, c'est-à-dire là où l'on
était déjà — le premier appui ne faisait rien, il fallait appuyer deux fois. La
position courante se lit maintenant comme une étape avant qu'on cherche la
suivante ou la précédente. « Figure terminée » se juge, lui, AVANT cette remise
au rang : la figure entière est à l'écran dès qu'on est à la fin des entités,
animations comprises, et c'est elle qui fait repartir du début.

`probe-mode-tableau.js` gagne une section : le compteur avant et après le geste,
pour un instrument comme pour un point, et le pas à pas qui continue de compter
juste par-dessus les animations. Contre la version d'avant : **cinq rouges**,
sans planter.

### La gomme tenue, et les réglages qui se ferment

« Un appui long sur la gomme pour tout effacer (avec validation). »
« Quand on a la fenêtre de réglage du trait ou le nom des points et que l'on
clique ailleurs, même sur un outil, il faut que ça disparaisse, la fenêtre. »

**La gomme efface un objet à la fois.** Pour vider la feuille entre deux
exercices, il fallait quitter le tableau, retrouver la barre du haut et y
chercher le bouton rouge : trois gestes et un changement d'écran, devant la
classe. L'appui long veut déjà dire « la même chose, en plus fort » partout
dans cette barre — pointillés sur un crayon, lecture entière sur ▶. Même geste,
même sens, **aucune touche de plus**.

Et c'est le même « tout effacer » que le bouton rouge, pas un second qui en
différerait d'un détail : la même question, le même arrêt du rejeu, les mêmes
instruments rangés — une feuille vide où la règle est encore posée n'est pas une
feuille vide. Mesuré : la question passe devant la barre du tableau, rien n'est
effacé tant qu'on n'a pas répondu, « annuler » ne perd rien **et ne laisse pas
la gomme armée derrière elle** — sinon elle aurait attendu le geste suivant,
prête à effacer ce qu'on voulait garder. L'appui bref, lui, arme et désarme la
gomme comme avant.

**Les réglages ne se fermaient pas.** Mesuré : le réglage du trait ouvert, un
clic sur un crayon — ouvert ; sur la règle — ouvert ; sur le stylo — ouvert ; et
même un second appui **sur sa propre touche**, qui ne savait qu'ouvrir. Il n'y
avait que deux façons de s'en débarrasser : viser la croix, ou toucher la
feuille. Or un panneau posé au-dessus de la barre couvre le bas de la figure,
c'est-à-dire l'endroit où l'on vient d'écrire.

La règle est posée **une seule fois, en capture sur le document**, et non touche
par touche : branchée sur chaque bouton, elle aurait oublié ceux qui naissent
plus tard, et il aurait fallu y penser à chaque touche ajoutée. Ce qu'on touche
DANS le réglage lui appartient, et la touche qui l'ouvre est la seule à le
refermer d'elle-même.

**Le tiroir du rejeu, lui, garde ses compagnons.** Jouer, reculer, avancer,
boucler : c'est précisément ce pour quoi on l'a ouvert, et le fermer sous la
main qui appuie sur ▶ serait le fermer à contretemps. Prendre un instrument le
ferme, comme les autres.

**Et la sonde mesurait une boîte qui ne venait pas d'elle.** Sur la version
d'avant, elle relevait « Êtes-vous sûr ? » — le texte écrit en dur dans le
document, jamais remplacé — et déclarait pourtant que la question passait bien
devant la barre : elle jugeait de la place d'une boîte qui n'avait pas été
ouverte. Elle exige maintenant qu'elle soit **fermée d'abord**, et ses deux
réponses se cliquent sans mourir si le bouton n'est pas là : une sonde doit
échouer, pas rester pendue — sur l'ancienne version elle expirait au bout de
trente secondes en accusant le logiciel d'un défaut qui n'était que le sien.
Contre la version d'avant : **treize rouges**, sans planter.

### 125. L'aimant s'éteint, et la barre ne grandit pas

« On avait pas parlé sur cet écran de l'activation désactivation de
l'aimant ? » — si. Et ça n'avait jamais été fait.

**Mesuré d'abord, pour savoir ce qu'on réparait.** Au tableau,
`isObjectMagnetActive` vaut `true`, et le bouton qui le bascule — celui de la
barre de l'éditeur — n'est pas visible : `{"existe": true, "visible":
false}`. L'aimant était donc **allumé pour toujours**. Impossible de poser un
point où l'on veut à côté d'un autre, impossible de coucher la règle sans
qu'elle se jette sur le premier point venu. Il fallait quitter le tableau,
éteindre, et y revenir.

**Ce qu'on mesure, c'est ce que l'aimant FAIT**, et non la touche qui le
commande. Le point fantôme — celui sur lequel le tracé va se poser — apparaît
jusqu'à **onze pixels** du point voisin quand l'aimant est allumé, et lâche
au-delà ; éteint, il **n'apparaît à aucune distance** : trois, six, neuf
pixels, rien. Les deux moitiés comptent, celle qui doit changer et celle qui
ne doit pas.

**Un seul aimant, deux touches.** Le tableau et l'éditeur ne portent pas deux
réglages : ils portent le même, et la touche de l'éditeur se remet à jour en
même temps que celle du tableau — sans quoi elle mentirait dès qu'on sortirait
du tableau.

**Et la barre ne grandit pas d'une touche.** « Sans points » lui cède la
place, parce que ce n'est pas un outil : c'est un réglage **du trait**, et la
modale du trait existait déjà — plein ou pointillé, épaisseur, et maintenant
ses bouts. La barre garde ses **vingt touches**, donc sa rangée unique : 79 px
à 1400, 61 px à 900, et deux rangées seulement à 881 px.

**Un essai, et une mesure qui l'a renversé.** « Sans points » avait d'abord
été posé dans la modale des POINTS, qui parle déjà des lettres, de leur
rangement et de la marque du point. La sonde a relevé **264 px de haut** — le
panneau couvrait la figure, et son plafond est à 240. Le libellé disait
pourtant où il allait : « bouts **du trait** ». Il est parti chez le trait,
qui n'avait que deux rangées, et les deux panneaux en ont trois.

Contre la version d'avant : **neuf rouges**, sans planter — dont « aimant
éteint : plus aucun point fantôme », qui est rouge parce qu'on ne pouvait pas
l'éteindre.

### 126. Deux tiroirs, et quatre touches rendues à la barre

Trois demandes d'un coup, et elles allaient ensemble. « En fait l'aimant ça
peut être aussi le quadrillage, donc un clic dessus et le choix. » « Et
redessine l'aimant. » « Je pense que pour les couleurs, il faut cliquer, elle
s'affiche au-dessus et on choisit, ça libèrera de l'espace. »

**La place, d'abord, parce qu'elle se mesure.** Les cinq crayons occupaient
**594 px des 1372 px** de la barre — 43 % d'une barre qui ne tenait sur une
rangée qu'à grand-peine et passait à deux rangées dès 881 px. Une seule touche
les remplace, et elle ne montre pas une icône de « couleurs » : elle montre
**le crayon qu'on tient**, sa mine, son échantillon de trait, son pointillé.
À trois mètres on voit avec quoi l'on écrit sans rien ouvrir. La barre passe
de vingt touches à **seize**, et tient sur une rangée jusqu'à **768 px** au
lieu de 881 — la largeur d'une tablette couchée.

**L'aimant en avait deux à dire.** Il y avait bien deux aimants dans
l'éditeur — celui des objets, qui colle aux points et aux instruments, et
celui du quadrillage, qui pose sur les nœuds à dix pixels près — et le
tableau n'en commandait qu'un. Une touche, deux lignes : « Les objets » et
« Le quadrillage », chacune *Collant* ou *Libre*. La touche dit si **quelque
chose** colle ; le tiroir dit quoi.

**Et l'on mesure ce que chaque aimant FAIT.** Pour les objets, le point
fantôme : il paraît à 3 et à 9 px du point voisin, lâche à 40, et ne paraît
**à aucune distance** quand on les libère. Pour le quadrillage, où tombe le
point : posé à (404 ; 296), il reste là quand le quadrillage est libre, se
range sur le nœud **(400 ; 300)** quand il colle, et à 25 px du nœud il reste
libre — un aimant qui attraperait tout l'écran ne serait plus un aimant.

**Le fer à cheval, au troisième essai.** Le premier empilait trois traits et
deux carrés pleins : à 30 px d'icône, un U barbouillé. Le deuxième, un contour
propre, se lisait comme une *arche* — et il était posé deux touches après le
rapporteur, qui est un demi-disque. Le troisième fait **déborder les pieds**
de part et d'autre des branches : ce sont eux qu'on reconnaît, et plus rien ne
ressemble au rapporteur. Barré en diagonale quand les deux aimants dorment.

**Cinq tiroirs, un seul calcul.** Le rejeu, le trait, les noms, les crayons,
l'aimant : le calcul de leur place était recopié à chaque fois, et la fermeture
des autres aussi. Trois copies passent inaperçues ; la cinquième est la
cinquième occasion de se tromper. `poserModaleTableau()` les pose tous,
`fermerReglagesTableau()` les ferme tous sauf un, et la fermeture au clic
ailleurs est devenue une **table** : un réglage de plus est une ligne de plus.

**Et la sonde est morte en route, une fois.** Viser un crayon tiroir fermé
faisait attendre Playwright trente secondes, puis tuait la sonde au milieu
d'une section — les deux suivantes ne tournaient plus du tout, et le rapport
disait « 134 verts » sans dire que rien n'avait été mesuré après. Le clic
rend maintenant « non cliqué » au bout de quatre secondes : l'assertion qui
suit vire au rouge, ce qui est exactement ce qu'on voulait savoir. Une sonde
échoue, elle ne reste pas pendue.

Contre la version d'avant : **vingt et un rouges**, sans planter.

---

### 127. La fenêtre se referme, et le point tombe quand même

Elle a joint une capture : le tableau, le tiroir des noms ouvert au-dessus de
la barre. « Quand une fenêtre est ouverte, pour moi si on clique sur le canvas,
ça ferme juste la fenêtre, ça ne met pas de point. »

**C'était vrai des cinq tiroirs à la fois.** Mesuré sur la version d'avant :
un tiroir ouvert, un appui sur la feuille — la boîte se range, **et un objet
naît**. Celui des noms, celui du trait, celui des crayons, celui de l'aimant :
les quatre. On vient de choisir « Épais », on regarde la figure, on tape à
côté pour ranger le panneau, et l'on a posé un point dont on ne voulait pas,
souvent sous le panneau qu'on vient de fermer, là où on ne le voit pas.

**Un geste de rangement n'est pas un geste de tracé.** La sonde le mesure des
deux côtés, parce qu'une règle qui avale tout serait pire que le défaut :
tiroir ouvert, l'appui range la boîte et la feuille garde **0 objet** ; le
geste SUIVANT, lui, pose bien son point — **1 objet**. Sans cette seconde
moitié, « ne pose rien » se satisferait d'un mode tableau qui ne construit
plus.

**Mais une main qui part tracer doit tracer.** Le premier correctif avalait le
geste entier, et il a fait rougir une mesure qui n'avait rien à voir : « Épais
épaissit le trait que l'on pose ». Le tiroir du trait **reste ouvert** quand
on y choisit — c'est voulu, on règle plusieurs choses de suite — si bien que
le tracé d'après commençait sur un tiroir ouvert et mourait. L'appui est donc
**mis en attente** plutôt qu'annulé : au-delà de dix pixels de déplacement, il
est rejoué tel quel. Mesuré : le glissement range la boîte **et** trace, et le
trait part d'où la main est partie — départ de la main (300 ; 650), départ du
trait (300 ; 650). Un clic range ; un geste trace.

**Le premier correctif n'avait rien changé du tout, d'ailleurs.** Fermer les
réglages au début de `handlePointerDown` rendait « rien n'était ouvert » —
parce qu'un écouteur en capture, posé sur le document, les avait déjà fermés
une fraction de milliseconde plus tôt. C'est lui qui pose maintenant la
marque : le geste qui a rangé un réglage est signalé, et `handlePointerDown`
la lit au lieu de redemander ce qui est déjà fait. Mesuré, pas raisonné : la
première version passait toutes les sondes et ne corrigeait rien.

**Et la barre reste prenable.** Un outil, lui, n'est pas une feuille : la
règle se prend du **premier coup** par-dessus un tiroir ouvert et suit la main
de 400 à 490 px. Le tiroir se ferme, l'outil part, le geste n'est pas perdu.

Contre la version d'avant : **cinq rouges**, sans planter.

---

### 128. Quarante-quatre pixels, deux côtés, et le fond qui tourne

Neuf planches sur un canevas, et une phrase : « je veux bien garder le
44 px ». Puis, dans la foulée : « rajoute un bouton cycle pour le fond d'écran
(grille / séyes et ce que l'on a déjà) ».

**Les paliers ont vécu.** La touche descendait de 54 à 36 px par quatre
paliers — 54 jusqu'à 1340, 48 jusqu'à 1160, 44 jusqu'à 1060, 40 jusqu'à 960,
36 en dessous. C'était une barre qui changeait de taille sous la main selon la
salle où l'on branchait le vidéoprojecteur. Elle fait maintenant **44 px
partout**, la limite basse d'une cible tactile, et ne rétrécit qu'en dessous
de 1000 px de fenêtre, où l'écran se pilote à la souris. Mesuré : une seule
rangée de 1920 à 768, dix-sept touches, 44 px tant que la fenêtre fait 1024 px
ou plus, jamais moins de 36.

**Et les deux métiers se séparent.** Les outils à gauche, le lecteur à droite.
Ce n'est pas une coquetterie : une barre qui porte onze touches pour
construire et six pour relire porte deux métiers, et les mélanger au centre
fait hésiter entre le crayon et le ▶.

**Mais pas aux deux bords, et c'est une mesure qui l'a dit.** Les maquettes
ont été faites à la vraie largeur d'un vidéoprojecteur, 1920, parce que c'est
là seulement que la séparation coûte quelque chose. Aux deux bords : **656 px
entre le dernier outil et le play**, soit 68 cm sur un tableau de deux mètres,
et 196 cm de la règle au bouton Quitter — une traversée du tableau à chaque
étape du rejeu, au moment précis où l'on commente la figure en la montrant.
La rangée est donc bornée à **1100 px** : 204 px d'écart, tout à portée de
bras depuis le milieu. La sonde mesure que le dernier outil finit avant que la
première touche du lecteur commence, et que la portée ne dépasse jamais 1100
sur un écran large.

**Le fond de la feuille était prisonnier de l'éditeur.** Les cinq fonds —
carreaux, points, isométrique, uni, séyes — existaient depuis toujours ; au
tableau, aucun moyen d'en changer. Pour passer du quadrillage au séyes il
fallait SORTIR du mode. Une touche, un appui, un fond de plus. L'icône n'est
pas le symbole d'un réglage : **c'est le fond lui-même en petit**, et l'on
sait ce qu'on va obtenir avant d'appuyer.

**La sonde ne lit pas le drapeau, elle regarde la feuille.** Lire `gridMode`
ne prouverait rien : un bouton qui change un nombre sans rien redessiner
passerait au vert. Elle compte donc les pixels PEINTS du canevas — ni
transparents, ni blancs — et la teinte qui domine. Les cinq fonds laissent
cinq signatures : **4944 pixels gris** pour les carreaux, **384 bleutés** pour
les points, **7608** pour l'isométrique, **aucun** pour l'uni, **10 416 dont
le violet domine** pour le séyes. Cinq fonds, cinq traces différentes — et
changer de fond ne crée rien sur la feuille.

**Cinq de ses assertions ne pouvaient pas échouer.** L'épreuve contre la
version d'avant l'a montrée : « la rangée reste bornée à 1100 px » passait au
vert sur une barre qui n'avait pas de côtés, parce que la portée valait −1 ;
« le bouton de l'éditeur dit le même fond » passait sur un tableau sans touche
de fond, parce qu'on y vérifiait une liste vide, et `every()` d'une liste vide
est vrai. Trois autres de la même eau. Une assertion qui porte sur une liste
doit d'abord exiger que la liste existe. Corrigées, l'épreuve passe de douze
rouges à **quinze**.

Contre la version d'avant : **quinze rouges**, sans planter.

---

### 129. Un crochet de police au milieu de dessins

« L'icône undo n'est pas jolie, arrondi moins le tour des icônes. » Deux
remarques de finition, et l'une des deux cachait une incohérence de fond.

**Le ↶ n'était pas une icône, c'était un caractère.** Onze touches de la barre
portent un dessin fait à la main, au même trait : la règle, l'équerre, le
rapporteur, le compas, le crayon, la gomme, le trait, le tracé libre, l'aimant,
le fond, les noms. La douzième portait `U+21B6`, pris dans la police du
système — un crochet fin, plus maigre que tout ce qui l'entoure, posé trop haut
dans sa touche parce qu'il suit la ligne de base du texte et non le centre du
carré. Il est maintenant dessiné : une flèche qui revient sur ses pas, trait de
2 px comme ses voisines, 24 px comme elles.

**Et une touche qui porte un dessin doit rester carrée.** Mesuré au premier
essai : 46 px pour 44. Les touches à glyphe ont un remplissage latéral de
10 px, qui convenait à un caractère et pas à un carré de 24 px — la touche
d'annuler devenait deux pixels plus large que ses voisines au milieu d'une
rangée de dix-sept. Elle a sa propre règle, et la sonde mesure les deux
dimensions plutôt que de supposer.

**Seize pixels d'arrondi sur une touche de quarante-quatre, c'est un galet.**
L'arrondi passe à dix. Ce n'est pas un détail de goût : à 16 px, le coin mange
36 % du côté, et les touches se lisent comme des pastilles détachées plutôt
que comme une rangée. La sonde lit l'arrondi CALCULÉ des dix-sept touches, et
exige qu'aucune ne dépasse dix — et qu'aucune ne tombe à zéro, un arrondi
supprimé par accident passant sinon pour un arrondi réduit.

Contre la version d'avant : **trois rouges**, sans planter.

### 130. Conduire la lecture à la main, et dix crayons au lieu de cinq

« Quelque détail : le undo n'est pas centré, on ne peut déplacer le curseur
rouge, ce qui est pas beau c'est que la boule du slide ne cache pas le trait
rouge sur les extrémités, et pas la possibilité d'aller à la fin direct (comme
un bouton stop). » Puis : « Pour le crayon il est aligné vers le haut ;
resserre les crayons au-dessus et mets 2 rangées de 5 couleurs. »

**Le dessin d'annuler était à 1 px du bord gauche et 19 du droit.** L'entrée
précédente avait mesuré la TOUCHE — 44×44, carrée comme ses voisines — et pas
la place du dessin dedans. Un `<button>` centre son texte, pas un bloc : le
`display: block` que je lui avais donné l'avait collé à gauche. La touche à
dessin est maintenant une boîte qui centre, et l'encre tombe à 10 px des
quatre bords.

**Le curseur rouge ne se déplaçait pas.** La tête de lecture disait où l'on en
est ; elle ne servait à rien d'autre, parce que les deux seules choses qui se
prenaient au doigt sur cette piste étaient les poignées du passage. Une bande
transparente couvre maintenant toute la piste, sous les deux poignées : on
enfonce, la lecture se pose au cran visé, et le doigt l'emmène sans qu'on
lâche. La sonde ne lit pas `replayIndex`, qui ne prouve rien : elle compte les
pixels PEINTS de la feuille à cinq positions et exige que l'encre croisse avec
le rang — 5 128, 5 466, 6 130, 6 775, 7 089. Les bouts sont atteints parce que
le pointeur est capturé : un appui qui COMMENCE sur une boule, elle, reste à
la boule, et c'est ce qu'on veut — là où est la boule, c'est la boule qu'on
tire.

**La boule ne cachait pas le trait rouge.** Aux extrémités, la tête de lecture
et la poignée se superposaient : deux marques pour une position, dont une qui
dépasse. La tête s'éteint maintenant quand elle passe sous l'une des deux
boules — la tolérance est le rayon de 14 px de la boule, converti en crans
depuis la largeur réelle de la piste, et non un nombre de crans écrit à la
main qui aurait menti dès que la figure change de longueur.

**Et il n'y avait pas de bouton stop.** Pour revoir la figure entière, il
fallait tirer une poignée jusqu'au bout, ou attendre la fin de la lecture. Une
touche « à la fin » fait les deux choses qu'il faut : la figure entière ET la
lecture arrêtée. Les deux comptent — un bouton qui montrerait la fin pendant
que la lecture continue rejouerait tout seul une seconde plus tard ; la sonde
mesure encore l'état une seconde après.

**Les crayons, enfin.** Cinq couleurs dans une boîte de 430 px laissaient
42 px de vide entre deux touches de 44 — une rangée étalée là où l'on veut une
grille de couleurs qu'on lit d'un coup d'œil. Ils sont dix, en deux rangées de
cinq, à 4 px l'un de l'autre, et la boîte se règle sur eux : 278 px au lieu de
430. Les cinq nouvelles — orange, violet, rose, turquoise, marron — s'ajoutent
sous les cinq d'avant, qui ne bougent pas de place : une habitude de geste ne
se déplace pas sans raison.

**Et le crayon de la barre était aligné vers le haut** pour une raison qui
n'avait rien à voir avec le crayon. La règle générale des icônes de la barre
porte un identifiant ; elle l'emportait sur les deux classes du crayon et
mettait les DEUX dessins à 24 px — l'échantillon de trait compris, qui en veut
6,6. Les deux carrés plus l'écart faisaient 51 px dans une touche de 44, le
navigateur les écrasait à 19,5 chacun, et l'encre se posait à 5 px du haut
pour 11 du bas. La touche de la barre montre le même objet que le tiroir :
elle le montre maintenant de la même taille et à la même place — mine de
13 px, encre à 11 px du haut et 10 du bas, des deux côtés.

**Deux assertions anciennes sont tombées en même temps.** L'une avait
raison : le tiroir des crayons en annonçait cinq. L'autre a trouvé un défaut
que je n'avais pas vu — la modale du rejeu dépassait les 200 px que la sonde
lui impose depuis qu'on avait écrit « je n'aime pas du tout le play qui prend
de la place ». Ce n'était pas la touche de plus : **un SVG sans largeur ni
hauteur mesure 300×150 px**. Le dessin du stop réclamait 300 px, le flex
écrasait tout le reste, et « À la fin » se coupait en trois lignes pour un
libellé de huit lettres. Dessin dimensionné comme son voisin, le tiroir
mesure **174 px** avec sa touche de plus, et la borne de 200 reste.

**La sonde a d'abord planté au lieu de rougir.** Contre la version d'avant,
elle appelait `poserLectureTableau` qui n'existait pas encore : exception, et
les mesures suivantes ne tombaient même pas en rouge. Une sonde échoue, elle
ne plante pas. Corrigée, l'épreuve donne **dix-neuf rouges** contre la version
d'avant, sans planter ni rester pendue.

### 131. Le pouce ne sort jamais de sa piste

« En fait le diamètre vertical des bulles du slide doit être aligné avec le
trait du dessous. »

**Mesuré au pixel, et non lu dans le style.** Le pouce d'un curseur natif n'est
pas dans le DOM : on ne peut pas lire sa place, on peut seulement la voir. J'ai
donc photographié la piste et relu l'image colonne par colonne. Sur une piste
de 466 px, la boule du début se centre à **13,5 px** et celle de la fin à
**451,5** — jamais à 0 ni à 466. C'est la règle de tous les curseurs natifs :
le pouce voyage entre deux demi-disques, sans quoi il déborderait de sa piste.

**Les crans, eux, allaient de 0 à 466.** Aux extrémités, le cran tombait un
demi-disque à côté du centre de la boule ; au milieu, les deux repères
coïncidaient et l'erreur disparaissait. C'est pour cela que ça se voyait
seulement aux bouts — et c'est aussi pour cela que la tête de lecture avait
besoin d'une tolérance pour se cacher sous la boule : les deux ne parlaient pas
du même repère.

**Tout ce qui doit tomber sous une boule vit maintenant dans son repère** : la
zone retenue, les crans, la tête de lecture et la bande qui conduit la lecture
au doigt, tous posés en `calc(14px + (100% − 28px) × fraction)` — en `calc`
pour que l'alignement tienne à toute largeur de fenêtre, et non à 466 px. Les
crans tombent à 14 et 452 pour des boules à 13,5 et 451,5 : **un demi-pixel**
d'écart, contre treize et quatorze avant.

**La sonde ferme la boucle.** Les deux crans des extrémités sont cachés par les
boules — c'est le but — et ne peuvent donc pas être lus dans l'image. Elle
vérifie d'abord que, pour les **sept crans découverts**, la boîte de l'élément
et la peinture disent la même chose à moins de 1,5 px : c'est ce qui autorise à
se servir de la boîte pour les deux que la boule recouvre. Et elle exige la
seconde moitié, qu'on oublie facilement : aligner les crans sur les boules ne
doit pas les faire sortir de la piste.

Elle s'est aussi trompée une fois, et la mesure l'a dit : **le disque du début
est creux**, un anneau bleu autour de blanc. Sur la ligne qui passe par son
centre, il laisse deux traces, une par bord — la sonde lisait le bord gauche
(1 px) pour un centre et annonçait 13 px d'écart là où il n'y en avait qu'un
demi. On recolle les traces distantes de moins de 30 px, le disque en faisant
28.

Contre la version d'avant : **deux rouges**, sans planter.

### 132. Ce qu'on tape est ce qu'on obtient

« Bug entre la saisie et la validation, et quand on tape avec le mode
vidéoprojecteur ça ne donne pas la même chose ; je pense qu'en mode
vidéoprojection il ne faut rien changer pour l'écriture du texte. »

Deux écarts entre le champ de saisie et la feuille, et aucun des deux ne se
voyait dans le modèle : il fallait regarder l'encre.

**Le retour à la ligne perdu.** Le champ de saisie a `white-space: pre` : un
« \n » y coupe la ligne sous l'œil, et la capture le montrait bien sur deux
lignes. Mais `fillText` ne coupe rien — il dessine le saut comme un blanc. La
ligne suivante venait donc se recoller à la précédente, avec un trou au milieu
là où l'indentation avait été tapée : exactement l'image envoyée. Mesuré sur la
version d'avant : trois lignes dans le champ, **15 px d'encre** sur la feuille
au lieu de 44.

**Pourquoi un retour se perd et pas les autres.** Le navigateur fabrique le
balisage du champ au fil de la frappe : tantôt un `<div>`, tantôt un `<br>`, et
parfois rien du tout — un simple caractère dans le texte, ce qui est légitime
dans un champ `pre`. Cela dépend du navigateur, et du geste : frappe, collage,
dictée. La relecture ne traitait que les balises. On ne peut pas se fier à la
seule balise ; on coupe maintenant sur le caractère aussi, **à la lecture comme
à l'écriture**. À la lecture, c'est-à-dire au point de passage unique par où
le dessin, la mesure et les exports passent tous : les figures déjà
enregistrées avec un « \n » coincé dans un passage se réparent donc en se
rouvrant, sans qu'on ait à les retaper.

**La loupe de projection grossissait aussi le texte.** Elle intercepte
`ctx.font` et multiplie le nombre de pixels : c'est ainsi que les traits, les
noms de points et les longueurs deviennent lisibles du fond de la classe. Mais
la taille d'un texte, c'est la maîtresse qui la choisit, dans la barre de
saisie. Mesuré à 2,2 : un texte tapé sous les yeux en **278×13 px d'encre**
s'écrivait en **612×30** dès qu'on le validait. Pire, le modèle, lui,
continuait de le croire large de 280 : l'encadré, la zone qu'on attrape et le
déplacement tombaient tous à côté de ce qu'on voyait. Le texte garde désormais
sa taille, projection ou non — c'est le seul objet dont la taille se règle à la
main, et ce qu'on tape doit être ce qu'on obtient.

**Les deux moitiés comptent.** Une correction qui aurait éteint la loupe pour
tout le monde aurait rendu la figure illisible au fond de la classe : la sonde
mesure donc aussi que le trait, lui, épaissit toujours — 1 835 pixels d'encre
sans projection, 3 633 avec. Et qu'au-delà du texte, le modèle et la feuille
disent maintenant la même chose, à 8 px près, dans les deux modes.

Contre la version d'avant : **quatre rouges**, sans planter.

### 133. Le bilan, et la seule chose qu'il a trouvée

> *« Je voudrais un bilan du logiciel, voir si ça fonctionne bien, s'il n'y a
> pas de doublons, de bugs, si c'est ergonomique. Si le logiciel est bon, s'il
> y a des trous. »*
> *« Donc rien à corriger ? »*

Presque rien, oui — et c'est la mesure qui le dit, pas l'optimisme. Mais trois
de mes propres chiffres étaient faux, et les corriger valait le bilan entier.

**La couche qui répond est bien plus éprouvée que je ne l'avais annoncé.**
J'avais compté les fonctions `csl*` **nommées** dans `tests/` : vingt sur
cent cinquante et une, et j'en avais conclu à un angle mort énorme. Compter des
noms ne mesure rien. En posant un mouchard sur chacune des 151 et en passant
les **232 phrases de CONSIGNES.md** dans les deux chemins — sans les
instruments puis avec —, il en est parcourue **137 sur 151**, avec **zéro
exception**. Les quatorze restantes sont des auxiliaires conditionnels :
`cslUneFaute` et `cslMemeCasse` ne servent qu'en cas de faute de frappe,
`cslFigureCachee` et `cslPorteeLineaire` qu'en cas de figure masquée ou de
trait hors portée. Le trou que j'annonçais n'existait pas.

**Les quarante et un refus que j'avais relevés venaient de ma feuille vide.**
Avec A, B, C, D, O, E, F posés comme le fait `audit-constructions.js`, il en
reste une poignée, et chacun est un refus *juste*, qui nomme ce qui manque :
*« Quel cercle ? Tracez-le d'abord. »*, *« Impossible : D et C sont déjà posés
sur la feuille »*, *« Partager un angle quelconque en 3 à la règle et au compas
est impossible »* — celui-là est un théorème, pas une excuse —, *« Une sphère
n'a pas de patron : sa surface est courbe. »* Le catalogue ne promet rien qu'il
ne tienne.

**Et « Calcule la dérivée de x au carré » ne mentait pas.** Je l'avais portée
au débit du logiciel : *« dit oui sans rien faire »*. La réponse est
*« Remarque — rien à tracer sur cette ligne »*, et zéro objet est créé. C'est
la règle écrite pour les énoncés recopiés, où *« Justifie ta réponse »* et
*« Que remarques-tu ? »* ne doivent pas passer pour des fautes de frappe. Dire
qu'il n'y a rien à tracer quand il n'y a rien à tracer, c'est le contraire d'un
mensonge.

**L'ergonomie tient au doigt, et là aussi j'avais mal regardé.** À 390 px,
**deux** éléments seulement passent sous 32 px, et tous deux sont logés dans
une rangée plus grande : la case *« Avec les instruments de géométrie »* fait
20 px mais son étiquette entière **254×32**, et l'autre est une légende de
218×16. La case de 15 px que j'avais dénoncée n'existe qu'à la souris, où toute
l'étiquette de 232×21 est cliquable. Aucun débordement horizontal.

**La règle, enfin mesurée.** Avec l'outil segment, le trait tombe entre
**0,13° et 2,1°** du bord de la règle posée à 20°, et les bouts sont tirés
dessus. Deux seuils cohabitent dans le code — 16 px pour reconnaître
l'instrument sous le doigt, 10 px pour y accrocher un point —, ce qui explique
l'écart qui grandit à mesure qu'on s'éloigne du bord. Le crayon à main levée,
lui, reste à main levée : la règle n'est pas un pochoir, c'est l'instrument
d'une démonstration, et les sondes `probe-regle-glisse` et
`probe-crayon-equerre` disent déjà ce qu'on attend d'elle.

**La seule vraie trouvaille : `cslSansAccent` était déclarée deux fois.**
Lignes 39568 et 42914, à trois mille trois cents lignes d'écart, avec **deux
comportements différents** : la première ne retirait que les accents, la
seconde mettait aussi en bas de casse et dépliait « œ » et « æ ». JavaScript
garde la dernière sans un mot. Relevé à l'exécution,
`cslSansAccent('ÉCOLE Œuf')` rend `ecole oeuf` : c'est bien la seconde qui
travaillait, et le premier corps était **mort** — alors que trois appels
avaient été écrits pour lui. Pourquoi cela ne cassait rien : ces trois appels
lui passent déjà du bas de casse, et la casse du mot rendu est restituée plus
loin par `cslMemeCasse`. Mesuré avant et après la suppression, les deux chemins
qui s'en servent rendent **exactement la même chose** — correction
d'orthographe, casse rendue, « cœur » et « coeur » donnant la même figure au
compas, sept points, deux segments, deux arcs. C'est justement pour cela que ce
doublon pouvait dormir là des mois : il ne faisait aucun bruit.

Le corps mort est parti, le corps vivant a pris sa place près de son appelant
principal, et la sonde de l'orthographe **compte désormais les déclarations**.
C'est le fichier lui-même qu'elle mesure, et c'est assumé : l'invariant « une
seule déclaration » n'a pas d'autre conséquence observable que lui-même. Les
deux vérifications qui l'accompagnent, elles, tiennent les conséquences — un
mot mal tapé portant une **majuscule** doit quand même être retrouvé (ce que
l'ancien corps ne permettait pas), et la ligature doit traverser jusqu'au
dessin.

Contre la version d'avant : **un rouge**, sans planter — la déclaration
comptée deux fois. Les trois autres vérifications passent des deux côtés, et
c'est normal : cette correction ne change aucun comportement.

**Ce qui reste ouvert, et qui est maintenant écrit.** L'équerre n'a jamais été
mesurée comme la règle vient de l'être. Dix méthodes sur 845 ne sont jamais
appelées et une vingtaine d'identifiants `btn*` ne sont cités nulle part.
Quatorze auxiliaires `csl*` n'ont jamais été parcourus par une phrase du
catalogue. Rien de cassé là-dedans : des endroits où personne n'est encore allé
voir.

### 134. Le trait ne quitte pas le bord où il a commencé

> *« Mesure tout ce qui doit l'être. »*

L'équerre n'avait jamais été mesurée comme la règle, et la mesurer a montré un
défaut que les deux instruments partagent. Relevé avant, équerre couchée à 20°,
outil segment, écart entre le trait obtenu et le bord longé :

|                       | 0–6 px du bord | 8 px  | 12–20 px |
|-----------------------|---------------|-------|----------|
| grand côté            | **0,00°**     | 2,25° | 0,59°    |
| petit côté            | **0,00°**     | 3,84° | 0,99°    |
| hypoténuse            | 0,63°         | 0,63° | 0,63°    |
| règle (bord gradué)   | **0,00°**     | 2,25° | 0,59°    |

**D'abord j'ai mesuré mon propre décalage.** Mes premiers chiffres disaient que
rien n'accrochait jamais : le canevas est décalé de 107 px à gauche et 51 en
haut par la barre d'outils, et un clic Playwright se donne en coordonnées de
fenêtre. Je cliquais à 118 px de là où je croyais. C'est écrit dans la sonde,
parce que la prochaine mesure d'instrument tombera dans le même trou.

**Là où l'instrument accroche, il est exact.** Les deux bouts sont tirés sur le
bord et les deux traits de l'équerre se coupent à **89,985°**. Ce n'était pas
le problème.

**Le problème est la bande des 8 px.** Le seuil d'accroche vaut 10 px. Une main
qui tremble le franchit EN COURS DE GESTE : un bout s'accrochait au bord,
l'autre non, et le trait sortait de deux à quatre degrés de travers **en ayant
l'air tracé à l'instrument**. Un presque-juste est pire qu'un faux — l'élève
croit sa perpendiculaire perpendiculaire, et rien ne le détrompe.

**Et c'est bien pire avec une main qui DÉRIVE.** Un tremblement autour du bord
repasse par hasard dans la bande au dernier point, et les deux bouts
s'accrochent quand même : une sonde bâtie là-dessus passait DÉJÀ sur la version
d'avant, elle ne mesurait rien. Ce qui distingue, c'est la main qui commence sur
le bord et s'en éloigne régulièrement. Mesuré ainsi, sur la version d'avant,
l'angle droit de l'équerre sortait à **78,286°** — onze degrés et sept
dixièmes de travers. C'est une figure qu'on rend au professeur.

**La règle écrite.** Sur une feuille, le crayon pressé contre la règle ne peut
pas la quitter : le trait EST le bord. Le bord est donc retenu à l'appui, et le
second bout y est ramené par projection, aussi loin que la main s'en écarte. Il
n'y a plus de seuil à franchir en cours de route. Pour tracer en s'éloignant de
l'instrument, on commence le trait ailleurs que sur son bord — comme on lève la
règle avant de dessiner à côté.

**Les deux gardes comptent autant que la règle.** Sans elles la correction
casse un geste courant et en laisse un faux.

- **Un point déjà posé passe avant le bord.** Plus bas dans le code, l'accroche
  à l'instrument prend la PLACE de la recherche de point, pas sa suite : sans
  garde, « trace [AB] » avec A sur la règle et B ailleurs sur la feuille
  devenait impossible, le second bout filant sur le bord prolongé. Le point est
  donc cherché d'abord, avec la même tolérance que partout, et l'on ne projette
  qu'à défaut. Mesuré : départ à 0,00 px du bord, arrivée à 0,00 px de B.
- **Le geste qui commence hors de la bande n'accroche pas.** C'est le cas
  symétrique : il entrait dans la bande en route, son dernier bout s'accrochait
  et le premier non. Déplacer le bout déjà posé serait pire — on ne touche pas à
  ce que la maîtresse a placé. Alors l'instrument ne guide pas ce trait : il
  reste à main levée, et il en a l'air. L'instrument guide ce qui commence sur
  lui, un point c'est tout.

**L'hypoténuse reste dehors, et ce n'est pas un oubli.** Une équerre a trois
bords et l'on trace le long des trois ; le code n'en connaît que deux, et les
0,63° identiques à toute distance du troisième sont le tremblement de la main
seul. L'accrocher a été écrit, puis **mesuré, puis retiré** : cela ne suffit
pas. L'animation du crayon calcule son abscisse le long de l'instrument avec la
portée du grand côté (`width`) ou du petit (`height`) — l'hypoténuse n'a ni
l'une ni l'autre. Le crayon part dans le vide et le `Segment` ne naît **jamais**
: la feuille ne garde qu'un point. Un bord qui avale le trait est pire que pas
de bord. Il faut d'abord donner sa portée au troisième côté, et c'est l'entrée
130 du journal qui dit pourquoi cette portée existe. Le code le dit à l'endroit
où quelqu'un le cherchera, et la sonde ne mesure donc pas ce bord-là.

**Une sonde qui attend la chose, pas une durée.** Tracer le long d'un instrument
joue l'animation du crayon, et le `Segment` ne naît qu'à la fin : un délai fixe
de 170 ms suffisait pour les deux côtés de l'angle droit et pas pour
l'hypoténuse, ce qui faisait rougir une correction qui marchait. La sonde attend
l'objet lui-même, avec une sortie de secours pour échouer au lieu de pendre.

Contre la version d'avant : **dix rouges**, sans planter.

### 135. La perpendiculaire rencontre toujours sa droite

> *« Mesure tout ce qui doit l'être. »*

Trois défauts de la même famille, trouvés en poussant les phrases que le
catalogue n'illustre pas. Aucun ne plantait, aucun ne mentait vraiment — et
tous les trois rendaient impossible une chose que le logiciel savait faire.

**Un refus faux sur la formulation la plus naturelle.** *« La perpendiculaire à
(AB) passant par C coupe (AB) en H »* répondait **« Un objet ne se coupe pas
lui-même »**. Or une perpendiculaire rencontre toujours sa droite : au pied.
Trois formulations sur huit étaient touchées, dont celle que n'importe qui
écrirait. Ce qui l'a démasqué, c'est la voisine : en retirant « à (AB) », la
phrase marchait déjà et posait H à **0,00 px** de (AB). Le calcul n'était donc
pas en cause — seulement la lecture. La cause exacte : le résolveur d'objets
cherche la droite **citée** dans le texte, et « (AB) » est citée des deux côtés
de « coupe ».

La correction ne touche pas au résolveur général, et c'est le point important.
Il sert aussi à **tracer** — *« trace la perpendiculaire à (AB) passant par
D »* —, et lui faire préférer une perpendiculaire existante ferait tracer des
perpendiculaires à des perpendiculaires. On cherche donc, **dans la règle de
« coupe » seulement**, l'oblique déjà posée qui a cette droite pour référence et
qui passe par ce point-là. Les deux côtés de « coupe » en bénéficient : l'ordre
inverse, *« (AB) coupe la perpendiculaire à (AB) passant par C en H »*, marche
aussi.

**« Place le pied de la perpendiculaire » ne posait aucun point.** La phrase
retraçait la perpendiculaire et répondait *« Perpendiculaire à (AB) passant par
C »* : les mots « place » et « pied » étaient ignorés tous les deux. Le pied
existait bien — le geste à l'équerre le calcule — mais sans nom et invisible.
La doctrine manquante était déjà écrite vingt lignes plus haut, pour la
hauteur : **« place » n'est pas « trace »**. Personne ne l'avait portée jusqu'à
la perpendiculaire. Et le nom se lit comme là-haut : la majuscule citée qui
n'est pas déjà un point de la feuille, donc *« Marque le point H pied de la
perpendiculaire à (AB) passant par C »* donne bien H.

**« … et place son pied » était refusé après avoir tracé.** La seconde moitié de
la phrase répondait *« Le pied de quoi ? Tracez d'abord une hauteur »* alors que
la perpendiculaire venait d'être tracée sous nos yeux : la règle qui répond à
« son pied » ne se souvenait que des hauteurs. Elle retient maintenant aussi la
perpendiculaire, dans la même forme et avec la même exigence — ses trois points
doivent être encore sur la feuille, sans quoi l'on ferait surgir le pied d'une
figure morte.

**LE PIED EST VIVANT, et c'est ce qui se mesure.** Un point nommé H annoncé
« pied » mais posé à 14 px de la droite passerait n'importe quelle vérification
de texte ; et un pied calculé puis oublié se retrouve loin du vrai dès qu'on
tire le sommet. La sonde relève donc la distance à (AB) et l'angle de (CH) avec
elle, **avant et après avoir tiré C de 200 px** :

    pied posé           → 0,000 px de (AB), angle 90,000°
    C tiré de 200 px    → le pied se déplace de 18,7 px
                          et reste à 0,000 px, angle 90,000°

Trois parents, relation « pied » : c'est la même mécanique que celle de
l'entrée 95 pour la hauteur, et elle valait ici mot pour mot.

**Les deux gardes comptent autant que les trois corrections.** *« Trace la
perpendiculaire à (AB) passant par C »* doit continuer de tracer **sans** poser
de point nommé — sinon la correction ajouterait partout un point que personne
n'a demandé —, et *« place son pied »* sans rien sur la feuille doit rester
refusé en disant ce qui manque. Ces deux sections passent des deux côtés, et
c'est voulu : elles ne témoignent d'aucun défaut, elles empêchent le remède de
déborder.

Contre la version d'avant : **dix rouges**, sans planter.

### 136. La faute de frappe qui passait en silence — et la réécriture abandonnée

> *« Il faut juste corriger l'élève et marquer l'accent en soulignant son mot
> erroné, ne pas être bloquant. »*

**UNE CAMPAGNE, PAS UNE IDÉE.** On a glissé une faute de frappe — deux lettres
voisines échangées — dans le mot le plus long de chacune des 232 phrases du
catalogue, puis comparé la réponse fautive à la réponse correcte, mesurée juste
avant sur la même feuille. Sur 205 phrases mutables :

    85 comprises et la faute annoncée
    55 comprises EN SILENCE
    61 répondant « oui » EN TRAÇANT AUTRE CHOSE, sans un mot
     8 refusées proprement

    « Trace la tangnete au cercle en A »           → Cercle de centre E
    « Trace le cerlce de centre A de rayon [AC] »  → Segment [AC]
    « Trace une spiarle du carré »                 → Carré ABCD
    « Trace la bissectricce de l'angle BAC »       → Angle BAC marqué

**ET AUCUNE SONDE NE POUVAIT LES VOIR.** Le catalogue ne contient que des
phrases JUSTES : 232 phrases rejouées fidèlement, et pas une faute de frappe.
C'est son angle mort, et il faut le dire franchement — c'est la première fois
que quelque chose teste ici l'entrée FAUSSE à grande échelle, alors qu'un enfant
de onze ans tape vite. Le catalogue vérifie que les bonnes phrases donnent les
bonnes réponses ; il lui manquait de vérifier que les mauvaises ne donnent pas
de fausses bonnes réponses.

**LA CAUSE ÉTAIT CLAIRE : L'ORTHOGRAPHE N'ÉTAIT QU'UN REPÊCHAGE.** Elle savait
pourtant lire « cerlce » — mesurée seule, elle donne « cercle » du premier coup.
Mais `executerConsigneSimple` lisait la phrase et ne la consultait que si la
lecture avait ÉCHOUÉ. Or une phrase fautive échoue rarement : **elle réussit
autrement.** Le mot inconnu était jeté, une règle plus générale ramassait les
miettes — il restait « [AC] », donc un segment, donc « oui ».

**J'AI DONC PORTÉ LA CORRECTION AVANT LA LECTURE. ET J'AI EU TORT.**

C'est la partie de cette entrée qui mérite d'être lue. La correction avant
lecture marchait, et spectaculairement : 61 dérives → 0, les accents annoncés,
« Trace un carre de 4 cm » répondant enfin « **Carré** DEFG » au lieu
d'enseigner « carre » à un élève de sixième, et « une rosace à 8 pétlaes »
traçant huit pétales au lieu de six. Il a fallu trois passes pour y arriver —
la correction remontée jusqu'au point d'entrée parce que la demande de méthode
se lit plus haut, le repli sur la phrase brute retiré parce qu'il rouvrait le
trou, le seuil du vocabulaire passé de six lettres à cinq parce que ni « carré »
ni « unité » n'y étaient. Les 232 phrases du catalogue rendaient exactement les
mêmes réponses qu'avant.

**Puis la suite a rougi quatre fois, et chaque rouge disait la même chose.**

    « Trace les triangles GHI et JHK »   → un seul triangle   (probe-batman)
    « de diagonale AC = 6 cm »           → la commande des diagonales
    « Montre moi comment on trace… »     → plus d'instruments (probe-patrons)
    « Hachure le triangle ABC »          → plus de hachures   (probe-enonce-long)

Quatre mots que le **logiciel** connaît et que le **catalogue** n'emploie pas.
« triangles » est à une lettre de « triangle », « diagonale » de
« diagonales », « Montre » de « montrer », « Hachure » de « hachuré » — et
chaque fois la devinette était fausse.

**LA CAUSE EST STRUCTURELLE, ET C'EST LA LEÇON : LE VOCABULAIRE FAIT 189 MOTS.**
C'est la liste des mots du catalogue, et je m'en servais comme d'un dictionnaire
du français. Tout mot que les règles comprennent sans que le catalogue l'écrive
est une mine. J'ai posé deux garde-fous — un accord n'est pas une faute de
frappe (quand l'un des mots est le commencement de l'autre, ce qui les sépare
est une terminaison), et une liste de mots qu'on ne réécrit pas, mesurée sur
cent mots courants. Les quatre rouges sont passés au vert. Mais le raisonnement
ne tenait plus : **deviner sur 189 mots, puis AGIR sur la devinette, c'est se
tromper sur les phrases qui marchaient déjà.** Et un élève à qui l'on casse une
phrase juste est plus mal servi qu'un élève à qui l'on trace une figure fausse
en le prévenant.

**J'ai donc tout défait.** `executerConsigneSimple` est revenue, mot pour mot, à
ce qu'elle était.

**CE QUI EST LIVRÉ : ON DIT, ON NE RÉÉCRIT PAS.** La lecture est inchangée,
repêchage compris — le seul endroit où réécrire est sans danger, puisque la
phrase vient d'échouer. Une seule chose est ajoutée : la phrase une fois lue, le
logiciel nomme ce qu'il n'a pas reconnu.

    « carre »       → « carre » s'écrit « carré »
    « pétlaes »     → je n'ai pas reconnu « pétlaes » — vouliez-vous dire « pétales » ?
    « zoubida »     → je n'ai pas reconnu « zoubida »

Le mot proche est **proposé en question, pas appliqué en réponse** : c'est la
différence entre enseigner et deviner. Et rien ne bloque, jamais — « zoubida »
trace le segment lisible et nomme le mot perdu.

    dérives MUETTES        61 → 0
    annonces               85 → 196
    tolérances muettes     55 → 5

**CE QUE CELA NE FAIT PAS, ET LA SONDE L'ÉCRIT AU LIEU DE LE CACHER.** La rosace
garde ses six pétales et la réponse porte encore « Carre DEFG ». On prévient, on
ne répare pas. Réparer demanderait de **connaître** le mot au lieu de le
deviner : un vocabulaire qui ne vienne plus du seul catalogue. Deux sections de
`probe-fautes-orthographe.js` tiennent ces deux limites à l'endroit, pour qu'on
sache ce qu'on gagnera le jour où on les lèvera.

**LE MOT FAUTIF EST SOULIGNÉ — ET LA CORRECTION NON.** Souligner le bon mot
désignerait la bonne orthographe comme l'erreur, soit exactement le contraire de
ce qu'on veut apprendre : ne sont pas soulignés les mots qu'introduisent la
flèche, « s'écrit » ou « vouliez-vous dire ». La vague rouge est le signe que
tous les enfants connaissent déjà ; on ne leur apprend pas un code de plus. Posé
dans les **deux** affichages — réponse éclair et bulle d'une consigne faite —,
parce qu'ils sont écrits à deux endroits et qu'un seul corrigé ne se verrait
pas. Tout en `textContent` : ce texte contient ce que l'élève a tapé, il n'ira
jamais dans un `innerHTML`.

**ET LA GARDE COMPTE AUTANT QUE LE REMÈDE.** Les autres astuces citent aussi
entre guillemets — *« un point se note par une MAJUSCULE — « Place le point
A » »*. Cette citation est JUSTE, et la souligner ferait d'un modèle une faute.

**NE RIEN REPROCHER À QUI N'A PAS FAUTÉ : TROIS CAMPAGNES, PAS UNE INTUITION.**
Le vocabulaire ignore le français ordinaire, donc sans garde le logiciel
accuserait à tort. Mesuré, puis corrigé, puis remesuré :

    40 phrases d'élève avec adverbes   → 5 signalés à tort, 0 après la liste
    100 mots du français ordinaire     → 4 signalés à tort, 0 après la liste
    46 impératifs de géométrie         → 6 signalés à tort, 0 après la liste

Les six impératifs méritent une mention : le catalogue ne connaît que le
participe, si bien que *« Hachure le triangle ABC »* s'entendait répondre
« « Hachure » s'écrit « Hachuré » » — un reproche faux, sur une phrase juste. Et
« coupe » est dans une phrase de géométrie sur deux.

**LE SEUIL DU VOCABULAIRE PASSE DE SIX LETTRES À CINQ, SCIEMMENT.** À six, ni
« unité » ni « carré » n'y étaient, donc ni l'un ni l'autre ne pouvait être
annoncé. Ce qui protège n'est plus la longueur du mot mais la liste des mots
qu'on ne touche pas — et elle se mesure, elle ne se devine pas.

**LES DEUX TRIPWIRES DE `probe-orthographe` ONT ÉTÉ TENUS, PAS CONTOURNÉS.** Sa
limite disait : *« Place le mileu I de [AB] » pose un POINT I, sans faire le
milieu. La sonde fixe ce comportement pour qu'on sache ce qu'on change le jour
où on le changera. »* Le comportement n'a pas changé — et c'est maintenant un
choix, pas un oubli. Ce qui a changé est qu'il parle : *« je n'ai pas reconnu
“mileu” — vouliez-vous dire “milieu” ? »*. J'avais d'abord récrit cette
assertion pour qu'elle exige le milieu ; c'était vrai de la version que j'ai
abandonnée, et il a fallu la remettre à l'endroit. Changer une attente pour
qu'elle colle au comportement du jour est la façon la plus propre de se mentir
à soi-même.

Contre la version d'avant : **douze rouges** pour la sonde neuve, **deux** pour
celle de l'orthographe, sans planter.

**CE QUI RESTE, ET QUI DEMANDE LA GRAMMAIRE.** *« Trace la perpendiculaire a
(AB) »* passe toujours en silence : « a » fait une lettre, aucun seuil ne
l'attrape, et distinguer le « a » du verbe avoir du « à » de la préposition
demande de savoir ce qu'est un complément.

### 137. Les couleurs de l'interface, en cinq jetons recopiés d'Autableau

> *« Peut-on rajouter, comme Autableau, quelque chose qui permet d'avoir des
> couleurs de l'interface différentes ? Là on a que les outils, mais on
> pourrait étendre en passant par là, et donc une fenêtre. »*

**LE BOUTON PROMETTAIT DÉJÀ CE QUI MANQUAIT.** Celui d'à côté du mode tableau
s'appelle *« Apparence & Style »* depuis toujours — et il n'ouvrait que le
style : la couleur du crayon, le trait, l'épaisseur, la peinture. L'apparence,
celle de l'application elle-même, n'était nulle part. Elle entre là, et pas
dans la barre du haut : une rangée de plus en permanence pour un réglage qu'on
pose une fois l'an, ce serait payer tous les jours un choix qu'on fait une fois.

**LE CHANTIER SEMBLAIT IMPOSSIBLE, ET LA MESURE A DIT LE CONTRAIRE.** Le
fichier contient **1661 couleurs écrites en dur**, zéro variable de couleur,
zéro thème. De quoi refuser. Mesuré sur la page VIVANTE, trois panneaux
ouverts :

    éléments visibles hors feuille      270
    fonds distincts                      10
    couleurs de texte                    19
    couleurs de bordure                  13
    éléments portant une couleur
        en attribut « style= »            3

Et, règle par règle : **1578 règles de couleur dans la feuille, dont 87
habillent un élément visible hors de la feuille à dessin.** Les 1661 se
répartissent autrement qu'on ne le croit — **601 sont dans le JS du dessin**
(la figure, les instruments, le quadrillage), 198 dorment dans des attributs
invisibles, et le reste couvre des états repliés. L'habit de l'interface tenait
en **55 déclarations**. Lire le fichier donnait un mur ; mesurer la page donnait
une après-midi.

**LES NOMS NE SONT PAS LES MIENS, ET C'EST LE POINT.** Autableau — l'autre
application de la même personne — a déjà ce réglage, écrit proprement : cinq
jetons (`--f-tete`, `--f-encre`, `--f-trait`, `--f-fond`, `--f-pale`), un
attribut `body[data-theme-fenetre]`, six choix dont `auto`. Tout est recopié :
même clé de stockage, mêmes identifiants, mêmes libellés, mêmes valeurs.
Inventer ici un second vocabulaire pour la même chose aurait coûté une table de
correspondance que personne n'aurait tenue à jour, et aurait fait de deux
réglages jumeaux deux réglages à apprendre.

**LE DÉFAUT N'EST PAS UN THÈME, C'EST « COMME AVANT » — ET C'EST VRAI PAR
CONSTRUCTION, PAS PAR VÉRIFICATION.** Aucun jeton n'est déclaré dans `:root`.
Chaque déclaration habillée s'écrit `var(--f-fond, #fff)` **en gardant sa
propre couleur d'aujourd'hui en repli**. Sans attribut sur le corps, les
cinquante-cinq jetons n'existent pas, les cinquante-cinq replis s'appliquent,
et il n'existe **aucune autre valeur à prendre**. Une table `:root` recopiant
les couleurs du jour aurait, elle, dérivé en silence au premier changement de
l'une d'elles. Mesuré tout de même, par acquit : 264 éléments visibles relevés
sur l'avant et l'après, **zéro différence de couleur**.

**CE QUE LA SONDE A TROUVÉ, ET QUE JE N'AVAIS PAS PRÉVU.** Contraste texte/fond
mesuré sur les six états : *« Papier »* faisait tomber les trois onglets de
l'énoncé de **4,76:1 à 4,32:1**. Un thème qui rend une chose MOINS lisible
qu'avant n'est pas un thème, c'est une panne. Son gris pâle a été recalculé —
#6f6859, soit 5,30:1 sur le fond et 4,92:1 sur la barre de titre — et c'est le
**seul** écart avec les valeurs d'Autableau, écrit dans la feuille avec sa
raison.

**ET LE CRITÈRE A DÛ CHANGER AVEC LA MESURE.** Six éléments sont **déjà** sous
4,5:1 sans aucun thème. Une sonde qui exigerait « tout est lisible » rougirait
pour un défaut qu'elle n'a pas causé, et on la désarmerait au premier passage.
Ce qu'elle exige est donc : *aucun thème ne fait tomber sous le seuil ce qui
était au-dessus sans lui*. Les cinq thèmes passent.

**UNE FAUSSE PISTE, GARDÉE ÉCRITE PARCE QU'ELLE COÛTERA À QUI MESURE APRÈS
MOI.** Les boutons du haut semblaient ignorer le thème : couleur calculée #555
alors que le jeton valait bien #eef1f3 ; même une couleur posée en ligne n'y
faisait rien ; et un `div` neuf, lui, prenait la bonne. J'ai cherché une règle
plus spécifique, une feuille concurrente, un `@media` qui ne s'applique pas.
C'était plus bête : **`.top-btn` porte une transition sur la couleur**, et
`getComputedStyle` lu dans la foulée du changement d'attribut rend la valeur de
DÉPART. Le code était juste, la mesure était trop pressée. Toute section qui
change de thème attend maintenant avant de lire.

**LA SONDE S'EST FAIT PRENDRE UNE SECONDE FOIS, ET C'EST PIRE.** Elle disait
« le bouton existe » d'un bouton de **0 × 0**. La palette est OUVERTE au repos
mais **REPLIÉE** — son contenu est en `display:none` —, si bien qu'un bouton
posé dedans est présent dans le document et invisible à l'écran. **Exister
n'est pas être atteignable** : elle déplie, puis exige une surface. Une
assertion qui ne mesure que la présence est une assertion qui dort.

**ET LA SUITE A ATTRAPÉ UNE TROISIÈME CHOSE, QUI N'EST PAS UNE COULEUR.**
J'avais rangé le bouton dans un `p-segment`. `probe-palette-repliee` est passée
au rouge, et elle avait raison : une **piste segmentée annonce un choix
exclusif** — cases jointives, fond commun, une seule position marquée —, et
elle exige exactement cela. Ce bouton-ci ouvre une fenêtre. Lui donner la forme
d'un interrupteur aurait fait mentir la seule chose que cette palette dit sans
un mot. Il a sa propre forme, `p-action` : pleine largeur comme les pistes,
pour que la colonne reste droite, mais sans leur fond. Aucune de mes sondes ne
l'aurait vu — c'est la sonde d'un autre chantier qui l'a vu.

**LES VIGNETTES SONT LUES, PAS RECOPIÉES.** Chaque bouton du choix montre une
fenêtre en miniature peinte en **relisant les jetons de son thème**, et la
sonde exige l'égalité entre ce que la vignette montre et ce que le thème
déclare. Recopiées dans le code, les couleurs mentiraient le jour où la feuille
change — et personne ne s'en apercevrait, puisque la vignette ressemblerait
toujours à quelque chose.

**DEUX LIMITES SONT FIXÉES AU LIEU D'ÊTRE TUES.** La FEUILLE ne change pas :
c'est le choix demandé, et il se tient parce qu'un fond d'ardoise obligerait à
basculer AUSSI le crayon par défaut (#2c3e50, bleu nuit), le quadrillage et
l'export PNG qui force un fond blanc écrit en dur — trois choses qui doivent
bouger ensemble ou pas du tout. Les ACCENTS non plus : le bleu de l'outil actif
et le rouge de la corbeille disent un ÉTAT, pas une ambiance, et les voir
changer d'un thème à l'autre ferait perdre le seul repère de couleur d'une
barre autrement grise.

**ET CINQ MÉTHODES NE SONT PAS ALLÉES DANS `app`.** L'objet porte 777 méthodes
et 109 champs ; lui en ajouter cinq pour un réglage qui ne touche à aucune
figure aurait grossi le seul endroit du programme qui n'a pas besoin de
grossir. Le thème ne sait rien de la géométrie, et la géométrie n'a rien à
savoir du thème — comme dans Autableau, les fonctions sont posées sur `window`.

**Contre la version d'avant : 22 rouges, sans planter** — les fonctions neuves
y sont déclarées absentes plutôt qu'appelées nues, parce qu'une sonde qui meurt
sur « n'est pas une fonction » ne dit rien du défaut.

### 138. La calculatrice se fermait très bien — on ne pouvait pas cliquer sa croix

> *« Et la calculatrice ne se ferme pas. »*
> *« Et aussi la modale doit bien être au-dessus, tout à l'heure elle était
> sous la modale de style. »*

**DEUX DÉFAUTS EMPILÉS, ET LE PREMIER CACHAIT LE SECOND.**

**(1) LE RECOUVREMENT.** Mesuré, calculatrice ouverte :

    #calcPanel          x 1068 → 1380   y  70 → 618   z-index 5000
    #stylePalettePanel  x 1328 → 1380   y  60 → 294   z-index 5000
    la croix est en (1356, 91)
    elementFromPoint(1356, 91) → puceCouleurRond

Sept fenêtres flottantes, toutes au même rang. À z-index égal, c'est **l'ordre
dans le document** qui tranche — et la palette, écrite après, recouvrait la
croix d'une fenêtre ouverte APRÈS elle. C'est le contraire de ce qu'un bureau
fait depuis quarante ans, et c'est aussi pourquoi la fenêtre des thèmes, posée
la veille, s'ouvrait DESSOUS.

**(2) LA CAPTURE DU POINTEUR.** Le recouvrement corrigé, le clic atteignait la
croix — et rien ne se fermait. L'en-tête capture le pointeur pour le
glisser-déposer : le relâchement lui revient, et le navigateur **ne fabrique
jamais de « click »** sur le bouton pressé. Mesuré : l'événement était reçu par
`panel-header`, pas par `close-btn`.

**LE REMÈDE ÉTAIT DÉJÀ ÉCRIT DEUX FOIS DANS CE FICHIER, AVEC SA RAISON.** À la
poignée du panneau de scénario : *« if (e.target.closest('button')) return; »*.
À celle de la palette : *« ne fabrique jamais de “click” dessus. C'est le défaut
qui avait rendu la croix des consignes inopérante. »* Il manquait à deux
poignées sur quatre. Un correctif qu'on réécrit à la main à chaque poignée est
un correctif qu'on oubliera — la sonde en fait donc une **règle mesurée** : on
appuie sur la croix, on tire, et la fenêtre ne doit pas suivre.

**ET MON PREMIER TEST DISAIT « ÇA MARCHE ».** Il appelait `.click()` en
JavaScript. Cet appel traverse les recouvrements ET ignore la capture du
pointeur : les deux défauts lui étaient invisibles, et il rendait vert un
bouton que personne ne pouvait actionner. C'est la vraie souris qui a trouvé —
Playwright refusant le clic avec, en toutes lettres, le nom de ce qui le
recouvrait. **Mesurer la méthode au lieu de l'artefact** n'est pas une erreur
théorique dans ce projet : elle coûte une version.

**LA SONDE A EU RAISON DE MOI, UNE FOIS DE PLUS.** J'avais écrit en section 2
qu'**aucun** bouton visible ne doit être recouvert. Rouge immédiat, et à juste
titre : quand deux fenêtres se chevauchent, celle de derrière a forcément des
boutons sous l'autre — c'est ce que « derrière » veut dire. Mon assertion
interdisait le chevauchement, pas le défaut. Ce qu'elle exige maintenant est
que **la fenêtre de devant réponde entièrement**.

**ON NE MONTE PAS LA CALCULATRICE D'UN CRAN.** Ce serait régler ce
recouvrement-ci et laisser revenir le suivant, ailleurs, sans prévenir. Les
fenêtres reçoivent un ordre : celle qu'on touche passe devant, celle qui
s'ouvre aussi. Et cet ordre est posé par un **observateur** plutôt que par une
ligne dans chacun des sept ouvreurs — les fenêtres s'ouvrent depuis sept
endroits qui ne se connaissent pas, il en viendra d'autres, et une ligne à
ajouter partout est une ligne qu'on oublie. L'oubli, surtout, ne se verrait
pas : la fenêtre s'afficherait quand même, simplement dessous.

**Contre la version d'avant : 5 rouges, sans planter.**

---

### 139. Quatorze lignes de prose affichées en pleine fenêtre, et personne pour les voir

> *« Mets l'habillage des fenêtres dans l'habillage (qui fait les instruments)
> et ça ouvre la modale que tu as créée et tu rajoutes les outils. Ajoute
> davantage de design. »*

La palette de style s'appelait « Apparence & Style » depuis toujours et ne
contenait que le style. Elle a déménagé dans la fenêtre : **Tracé**,
**Instruments**, **Interface**, dans cet ordre, du plus fréquent au plus rare.
La bande de cinquante pixels reste — elle a été gardée exprès, et la raison
tient en une ligne : un clic sur la pastille passe à la couleur suivante sans
rien ouvrir, et c'est le geste le plus fréquent du logiciel. La bande est le
raccourci, la fenêtre est la maison.

Ce n'est pas ce déménagement qui mérite une entrée. C'est ce qu'il a laissé
derrière lui.

**EN SUPPRIMANT UN BOUTON, J'AI EMPORTÉ LE « <!-- » DE SON COMMENTAIRE ET
LAISSÉ LE CORPS.** Quatorze lignes de prose — pourquoi ce bouton n'était pas
dans la barre du haut, pourquoi il n'était pas un `p-segment` — ont cessé
d'être un commentaire pour devenir du contenu. Le navigateur les a affichées,
en toutes lettres, au milieu de la fenêtre, entre le tracé et les instruments.
**Sept cent vingt-sept caractères** de justification de conception offerts à
l'élève.

**AUCUNE SONDE NE L'A VU, ET C'EST LE VRAI SUJET.** La page ne lève aucune
erreur : un commentaire amputé est du HTML parfaitement valide. Le script que
j'avais écrit pour vérifier la fenêtre annonçait, sans broncher :

    { affichee: 'flex', taille: '302x792',
      sections: [ 'Tracé', 'Instruments', 'Interface' ],
      instruments: 4, themes: 6, segments: 2, grilles: 2 }

Tout juste. Et à côté de la plaque. C'est une **capture d'écran** qui l'a dit —
et une capture d'écran n'est pas une sonde : personne ne la regarde à chaque
commit. D'où `probe-commentaires.js`, qui mesure trois registres : la page
rendue, la source, et la fenêtre elle-même, où aucun texte visible ne dépasse
cent vingt caractères. Le seuil est mesuré, pas deviné : le plus long texte
légitime en fait 61, le suivant 19, la prose échappée en faisait 727. Entre 61
et 727, on peut se tromper de beaucoup sans rien changer.

**LE SABOTAGE M'A REPRIS SUR UNE AFFIRMATION QUE J'AVAIS DÉJÀ ÉCRITE.** Je
tenais que la même sonde verrait une ouverture sans fermeture. J'ai retiré un
`-->` pour le prouver : elle est restée verte. L'algorithme apparie du premier
`<!--` au premier `-->` qui suit, donc la fermeture du commentaire **suivant**
referme celui qu'on a amputé, et le compte tombe juste. Ce défaut-là ne se voit
pas aux délimiteurs — il se voit à ce qui a disparu. C'est la troisième section
qui l'a dit, « FENÊTRE ABSENTE » : la fenêtre entière avait été avalée.

**UNE SONDE QUI PLANTE N'EST PAS UNE SONDE QUI ÉCHOUE**, et `probe-palette-
repliee` plantait : `getComputedStyle: parameter 1 is not of type Element`, sur
un `.palette-content` qui avait déménagé. En allant voir pourquoi, j'ai trouvé
mieux que son plantage. **La machinerie de pliage avait survécu à ce qu'elle
pliait.** `basculerPliagePalette(false)` rendait une **barre vide de 214 × 31
px** — et la préférence étant gardée d'une fois sur l'autre, quiconque avait
laissé sa palette dépliée la retrouvait **vide au chargement suivant**. Méthode,
lecteur, classe, préférence : tout est parti, et la sonde — renommée
`probe-bande-raccourcis.js`, parce qu'un nom qui désigne une chose disparue
coûte du temps à qui le lit — interdit maintenant les trois chemins de retour,
y compris celui d'un `gm_palette_repliee` resté dans le navigateur d'un ancien
utilisateur.

**ET SES CLICS RENDENT LA MAIN EN QUATRE SECONDES.** Un `page.click` sur un
élément recouvert attend trente secondes, puis lève : la suite s'arrête et les
sections suivantes ne sont jamais jouées. Avec un clic court, on obtient un
rouge — c'est-à-dire un renseignement. C'est exactement comme cela que le
défaut suivant est apparu : **la rangée de couleurs n'était plus cliquable**.
`.style-palette` porte `overflow: hidden` ; la classe `.repliee`, à deux
classes, le battait. En la supprimant, c'est `.floating-window` qui a repris la
main — déclarée **après** `.style-palette`, à spécificité égale, donc gagnante.
La rangée était à l'écran, et `elementsFromPoint` rendait le canevas.

**LA SONDE M'A FAIT REFORMULER UN CRITÈRE, ET ELLE AVAIT RAISON.** Pour juger
l'alignement des rangées, elle comptait les enfants : « un seul enfant, donc
c'est un contrôle, on le juge sur ses propres bords ». Le jour où le mode
peinture a reçu son libellé, il en a eu deux — une icône et un mot — et la
rangée s'est mise à être jugée sur son contenu centré : 110 px à gauche au lieu
de 6. Ce n'est pas le **nombre** d'enfants qui fait un contrôle, c'est d'**en
être** un.

**CE QUE LE THÈME « NUIT » A RÉVÉLÉ.** Les contrôles du tracé n'avaient jamais
suivi l'habillage — ils ne vivaient pas dans une fenêtre. Dans une fenêtre
noire, le bloc restait un rectangle blanc. Dix-huit éléments clairs ; il en
reste quatre, qui sont des échantillons de couleur et l'accent de l'outil
actif. Chaque déclaration garde sa valeur d'origine en repli, donc sans
attribut de thème il n'existe toujours aucune autre valeur à prendre.

**ET TROIS CHOSES DE DESSIN.** Le mode peinture occupait toute la largeur avec
une palette dessinée et rien d'autre, alors que sa règle CSS prévoyait depuis
toujours un écart de 8 px et une graisse de 800 — c'est-à-dire un mot. Le mot
manquait. La ligne « Bande de raccourcis » flottait entre deux sections derrière
un filet pointillé qui ne ressemblait à aucun autre trait : c'est de
l'intendance, elle est descendue en **pied de fenêtre**, hors du corps qui
défile, toujours atteignable sans dérouler les six thèmes. Et ce pied porte une
ombre, parce qu'une étiquette tranchée en deux à la pliure se lit comme un
défaut d'affichage tant que rien ne dit « il y a la suite ».

**ET LA DERNIÈRE SONDE A TROUVÉ SON DÉFAUT EN NAISSANT.** Les quatre
instruments de la fenêtre lisaient leur état sur la barre de gauche, en
cherchant une classe `active`. Cette classe s'appelle `widget-active` : les
tuiles ne se seraient **jamais** allumées, et rien ne l'aurait signalé —
l'instrument se posait bien sur la feuille, seule la tuile restait éteinte.
Un écran qui ment sans se contredire ne réveille personne. La correction va
plus loin qu'un nom de classe : une classe CSS est une **vue**, la vérité
était dans `app.activeWidgets`, et c'est elle qu'on lit maintenant.

**ET LA FENÊTRE MANGEAIT L'ÉCRAN.**

> *« En ouvrant une modale, ça prend trop de place. »*
> *« Mets-le à part, ça écarte tout, c'est pas beau. »*

Mesuré : **302 × 792 px sur un écran de 900**, soit 88 % de la hauteur. Les
724 px de contenu se répartissaient en TRACÉ 269, INSTRUMENTS 106, INTERFACE
320. J'ai d'abord replié les sections — 543 px — et c'était **soigner le
symptôme**. Ce qui gênait n'était pas la hauteur : c'était que le tracé, qui
sert à chaque trait, soit tenu dans la même boîte que deux réglages qu'on
touche une fois par mois et une fois par an.

Les deux rares sont partis ensemble dans une seconde fenêtre, « Instruments &
interface », jointe par une ligne. **Et le repliage est parti avec eux** —
garder une machinerie de pliage après avoir retiré ce qu'elle pliait est
exactement la faute que la bande de raccourcis avait coûtée quelques heures
plus tôt dans la même journée. Mesuré après : **302 × 423**.

La sonde exige une **proportion et non une hauteur** : « 423 px » ne veut rien
dire sur un autre écran, « la moitié de la hauteur disponible » veut dire
quelque chose partout. Et elle exige que **les deux fenêtres ne se recouvrent
pas** — deux fenêtres qu'on ouvre l'une depuis l'autre et qui se posent l'une
sur l'autre annulent le gain ; on aurait séparé pour rien.

**Contre l'artefact cassé du jour : 3 rouges pour `probe-commentaires`, un par
section ; 2 pour une ouverture jamais refermée, tous deux en section 3. Pour
`probe-instruments-fenetre` : 14 rouges en vidant la liste des instruments, 1
en figeant l'état des tuiles, 1 en recopiant une icône à la main. Pour le
découpage en deux fenêtres : 4 rouges en supprimant la ligne « Ouvrir », 1 en
posant la seconde fenêtre sur la première.**

---

### 140. Dix habillages qu'on ne pouvait ni voir ni garder

> *« Ça ne va pas, remets Apparence et Style comme c'était avant. Et quand on
> clique sur habillage des instruments — qu'on va changer en Instruments et
> interface — ça s'ouvre, et là on peut changer la couleur des instruments et
> aussi l'interface. Fais-moi une maquette pour être sûr. »*

**LA PALETTE EST REDEVENUE CE QU'ELLE ÉTAIT.** Repliée en cinquante pixels au
repos, dépliée elle reprend ses 212 px et ses vingt-trois commandes, avec son
pliage et sa croix. Deux choses seulement ont changé : le bouton « Apparence »
que j'y avais ajouté a disparu, et le bouton « Peinture » a gardé le mot qui
lui manquait.

L'entrée de la fenêtre a changé trois fois en une journée — un bouton ajouté
dans la palette, puis celui de la barre du haut, puis celui-ci. **Trois
versions pour trouver que la porte était déjà là.**

**LE BOUTON « HABILLAGE » N'AVAIT JAMAIS RIEN OUVERT.** Il faisait DÉFILER dix
habillages d'instruments : un clic, un message qui passe, et neuf clics de plus
pour revenir sur celui qu'on venait de quitter. On ne choisissait pas, on
tombait dessus. Il ouvre maintenant une fenêtre où les neuf — on y vient — se
voient : chaque vignette montre la règle, l'équerre, le rapporteur et la mine
du compas **dans les couleurs de cet habillage-là**, lues dans le code du
dessin et non recopiées.

**ET LE CHOIX NE SURVIVAIT PAS À LA FERMETURE.** Mesuré :

    choisi   : Pop Art 🍭   localStorage geoToolStyle = popArt
    rechargé : Défaut       localStorage geoToolStyle = popArt

`geoToolStyle` était **écrit depuis toujours et jamais relu**. Dix habillages,
aucun qui tienne jusqu'au lendemain, et rien pour le dire : l'application
repartait sur quelque chose de parfaitement normal. C'est le genre de défaut
qu'aucune capture d'écran ne montre — il n'y a rien à voir, il faut recharger
et comparer. Et il attendait, dans un fichier où l'on a mesuré beaucoup de
choses, parce que personne n'avait jamais eu de raison de regarder là.

**NEUF ET NON DIX, ET CE N'EST PAS UN CHOIX DE GOÛT.** Trois rangées de trois
demandaient d'en retirer un. Mesurée sur les douze composantes de couleur des
quatre instruments, la distance de « Gris Moderne » au « Défaut » vaut **90**,
quand la paire suivante la plus proche vaut **162** : c'était le seul
quasi-doublon de la liste. Retirer un réglage que quelqu'un a peut-être choisi
n'est jamais gratuit — ce qui l'autorise ici, c'est qu'une clé inconnue
retombe désormais sur le Défaut au lieu de laisser la page sans habillage.

**NEUF THÈMES AUSSI, ET LES TROIS DERNIERS N'EXISTENT PAS DANS AUTABLEAU.**
C'est la première fois. Les six premiers y sont mot pour mot — mêmes jetons,
mêmes valeurs, même attribut — pour qu'une correction faite dans l'une se
transpose dans l'autre sans table de correspondance. Autableau n'en porte que
six ; il en fallait neuf. « Tableau vert », « Encre » et « Sépia » comblent des
manques de **teinte** et non de clarté : les six couvraient le chaud clair, le
bleu clair, le gris sombre, le presque noir et le contraste maximal, et il
manquait un vert, un bleu profond et un brun. Contrastes les plus bas mesurés :
**5,52 · 6,25 · 5,10** — tous au-dessus du 4,76 que rendent les mêmes éléments
sans aucun thème, qui est le vrai seuil. Si Autableau les reprend un jour,
c'est d'ici qu'il faudra les copier.

**LA SONDE M'A FAIT CORRIGER LA FENÊTRE ELLE-MÊME.** En sabotant la relecture
au démarrage, je n'obtenais qu'**un** rouge là où il en fallait deux : la
fenêtre lisait `localStorage` au lieu de demander au dessin, donc elle marquait
« Pop Art » devant un compas resté au Défaut. Le même mensonge à deux endroits,
qui s'annulait. On demande maintenant à `ToolStyle` ce qu'il vaut ; le stockage
n'est qu'un repli pour un cas qui ne devrait pas arriver.

**ET UNE MÉTHODE MORTE EST PARTIE AVEC SON BOUTON.** `cycleStyle()` n'avait
plus d'appelant dès lors que le bouton ouvrait une fenêtre. Garder une
machinerie après avoir retiré ce qu'elle servait est la faute du jour — c'est
la troisième fois en vingt-quatre heures qu'elle se présente.

**UNE QUESTION QUE JE N'AI PAS SU POSER.** La porte est la cinquième case
d'une rangée dont les quatre autres sont des bascules qui s'allument ; elle
ouvre une fenêtre et ne s'allume jamais. J'ai demandé s'il fallait lui donner
une rangée à elle, avec son nom écrit comme « Peinture ». Réponse : *« je ne
comprends pas ta question »* — et elle était en effet illisible, parce que je
l'avais posée en mots quand elle ne se voit qu'en images. Deux captures, et la
réponse est venue en trois mots. **Le coût était mesurable et il a décidé :
une rangée à elle coûtait 54 px de palette dépliée, 362 contre 416.** On garde
les 54 px. Le commentaire au-dessus du bouton porte ce chiffre, pour que
personne ne refasse l'arbitrage à l'aveugle — et il a été corrigé du même
coup : il parlait encore de dix habillages quand ils sont neuf depuis une
heure. Un commentaire qui survit à ce qu'il décrit est la même faute que la
machinerie qui survit à son bouton, en moins visible.

**Sabotages mesurés : 2 rouges en retirant la relecture de `geoToolStyle`, 1
en écrivant une couleur de vignette en dur, 1 en passant les habillages à deux
colonnes.**

---

### 141. La grammaire, premiere pierre : ce qui n'est pas lu doit etre rendu

> *« J'aimerais bien faire la grammaire, ce serait vraiment cohérent. »*

**CE QUI EST EN PLACE AUJOURD'HUI.** Chaque tournure que le logiciel comprend
est relue par son propre motif. **Et mon chiffre était faux, lui aussi.**
J'avais écrit « `cslLirePhrase` compte 113 expressions régulières », deux fois
faux : `cslLirePhrase` ne fait que **39 lignes** et ne porte **aucune**
expression régulière — elle ne fait qu'aiguiller. Mesuré pour de bon :

| | mesuré |
|---|---|
| méthodes `csl*` | **158** |
| lignes | **9836** |
| `.test(` | **315** |
| motifs `/…/` | **809** |
| gestionnaires de famille atteints par l'aiguillage | **31** |

Ajouter une tournure, c'est ajouter un motif ; en oublier une, c'est un
silence.

**ET LA PHRASE QUE J'AI DONNÉE EN EXEMPLE ÉTAIT FAUSSE.** J'ai écrit ici, dans
le README, dans l'en-tête de la sonde et dans un message de commit que *« Trace
la perpendiculaire **a** (AB) »* — le « à » sans accent — ne faisait rien, en
silence. **Mesuré ensuite sur le logiciel réel : elle marche, et depuis
toujours.** Le motif accepte `(?:à|a|au)`. Je ne l'avais jamais exécutée : je
l'avais lue dans mes propres notes et recopiée quatre fois. Une brique posée
sur un défaut qui n'existe pas reste une brique correcte, mais le journal doit
dire laquelle des deux choses était vraie. **Dix-sept variantes de la famille
passées au logiciel : quatorze fonctionnent.** Ce qui échoue est ailleurs, et
pire — voir l'entrée suivante.

**CE QUE LA BRIQUE EST.** Un lecteur de **groupe nominal** : une tête, son
nom, ses qualificatifs, et ses compléments, chacun introduit par une
préposition et valant des lettres, une mesure, une couleur, ou **une autre
désignation**. « le cercle de centre A et de rayon 3 cm » donne une tête
`cercle` et deux compléments nommés. « a (AB) » et « à (AB) » donnent, eux,
**exactement la même lecture** — c'est tout l'intérêt : une seule règle là où
il fallait deux motifs.

**CE QU'ELLE N'EST PAS : BRANCHÉE.** Cinq mentions dans `index.html`, les cinq
siennes. Rien ne l'appelle. C'est la seule façon honnête de poser une pierre
sous 232 réponses qui marchent déjà, et la sonde l'**exige** : un appel ajouté
depuis l'application donne 2 rouges.

**CE QU'ELLE EST INTERDITE DE FAIRE : SE TAIRE.** Deux invariants, exigés
exactement. Aucun **trou** dans le groupe : les intervalles consommés doivent
le PAVER. Et aucun **silence** à la fin : ce que le lecteur n'a pas compris
revient dans `reste`, à sa position, et `texte + reste` doit redonner la
tranche d'origine caractère pour caractère. C'est le second qui compte, et
c'est celui que j'ai failli oublier : un lecteur qui lirait « la
perpendiculaire » et laisserait tomber « à (AB) » ne laisserait **aucun
trou** — le trou serait APRÈS lui.

**J'AVAIS ANNONCÉ 58 PHRASES. IL Y EN A 154.** C'est la première chose que la
mesure a corrigée, avant la première ligne de code gardée. Sur les 232 phrases
du catalogue, **154** portent un groupe nominal lisible et **36** en imbriquent
un autre. Les comptes sont inscrits dans la sonde comme des **planchers** et
non des égalités : exiger 154 exactement la rendrait rouge le jour où l'on
ajoute une phrase, et une sonde qu'il faut réparer à chaque ajout finit par
être désarmée.

**CE QUE LA MESURE A TROUVÉ, ÉTAPE PAR ÉTAPE.** Les queues de phrase non lues
sont passées de **111 à 48**, et chaque palier était un défaut nommé :

| ce qui manquait | queues restantes |
|---|---|
| départ | 111 |
| le nom posé après la tête — « triangle **ABC** » | 79 |
| la mesure avant ce qu'elle mesure — « de 4 cm **de côté** » | 74 |
| les lettres jusqu'à huit (ABCDEF), les prépositions qui manquaient | 58 |
| les transformations, cm², la ponctuation finale | 48 |

Ce qui reste est **nommé et non caché** : les propositions de contrainte
(« tel que AB = 5 cm », « dont les angles mesurent… »), la coordination de
deux groupes (« et ses diagonales »), les objets à nom propre (« la droite
d'Euler »). Chacune revient entière dans `reste`. Une brique qui rend ce
qu'elle n'a pas compris peut être posée sans danger ; une brique qui l'avale
ne peut pas.

**DEUX DÉFAUTS DE STRUCTURE QUE LE TEXTE NE MONTRAIT PAS.** Le pire genre :
pas un caractère ne manquait, et la lecture était fausse.

Le premier : *« l'intersection du cercle de centre A **et** du cercle de centre
B »* rattachait le second cercle au **centre** du premier. Le centre avait donc
deux valeurs, un point et un cercle, ce qui ne veut rien dire. Le « et »
appartient au niveau qui peut s'en servir, et c'est le plus extérieur. Et quand
j'ai posé cette règle, je l'ai posée **au mauvais endroit** : la faute était
dans la boucle des valeurs multiples que je venais d'écrire, pas dans celle que
je surveillais.

Le second : *« la droite d'Euler »* donnait le point **« E »** et laissait
« uler ». Le lecteur prenait **tout mot capitalisé** pour un nom d'objet — il
aurait fait de même avec Thalès, Pythagore, ou un point nommé Nord.

**ET LA SONDE M'A CORRIGÉE DEUX FOIS.** Elle **plantait** au lieu d'échouer,
en lisant un `app.objects` qui n'existe pas — la collection s'appelle
`entities` : une sonde doit échouer, pas planter. Et son assertion sur
« d'Euler » **ne pouvait pas attraper la faute pour laquelle je l'avais
écrite** : je demandais que le NOM ne soit pas « E », or le « E » tombait dans
un COMPLÉMENT. Le sabotage l'a montré en ne donnant qu'un rouge, et pas celui
que j'attendais. Elle ramasse maintenant toutes les lettres lues, nom et
compléments ensemble, et le même sabotage en donne trois.

**Sabotages mesurés : 3 rouges en mettant `reste` à null, 2 en retirant la
règle du « et » au-delà de la profondeur 0, 3 en retirant la garde « une
majuscule suivie de minuscules est un mot », 2 en ajoutant un appel au lecteur
dans l'application. J'avais annoncé 2 / 1 / 1 / 1 : trois des quatre étaient
faux.**

---

### 142. L'asymetrie d'une seule ligne, et la ligne morte posee a cote

> *« Maintenant. »*

**LE DÉFAUT QUE J'ANNONÇAIS N'EXISTAIT PAS.** J'ai dit et écrit quatre fois —
dans l'en-tête d'une sonde, dans le README, au journal, dans un message de
commit — que *« Trace la perpendiculaire **a** (AB) »*, le « à » sans accent,
ne faisait rien en silence. **Mesuré sur le logiciel réel : elle marche, et
depuis toujours.** Le motif accepte `(?:à|a|au)`. Je l'avais lue dans mes
propres notes et recopiée sans jamais l'exécuter une seule fois. Les trois
textes sont corrigés dans le dépôt ; le message de commit, lui, est écrit pour
de bon, et c'est cette entrée-ci qui le rattrape.

**DIX-SEPT FAÇONS DE LE DIRE, PASSÉES AU LOGICIEL.** Quatorze marchaient.
Quatre échouaient — et la sonde en a trouvé une que ma mesure à la main avait
manquée. Voici ce qu'elles donnaient :

| phrase | avant |
|---|---|
| « la parallèle **passant par C à (AB)** » | **trace la droite (AB)** |
| « la perpendiculaire **passant par C à (AB)** » | refus : « À quelle droite ? » |
| « ... passant par **le point C** » (perp. et par.) | refus : « Par quel point ? » |

**LE PIRE N'EST PAS LE REFUS, C'EST LE FAUX OBJET.** On demandait une
parallèle, on recevait **la droite elle-même**, sans un mot. Et la cause tenait
en une ligne :

    /perpendiculaire|parall[èe]le\s+[àa]|médiatrice|bissectrice|hauteur/

« perpendiculaire » suffisait seule à entrer dans le gestionnaire ;
« parallèle » devait être suivie de « à ». Inversée, la parallèle n'entrait
pas, tombait chez le traceur de droites ordinaires, et celui-ci faisait très
exactement ce qu'on lui demandait : tracer (AB). **Deux comportements pour une
seule faute** — un refus propre d'un côté, un faux objet de l'autre — et rien
dans le code ne disait que c'était la même.

**CE QUE LA BRIQUE APPORTE.** Le lecteur rend les compléments **avec leur
nom** : « à (AB) » est le complément `a`, « passant par C » le complément
`passantPar`. Leur **ordre dans la phrase ne change pas leur nom**, et c'est
tout ce qu'on vient chercher. Là où le code découpait la phrase à « passant
par » — ce qui laissait une tête vide dès que l'ordre s'inversait — il demande
maintenant au lecteur. Le découpage d'origine **reste** et sert quand le
lecteur ne trouve pas son compte : une brique qui se substitue d'un coup à ce
qui marche est une brique qu'on ne peut plus retirer.

**UNE SEULE PORTE, ET LA SONDE LA COMPTE.** Tout passe par
`cslLireObliqueAuLecteur`, trois lectures du lecteur hors de lui-même, pas une
de plus. Une famille de plus devra ouvrir **sa** porte, nommée, et ce compte
deviendra rouge — c'est voulu : on ne branche pas une grammaire par
inadvertance. Et la porte **ne rend que du texte**. Si elle posait des objets,
la grammaire se mettrait à décider, et une brique qui décide ne se retire plus.

**UN SABOTAGE N'A RIEN DONNÉ, ET C'EST LUI QUI A SERVI.** J'avais élargi le
motif de « passant par » avec un `(?:le\s+point\s+)?`. Je l'ai retiré pour
voir rougir la sonde : **elle est restée verte.** Le lecteur, en dessous,
faisait déjà tout le travail. Une ligne qu'on supprime sans qu'une sonde
bronche n'est pas une correction, c'est **du poids mort posé à côté de la
vraie** — et elle aurait vécu là des années, à l'air utile. Elle est partie.
En la cherchant j'ai d'ailleurs vu que la ligne 45523 portait ce motif élargi
**depuis toujours** : ce n'était même pas une idée neuve.

**Sabotages mesurés : 2 rouges en remettant l'asymétrie, 5 en retirant la
porte du découpage de tête, 4 en la retirant du chemin du point, 1 en la
rendant capable de poser un objet. Et 0 pour la ligne morte, ce qui est le
seul résultat de la journée qui ait changé le code dans l'autre sens.**

---

### 143. Une touche de plus, et la rangee s'est brisee

> *« Rajoute aussi dans le mode nu un bouton plein écran (en bas toujours). »*

**LE MOT « NU » N'EST PAS DANS LE CODE.** Deux modes y répondaient : le mode
lecture, avec son dock du bas, et le mode tableau, que le README du dépôt
appelle littéralement *« l'écran nu »*. Les deux ont une barre en bas, aucun
n'a de bouton plein écran. J'ai demandé, au lieu d'en choisir un à pile ou
face : **le mode tableau**. Et poser la question coûtait moins cher que de
construire la mauvaise moitié — c'est la deuxième fois aujourd'hui.

**LE SEUL BOUTON DE PLEIN ÉCRAN DU LOGICIEL VIT DANS LA BARRE DU HAUT**, que ce
mode cache. Au tableau, là où projeter plein écran sert le plus, il fallait
donc **sortir du mode** pour y entrer. La touche se range du côté du lecteur,
contre « Quitter », parce que c'est un geste d'écran et non un outil de tracé.

**SON DESSIN NE PEUT PAS MENTIR.** Les deux icônes sont dans la page, et c'est
`html:fullscreen` — l'état du **navigateur lui-même** — qui choisit laquelle
paraît. Aucun drapeau à tenir d'accord, donc aucun à désynchroniser le jour où
l'on sort du plein écran par Échap, par F11 ou par le menu du système. C'est la
même doctrine que les thèmes : par construction, pas par entretien.

**ET LA DIX-HUITIÈME TOUCHE A BRISÉ LA RANGÉE.** Mesuré en la posant : à
768 px, la rangée unique passait **à deux étages**, et la barre de 61 à 99 px.
C'est une promesse que vous aviez demandée — *« on reste sur une rangée »* — et
une sonde la garde. Il fallait trouver 30 px. Trois endroits les tenaient, et
les trois étaient des défauts :

| ce qui prenait la place | mesuré | après |
|---|---|---|
| le rang des étapes, qui ne suivait pas les paliers | 48 px, police 22 px, **souvent vide** | 36 px |
| le 🔗, un **emoji** au milieu de onze dessins au trait | 42 px | 36 px, dessiné |
| « Quitter », 10 px de marge au palier le plus serré | 65 px | 53 px, **le mot reste** |

Le rang était le plus beau des trois : à 768 px, **l'élément le plus large de
la barre** était un espace vide, parce que tout le reste avait appris à
rétrécir et pas lui.

**ET AVEC LES TROIS, ÇA TENAIT À ZÉRO PIXEL PRÈS.** 419 + 319 + 2 = 740 pour
740 disponibles, et le flex repliait **quand même** la rangée, au sous-pixel.
Une largeur qui passe au pixel près ne passe pas : une police un peu
différente et elle casse. L'écart entre touches passe donc à 1 px sous 880 px,
ce qui rend 19 px, et la sonde exige maintenant **au moins 10 px de marge** à
chacune des sept largeurs — mesurer « une rangée » ne suffisait pas, il faut
mesurer de combien elle tient.

**DEUX FAUTES ÉTAIENT DANS LE CSS, ET LA MESURE LES A DITES L'UNE APRÈS
L'AUTRE.** D'abord j'avais accroché les trois sélecteurs du dessin à
`body.gm-tableau` : Échap quitte le mode, la classe tombe, et **les deux icônes
paraissaient ensemble**. Invisible, puisque la barre est cachée hors du mode —
une faute qui aurait attendu le jour où cette touche sert ailleurs. Je les ai
donc désaccrochés ; ils ont alors **perdu** contre
`body.gm-tableau #gmTableauBarre button > svg { display: block }`, plus
spécifique, et les deux paraissaient **avant** le plein écran. La spécificité se
prend sur la **classe du bouton lui-même**, qui ne doit rien au mode. Deux
versions fausses pour trois lignes de style, et chacune n'a été vue qu'en la
mesurant.

**ET C'EST LA SONDE QUI A ATTRAPÉ MON AJOUT.** L'assertion « la barre porte
dix-sept touches » a rougi avant que je n'aie rien dit. Le compte est relevé à
dix-huit **en le disant**, et la section 28 mesure que la rangée tient
toujours : un compte relevé sans mesurer la rangée aurait caché une barre à
deux étages.

**Sabotages mesurés : 3 rouges en retirant la touche, 4 en rendant l'écart à
2 px — la rangée tient alors à zéro pixel près, et c'est la marge de 10 px qui
le dit —, 1 en rendant au rang ses 48 px fixes, 2 en rendant la spécificité du
dessin au mode, les deux icônes paraissant ensemble.**

---

### 144. Non, la grammaire n'est pas faite : une famille sur trente et une

> *« On est bon sur la grammaire ? »*

**NON, ET LE CHIFFRE LE DIT.** Mesuré, pas estimé : l'aiguillage des consignes
mène à **trente et un gestionnaires de famille**, et **un seul** passe par le
lecteur de désignation. C'est `cslDroiteRemarquable`, et seulement pour deux
choses : où commence la désignation, et quel est le point de passage. Le
découpage d'origine est resté derrière lui, et la médiatrice, que le même
gestionnaire traite, ne passe pas par le lecteur du tout.

**ET MON CHIFFRE SUR L'ÉTAT DES LIEUX ÉTAIT FAUX, LUI AUSSI.** J'ai écrit trois
fois — en-tête de sonde, README, journal — que *« `cslLirePhrase` compte 113
expressions régulières, 577 lignes »*. Deux fois faux : `cslLirePhrase` fait
**39 lignes** et ne porte **aucune** expression régulière, elle ne fait
qu'aiguiller. Les motifs sont dans les gestionnaires :

| | mesuré |
|---|---|
| méthodes `csl*` | **158** |
| lignes | **9836** |
| `.test(` | **315** |
| motifs `/…/` | **809** |
| familles atteintes par l'aiguillage | **31** |
| familles passant par le lecteur | **1** |

C'est la **deuxième fois de la journée** qu'un chiffre recopié de mes notes se
révèle faux à la première mesure — après l'accent de « perpendiculaire a (AB) »,
qui marchait depuis toujours. Les deux fois, le défaut annoncé était plus beau
que le défaut réel, et les deux fois la mesure a rendu quelque chose de plus
utile : une asymétrie d'une seule ligne qui traçait le mauvais objet, et ici un
dénominateur honnête. **Une note n'est pas une mesure, et une note écrite par
moi n'en est pas davantage une.**

**CE QUI EST VRAIMENT FAIT.** Le lecteur existe, il tient sous les 232 phrases
du catalogue sans trou ni silence (154 groupes lus, 36 imbriqués, 48 restes
rendus en clair), il est joint par une porte unique que la sonde compte, et il
a servi à réparer un vrai défaut : « la parallèle passant par C à (AB) » traçait
la droite (AB). **Ce qui reste, c'est trente familles**, et chacune demandera sa
porte, sa mesure et son sabotage.

**Aucune version n'est touchée par cette entrée : rien n'a changé dans le
logiciel, seuls trois textes qui disaient faux ont été corrigés.**

### 145. Le panda comme toise

Il m'a envoyé la photo d'une feuille d'exercice : « Animaux compassés : Le
Panda », dix-huit lignes à suivre au compas, un vrai devoir de classe. Puis :
« Ce serait idéal si Geomaster avec sa grammaire le comprenait. »

La tentation était de lire les dix-huit lignes, de deviner lesquelles passent,
et d'annoncer un chiffre. J'avais déjà fait ça trois fois cette semaine et
les trois fois le chiffre était faux. Alors la feuille est devenue la mesure :
une sonde qui exécute les dix-huit lignes **telles qu'elles sont écrites** et
dit, ligne par ligne, si le résultat est celui annoncé.

**Recopiée mot pour mot.** « Tracer au milieu de la page », les cercles nommés
à plat C1 C2 C3, la clause après le point-virgule : rien n'est redressé. Une
toise qu'on redresse ne mesure plus la feuille, elle mesure ma patience. Et
chaque ligne est jugée sur **sa** promesse, pas sur l'absence d'erreur : le
point existe, le cercle a ce centre et ce rayon à 0,12 cm près, les deux
points d'intersection sont bien les croisées des deux cercles — calculées à
part, analytiquement, pas relues dans le logiciel — et celle qu'on nomme C est
la plus proche de Q.

**Mesuré : quatre lignes sur dix-huit. 3, 4, 6 et 18.**

Mon estimation à la lecture disait six, et nommait 2, 3, 4, 6, 9 et 10. Quatre
de ces six noms étaient faux. C'est la quatrième fois cette semaine qu'un
chiffre que j'avais écrit sans l'exécuter s'est effondré au premier passage
de la machine, et la quatrième fois que ce qui le remplace est plus utile que
ce qu'il disait.

**La partition est épinglée dans les deux sens.** Les lignes tenues doivent
être exactement ces quatre, et les lignes manquées exactement les quatorze
autres. La seconde moitié est celle qui compte : sans elle, réparer une ligne
passerait inaperçu et la toise cesserait de mesurer le jour où elle sert.
Avec elle, **toute réparation fait rougir la sonde** — il faut alors déplacer
la ligne d'une liste à l'autre, c'est-à-dire l'écrire.

Trois sabotages, dont un à l'envers. Cesser de retenir les noms de cercles :
deux rouges, et ce sont bien 3, 4 et 6 qui tombent. Fausser d'un centimètre le
rayon lu : deux rouges, plus une seule ligne tenue. Et **réparer** : exclure
« milieu de la page » de l'aiguillage vers la famille du milieu — deux rouges
aussi, et la mesure dit plus que je n'attendais, cette seule exclusion remonte
**1 et 2 d'un coup**, pas une.

Un quatrième essai n'a donné **aucun** rouge, et c'est le plus instructif : mon
`sed` ne mordait pas sur le fichier — une espace de trop dans le motif — si
bien que la sonde avait tourné sur l'artefact intact. Un sabotage qui ne
s'applique pas ressemble trait pour trait à un sabotage qui ne prouve rien.
Depuis, je lis la ligne après l'avoir sabotée avant de croire le vert.

Au passage, le diagnostic de la ligne 1 n'est pas celui que je croyais. « Tracer
au centre de la feuille un point Q » marche. « Tracer au milieu de la page un
point Q » ne marche pas. Ce n'est pas la place qui gêne, c'est le mot
*milieu* : un `/milieu/` nu, à l'aiguillage, happe la phrase et la donne à la
famille qui cherche le milieu d'un segment. La page n'est pas un segment.

**Aucune version n'est touchée par cette entrée : rien n'a changé dans le
logiciel, la sonde seule est nouvelle. La suite complète compte désormais 171
sondes.**

### 146. Une place n'est pas un objet

Premier défaut de la feuille du panda, et le plus bête : « Tracer au milieu
de la page un point Q » ne traçait rien.

Mon diagnostic était faux. Je croyais que le logiciel ne savait pas où poser
un point quand on lui dit l'endroit. Une mesure de trois phrases a suffi :
« Tracer au centre de la feuille un point Q » **marche**. « Tracer au milieu
de la page un point Q » ne marche pas. Ce n'est pas la place qui gêne, c'est
le mot *milieu* : un `/milieu/` nu, à l'aiguillage, happe la phrase et la
donne à la famille qui cherche le milieu d'un segment. La page n'est pas un
segment.

La réparation bon marché était d'exclure « milieu de la page » de cette seule
ligne. Elle marchait — c'est même avec elle que j'ai saboté la toise à
l'envers. Mais c'est un trente-deuxième motif, et ce n'est pas ce qu'il a
demandé. Il a demandé que la grammaire comprenne la feuille.

**Alors la place devient une notion du lecteur.** Une tournure (« au milieu
de », « en haut de », « en bas à droite de », « dans », « sur »), un
déterminant, et un **support** : page, feuille, cahier. Il faut **les deux
moitiés** : « au milieu de la page » est une place, « au milieu de [AB] » est
un milieu, et c'est le support qui les sépare. Sans cette exigence, le lecteur
mangerait les vrais milieux et la réparation coûterait plus cher que la panne.

**Et une seule porte, nommée : `cslOterLesPlaces`.** La place est du bruit pour
les trente et une familles ; on l'ôte une fois, avant l'aiguillage, au lieu de
l'exclure trente et une fois. La phrase de l'élève, elle, reste entière dans
le cahier — c'est `phraseEleve` qui devient la consigne de l'étape, place
comprise. On ne réécrit pas ce qu'il a écrit.

**Mesuré : la toise du panda passe de 4 sur 18 à 6 sur 18.** Les lignes 1 et 2
rejoignent 3, 4, 6 et 18. Je n'attendais qu'une ligne ; la mesure en a rendu
deux.

Et la toise a rougi. C'était tout son objet : deux rouges, parce que la
partition épinglée ne correspondait plus, donc il a fallu déplacer les deux
lignes d'une liste à l'autre — c'est-à-dire l'écrire. Une réparation qui
passe en silence ne se verrait jamais.

La sonde de grammaire a rougi aussi, et pour une meilleure raison. Elle
comptait « le lecteur n'est lu qu'à trois endroits — la porte et ses deux
gardes », un nombre. Une seconde porte a fait **4**, et le rouge a forcé à
changer la forme de la règle sans en changer le fond : elle épingle maintenant
la **liste** des portes nommées, et surtout elle exige qu'aucune lecture du
lecteur ne traîne hors de ces portes et de leurs gardes — on ôte le corps des
portes, et ce qui reste ne doit être que des gardes
`&& window.GM_DESIGNATION)`. C'est une meilleure sonde qu'avant : elle ne
compte plus, elle vérifie.

**Sabotages mesurés sur la place.** Ôter l'exigence de support, pour que toute
tournure devienne une place : 1 rouge en section 8 — et `probe-catalogue.js`
en rend 1 de son côté, deux filets indépendants. Ne plus appeler la porte :
2 rouges, plus 2 sur la toise du panda. Retirer « feuille » des supports :
1 rouge.

**Et là où le filet n'est pas** : avec une place gloutonne,
`probe-codage-milieu.js` reste **verte**. La sonde qui porte le mot « milieu »
dans son nom ne voit pas qu'on vient de manger les milieux. Je l'écris ici
plutôt que de la corriger dans le même commit — mais c'est le genre de chose
qu'on découvre seulement en sabotant, jamais en lisant.

Au passage, le tableau de `tests/README.md` était **rompu depuis la 142** : le
rang de la grammaire contenait `` `(?:à|a|au)` ``, dont les barres coupaient la
cellule en quatre. Markdown ne protège pas les barres dans les accents graves.
Échappées, et toutes les lignes du tableau vérifiées : trois barres non
échappées chacune, sans exception.

Restent douze lignes du panda. La suivante est le pluriel — « les cercles de
centres X et Y », qui invente un point, ne trace qu'UN cercle, et se tait.

### 147. Le pluriel, et le faux objet qui vaut moins que le silence

Deuxième défaut de la feuille du panda : « Tracer les cercles de centres E et
F et de rayon 2 cm », quatre fois dans la feuille (lignes 11, 14, 15, 17).

**J'avais écrit que cette ligne se taisait. C'est faux, et c'est pire.** Elle
répond — « Cercle de centre A de rayon 2 cm » — en traçant UN cercle sur un
point A **inventé**, alors que E et F sont déjà sur la feuille. Un silence,
l'élève le voit. Une réponse fausse qui a l'air juste, il la recopie.

La cause était dans la grammaire, et nette à la mesure : sur cette phrase le
lecteur ne voyait pas le cercle **du tout**. Il tombait sur le mot « rayon »
pris pour une tête, parce que « cercles » n'était pas dans les têtes et
« de centres » pas dans les prépositions. Le singulier, lui, se lisait
parfaitement et sans rien laisser. **Deux entrées dans deux listes** ont suffi
pour que la tournure entière se lise : centre = [E, F], rayon = [2 cm].

Le reste est une porte, la troisième : `cslLireCerclesAuPluriel`, qui ne rend
que du texte — les noms des centres et la mesure, tels qu'ils sont écrits. La
famille des cercles décide ensuite. Une porte qui poserait les objets ferait
de la grammaire un juge, et une brique qui juge ne se retire plus.

**Et le refus compte autant que le tracé.** Quand un centre nommé n'existe
pas, la bonne réponse n'est pas d'en inventer un : c'est de le dire. « Tracer
les cercles de centres Y et Z » répond « Je ne connais pas Y. » et ne trace
rien. La sonde vérifie les deux, sans quoi le point inventé reviendrait par la
porte de service.

**Mesuré : la toise passe de 6 sur 18 à 7 sur 18.** Une seule ligne des quatre
au pluriel a bougé, la 11. Les trois autres — 14, 15, 17 — demandent G et H,
que les lignes 12 et 13 ne savent pas encore placer, et chaque ligne est jugée
sur SA promesse. Le pluriel achète donc une ligne aujourd'hui et en débloquera
trois le jour où la clause après le point-virgule sera lue.

**LA SONDE DE GRAMMAIRE A MORDU, ET MIEUX QU'AVANT.** La section 5 avait été
réécrite à l'entrée précédente : elle ne compte plus les portes, elle exige
qu'aucune lecture du lecteur ne traîne hors d'elles et de leurs gardes. À
l'ajout de la troisième porte, elle n'a pas dit « 5 au lieu de 4 », elle a dit
**où** la lecture traînait. C'est toute la différence entre compter et
vérifier, et c'est la première fois qu'elle me la montre.

**Sabotages mesurés** : ôter « cercles » des têtes, 5 rouges en grammaire et 2
sur la toise ; faire qu'un centre inconnu s'invente de nouveau, 1 et 2 ;
ne tracer que le premier centre, 3 et 2.

**Et un quatrième qui n'a rien donné — donc une de mes phrases était fausse.**
J'avais écrit, en commentaire dans le code, que le pluriel devait figurer
AVANT son singulier dans la liste des prépositions, « sinon de centre mordrait
d'abord ». Saboté en inversant les deux : **zéro rouge**. La raison est dans
`motIci`, qui exige une frontière de mot — « de centre » bute sur le « s » de
« centres » et rend 0. L'ordre est gardé parce qu'il se lit mieux, et le
commentaire dit maintenant ça au lieu d'inventer une protection. C'est la
deuxième fois cette semaine qu'un sabotage à zéro rouge débusque une
justification que personne n'avait vérifiée, la mienne comprise.

Restent onze lignes. La suivante est la clause après le point-virgule — « il
coupe le cercle C2 en deux points dont le plus près de Q est appelé C » — qui
bloque à elle seule les lignes 7, 8, 9, 10, 12, 13, et derrière elles 14, 15
et 17.

### 148. Sept lignes d'un coup, et une qui redescend

Deux réparations, et la toise du panda passe de 4 à 11 lignes sur 18. Ce
n'est pas la mesure qui m'intéresse le plus dans cette entrée.

**LE CERCLE SE DÉSIGNE AUSSI PAR SON NOM.** « Nommer A et B les points
d'intersection de C1 et C2 » refusait — « De quoi et de quoi ? » — alors que
C1 et C2 étaient sur la feuille et que leurs noms étaient retenus. **Et ma
cause était fausse** : j'avais écrit que c'était le double nom qui bloquait.
Six tournures de la même phrase refusent, et le singulier aussi : ce n'est donc
pas le double nom, c'est la désignation par nom.

Deux manques dans la grammaire, tous deux mesurés avant d'être réparés :
« d'intersection de » n'était pas une préposition — la liste ne portait que
« intersection de », sans l'élision — si bien que la tête « les points »
était lue et toute la fin laissée dehors ; et un nom à chiffre était
**tronqué** : « le cercle C1 » se lisait « le cercle C » en laissant « 1 »
derrière. Une quatrième porte, `cslLireCroisesAuLecteur`, rend les deux
désignations en texte ; l'application va voir ensuite si elles désignent
quelque chose.

**DEUX NOMS POSENT DEUX POINTS.** La famille de l'intersection posait le point
du haut et annonçait « celui du haut est pris » : B était perdu, et la figure
se bâtissait sur un B inventé ailleurs.

**LE POINT-VIRGULE SÉPARE COMME LA VIRGULE.** Le découpeur connaissait la
virgule et le point devant « il coupe », pas le point-virgule — que les
énoncés de collège emploient plus que la virgule. Mesuré avant : la phrase
perdait une moitié **en silence**, et pas toujours la même — le cercle sur la
ligne 7, le segment sur la 9, le point G sur la 12.

**ET LA LIGNE 11 EST REDESCENDUE.** Elle était tenue pour rien : E et F
existaient par accident, posés par les lignes 9 et 10 qui perdaient leur
segment en silence. Le point-virgule a supprimé l'accident, donc la 11 échoue
maintenant pour la bonne raison. **Une toise qui ne monte que ne mesure rien** :
celle-ci descend quand une réussite était fausse, et c'est la première fois
qu'elle me le montre.

**LE DÉFAUT QUE LA MESURE A TROUVÉ EN CHEMIN, ET QUI VAUT PLUS QUE LA FEUILLE.**
Les lignes 7 et 8 tracent bien le cercle et calculent bien les deux croisées :
elles prennent **la mauvaise des deux**. « dont le plus près de Q » n'est pas
lu, et le logiciel prend celui du haut. En cherchant pourquoi la ligne 9
échouait ensuite, j'ai trouvé bien pire : la réponse de la ligne 7 est
« **Q** et C — croisement ». Le mot Q, lu dans « le plus près de Q », est
pris pour un nom À POSER, et un SECOND point nommé Q naît sur une croisée.
Tout ce qui s'appuie sur Q suit : mesuré, le cercle C3 — de centre Q et de
rayon 4 cm — se retrouve avec un rayon de **7,87 cm** sur le logiciel d'avant
ce travail, et de **11,27 cm** après, parce qu'on y pose désormais les deux
croisées et que le faux Q tombe ailleurs. **Le défaut n'est pas de moi, son
ampleur l'est** — je l'écris plutôt que de m'en arranger. La même chose se voit
en petit dans la sonde : « Nommer A le point d'intersection de C1 et C2 » pose
un point parasite nommé **C**, pris dans « C1 » où il ne nomme pas un point
mais un cercle. Je l'ai épinglé dans la sonde au lieu de la laisser verte sur
un objet parasite : le jour où l'on réparera, cette assertion rougira.

**Sabotages mesurés**, cinq, tous mordants : ôter le chiffre de la lecture des
noms, 6 rouges en grammaire et 2 sur la toise ; ôter « d'intersection de » des
prépositions, 6 et 2 ; ne plus consulter la porte des croisés, 7 et 2 ; ne
poser que le premier des deux noms, 5 et 2 ; ôter le point-virgule des
séparateurs, 1 et 2.

Restent sept lignes : 7, 8, 9, 10, 11, 16, 17. La prochaine réparation est
celle du nom reposé, et après elle le choix entre deux croisées — « le plus
près de Q », « qui n'appartient pas au segment [OQ] ». Ce sont deux notions de
grammaire, pas deux motifs.

### 149. Un nom cité n'est pas un nom à poser

Cinq lignes de la feuille d'un coup, de 11 à **16 sur 18**, avec une seule
réparation — et la réparation était plus petite que le défaut.

J'avais annoncé deux chantiers : lire le choix entre deux croisées, et
empêcher qu'un nom déjà pris soit reposé. **La mesure a montré que c'était un
seul chantier, et que la moitié du travail était déjà faite.**

Le filtre qui choisit entre deux croisées **existait**, et savait déjà lire
« le plus près de » comme « le plus loin de ». Il n'était jamais **alimenté** :
la condition n'était cherchée que dans les tournures en « tel que », et un
énoncé de collège écrit « en deux points dont le plus près de Q est appelé
C ». J'aurais pu écrire un lecteur de conditions ; il suffisait de brancher le
tuyau.

Et la clause en « dont » n'étant exclue de rien, le Q qu'elle **cite** était
pris pour un nom à poser. Comme le code **déplace** un point dont le nom est
déjà pris, le vrai Q partait sur une croisée, et le cercle C3 — de centre Q,
rayon 4 cm — se retrouvait avec 7,87 cm. Tout ce qui s'appuyait dessus suivait,
sans un mot de refus.

**Les deux défauts avaient la même cause.** La zone où l'on cherche les noms à
poser excluait le « tel que » par une découpe à l'index du mot ; il suffisait
d'en ôter la condition quelle que soit la tournure qui l'introduit. Ce qui
reste nomme, le reste cite. Deux lignes au même endroit, et cinq lignes de la
feuille.

**C'est la troisième fois de la journée que la mesure rend le travail plus
petit que l'annonce**, et la troisième fois que l'annonce était de moi. Place,
pluriel, nom cité : chaque fois j'avais décrit un chantier, et chaque fois la
machine a montré un branchement manquant.

**La sonde m'a corrigé aussi, et sur sa propre géométrie.** Mon premier socle
d'essai mettait le cercle coupé au centre Q : les deux croisées étaient alors
à 7 cm de Q **toutes les deux**, si bien que « le plus près » et « le plus
loin » donnaient le même point et que la sonde ne mesurait rien. Elle a rougi,
j'ai repris la construction de la feuille elle-même, et les deux distances
diffèrent : 9,63 cm et 11,35 cm. Une sonde qui se trompe de figure est une
sonde qui ne prouve rien, et c'est elle qui l'a dit.

La section 11 mesure **les deux sens** : non seulement le bon des deux points
est pris, mais le point cité **n'a pas bougé d'un millimètre**, et le cercle
qui s'appuie sur lui fait toujours 4 cm. Sans cette seconde moitié elle
resterait verte pendant que la figure se déforme.

**Sabotages mesurés** (grammaire · toise) : ne plus nourrir le filtre avec la
clause en « dont », 4 · 2 ; laisser la zone des noms reprendre la condition,
5 · 2 ; faire que le filtre prenne toujours le plus loin, 2 · 2.

Restent **deux** lignes. La 16 veut « la droite (OQ) AVEC le cercle C3 » — une
autre préposition — et un choix exprimé en négatif, « qui n'appartient pas au
segment [OQ] ». La 17 veut S, et un pronom au pluriel : « ILS coupent [QS] »,
là où le séparateur ne connaît que « il » et « elle ».

Et la 18 reste tenue pour une mauvaise raison, mais la raison a changé de nom :
le cercle de centre T existe parce que le **singulier** invente un centre
inconnu, là où le pluriel refuse désormais et le dit. L'invention est voulue
sur une feuille vierge ; elle fait seulement que la 18 ne mesure rien tant que
la 17 ne construit pas T.

### 150. Les dix-huit, et le dessin est un panda

La feuille est comprise en entier. Les deux dernières lignes ont demandé
**trois maillons manquants et pas une famille nouvelle** — et, surtout, la
toise **mentait** quand elle a affiché 18 sur 18 pour la première fois.

**Les trois maillons.** La 16 écrit « l'intersection de la droite (OQ) AVEC le
cercle C3 » : le lecteur joignait deux valeurs sur « et », jamais sur
« avec », donc la lecture s'arrêtait après (OQ). Trois mots dans la boucle de
jointure, et « avec » ne joint que pour ce qui se coupe — « un triangle avec
un angle droit » n'est pas une liste de deux objets, et la sonde exige les deux
moitiés. La même ligne veut un choix exprimé **en négatif**, « qui
n'appartient pas au segment [OQ] » : le filtre savait déjà trancher sur une
appartenance niée, la condition n'était simplement jamais lue après « qui »,
et la famille de l'intersection ne passait **jamais** par le filtre. La 17 veut
« ILS coupent [QS] » : la famille lisait déjà le pluriel du verbe, c'est
l'aiguillage qui ne testait que « coupe ».

**C'est la quatrième fois** que la mesure rend le travail plus petit que mon
annonce : place, pluriel, nom cité, et maintenant le choix en négatif. Quatre
fois j'ai décrit un chantier, quatre fois la machine a montré un branchement
manquant.

**Puis la toise a dit 18 sur 18, et j'ai regardé le dessin.** Ce n'était pas un
panda. Mesuré alors : G était à la bonne distance de Q — 5 cm, exactement ce
que la promesse exigeait — mais à **4,47 cm du segment [QA]** ; H tombait
**au-delà** de Q ; T était à **2,66 cm** du segment [QS]. Mes promesses ne
vérifiaient qu'une distance, et une distance seule laisse le point tourner
autour du cercle. Trois promesses exigent désormais la distance **et** la place
sur le segment : écart à la droite porteuse sous 0,12 cm, et paramètre entre 0
et 1, donc **entre** les deux extrémités. Le compte honnête est redescendu à
**15 sur 18**, puis est remonté à 18 parce que les points étaient vraiment
placés. **Regarder le dessin reste la dernière mesure** : une toise ne mesure
que ce qu'on lui a demandé de mesurer.

Et la 18 n'est plus tenue pour une mauvaise raison : T est construit par la 17,
le cercle de centre T s'appuie sur un point qui existe.

**Sabotages mesurés** : retirer « avec » du joignage, 2 rouges — la lecture
s'arrête à (OQ) et S ne naît jamais ; ne plus nourrir le filtre depuis
l'intersection, 1 — S naît **dedans**, la mauvaise des deux croisées ;
retirer le pronom « dessus », 3 — G ne naît pas du tout ; rendre l'aiguillage
singulier, 1 — T naît quand même, à **2,10 cm** du segment. Ce dernier chiffre
est le plus instructif de la journée : **un point posé n'importe où est plus
trompeur qu'un point absent**, et c'est exactement ce que la distance seule
laissait passer.

### 151. Une correction non mesurée est un mensonge de plus

On m'a demandé d'expliquer la grammaire. En rassemblant les chiffres pour
répondre, j'ai trouvé une phrase à moi, écrite dans `tests/README.md` et
restée là plusieurs jours : « `cslLirePhrase` ne fait que **39 lignes** et ne
porte **aucune** expression régulière, elle ne fait qu'aiguiller ». Elle
était présentée comme la **correction** d'un chiffre antérieur — « 113 motifs
dans `cslLirePhrase` » — que je déclarais « deux fois faux ».

**Remesuré : 608 lignes, 113 motifs littéraux, 42 branches d'aiguillage.** Et
`git` tranche sur l'autre moitié : la même méthode faisait **563 lignes** vingt
commits plus tôt, sans interruption. Elle n'a jamais fait 39 lignes.

Donc **le chiffre d'origine était juste, au motif près, et c'est ma correction
qui était inventée.** Je ne sais pas ce que j'avais compté ce jour-là —
`executerConsigneSimple`, juste au-dessus, fait 33 lignes et pourrait être la
méprise — mais peu importe : je n'avais rien mesuré, j'avais raisonné sur une
idée de l'architecture (« un aiguilleur n'aiguille que ») et écrit le résultat
comme un fait.

C'est le même défaut que celui de la toise d'hier, retourné : la toise disait
18 sur 18 parce que je ne lui avais demandé qu'une distance ; le README disait
39 lignes parce que je n'avais demandé à personne. **Une correction est une
affirmation comme une autre, et elle se mesure comme une autre** — se corriger
sans mesurer ajoute un mensonge, il n'en retire pas.

Le vrai partage, mesuré : **163 méthodes `csl*` sur 10 085 lignes, 319 `.test`,
769 motifs**, dont **608 lignes et 113 motifs dans l'aiguilleur lui-même**, qui
aiguille **et** lit. Le lecteur de désignation, lui, fait 447 lignes, 13 motifs
et 12 méthodes, et **une seule** des 42 branches passe par lui : la grammaire
propre est encore une tête d'épingle dans un sous-système à motifs.

Commit de documentation seule : ni version, ni suite — `index.html` n'est pas
touché.

### 152. Le pluriel, et le cercle de centre D

« Vas-y pour le pluriel. » J'ai commencé par mesurer ce que le pluriel fait
vraiment, tête par tête — douze phrases sur une feuille vierge — et j'en ai
trouvé trois qui répondaient **OK** en construisant autre chose que ce qu'on
demandait. En cherchant la seconde moitié, deux de plus.

**Le pire est le plus discret.** « Tracer les cercles de centres A, B et C et
de rayon 2 cm » traçait **un** cercle, de centre **D** — un point que personne
n'avait nommé, inventé parce que la porte du pluriel renonçait et que le
singulier reprenait la phrase. Trois centres écrits, un cercle tracé, aucun
refus.

Les autres : « de rayons 2 cm **et 3 cm** » donnait deux cercles de 2 cm ;
« les perpendiculaires à (AB) passant par A **et B** » n'en traçait qu'une ;
« Marquer les angles A **et B** » en marquait **trois** ; et « les parallèles
à (AB) passant par C et D » traçait **(AB) elle-même** — le `\b` du motif de
l'aiguillage exigeait le singulier, et le commentaire juste au-dessus décrit
cette faute exacte… pour le singulier, en la laissant ouverte au pluriel.

**Une consigne qui en nomme trois et en trace un, en disant OK, est pire qu'un
refus** : l'élève corrige sa figure, pas sa phrase.

**La racine est unique, et elle tient en une ligne du lecteur** : les valeurs
se joignaient sur « et » et sur rien d'autre. La virgule est la tournure
française dès qu'il y a plus de deux objets.

**Mon premier essai a donné zéro rouge.** J'avais écrit `bas[j2] === ','`,
c'est-à-dire testé la virgule à l'arrivée — or `sauterBlancs` saute `[\s,;]`
et l'avait déjà jetée avec les blancs. Il fallait regarder ce qui avait été
**sauté**, pas ce qui restait. Une mesure à zéro n'est pas une déception :
c'est la seule chose qui m'a empêché de croire la réparation faite.

Le reste suit : la porte du pluriel des obliques redonne la phrase au
singulier une fois par point, sans réécrire la famille ; les rayons se rangent
en face des centres, et un nombre qui ne tombe pas juste se **dit** au lieu de
s'arrondir en silence ; un ou deux sommets nommés sont une liste, pas un
manque.

**Sabotages mesurés** : joignage sur la virgule retiré, 3 rouges — le cercle
de centre D revient ; joignage des mesures refermé, 3 ; premier rayon donné à
tous, 1 ; porte du pluriel des obliques coupée, 2 ; `\b` remis devant
« parallèles », 1 ; sommets nommés rendus à leur sort d'avant, 1.

**Et deux limites mesurées, laissées ouvertes et écrites ici** : « les points
d'intersection **des deux cercles** » est refusé — il faut nommer les cercles ;
et « l'hexagone inscrit dans le cercle C1 » en construit un **autre**, de
centre G, au lieu de se poser dans C1.


### 153. Cinq signalements d'un seul coup, et quatre mesures prises à côté

« Quand on utilise l'outil texte, le curseur de la souris n'a pas la taille de
la police. Il reste toujours identique. Quand on met un point avec le mode
vidéoprojecteur allumé, le label du point est beaucoup plus gros. J'aimerais
bien pouvoir mettre en favori des caractères spéciaux, et que ça se retienne
d'une session sur l'autre. Comment écrire en indice ou exposant ? » Et, le même
jour : « Quand on édite un texte déjà en place, ça se décale un peu en bas. »

Quatre des cinq sont réparés. Le cinquième est mesuré et dit plus bas.

**Ce qui a été le plus long n'est aucune des réparations : ce sont mes propres
mesures, fausses quatre fois de suite.**

**Un.** J'avais annoncé : « avec l'outil texte, le canevas est en `cursor:
auto`, il n'y a jamais de curseur de texte ». C'était faux. Je lisais
`document.querySelector('canvas')` — et le premier canevas de la page est
`helpCanvasCompass`, celui du dessin d'aide du compas. La feuille s'appelle
`geoCanvas`, et elle portait bien `cursor: text`. Le vrai défaut était
exactement celui de la plainte : ce `text` est **le même à 14 qu'à 100**.

**Deux.** La feuille mesure **3000 × 2000 px dans une fenêtre de 1280 × 900**.
Mes premiers points de visée étaient calculés en fraction de sa largeur : ils
tombaient **hors de l'écran**, où aucun événement n'arrive. Trois mesures de
suite ont ainsi mesuré mon propre angle mort — un clic qui ne clique pas, une
souris qui ne survole rien.

**Trois.** J'ai d'abord posé le curseur depuis `render()`. Mesuré avec une
souris qui bouge vraiment, il était effacé au premier pixel parcouru : c'est le
**survol** qui recalcule le curseur à chaque mouvement, et il avait le dernier
mot. Le commentaire qui décrit ce piège était déjà dans le fichier, écrit lors
d'une réparation précédente — je l'ai lu après être tombé dedans.

**Quatre.** Le second appui long sur un favori ne l'enlevait pas. J'ai cru à la
marge du minuteur, puis à la largeur de la touche. La sonde a fini par dire ce
qu'il y avait **sous le pointeur** : `DIV#customModal` — la boîte « une
sauvegarde automatique a été trouvée », qui s'ouvre après un rechargement et
recouvre le clavier. L'appui allait dans le vide. Les favoris, eux, marchaient
depuis le début. La sonde refuse maintenant de presser autre chose qu'une
touche : un clavier intact ne pourra plus passer pour un défaut.

**Et une mesure à zéro qui a sauvé une réparation.** La sonde de la
réouverture exige d'abord que **les quatre réouvertures aient eu lieu** :
mesuré, elles n'avaient pas eu lieu du tout — le double-clic visait le point du
clic d'origine, alors que la ligne de base a été remontée d'une ascendante à la
validation. Quatre doubles-clics à côté donnaient un écart nul, et le décalage
aurait été déclaré réparé sans l'être. La sonde demande désormais à
l'application elle-même un point qu'elle reconnaît comme étant sur le texte.

**Le cinquième signalement : je ne l'ai pas reproduit, et je le dis.** Un point
posé pendant la projection est stocké en **police 14** comme les autres, et son
nom rend **exactement la même encre** — 51 px pour l'un comme pour l'autre,
mesurés côte à côte. Pas de clignotement, pas de taille figée. Mais en
cherchant, j'ai trouvé un écart voisin et réel : le champ où l'on **tape** le
nom d'un point restait à **14 px dans une boîte de 41 × 28** pendant que la
feuille écrivait à **31 px**. Sa place suivait déjà le projecteur, pas sa
taille : on tapait une lettre deux fois plus petite que celle qui allait
apparaître. C'est corrigé — et si ce n'est pas ce qui a été vu, le geste exact
reste à me dire.

**La porte des indices ne demandait aucun code.** « Tu as raison pour les
indices et exposants, mais si on ne connaît pas, on ne peut pas le faire. » La
grille derrière le bouton d'aide contenait déjà « Puissance » et « Indice », et
chacune s'insère d'un appui. Ce qui manquait, c'est que le bouton portait
« ? » : on ne va pas chercher sous un point d'interrogation une chose qu'on ne
sait pas possible. Il porte maintenant « x² », comme le bouton des symboles
porte « ∉ ≤ » depuis le signalement d'avant. **Rien n'a été ajouté à
l'interface : une face a changé.**

**Et les favoris étaient au mauvais endroit.** « Ah oui mais je voulais les
favoris dans la barre du texte sans ouvrir le clavier. » Je les avais mis là où
on les épingle, pas là où on s'en sert : un symbole qu'on met en favori est un
symbole qu'on remet souvent, et le rechercher dans la page des symboles à
chaque fois, c'est deux gestes de trop. Ils sont maintenant dans la barre de
saisie, à un appui, et l'appui long les y enlève aussi — on peut faire le
ménage sans jamais ouvrir le clavier. **La zone n'existe pas tant qu'il n'y a
aucun favori** : sans eux la barre est exactement celle d'avant, pas un bouton
de plus. Mesuré à 380 px de large avec dix favoris, cas extrême : la barre
passe à quatre lignes, 372 px sur 140, rien ne sort du cadre — mais la coche de
validation se retrouve seule sur la dernière ligne, et c'est le prix de dix
favoris sur un téléphone.

**Deux sondes anciennes sont passées au rouge, et elles avaient raison de le
faire** : `probe-icone-texte.js` et `probe-texte-pose.js` exigeaient le **mot**
« text » comme curseur. Le curseur de frappe est maintenant une image, avec le
mot en recours — « url(...) 6 7, text ». Ce que ces sondes veulent vérifier n'a
pas changé : elles demandent désormais le curseur de frappe, le mot seul ou une
image qui retombe dessus, et la hauteur se mesure là où c'est son sujet.

**Sabotages mesurés** : curseur dessiné retiré, 3 rouges ; rafraîchissement à
la frappe coupé, 1 ; décalage de la réouverture remis, 2 ; rangée des favoris
retirée, 2 ; écriture sur le disque coupée, 3 ; appui long neutralisé, 4 ; face
du bouton rendue au « ? », 1 ; champ de renommage laissé à 14 px, 2 ;
remplissage de la barre coupé, 1 rouge ; zone toujours affichée, 1 ;
appui long de la barre neutralisé, 1 ; mise à jour oubliée à l'épinglage,
1 ; curseur de frappe rendu à la croix, 4 — ce dernier sur les deux sondes anciennes, qui mordent donc toujours.

**Et une cinquième mesure à zéro, sur les favoris de la barre.** En coupant
le remplissage de la barre **à son ouverture**, la sonde restait verte : elle
épinglait barre déjà ouverte, et c'est alors la bascule du favori qui la
refait. Rouvrir la barre ensuite ne prouvait rien non plus — la zone garde le
contenu qu'on vient d'y mettre. Il a fallu une **page neuve**, dont les favoris
viennent du disque et de nulle part ailleurs : c'est la seule situation où le
remplissage à l'ouverture est le seul chemin possible, et c'est aussi le cas
réel — on épingle un jour, on revient écrire le lendemain. Deux sondes
successives ont donné zéro rouge avant celle-là.

**Leçon, encore la même, et de cinq façons nouvelles** : une mesure ne vaut
que si elle mesure l'objet. Le bon canevas, un point dans l'écran, une souris
qui bouge, rien par-dessus la touche — et une page neuve quand ce qu'on
vérifie, c'est justement ce que la page retrouve toute seule. Le reste n'est
que de la confiance.


### 154. Un seul nombre pour deux choses, et le projecteur qui le criait

« J'ai mis le mode projection, j'ai tracé des droites, mais quand j'ai placé un
point, le label était super gros. » Avec une capture d'écran : quatre noms
petits — A, C, F, G, nés du tracé des droites — et un K énorme, le point posé à
la main.

**Hier j'avais cherché du côté du projecteur, et j'avais conclu à tort.**
J'avais mesuré un point posé pendant la projection : police 14 comme les
autres, même encre au pixel près, et j'avais écrit noir sur blanc que je ne
reproduisais pas. C'était vrai, et ça ne prouvait rien : je n'avais pas fait
**le geste d'avant**. Dans la figure, un texte avait été écrit entre les
droites et le point.

**La cause tient en une variable.** `defaultFontSize` servait à deux choses
sans rapport : la taille d'un texte qu'on écrit à la barre de saisie, et la
taille du nom d'un point qu'on pose. Écrire « Figure 1 » en 28 posait donc le
nom du point suivant en 28, pendant que les points nés du tracé restaient à 14.
Le projecteur ne créait pas l'écart — il multipliait les deux par 2,2 et
transformait 14 contre 28 en **31 contre 62 sur le mur**.

**La fuite allait dans les deux sens**, et je ne l'ai vu qu'en mesurant
l'inverse : agrandir le nom d'un point avec « Agrandir le nom » mettait aussi
la barre du texte à 18. Deux réglages qui se marchaient dessus en silence, dans
un sens comme dans l'autre.

Les deux sont séparés : `defaultFontSize` reste la taille des **noms de
points**, celle que règlent « Agrandir le nom » et « Agrandir Texte » ;
`defaultTailleTexte` est celle de **l'outil texte**.

**Et ma propre sonde visait la mauvaise variable.** Celle du curseur de frappe,
écrite la veille, pilotait la taille en posant `defaultFontSize` — elle a viré
au rouge dès la séparation, et elle avait raison : le I de la frappe doit
suivre la taille du TEXTE. Trois rouges qui disaient exactement cela.

**Sabotages mesurés** : fuite remise côté texte, 3 rouges — le point reprend
28, et la barre du texte reprend 14 ; côté nom, 1 rouge — la barre annonce de
nouveau 18.

**Leçon** : « je ne reproduis pas » n'est jamais une conclusion, c'est une
mesure incomplète. Il manquait un geste, et c'était celui que la plainte ne
nommait pas.

### 155. L'aimant qui lâchait juste là où l'on commence

« J'ai l'impression que quand je trace un segment, le crayon s'aimante bien sur
le début de la règle puis ne s'aimante plus sur le côté. »

**Le défaut était là, et il tenait à un bord qu'on oubliait de retenir.** Sur
une feuille, le crayon pressé contre la règle ne peut pas la quitter : le trait
EST le bord. C'est cette règle-là qui est écrite dans le logiciel — à l'appui on
retient le bord longé, et le second bout y est ramené par projection aussi loin
que la main s'en écarte. Mais le zéro de la règle, comme le coin de l'angle
droit de l'équerre, avait sa propre branche à l'appui : elle accordait
l'accroche, posait le point exactement sur la graduation zéro, et **ne retenait
aucun bord**. Or la garde écrite juste à côté dit qu'un geste sans bord retenu
est un geste parti hors de l'instrument, et qu'il doit rester à main levée. Un
trait commencé sur le zéro accrochait donc son premier point, puis se voyait
couper l'aimant pour tout le reste — exactement ce que décrit la phrase.

**Mesure avant**, règle couchée à 20°, outil segment, départ à moins de 10 px du
zéro, main dérivant de 6, 10 puis 14 px : le crayon s'écartait du bord de **6
puis 10 puis 14 px** — le tremblement demandé tout entier, aucune accroche. Le
même trait parti de 40 px du zéro restait à **0**. Sur l'équerre, départ sur le
coin, les deux côtés de l'angle droit : **−6, −10, −14** également.

**La première mesure avait conclu à tort que tout allait bien**, parce qu'elle
avait posé la règle à plat. À 0°, le guide d'alignement horizontal tient le
trait à la place de la règle : l'écart reste à 0 et le défaut est invisible. Il
ne se voit que l'instrument couché. Et le tout premier essai visait le zéro
exactement, qui est la poignée de ROTATION — l'appui y fait tourner la règle et
ne trace rien du tout. Le cas de l'utilisateur est l'appui *près* du zéro, à
trois ou quatre pixels, pas dessus.

**Le coin de l'équerre porte deux bords, et l'appui ne sait pas encore lequel.**
Le grand côté et le petit commencent au même point. Trancher au moment de
l'appui se tromperait une fois sur deux. Les deux sont donc gardés, et c'est le
premier vrai mouvement qui choisit, par le bord dont il s'approche ; tant que le
doigt n'a pas quitté le coin on ne tranche pas, parce qu'à cette distance les
deux bords rendent le même point et qu'un choix figé trop tôt enfermerait le
trait sur le mauvais côté. La règle, elle, n'a qu'un bord à tracer : on le pose
tout de suite.

**Mesure après** : 0 px d'écart partout, sur la règle comme sur les deux côtés
de l'équerre, au départ collé au bord comme au départ à 4 px.

**Sabotages mesurés** : le bord du zéro de la règle retiré, 2 rouges — le trait
sort de 3,09° de travers ; les deux candidats du coin retirés, 4 rouges ; et le
premier mouvement empêché de trancher, figé sur le grand côté, 2 rouges à **90°
exactement** — le trait longe l'autre côté que celui qu'on demande.

**Leçon** : une sonde qui longe tout l'instrument sauf son bout ne mesure pas
l'instrument. Les six gestes de la sonde d'origine partaient tous à 40 ou 60 px
du bord — c'est-à-dire exactement là où le défaut n'est pas. L'endroit le plus
naturel pour commencer un trait était le seul qui n'était pas mesuré.

### 156. Trois options derrière la baguette, et le clic qu'il ne fallait pas laisser passer

« Dans le codage magique, j'aimerais un peu d'options du genre (appui long ou
petite flèche à droite) marquer tous les angles droits, écrire toutes les
longueurs. Peut-être veux-tu qu'on en discute d'abord. »

**On en a discuté, et trois réponses ont décidé du code.** Les angles droits se
marquent de 89,9 à 90,1 — serré, parce qu'un carré posé sur un 88° fabrique une
figure fausse et que l'élève croit alors sa perpendiculaire perpendiculaire. Les
longueurs sautent les segments déjà codés : une marque d'égalité parle déjà de
la longueur, et le nombre par-dessus ferait dire deux fois la même chose à la
figure, de deux façons. Et une seule commande de retour — « Tout décoder » —
plutôt qu'un aller-retour par option, qui aurait demandé à chacune de se
souvenir de ce qu'elle avait posé.

**L'appui long plutôt que la flèche.** Le geste existe déjà ici et veut déjà
dire « options de ce bouton » : le croquis, le stylo, le segment, la main, le
projecteur et la gomme l'ont tous, et leur infobulle l'annonce. Une flèche de
plus aurait ajouté un vocabulaire pour dire ce que l'application dit déjà d'une
autre façon — et des pixels dans une grille de cinq boutons carrés. Le panneau
emprunte la forme des options du croquis, avec des boutons à la place des cases
à cocher : une case promettrait un état qui se garde, alors qu'ici on appuie, ça
code, et le panneau se ferme. Mesuré : 320 × 189 px, tenant sur un téléphone de
380 px sans déborder.

**LE PIÈGE ÉTAIT LE CLIC QUI SUIT L'APPUI LONG.** C'est le navigateur qui
l'envoie, pas nous. Sur le croquis il ne coûte rien — il choisit l'outil qu'on
allait choisir de toute façon. Sur la baguette, il coderait TOUTE la figure sans
qu'on l'ait demandé. Le clic est donc avalé une fois après l'ouverture du
panneau, et la sonde le mesure : appui long de 700 ms, puis zéro marque, zéro
angle, zéro longueur écrite.

**Ce que les angles droits comblent.** Une perpendiculaire construite peint déjà
son carré, et le perd si l'on tire la figure hors d'équerre. Le coin obtenu à
l'équerre, ou juste par chance, restait nu : c'est lui qu'on marque. L'angle se
mesure par l'objet qui le dessinera, `getAngleValue()`, jamais par une
trigonométrie réécrite dans la commande — le carré paraît donc exactement là où
le logiciel le dessinerait. Et rappuyer ne pose pas un second carré : la garde
d'`addEntity` le refusait déjà, on la laisse trancher et on compte ce qui est
VRAIMENT entré dans la figure.

**Deux erreurs de la sonde, et elles sont dans la sonde.** La baguette vit dans
la palette de style ; la palette fermée, son bouton rendait un rectangle de 0 px
et la sonde pressait le vide — six verts pour rien, jusqu'à ce qu'elle refuse de
presser autre chose qu'un vrai bouton. Puis l'angle posé « à la main » pour
vérifier que « Tout décoder » l'épargne était posé sur le coin DROIT : c'était le
même angle que celui que la commande allait poser, `addEntity` fusionnait à bon
droit, et la commande ne posait plus rien. Un vrai rouge, qui disait que la sonde
mesurait deux choses au même endroit. L'angle de la main est allé sur l'autre
coin.

**Sabotages mesurés** : garde du clic retirée, 3 rouges — l'appui long code la
figure en passant ; tolérance élargie à 2,5°, 2 rouges — le coin de 88° reçoit un
carré ; longueurs écrites par-dessus les marques, 3 rouges ; « Tout décoder »
emportant tous les angles, 1 rouge — celui de la main disparaît ; appui long
débranché, 11 rouges.

**Leçon** : un geste emprunté apporte ses habitudes avec lui. L'appui long était
déjà écrit six fois dans l'application, et le reprendre a coûté quinze lignes —
sauf une, celle du clic fantôme, que les six autres n'avaient jamais eu besoin
d'écrire parce que chez elles il ne faisait rien de grave.

### 157. Trois points pour un petit carré

« Pour tracer un angle droit — le petit carré — il faut forcément mettre trois
points. »

**C'était exact.** L'outil Angle attend `anglePoints.length === 3` : trois clics,
et trois points posés si la figure n'en a pas. Or sur une figure déjà tracée les
trois sommets sont DÉJÀ là, et le coin sait tout ce qu'il faut : le sommet, c'est
lui ; les deux côtés sont les deux segments qui en partent.

**La rangée vit dans le menu de l'objet**, parce que c'est là qu'un segment
affiche déjà sa longueur — on ne rajoute pas un vocabulaire pour dire ce que
l'application dit déjà d'une autre façon. Elle ne paraît que sur un coin où DEUX
côtés se rejoignent : à trois, l'angle à marquer n'est plus deviné mais choisi,
et c'est l'outil Angle qui le fait dire. Absente plutôt que grise — un bouton
gris se clique quand même et ne répond pas.

**Pourquoi pas l'outil Angle lui-même.** Terminer dès le premier clic sur un coin
aurait cassé le geste ordinaire : sur un triangle, chaque sommet est un coin de
deux côtés, et « angle ABC » commence par cliquer A. Le raccourci aurait volé le
premier clic de tous les angles à trois points.

**Mesuré** : sur le coin, rangée présente, bouton de 34 px, un angle posé à
90,00°, marqué droit. Sur un bout de segment isolé, sur un segment, et sur le
même coin une fois une diagonale ajoutée — rangée absente. L'angle posé n'est pas
signé « automatique » : « Tout décoder » l'épargne, comme il épargne tout ce que
la maîtresse a placé.

**La sonde m'a repris deux fois, et la seconde fois c'était un vert pour rien.**
Le menu de l'objet s'ouvre au clic DROIT, pas au clic gauche — ma première mesure
cliquait à gauche et ne sélectionnait rien. Puis, le menu restant ouvert, il
avalait le clic suivant : la deuxième ouverture rendait encore le premier objet,
et j'ai failli écrire que le logiciel ne changeait pas de sélection. C'était mon
menu, pas lui. Et le sabotage « coin accepté à trois côtés » ne mordait pas,
parce que la figure d'essai n'avait aucun coin à trois côtés : la règle était
écrite dans le code et dans aucune mesure. Une diagonale ajoutée exprès, et le
sabotage rougit.

**Sabotages mesurés** : rangée montrée sur tout point, 2 rouges ; angle du coin
signé « automatique », 2 rouges — « Tout décoder » l'emporte alors ; coin accepté
à trois côtés, 1 rouge.

**Leçon** : un sabotage qui ne rougit pas accuse la sonde, jamais le code.

### 158. Montrer n'est pas nommer

Deux plaintes de la même liste, et la même cause : la feuille porte un objet, la
phrase le désigne sans le décrire, et le lecteur ne le reconnaît pas.

**« Place les points d'intersection des deux cercles » refusait** — « De quoi et
de quoi ? » — alors que les deux cercles étaient sur la feuille et qu'il n'y en
avait pas d'autres. Le lecteur connaissait « le cercle de centre A » et « C1» ;
il ne connaissait pas « les deux cercles », qui ne nomme rien mais MONTRE. C'est
la tournure du manuel, et tant qu'il n'y a que deux cercles elle est sans
ambiguïté. À trois, on refuse toujours : deviner, ce serait poser un point que
personne n'a voulu.

**Le pluriel est une demande.** Même une fois la phrase comprise, elle ne posait
qu'UN point et annonçait « celui du haut est pris ». Deux cercles sécants se
coupent en deux points ; la phrase en demandait deux, la feuille en recevait un,
et la moitié du travail passait pour le tout. Au singulier, rien ne change.

**« Trace l'hexagone inscrit dans le cercle C1 » en fabriquait un SECOND**, de
centre G et de rayon 3 cm, à côté du C1 qu'on venait de tracer. La figure portait
deux cercles, et l'hexagone n'était inscrit dans aucun de ceux qu'on avait
demandés. Mesuré après : un seul cercle, centre O, rayon 4 cm, et les six sommets
à 0,00 px du cercle. On ne reconnaît que ce qui DÉSIGNE — « le cercle C1 », « le
cercle de centre O », et « le cercle » tout court s'il n'y en a qu'un. Jamais
« UN cercle » : l'article indéfini demande qu'on le trace, et cette phrase-là est
au catalogue.

**UN SABOTAGE QUI NE MORD PAS ACCUSE LA SONDE.** Celui qui faisait passer « un »
pour une désignation restait vert : la phrase d'essai portait « de rayon 3 cm »,
et une autre garde la retenait avant d'arriver à l'article. La règle était écrite
dans le code et dans aucune mesure. Une phrase sans rayon — « inscrit dans un
cercle », un cercle déjà sur la feuille — et le sabotage rougit.

**ET LE C FANTÔME, trouvé en chemin.** « Place le point I intersection de C1 et
C2 » posait DEUX points : I, et un C que personne n'avait demandé. Le C de « C1 »
était lu comme un nom de point libre, et la branche « deux noms, deux points » le
prenait pour le second. Le défaut est ANTÉRIEUR à tout ce qui précède — mesuré
identique sur la version commitée d'avant, et c'est le C épinglé depuis des
semaines. Une majuscule suivie d'un chiffre nomme un cercle : c'est déjà la
convention de `cslNomDeCercle`, qui lit exactement `[A-Z][0-9]{1,2}`. Un point
nommé A1 n'a jamais existé ici — il aurait été lu comme un cercle bien avant
d'atteindre ce motif. Les 232 phrases du catalogue repassent sans dérive.

**ET L'ÉPINGLE A SAUTÉ TOUTE SEULE.** Ce C-là était épinglé depuis des semaines
dans `probe-designation.js`, avec sa promesse écrite à côté : « je l'épingle au lieu
de laisser la sonde verte sur un objet parasite ; le jour où l'on réparera, CETTE
assertion rougira, et il faudra la réécrire ». Le lot d'après a rendu un rouge, un
seul, exactement là : elle exigeait A C O Q et mesurait ["A","O","Q"]. Une sonde
qui annonce d'avance le rouge qu'elle rendra le jour de la réparation vaut mieux
qu'une sonde verte qui ne dit rien. Réécrite, elle mesure maintenant la
réparation sur LES DEUX CHEMINS — « Nommer A le point d'intersection de C1 et
C2 » donne A O Q (c'était A C O Q) et « Place le point I intersection de C1 et
C2 » donne I O Q (c'était C I O Q) : les deux tournures n'entrent pas par la même
porte, et n'en mesurer qu'une laisserait la moitié du parasite en place.

**Sabotages mesurés** : « les deux cercles » débranché, 2 rouges ; pluriel
débranché, 2 rouges ; hexagone refabriquant son cercle, 3 rouges ; « un » accepté
comme désignation, 1 rouge ; C1 relu comme un point, 3 rouges ; la majuscule
suivie d'un chiffre rendue à nouveau nommable — l'épingle remise — 2 rouges, les
deux chemins.

**Leçon** : une plainte sur une phrase est rarement une plainte sur un mot. Les
trois défauts d'aujourd'hui tiennent au même manque — la phrase montre, le
lecteur attend qu'on nomme.
### 159. Quatre dettes, et les deux correctifs mesurés faux

Rien d'héroïque ici : quatre petites choses, chacune trop petite pour mériter son
commit, et toutes ensemble une interface qui se laisse aller.

**La coche de validation était seule sur une quatrième rangée.** Mesuré à 380 px
avec dix favoris : la barre du texte faisait quatre rangées et 140 px — rangée 1
les réglages, rangée 2 le bouton « ∉ ≤ » tout seul, rangée 3 les dix favoris et
« x² », rangée 4 la coche toute seule. Sur un téléphone de 820 px de haut, 17 %
de la feuille, dont une rangée entière pour un bouton de 34 px.

**ET J'AI ESSAYÉ DEUX CORRECTIFS FAUX AVANT LE BON.** Le premier — laisser la
zone des favoris se replier — ne changeait RIEN : mesure identique avant et
après, parce que la zone n'est pas comprimée du tout ; elle est renvoyée seule à
la ligne et y tient largement. Le second — la faire rétrécir pour qu'elle partage
sa ligne — gagnait 34 px à 380 px et en PERDAIT 56 à 320, où elle se repliait en
colonne : un correctif qui répare le téléphone de l'un en cassant celui de
l'autre. Sans la mesure aux deux largeurs, je commitais le second en toute bonne
foi. Le bon tient en une déclaration : les favoris passent EN DERNIER, et la
coche reste avec les boutons de contrôle. Mesuré après : 380 px et dix favoris,
3 rangées et 108 px ; 0, 3 et 6 favoris inchangés ; jamais pire à 320 px ; et la
coche n'est seule dans aucun des sept cas.

**ET LES RANGÉES SE COMPTENT PAR CHEVAUCHEMENT.** Ma première mesure groupait les
boutons par leur « top » exact et annonçait CINQ rangées là où la capture d'écran
en montrait quatre : deux boutons de hauteurs différentes sur une même rangée
n'ont pas le même haut. Je mesurais ma méthode, pas la barre. La capture a
tranché en une seconde ce que trois chiffres n'arrivaient pas à dire.

**Deux flèches deux fois plus petites que leur voisine.** La barre de rejeu
écrivait ses boutons d'étape avec ⏴ et ⏵ (U+23F4, U+23F5), qu'Arial n'a pas :
mesuré dans la barre, même police 18 px, ils avançaient de 9 px quand le ▶ d'à
côté en prend 16,5. Les vingt-cinq autres flèches de l'application écrivent déjà
◀ et ▶. Je ne prétends pas mesurer « le caractère manque à la police » — on ne
peut pas le savoir d'ici — je mesure ce qui se voit : une flèche de la même barre
ne doit pas se dessiner moitié moins large que sa voisine. Un caractère changé à
quatre endroits, pas un bloc de SVG de plus.

**Un nom d'habillage ne porte pas de millésime.** « Trend 2025 🎨 », en décembre
2026, c'est la tendance de l'an dernier. ET MON PREMIER ARGUMENT ÉTAIT FAUX :
j'allais écrire que le nom détonnait parce qu'il était en anglais au milieu de
noms français — la mesure montre neuf habillages dont « Pop Art 🍭 » et « Blue
Lagoon 🌊 ». Ce n'est pas l'anglais, c'est la date : les deux autres ne
vieillissent pas. Seul le nom affiché change ; la clé `trend2025` est ce qui dort
dans le localStorage des élèves, et la sonde exige qu'elle choisisse encore le
bon habillage.

**Sept méthodes mortes ôtées — et trois candidats sur dix n'en étaient pas.** Mon
repérage automatique en désignait dix. `versRepere` est appelé par
`probe-repere.js`, `trous` par `probe-designation.js` : des API de sonde,
invisibles à un comptage d'appels dans `index.html` seul. Et `applyCrop` est bien
mort, mais un commentaire de l'application le dit déjà — « le code de découpe
reste en place, simplement plus appelé » — et l'ôter voudrait dire ôter aussi son
dessin de poignées, son test de clic et ses six modes de glissement, à quatre
endroits : c'est une autre opération, pas une petite dette. Restent sept
méthodes, 64 lignes avec les commentaires qui les décrivaient. MON PREMIER SCRIPT
LAISSAIT CES COMMENTAIRES DERRIÈRE : le projet écrit ses commentaires multilignes
sans astérisque de continuation, et ma remontée s'arrêtait à la première ligne.
Un essai à blanc sur une copie l'a montré — quatre orphelins sur sept — avant que
rien ne soit écrit dans le vrai fichier.

**Sabotages mesurés** : la règle des favoris ôtée, 4 rouges ; le vieux glyphe
remis sur « précédent », 2 ; le millésime remis dans le nom, 1 ; une méthode
morte remise, 1 ; un gardé supprimé pour de bon, 1.

**Leçon** : un correctif qu'on n'a mesuré qu'à une largeur n'est pas un
correctif, c'est un pari. Les deux premiers d'aujourd'hui auraient été commités
sans broncher.

### 160. Les 232 phrases, trouvables — et deux sabotages qui accusaient la sonde

Le logiciel sait tracer 232 phrases. Elles sont écrites dans `GM_CATALOGUE`,
vérifiées à chaque lot, et il ne savait pas les **montrer** : l'aide en liste
quatre-vingt-dix à la main, et la loupe ne cherchait que des commandes.

**Mesuré avant, sur les 232 :** quinze seulement étaient rendues telles quelles
par la loupe ; 177 n'étaient rattrapées que par le pont « Ça ressemble à une
consigne, Entrée pour la tracer », qui exige trois mots ET un verbe en tête ; et
**trente-six ne rendaient rien du tout** — « Prolonge [AB] », « Partage l'angle
ABC en trois angles égaux », « Colorie le disque de centre A en rouge »,
« Comment construit-on un hexagone régulier ? » : aucune ne commence par un
verbe de la liste. Au mot seul, ce qu'un élève tape vraiment : « trapèze »
rendait 0 résultat quand le catalogue en a 2, « repère » 0 pour 7,
« quadrilatère » 0 pour 1, « angle » 21 pour 62. Après : **232 sur 232, zéro
mur.**

**Aucun bouton de plus.** Les phrases n'apparaissent que lorsqu'on tape, passent
après toutes les vraies commandes, portent un crayon pour ne pas se prendre pour
un bouton, et la liste reste plafonnée à quarante comme avant. Celle qu'on
choisit ne se trace pas : elle s'écrit dans la barre éclair, curseur dedans, où
l'on change A en M avant d'appuyer. Une phrase du catalogue n'est pas une
commande — c'est un modèle.

**ET DEUX DE MES QUATRE GARDES N'ÉTAIENT PAS MESURÉES.** Les sabotages rendaient
zéro rouge, et un sabotage qui ne mord pas accuse la sonde, jamais le code.

*La garde du champ vide.* Je la sabote, rien ne rougit. La cause : 245 commandes
pour 217 phrases, et la liste s'arrête à 40 — les phrases, classées en dernier,
sont de toute façon hors du compte. La garde est vraie mais invisible : c'est le
plafond qui fait le travail, et le jour où l'on relèvera le plafond, personne ne
saura que la garde avait cessé d'être mesurée. La sonde rejoue donc le filtre
avec TROIS commandes, là où le plafond ne protège plus rien. Sabotage : 1 rouge.

*Le classement commandes-d'abord.* Même chose. J'avais choisi mes mots d'essai —
« cercle », « milieu », « médiatrice » — et aucun ne distingue les deux
classements : le tri par début de mot leur donnait déjà la bonne tête. J'ai donc
rejoué les DEUX classements côte à côte sur trente-quatre mots pour trouver ceux
qui mordent : « place » (sans la règle, la phrase « Place un point A » passe
devant la commande « Place le milieu I de [AB] »), « efface » (« Efface tout »
devant « Effacer style »), « partage », et « trace », qui perd quatre commandes
du haut de la liste. Sabotage : 3 rouges.

**Et les deux moitiés comptent ici aussi.** Une sonde qui n'exigerait que « les
commandes d'abord » resterait verte si la règle se mettait à cacher le catalogue
entièrement. On exige donc l'inverse là où aucun bouton ne répond : « trapèze »,
« prolonge », « colorie » doivent rendre une PHRASE en tête.

**Une assertion de trop, corrigée.** Ma première version comptait tous les noms
en double et rougissait sur « gras », « italique », « souligne », « fermer » et
« ce que je sais faire » : ce sont des boutons présents dans DEUX panneaux,
dédoublonnés sur nom+lieu depuis toujours — mesurés identiques sur la version
d'avant, cinq avant comme après. Elle mesurait un fait ancien et voulu au lieu de
ce qu'on veut savoir : une phrase ne doit pas redire un bouton. Les cinq sont
maintenant épinglés par leur nombre, pour qu'un branchement futur ne les gonfle
pas en douce.

**ET LE CATALOGUE A FAILLI PRENDRE À LA LOUPE SA FONCTION LA PLUS UTILE.** Le
lot suivant a rendu un rouge, sur une sonde que je n'avais pas touchée : celle de
la barre éclair. Avant, « trace un triangle ABC » ne trouvait AUCUNE commande,
et la loupe répondait « Ça ressemble à une consigne, Entrée pour la tracer ».
Le catalogue branché, quelque chose correspond toujours : le message ne venait
plus, et Entrée lançait LE MODÈLE surligné — « Trace un triangle ABC et ses
médiatrices » — au lieu de la phrase qu'on venait d'écrire. Enrichir avait
appauvri. La phrase tapée est donc désormais la PREMIÈRE ligne, étiquetée
« Votre consigne », insérée après la coupe à quarante pour n'être jamais rognée.

**Et le cas piège était la phrase exactement au catalogue.** « Trace un triangle
ABC » y est mot pour mot : mon premier dédoublonnage laissait alors le MODÈLE
prendre la tête, étiqueté « Triangles ». Même résultat à l'appui — et plus un
mot pour dire à l'élève qu'il est devant SA phrase. C'est le modèle qui s'efface,
pas elle.

**Sabotages mesurés** : la garde du champ vide ôtée, 1 rouge ; le classement
ôté, 3 ; le dédoublonnage ôté, 1 ; la phrase qui se trace toute seule, 3 ; le
catalogue débranché, 14 ; la phrase tapée qui ne passe plus devant, 4 rouges ici
et 1 sur la barre éclair ; le modèle identique qui la redit, 1.

**Leçon** : choisir soi-même ses exemples d'essai, c'est choisir ce qu'on ne
verra pas. Les deux gardes d'aujourd'hui étaient justes ; c'est la sonde qui ne
regardait pas. Et la seconde leçon vient d'ailleurs : c'est une sonde ÉCRITE IL Y
A DES SEMAINES, pour une autre fonction, qui a vu que celle-ci se dégradait.
Ajouter ne va jamais de soi.

### 161. Le croisement n'avait pas de sommet, et la main ne se montrait pas

« Là j'ai tracé une perpendiculaire, on n'a pas l'angle droit… et c'est ça mon
souci : si je veux un angle droit, je dois dessiner un angle. » Puis, pour la
suite : « en codage auto et appui long — et quand on passe sur une lettre, on a
le curseur main qui permet de bouger le label. »

**La capture montrait deux droites à 90° et aucun carré.** L'entrée 157 avait
posé « Marquer tous les angles droits » derrière la baguette ; elle balayait les
paires de segments qui PARTAGENT UN SOMMET. Or la droite de la capture était
tracée à l'équerre : le logiciel n'y voit aucune relation de perpendicularité —
une perpendiculaire *construite* peint son carré toute seule, celle-ci n'a
personne pour le faire — et les deux traits ne se touchent nulle part. Mesuré
avant de toucher à quoi que ce soit : deux droites à 90°, la commande posait
**zéro** angle, pendant que le calcul d'intersection, lui, rendait bien
`[{x: 420, y: 360}]`. La machinerie était là. Le sommet manquait.

**Trois points tiennent un angle**, et il n'y en avait aucun au croisement. Les
bras se prennent sur les traits eux-mêmes ; le sommet est un point
d'intersection **posé mais invisible**. Pourquoi pas des coordonnées nues : un
angle s'enregistre par les IDENTIFIANTS de ses points, donc un carré posé sur
des nombres disparaîtrait au rechargement et ne suivrait pas les droites qu'on
déplace. Un carré qui ment est pire qu'un carré absent. Le point d'intersection,
lui, se recalcule tout seul — à une réserve près : il se rallumait en se
recalculant, et une croix noire serait apparue au croisement. Le sommet caché
reste donc caché.

**Ma première vérification du suivi était un coup d'épée dans l'eau** : j'avais
déplacé les deux points de la droite de (−60, −30), c'est-à-dire LE LONG
d'elle-même. La droite n'avait pas bougé d'un pixel et je mesurais un mouvement
qui n'existait pas. Déplacée perpendiculairement (+30, −60), le croisement passe
de (380, 320) à (410, 260) et le sommet y est, à 0,00 px, toujours invisible.

**Les deux moitiés.** Un balayage qui marquerait tous les croisements
fabriquerait des figures fausses : un croisement à 88° reste nu, et c'est
`Angle.getAngleValue()` qui tranche — jamais une trigonométrie réécrite à côté,
pour que le carré apparaisse exactement là où le logiciel le dessinerait. Et
« Tout décoder » emporte le carré **avec** son sommet caché : un point invisible
orphelin ne se voit pas, ne se supprime pas à la main, et s'enregistre quand
même.

**Un garde qui ne rougissait pas a trouvé un second trou.** Je sautais les
traits qui se touchent par un bout, au motif que le balayage des sommets s'en
occupait déjà ; le sabotage de ce garde est resté vert. Un sabotage qui ne
rougit pas accuse la sonde, jamais le code : en mesurant, `addEntity` refusait
déjà le doublon — ma sonde mesurait la déduplication, pas le garde. Et en
mesurant plus loin, le trou : le balayage des sommets ne regarde que les
**segments**, si bien qu'un segment et une **droite** qui se touchent par un
bout à 90° n'étaient marqués par personne. Le coin ne se saute donc plus ; son
vrai point sert de sommet, et rien de caché n'est posé.

**Pour la main, la mesure a reformulé la demande.** Avant de toucher au code :
sous la flèche, la droite, le segment et le point, un glissement sur la lettre
la déplaçait DÉJÀ — `labelAngle` −1,571 → −0,785, aucun objet créé. Seul le
curseur restait la croix du tracé. Il n'y avait rien à construire : une capacité
que rien n'annonce n'existe pas pour qui l'ignore. La main se montre maintenant
partout où le nom se prend, et nulle part ailleurs — sous le stylo, le croquis
et le croquis magique elle ne paraît pas, parce que là l'encre gagne et le nom
ne bouge pas. Une main partout aurait menti.

**Sept rouges accusaient ma sonde et non le code.** L'application demande à 500
ms si une sauvegarde automatique l'attend ; mes sections, elles, posaient la
figure et la sauvegardaient en 80 ms. La question s'ouvrait donc en plein milieu
de la sonde et son voile avalait tous les clics suivants : pas de glissement,
pas d'encre, pas de main. Une personne ne pose pas une figure en un demi-seconde.
La sonde laisse maintenant la question passer sur une mémoire vide.

**Sabotages mesurés** : les croisements débranchés, 11 rouges ; le filtre des
90° ôté, 1 ; le sommet rendu visible, 2 ; les traits qui se touchent sautés de
nouveau, 2 ; un sosie caché au lieu du vrai point partagé, 1 ; « Tout décoder »
qui oublie les sommets cachés, 1 ; la main coupée, **3 et non 4** — sous la
flèche elle existait déjà, c'est ailleurs qu'elle manquait ; la main jusque sous
le stylo, 1 ; le sommet qui se rallume en se recalculant, 1.

**Leçon** : « je ne reproduis pas » n'est pas une conclusion. Les sept rouges de
la section 6 n'ont rien dit du code et tout dit de ma hâte ; c'est en demandant
au navigateur QUEL ÉLÉMENT se trouvait sous le curseur que la modale est
apparue. Et l'autre leçon est la même qu'hier, dans l'autre sens : un sabotage
vert ne console pas, il accuse — et celui-là, en m'accusant, a montré un coin
que personne ne marquait.

### 162. Le bouton s'appelait « Codage Auto » et ne codait pas les angles droits

« Mais du coup, si je trace une perpendiculaire avec l'équerre, je n'ai toujours
pas le tracé automatique de l'angle droit. Pourquoi les codages sont en vert ? »
Puis, sur une capture d'un carré codé : « Quand je mets "écris toutes les
longueurs", il ne m'en écrit même pas une de celle qui est codée — pour info, il
y a plusieurs pages. »

**TROIS PLAINTES, TROIS MESURES, ET AUCUNE N'ÉTAIT CELLE QUE JE CROYAIS.**

**La première.** L'entrée 161 avait donné aux croisements leur sommet, et la
commande « Marquer tous les angles droits » savait les coder. Mais cette
commande vit derrière l'APPUI LONG. Le clic simple, lui — celui du bouton qui
s'appelle *Codage Auto* — ne codait que les ÉGALITÉS. Mesuré sur le geste
exact : une droite tracée à la main, l'équerre collée dessus, son bord libre
longé, **90,0000° pile** — et le bouton répondait « Rien de nouveau à coder ».
Le code disait pourquoi, en toutes lettres : « on ne code pas les 90°, les
angles droits se voient déjà ». C'est vrai d'un angle qui EXISTE ; c'est faux de
tous les autres, et c'est précisément le trou que l'entrée 161 venait de
combler. Le clic pose donc maintenant les angles droits avant de coder les
égalités. **Au clic seulement** : la même routine est appelée en sourdine après
chaque consigne, et là elle poserait des carrés sur toute la figure, y compris
sur ce qu'on avait tracé avant, sans que personne les ait demandés.

**La deuxième.** Un `Angle` sans couleur retombait sur le littéral « green ».
Mesuré : « Trace un rectangle ABCD » posait **quatre carrés verts** au milieu
d'une figure noire, pendant que la perpendiculaire, la hauteur et la médiatrice
sortaient en noir — et qu'un carré posé à la main, lui, prenait déjà la couleur
de l'encre. Trois comportements pour une seule marque. La couleur se fige
désormais à la NAISSANCE de l'angle, en un seul endroit : la lire au moment du
dessin ferait changer de couleur un codage déjà posé dès qu'on choisit une autre
encre pour la suite. Le repli, lui, n'est plus vert mais noir — il n'est plus
atteint que par les angles venus d'un fichier déjà enregistré, et c'est
exactement les figures qu'on a sur son disque.

**La troisième était ma propre règle, et elle était fausse d'une figure
entière.** « Écrire toutes les longueurs » sautait tout segment portant un
codage — c'était écrit dans le libellé, et la sonde l'exigeait. Mesuré sur la
capture : un carré dont les quatre côtés portent le même trait repartait avec
**zéro** longueur et « Tout est déjà codé » pour toute réponse. Une marque dit
« ces côtés sont égaux » ; elle ne dit pas COMBIEN. La figure ne portait donc
aucune mesure. Mais l'écrire quatre fois serait l'autre faute, celle que ma
règle évitait : sur une feuille on l'écrit UNE fois et le codage la porte aux
autres. C'est donc un représentant par groupe de codage — le carré reçoit une
longueur, ses quatre marques restent, rappuyer n'en ajoute pas une seconde, et
un groupe qui dit déjà sa longueur n'en reçoit pas d'autre.

**Les pages n'y étaient pour rien**, et c'était la peine de le mesurer plutôt
que de le dire : sur un document de trois pages, la commande ne voit que les
objets de la page courante — neuf, exactement ceux de la figure affichée.

**Deux sabotages sont restés verts, et c'est eux qui ont écrit la dernière
section.** Le garde « au clic seulement » et le repli de couleur ne rougissaient
pas : mes figures d'essai ne les atteignaient ni l'un ni l'autre. Le premier
demandait une figure tracée AVANT la consigne ; le second, un angle relu d'un
fichier enregistré. Un sabotage qui ne rougit pas accuse la sonde, jamais le
code — et ces deux-là, en m'accusant, ont nommé les deux cas qui comptent le
plus pour quelqu'un qui se sert vraiment du logiciel.

**Sabotages mesurés** : la baguette qui ne pose plus les angles droits, 1 rouge ;
la baguette qui les pose aussi après une consigne, 1 ; le repli revenu au vert,
1 ; l'angle qui ne prend plus l'encre à sa naissance, 2 ; la couleur lue au
dessin et non à la naissance, 1 ; aucune longueur sur les groupes codés, 5 ;
toutes les longueurs d'un groupe écrites, 3.

**Leçon** : le nom d'un bouton est une promesse. Celui-ci disait « Codage Auto »
et laissait un angle droit nu ; le libellé d'une option disait « sauf celles qui
portent déjà un codage » et décrivait fidèlement une règle fausse. Un libellé
juste ne garantit pas un comportement juste — mais un comportement qui dément
son libellé se voit tout de suite, pour peu qu'on aille regarder à l'écran
plutôt que dans le code.

### 163. Une action n'est pas un mode

« Mais du coup, il ne code toujours pas automatiquement avec l'équerre. »

**Et c'était vrai, trois fois de suite.** L'entrée 161 a donné aux croisements le
sommet qui leur manquait ; l'entrée 162 a fait poser les angles droits par le
clic de la baguette. Après quoi il fallait toujours PRESSER quelque chose. Les
quatre rangées du panneau sont des ACTIONS. Ce qui était demandé dès le départ —
« en codage auto et appui long » — est un INTERRUPTEUR. J'avais lu « mets la
commande dans les options » là où il fallait lire « fais que ça se code tout
seul ». Trois allers-retours pour une préposition.

**Le mode se branche sur `saveState()`**, et pas ailleurs : c'est le seul endroit
qui voie passer TOUS les changements, quel que soit l'outil — le commentaire qui
le dit était déjà là, écrit pour la rédaction de l'énoncé. Le marquage se fait
donc au relâchement du trait, jamais à chaque pixel du glissement. Mesuré : 2,6
ms sur une figure de 120 objets, 0,9 ms sur une de 60. Le geste de la capture,
refait à la main — droite tracée, équerre collée, bord longé — pose le carré sans
qu'on presse quoi que ce soit.

**Quatre moitiés, et c'est là que le travail est.**

Allumer le mode code la figure DÉJÀ tracée : un interrupteur qui ne vaudrait que
pour les gestes suivants demanderait de retracer ce qu'on a sous les yeux.

Le mode éteint, le logiciel est exactement celui d'avant : un coin droit reste
nu. C'est la moitié qui coûte, et celle qu'on oublie de mesurer.

**Le mode est retenu d'une séance à l'autre, donc il SE VOIT.** L'étoile de la
baguette se remplit et son infobulle le dit. C'est la leçon de la pointe du
vecteur sur le bouton segment : un mode qui persiste sans se montrer, c'est
rouvrir le logiciel le lendemain et coder sa figure sans l'avoir voulu.

**Et « Tout décoder » éteint le mode.** Sans cela, décoder deviendrait
IMPOSSIBLE : les carrés reviendraient à l'enregistrement suivant, dans la même
seconde, et l'utilisateur presserait la rangée en boucle devant une figure qui ne
se dénude pas. Décoder, c'est dire qu'on ne veut pas de ces marques ; le message
le dit — « Figure décodée. Codage en traçant désactivé. »

**Un verrou ne rougit sous aucun sabotage, et je l'écris plutôt que de le
cacher.** Le marquage posé depuis `saveState()` est protégé contre une récursion
que rien ne déclenche aujourd'hui : `addEntity` n'enregistre pas. Le sabotage du
verrou laisse donc la sonde verte. Je le garde quand même, et le code dit
pourquoi : le jour où `addEntity` enregistrera, son absence ne donnera pas un
défaut mais un logiciel figé — et une sonde qui tourne en rond ne rougit pas non
plus, elle pend.

**ET LE SIGNAL ÉTAIT DE MON INVENTION.** « Mais on ne sait pas si c'est activé
ou non. » J'avais fait se remplir l'étoile de l'icône et bleuir son trait —
inventé, et trop discret. Or la palette a son vocabulaire : la classe « active »
donne un FOND BLEU CLAIR, une bordure bleue et l'icône bleue, et c'est ainsi que
se disent déjà la grille, le mode peinture et le trait pointillé. Un mode qui
s'annonce autrement que les autres ne s'annonce pas. La sonde mesure maintenant
la couleur RÉELLEMENT PEINTE dans les deux états — rgb(248, 250, 252) éteint,
rgb(224, 242, 254) allumé — et non le nom d'une classe, qu'on peut poser sans
que rien ne change à l'écran.

**Sabotages mesurés** : le mode débranché de l'enregistrement, 1 rouge ; le
décodage qui laisse le mode allumé, 4 ; le mode invisible sur le bouton, 2 ; le
mode non retenu d'une séance à l'autre, 6 ; l'allumage qui n'agit que sur les
gestes suivants, 1 ; le fond bleu ôté du bouton, 1 ; le verrou anti-récursion,
0 — et c'est écrit dans le code.

**Leçon** : « il faudrait l'option codage automatique » ne demandait pas une
option DE codage automatique mais le codage automatique LUI-MÊME. Quand une
demande revient trois fois sur le même mot, ce n'est pas que la correction est
incomplète : c'est que je n'ai pas compris la phrase. Il aurait suffi de lui
demander de refaire son geste devant moi — et c'est exactement ce que fait
désormais la sonde, qui trace, colle l'équerre et ne presse rien.

### 164. Le troisième bord, et le bord qui survivait au geste

« J'ai deux bugs : quand on dessine au crayon sur le côté droit de l'équerre, il
y a un côté inaccessible. J'ai tracé le dessin là, et quand je veux tracer depuis
le point K un segment, l'autre extrémité se colle à la perpendiculaire. C'est
grave. »

**Deux plaintes, un seul sujet : la mémoire du bord.**

**LE CÔTÉ INACCESSIBLE ÉTAIT REFUSÉ EXPRÈS, ET LE CODE LE DISAIT.** Une équerre a
trois bords et l'on trace le long des trois. Mesuré avant : l'instrument était
reconnu en cinq points sur cinq le long de chacun des deux côtés de l'angle
droit, et en ZÉRO sur cinq le long de l'hypoténuse — à toute distance d'elle, de
dix pixels dedans à dix pixels dehors. Aucune cible fantôme n'y paraissait,
aucun trait n'y était ramené : le bord n'existait pas. Et un commentaire écrit
lors d'une tentative précédente expliquait pourquoi : « le crayon part dans le
vide et le Segment ne naît JAMAIS ». Ce n'était pas un oubli, c'était une dette
inscrite au clair, avec son prix : « il faut d'abord donner sa portée au
troisième côté ».

**Tout le long d'un instrument se compte en abscisse depuis son origine**, et les
deux côtés de l'angle droit partent justement de là. L'hypoténuse, elle, commence
au sommet (width, 0) et mesure √(width² + height²). C'est tout ce qui manquait :
une portée et une origine à elle.

**ET LA DETTE PAYÉE A DÉCOUVERT UNE SECONDE FAUTE QUE RIEN N'AURAIT PU MONTRER
AVANT.** Une fois le bord accroché et le trait né, le crayon du rejeu courait à
212 px du trait, aux trois instants mesurés, parallèlement à lui. Une seule
fonction, `point(s)`, servait à deux choses différentes qui ne se confondent que
sur deux côtés : placer le crayon sur le TRAIT, et poser l'ORIGINE de
l'instrument. Pour les côtés de l'angle droit, c'est le même point. Pour
l'hypoténuse, les deux repères sont distants de la hauteur issue de l'angle
droit — et 400 × 250 / 471,7 = 212,0, exactement le chiffre relevé. Un écart
CONSTANT ne se voit dans aucun compte d'abscisses : il fallait regarder où le
crayon est peint.

**LE SECOND BUG N'ÉTAIT PAS UN ÉTAT, C'ÉTAIT UNE SÉQUENCE.** Trois reproductions
ont échoué d'abord : droite simple, perpendiculaire construite, aimant allumé
puis éteint, trois outils, douze cibles, un balayage du rayon de 2 à 60 px —
écart nul partout, rien ne collait. « Je ne reproduis pas » n'est pas une
conclusion, c'est une mesure incomplète : je cherchais un ÉTAT là où il fallait
refaire l'ENCHAÎNEMENT. Tracer d'abord à l'équerre, puis partir d'un point. Le
défaut a sauté du premier coup.

Le bord suivi est retenu à l'appui, et le second bout y est ramené par projection
aussi loin que la main s'en écarte : c'est voulu, un crayon pressé contre la
règle ne la quitte pas. Mais le bloc qui décide ce bord était sauté quand l'appui
tombait SUR UN POINT DÉJÀ POSÉ — exactement « depuis le point K ». Le bord du
trait précédent restait donc en mémoire, et tous les segments suivants y étaient
rabattus : partant d'un point à 494 px de l'instrument, les quatre essais
arrivaient sur l'ancien bord, à 294, 194, 94 et 106 px de l'endroit visé. Un
geste ne doit rien au geste d'avant : le bord se remet à zéro AVANT d'être
décidé, à chaque appui.

**LES DEUX SOMMETS LOINTAINS RESTENT DES POIGNÉES.** On fait tourner l'équerre en
les attrapant : mesuré, `getHitZone` y rend « rotate ». Un bord de plus ne doit
pas voler une poignée. On trace donc à CÔTÉ d'eux — et là, deux bords se
rejoignent, un côté de l'angle droit et l'hypoténuse. Le mécanisme existait déjà
pour le coin de l'angle droit : on garde les deux, et le premier vrai mouvement
choisit. Mesuré, hypoténuse 0,00° contre grand côté 32,01°.

**Et le bord s'arrête à ses sommets.** La droite qui le porte continue, pas
l'équerre : au-delà, plus rien ne s'accroche.

**Sabotages mesurés** : le troisième bord ôté de la reconnaissance, 3 rouges ; la
cible fantôme privée de son axe, 2 ; le troisième côté ôté du plan du crayon, 2 ;
les deux repères reconfondus, 1 — et celui-là réimprime les 212 px au pixel ;
l'accroche ôtée de l'appui, 3 ; les deux sommets privés de leur choix, 1 ; le
bord qui ne s'arrête plus à ses sommets, 1 ; la remise à zéro du bord supprimée,
1 — et celui-là réimprime les quatre écarts de la plainte, 294, 194, 94 et
106 px.

### 165. Trois quarts, et la main qui ne change pas de pas

« Pour la construction des médiatrices, le compas prend la longueur du segment
alors qu'il faut juste plus grand que la moitié (3/4 par exemple). Et le compas
parfois tourne vite parfois doucement. »

**J'AVAIS ÉCRIT LE CONTRAIRE, ET POUR UNE RAISON QUI SE TENAIT.** Le commentaire
était là, en toutes lettres : pointe sur A, mine sur B, c'est un écartement que la
figure PORTE, alors que « sept dixièmes de AB » est une longueur que rien ne
montre et qu'aucun élève ne saurait régler. La règle était juste ; c'est son
application qui était fausse. L'ouverture de la médiatrice ne se règle pas, elle
se juge : il suffit qu'elle DÉPASSE la moitié de [AB], sans quoi les deux arcs ne
se rencontrent pas, et au-delà de cette condition sa valeur n'a aucune importance.
C'est le seul endroit de toute la géométrie du collège où l'œil suffit — et c'est
justement là que j'avais exigé une longueur exacte.

**LE SABOTAGE QUI OUVRE À EXACTEMENT LA MOITIÉ dit pourquoi la condition est une
condition.** Les deux croisements se confondent, la médiatrice tombe à 0° de [AB]
au lieu de 90°, et six assertions rougissent ensemble. On ne mesure pas une
préférence, on mesure une impossibilité. Et la figure y gagne par-dessus le
marché : à AB tout entier, les arcs se croisent aux sommets des triangles
équilatéraux, à 0,866 × AB du milieu ; aux trois quarts, à 0,559. Deux fois plus
basse, comme au cahier.

**L'AUDIT DES ÉCARTEMENTS A ROUGI LE PREMIER, QUATRE FOIS, ET IL AVAIT RAISON DE
POSER LA QUESTION.** Sa règle — on ne reporte que ce qu'on a d'abord pris — est
l'une des plus importantes du logiciel : un compas qui s'ouvre tout seul fait
apparaître une longueur venue de nulle part, c'est un tour de passe-passe et non
une construction. Il connaissait deux gestes légitimes : la prise d'un point à un
autre, et l'ouverture à une mesure que l'énoncé donne, qui doit se DÉCLARER. Il
en manquait un troisième. La mine, aux trois quarts, ne tombe sur aucun point
nommé — mais elle se pose SUR le segment, entre son milieu et son bout : la
longueur vient bien de la figure, c'est l'œil qui en fixe la valeur. Ce geste se
déclare donc lui aussi, et l'audit le VÉRIFIE au lieu de le croire — pointe sur un
point de la figure, mine sur la demi-droite d'un autre, distance entre la moitié
et la totalité, direction à 8° près. Sans déclaration, la règle exacte continue de
valoir partout ailleurs.

**ET UNE DÉCLARATION QUI NE S'ENREGISTRE PAS NE DÉCLARE RIEN.** Mesuré : le
drapeau était posé (1) et valait 0 après un aller-retour d'enregistrement. La
figure relue redevenait donc une longueur sortie de nulle part — l'audit, qui
construit par consignes et passe par l'enregistrement, continuait de rougir et
c'était lui qui disait vrai.

**LA VITESSE, MAINTENANT, ET ELLE SE MESURE IMAGE PAR IMAGE.** Relevé sur un vrai
rejeu, la mine suivie à la pointe du compas :

    il trace un arc        →  115 px/s
    il se replace          → 1437 px/s      (douze fois plus)
    arc de 1,45 rad        → 0,48 rad/s
    arc de 0,80 rad        → 0,27 rad/s     (presque moitié)

Rien ne reliait la durée au chemin. Tout tracé durait cinq unités de temps quel
que soit son arc ; tout déplacement durait son ANGLE, sans égard pour le rayon —
or c'est le rayon qui décide de la distance que la mine couvre. Deux arcs de même
angle et de rayons différents prenaient donc le même temps, c'est-à-dire deux
vitesses différentes. La durée se déduit maintenant du chemin de la mine : elle
TRACE à une vitesse et VOYAGE à trois fois celle-là, parce qu'une main lève son
compas plus vite qu'elle ne dessine, mais pas douze fois.

**LE CHEMIN SE SUIT, IL NE S'ESTIME PAS.** J'ai d'abord additionné les trois
composantes — rotation autour du pivot, déplacement du pivot, ouverture — et deux
replacements sur quatre sont sortis du rang, à 240 et 294 px/s au lieu de 450.
Quand le pivot avance pendant que la mine tourne à contresens, les deux
mouvements se compensent en partie : 1208 px annoncés pour 684 réellement
parcourus, 77 % de trop. On échantillonne donc l'interpolation exactement comme le
rejeu la jouera, et l'on additionne les déplacements de la pointe.

**ET LE CURSEUR DE VITESSE DEVAIT SURVIVRE.** Une vitesse fixe en pixels par
seconde confisquerait le réglage. Mesuré : à 250 au lieu de 500, le même arc se
trace à 300 px/s, le double exact.

**TROIS ROUGES ACCUSAIENT MA SONDE.** Deux noms devinés au lieu d'être lus — la
fonction du cercle circonscrit, et `deserialize` appelé sur un JSON brut. Puis un
troisième, plus instructif : mon compteur d'arcs partait de 1, si bien qu'avec
zéro arc relevé il en annonçait déjà un, et la sonde lisait 0,33 s après le départ
— 22 images, aucun arc, et le rouge accusait le code.

**Sabotages mesurés** : l'ouverture revenue à AB, 3 rouges ; à exactement la
moitié, 6 ; la durée débranchée du chemin, 3 ; le chemin estimé au lieu d'être
suivi, 1 ; le replacement rendu douze fois plus rapide, 1 ; la déclaration non
enregistrée, 1 et 3 à l'audit ; la déclaration non posée, 3 et 4 à l'audit ; le
facteur des arcs du cercle circonscrit remis à 1, 2.


### 166. Une démonstration ne se maquette pas, elle se photographie

« J'aimerai présenter la nouvelle version sur Facebook, tu me fais une jolie
démo avec des screenshots et les meilleures fonctionnalités (de ce qui existe
déjà et ce qui est nouveau). »

**HUIT PHOTOS, PRISES DANS LE LOGICIEL.** `vitrine/facebook.js` ouvre la vraie
page, joue chaque scène pour de bon — il tape les consignes, il trace à la
souris le long de l'équerre, il arrête le rejeu au milieu d'un geste — puis
photographie. Rien n'est dessiné à côté, rien n'est retouché : ce qu'on voit
est ce que le logiciel fait. Le script sait refaire les huit en une commande,
sans quoi ces images vieilliraient en silence à la première refonte de
l'interface.

**LA VUE NE SE COMPTE PAS DEPUIS LA FENÊTRE.** Mon cadreur visait le creux
laissé libre entre la colonne d'outils, la barre du haut et la palette, et il
manquait sa cible de 106 pixels à droite et 64 en bas : le cercle circonscrit
sortait par le bas de chaque photo. Mesuré, le canevas commence à (107, 51)
dans la fenêtre — la barre et la colonne sont AU-DESSUS de lui, pas dedans. Un
`getBoundingClientRect()` retiré du calcul, et les huit cadrages tombent juste.

**TROIS PHOTOS NE MONTRAIENT RIEN.** La première consigne était tronquée à
« AC = 6 cm et » : le panneau a été élargi à 660 px pour que la plus longue
tienne sur une ligne. Le trait de l'hypoténuse, noir sous un bord noir,
disparaissait dans l'équerre : il est passé à l'encre bleue, épaisseur 5. Et
l'hexagone ET la rosace sur la même feuille se mangeaient l'un l'autre, comme
le cube et son patron — une figure par photo, désormais, et les points de
construction de la rosace sont éteints.

**Ce qui est montré** : l'énoncé en français et sa figure ; la médiatrice au
compas ouvert aux trois quarts ; le rejeu, règle posée et crayon qui suit ; le
codage automatique de l'angle droit, interrupteur allumé à l'image ; le tracé
le long de l'hypoténuse ; la rosace ; le cube en perspective ; son patron. Le
texte à recopier est dans `PRESSE.md`, avec une légende par image.

**Aucune ligne d'`index.html` n'a changé** : ni version, ni suite — il n'y
avait rien à mesurer dans le logiciel, seulement à le photographier.

### 167. Le mode tableau manquait à l'album

« Et la version qu'on a codée qui est un peu plein écran et montre l'usage des
outils et du player. »

**DEUX PHOTOS DE PLUS, ET ELLES NE SONT PAS CARRÉES.** La barre du mode
tableau porte seize touches — quatre instruments, sept crayons, le lecteur et
« Quitter » — et un carré de 1200 px les écrase jusqu'à l'illisible. Ces
deux-là sont prises en 1600 × 900, le format d'un vidéoprojecteur, qui est
justement l'écran auquel ce mode est destiné. Le lanceur accepte désormais
qu'une scène réclame son propre gabarit ; les huit autres restent carrées.

**CE QU'ELLES MONTRENT.** `tableau.png` : l'écran nu, le compas dans la main
en train de tracer son arc, et la barre du bas où les instruments sont à
gauche et le lecteur à droite — l'instrument et les commandes sur la même
image, ce qu'un mode tableau photographié au repos ne dirait pas.
`lecteur.png` : les réglages du rejeu ouverts, et ouverts AU-DESSUS DE LEUR
TOUCHE, parce que c'est là tout l'intérêt de ce panneau-là et qu'une photo qui
le montrerait centré mentirait sur le geste.

**LE COMPAS SORTAIT DU CADRE.** Le cadreur connaissait la règle et l'équerre,
pas lui : la pointe est bien en (0, 0), mais la tête monte de toute la
longueur des branches et la mine s'écarte du rayon. Quatre points de plus —
pointe, tête, mine, pastille d'ouverture — et l'instrument entier rentre.

**Aucune ligne d'`index.html` n'a changé** : ni version, ni suite.


### 168. La case qui effaçait la figure

« Peux-tu re-vérifier toutes les constructions magiques et améliorer les
icônes ? »

**LES VINGT-DEUX, UNE PAR UNE, À LA SOURIS.** Pas d'appel de fonction : l'outil
choisi dans le menu, les points posés sur la feuille, et la figure relevée
telle qu'elle reste — avec les instruments, puis sans. **Une page neuve par
outil, et c'est la deuxième mesure qui compte.** La première les enchaînait
dans la même page : l'animation de la figure précédente balayait la suivante,
et la rosace comme la graine de vie rendaient « 0 objet ». J'ai failli écrire
que ces deux-là ne traçaient rien, ce qui était faux et n'accusait que ma
façon de mesurer.

**QUATRE FIGURES DISPARAISSAIENT QUAND ON DÉCOCHAIT « AVEC LES OUTILS ».**
Relevé, clics réels, A(400, 600) et B(640, 600) :

| | avec les outils | sans |
|---|---|---|
| rosace | 7 arcs | **0 arc**, deux points |
| graine de vie | 7 arcs | **0 arc**, deux points |
| yin-yang | 9 arcs | **0 arc**, un diamètre tout seul |
| cercle circonscrit | 13 arcs | **0 arc**, trois côtés et rien autour |

La case promet de retirer la CONSTRUCTION — les arcs qui se croisent, les
traits de repérage, les instruments — et de laisser la figure. Elle effaçait
la figure. La cause tenait en une ligne : `estTraceDeConstruction` répondait
« trace de construction » pour **tout** arc de compas. C'est vrai des deux
arcs qui se coupent pour donner un sommet ; c'est faux quand la figure
elle-même n'est faite que d'arcs — une rosace, c'est un cercle et six
pétales, et rien d'autre. Le bâtisseur le dit maintenant lui-même sur les arcs
qui SONT la figure, et sa déclaration est lue **avant** la règle générale : la
poser après ne servait à rien, le test de l'arc répondant le premier.

**L'escargot de Pythagore avait la même blessure par une autre porte.** Ses
douze hypoténuses sont grises, et le gris vaut construction ; sans les outils
il restait **13 traits décousus sur 25**. Or l'hypoténuse de chaque triangle
est le côté du suivant : c'est elle qui tient la spirale ensemble. Elle est
grise pour que la spirale ressorte, pas parce qu'elle serait un repère.

**LE TRIANGLE ÉQUILATÉRAL TRAÇAIT CHAQUE CÔTÉ DEUX FOIS.** Relevé entité par
entité : AB, AC, BC, puis AB, AC, BC — **six segments de 240 px** pour un
triangle qui en a trois. On ne le voyait pas, ils se superposent exactement ;
mais en effacer un laissait son jumeau, et l'énoncé relisait chaque côté deux
fois. Les trois derniers ne servaient qu'à porter les marques d'égalité. Le
losange, lui, les posait sur les côtés existants depuis toujours — le bon
geste était écrit vingt lignes plus loin dans le même fichier.

**DEUX CONSIGNES ANNONÇAIENT AUTRE CHOSE QUE CE QUI SE TRACE.** L'hexagone et
le pentagone affichaient « Un segment ou 2 points — côté du clic », comme le
triangle et le carré, où [AB] est bel et bien un côté et où l'endroit du clic
choisit le demi-plan. Mesuré : le centre des deux figures tombe **exactement
sur A**, leurs sommets sont tous à |AB| du centre, et le pentagone a des côtés
de 282 px pour un [AB] de 240. [AB] est le rayon, A n'est pas un sommet, et le
clic ne choisit rien du tout. Le yin-yang, lui, annonçait « le diamètre » pour
un cercle de rayon |AB|. Les trois disent le rayon.

**LES ICÔNES, MESURÉES AU DESSIN ET NON À L'INTENTION.** Un `getBBox` dit ce
que le navigateur pose vraiment dans la case de 24 unités. Celle de l'escargot
tenait dans **8,5 × 6** : un confetti dans un coin, et trois triangles pris au
hasard plutôt que la spirale. Celle de la graine de vie entassait sept cercles
de rayon 3,5 — à vingt pixels, une tache noire. Celle de la rosace montrait
trois ellipses croisées dans un cercle, c'est-à-dire une étoile, là où l'outil
trace un cercle et six pétales. Les trois sont refaites d'après la figure :
l'escargot est calculé (sommet commun, côté constant, chaque triangle posé sur
l'hypoténuse du précédent), la graine occupe 20,8 des 24, et la rosace est le
cercle plus les six arcs qui passent par le centre — **le cercle pâli**,
parce que cercle et pétales du même noir donnaient une roue de charrette, les
deux variantes ayant été rendues côte à côte à 20, 34 et 60 px avant de
choisir. Quatre autres ont suivi : la médiatrice (son trait plein au lieu de
pointillés illisibles, l'angle droit SUR le croisement), la bissectrice (ses
deux marques d'égalité traversent l'arc au lieu de flotter à côté), le losange
(dix pixels de large pour dix-huit de haut : il ressemblait à un œil) et
l'homothétie (des triangles de quatre pixels de base ne sont plus des
triangles). **Et le carré et le rectangle, dont les quatre angles droits
dessinés aux quatre coins coupaient le contour en huit morceaux** : à vingt
pixels, c'était une boîte en pointillés. Un seul coin marqué — ce qu'on fait
sur une figure quand le nom dit le reste — et les quatre marques d'égalité
laissent enfin le carré se lire comme un carré.

**CE QUI A ÉTÉ VÉRIFIÉ JUSTE ET LAISSÉ TEL QUEL**, parce qu'une vérification
n'est pas une liste de reproches : les cinq transformations au pixel — axiale,
centrale, translation, rotation de 40° (distances conservées à 0,1 près,
écart angulaire identique sur les trois sommets), homothétie ×1,6 —, la
bissectrice d'un angle droit à 225°, le cercle circonscrit qui passe par ses
trois sommets à 0 px, les douze hypoténuses de l'escargot en 240·√2 jusqu'à
240·√13, les côtés de l'hexagramme en 240·√3 et ceux de l'octagramme en
240·√2, le carré et ses quatre angles droits, le rectangle 240 × 220. **Et la
rosace n'est pas la graine de vie** : elles partagent les sept mêmes centres
et le même rayon, ce qui m'avait fait croire à un doublon ; mesurées arc par
arc, la rosace trace **six arcs de 120°** et la graine **sept cercles
entiers**. La soupçonner ne suffisait pas, il fallait mesurer l'étendue des
arcs.

**LA SONDE DOIT ROUGIR, PAS TOMBER.** `probe-magie-figure.js` est morte une
fois en plein sabotage : arrêter l'animation relit l'état enregistré, et un
sabotage qui change la liste des entités y laisse un point sans ses parents —
« Cannot read properties of undefined » au lieu d'un rouge qui nomme le
défaut. Sabotages mesurés : la déclaration du bâtisseur ôtée, **7 rouges** ;
le triangle qui retrace ses côtés, **2** ; la consigne de l'hexagone remise à
« côté du clic », **1** ; l'icône de l'escargot remise en confetti, **1** ;
plus aucun arc tenu pour une construction, **5**.

**La suite entière** : 179 sondes vertes en 884 s. Version `2026-12-22 · 5h`,
`index_offline.html` recopié.


### 169. Les quatre angles droits, et non un seul

« Mets tous les angles droits pour le carré, rectangle. »

**J'AVAIS RETIRÉ LA MARQUE AU LIEU D'ÉPAISSIR LE TRAIT.** L'entrée précédente
le dit : les quatre angles droits dessinés aux quatre coins coupaient le
contour en huit morceaux, et à vingt pixels le carré ressemblait à une boîte
en pointillés. J'en avais laissé un, au motif que le nom dit le reste. Mais le
bâtisseur en pose **quatre à 90,00°** — mesuré sur la figure, avec les
instruments comme sans — et une icône qui en montre un seul ment d'un quart.

Ce n'est pas la marque qu'il fallait retirer. Les quatre variantes ont été
rendues côte à côte à 20, 34 et 60 px : coins d'origine, coins plus courts,
coins rentrés, et **contour épaissi à 1,5 pendant que les marques restent à
1**. La dernière se lit à vingt pixels — le contour redevient continu parce
qu'il est plus gras que ce qui le coupe —, et les quatre angles droits sont
là. Le carré et le rectangle la prennent tous les deux.

**La sonde ne compte pas des marques, elle regarde OÙ elles se posent** :
chaque sous-tracé de l'icône donne son point de départ, et il doit y en avoir
un à moins de 4 unités de chacun des quatre coins du rectangle — les quatre
marques d'égalité, qui partent du milieu des côtés, sont à 7 unités du coin le
plus proche et ne peuvent pas être comptées à leur place. Sabotages : trois
coins ôtés, **1 rouge** ; contour ramené à 1, **1 rouge**.

**La suite entière** : 179 sondes vertes en 857 s. Version `2026-12-22 · 6h`.
