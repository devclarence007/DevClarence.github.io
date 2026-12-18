# Stage de 3ème à l'EAE

## Présentation

Ce dépôt a pour objectif de présenter les activités réalisées et les connaissances acquises durant mes deux jours de stage à l'EAE.

Le rapport est publié sous forme de site statique, compatible avec GitHub Pages (aucune configuration serveur nécessaire).

## Site web

- `index.html` – accueil et sommaire du rapport ;
- `jour1.html` – architecture de l'ordinateur, caractéristiques matérielles et commandes Linux ;
- `jour2.html` – développement du site, découverte d'OpenCode, des modèles et des agents ;
- `technologies.html` – technologies découvertes ou utilisées ;
- `bilan.html` – bilan du stage ;
- `style.css` – identité visuelle et mise en page ;
- `main.js` – interactions (thème, menu, animations, copie) ;
- `theme-init.js` – application du thème avant le premier rendu ;
- `scripts/synthese.sh` – synthèse matérielle en Bash ;
- `scripts/verifier-site.sh` – contrôles avant publication.

## Jour 1 – Découverte de l'informatique

### 1. Présentation de l'architecture d'un ordinateur

Durant cette première journée, j'ai découvert les principaux composants matériels d'un ordinateur ainsi que les caractéristiques techniques qui permettent de décrire ses performances.

#### Découverte des commandes Linux

Nous avons utilisé plusieurs commandes dans le terminal Linux afin d'obtenir des informations sur l'ordinateur :

| Commande | Description |
|---|---|
| `lscpu` | Affiche les informations sur le processeur (CPU). |
| `free -h` | Affiche la quantité de mémoire vive (RAM) utilisée et disponible. |
| `sudo dmidecode -t memory` | Affiche des informations détaillées sur la mémoire installée. |

#### Scripts de synthèse (Windows / Linux)

Le dépôt fournit deux scripts à exécuter **localement** par l'utilisateur (le site GitHub Pages est statique et ne peut pas lancer un terminal/cmd automatiquement) :

- `scripts/synthese.cmd` : version Windows (batch + PowerShell/CIM) ;
- `scripts/synthese.sh` : version Linux (Bash).

| Système | Commande / script | Informations relevées |
|---|---|---|
| Windows | `Get-CimInstance` (PowerShell/CIM) via `scripts/synthese.cmd` | Processeur, mémoire vive, modules mémoire, disques, carte graphique, système |
| Linux | `lscpu`, `free -h`, `dmidecode`, `lsblk`/`df` via `scripts/synthese.sh` | Processeur, mémoire vive, modules mémoire, disques, carte graphique, système |

Exécution :

```bat
scripts\synthese.cmd
```

```bash
scripts/synthese.sh
```

Options disponibles (les deux scripts) : `-h` / `--help`, `-V` / `--version`, `--raw`, `--no-sudo` (accepté pour parité CLI, utilisé côté Linux pour ignorer `dmidecode`).

#### Caractéristiques techniques de l'ordinateur

Grâce à ces commandes, nous avons pu identifier les caractéristiques suivantes :

**Processeur (CPU)**
- Modèle : Intel Core i7-9750H (9ème génération).
- Architecture : 64 bits.
- Nombre de cœurs physiques : 6.
- Nombre de threads : 12 (2 threads par cœur).
- Fréquence moyenne : environ 2,60 GHz.

**Mémoire vive (RAM)**
- Capacité : 16 Go.

### 2. Découverte des outils de développement

Au cours de cette journée, j'ai également découvert plusieurs outils utilisés dans le domaine du développement informatique.

#### Visual Studio Code (VS Code)

Découverte de **Visual Studio Code**, un environnement de développement permettant notamment :
- D'écrire et de modifier du code.
- D'organiser les fichiers d'un projet.
- D'utiliser un terminal intégré.
- De travailler sur différents langages de programmation.

#### GitHub

Découverte de **GitHub**, une plateforme permettant d'héberger des projets informatiques et de travailler avec Git pour gérer les différentes versions du code.

Cette première journée m'a permis de découvrir l'architecture matérielle d'un ordinateur ainsi que les premiers outils utilisés par les développeurs informatiques.

## Jour 2 – Développement web et découverte de l'IA

Durant cette deuxième journée, j'ai continué à développer mon site web avec Visual Studio Code et j'ai découvert **OpenCode**, un outil permettant d'utiliser des agents d'intelligence artificielle pour assister le développement informatique.

J'ai notamment utilisé différents modèles, comme **Big Pickle** et **SubQ Savant**.

### Modèle, agent : quelle différence ?

- Un **modèle** est le LLM qui produit le raisonnement et le texte. Exemples : `opencode/big-pickle`, `opencode/subq-savant-1.4-free`.
- Un **agent** est un profil OpenCode qui combine une invite système, un modèle préféré, des permissions et des outils. Exemples d'agents intégrés : Build, Plan, General, Explore.
- Un **sous-agent** est un agent lancé dans une session enfant par l'agent principal (par exemple pour une recherche en lecture seule).

### Modèles utilisés

| Modèle | ID | Entrées | Contexte | Coût |
|---|---|---|---|---|
| Big Pickle | `opencode/big-pickle` | texte | 200 000 | gratuit |
| SubQ Savant 1.4 Free | `opencode/subq-savant-1.4-free` | texte, images, PDF | 4 194 304 | gratuit |

Ces caractéristiques proviennent du catalogue [`models.dev`](https://models.dev) consulté le 18 décembre 2026 et de la commande `opencode models` ; elles peuvent évoluer. Aucune capacité non documentée n'est attribuée à ces modèles.

### Pourquoi plusieurs agents ?

- **Avantages** : séparer les rôles (explorer, planifier, coder, relire), repartir d'un contexte frais, limiter les permissions, travailler en parallèle, choisir un modèle adapté à la tâche.
- **Limites** : coordination et temps supplémentaires, contexte à transmettre aux sous-agents, résultats à relire et à vérifier, risque d'erreur des modèles.

## Technologies

- **Linux** – système d'exploitation utilisé dans le terminal.
- **Bash** – shell et scripts d'automatisation.
- **Visual Studio Code** – éditeur de code.
- **GitHub** – hébergement Git et publication GitHub Pages.
- **HTML5** – structure et accessibilité des pages.
- **CSS3** – identité visuelle, Grid, Flexbox, variables, media queries, transitions.
- **JavaScript** – interactions du site.
- **OpenCode** – agent de développement assisté par IA.

## Scripts

```bash
# Synthèse matérielle (Linux)
scripts/synthese.sh

# Options : -h / --help, -V / --version, --raw, --no-sudo
scripts/synthese.sh --no-sudo

# Vérifications statiques du site
scripts/verifier-site.sh
```

```bat
:: Synthèse matérielle (Windows)
scripts\synthese.cmd
```

Les scripts doivent rester exécutables côté Linux (`chmod +x scripts/*.sh`). Ils ne sont pas exécutés par GitHub Pages : le site publié n'est composé que de fichiers statiques ; l'utilisateur doit les lancer manuellement.
