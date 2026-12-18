#!/usr/bin/env bash
#
# synthese.sh - synthese des informations materielles de la machine (Linux).
# A executer localement par l'utilisateur. Le site GitHub Pages ne peut pas lancer ce script.
#
# Ce script s'exécute dans un terminal Linux. Il n'est pas exécuté par le site
# publié sur GitHub Pages, qui ne sert que des fichiers statiques.

set -u

VERSION="1.1.0"
RAW=0
NO_SUDO=0

usage() {
    cat <<'EOF'
Usage : scripts/synthese.sh [options]

Affiche les informations du processeur, de la mémoire vive et des composants essentiels.

Options :
  -h, --help    Affiche cette aide.
  -V, --version Affiche la version du script.
  --raw         Affiche la sortie brute des commandes.
  --no-sudo     Ignore la lecture des modules mémoire (dmidecode).
EOF
}

while [ "$#" -gt 0 ]; do
    case "$1" in
        -h|--help) usage; exit 0 ;;
        -V|--version) echo "synthese.sh $VERSION"; exit 0 ;;
        --raw) RAW=1 ;;
        --no-sudo) NO_SUDO=1 ;;
        *) echo "Option inconnue : $1" >&2; usage >&2; exit 2 ;;
    esac
    shift
done

if [ -t 1 ]; then
    CYAN=$'\033[1;36m'
    RESET=$'\033[0m'
else
    CYAN=''
    RESET=''
fi

section() {
    printf '\n%s== %s ==%s\n' "$CYAN" "$1" "$RESET"
}

require() {
    if ! command -v "$1" >/dev/null 2>&1; then
        echo "Commande manquante : $1" >&2
        return 1
    fi
}

if [ "$RAW" -eq 1 ]; then
    section "SYSTEME"
    uname -a 2>/dev/null || true
    if command -v hostnamectl >/dev/null 2>&1; then hostnamectl 2>/dev/null || true; fi
    section "PROCESSEUR (CPU)"
    lscpu 2>/dev/null || true
    section "MEMOIRE VIVE (RAM)"
    free -h 2>/dev/null || true
    section "MODULES MEMOIRE"
    if [ "$NO_SUDO" -eq 0 ] && command -v dmidecode >/dev/null 2>&1; then
        sudo dmidecode -t memory 2>/dev/null || true
    fi
    section "DISQUES"
    lsblk -o NAME,MODEL,SIZE,TYPE,FSTYPE,MOUNTPOINT 2>/dev/null || true
    df -h 2>/dev/null || true
    section "CARTE GRAPHIQUE"
    if command -v lspci >/dev/null 2>&1; then lspci | grep -Ei 'vga|3d|display' || true; fi
    exit 0
fi

section "SYSTEME"
printf 'Noyau   : %s\n' "$(uname -sr)"
printf 'Machine : %s\n' "$(uname -m)"
if command -v hostnamectl >/dev/null 2>&1; then
    modele=$(hostnamectl 2>/dev/null | grep -E 'Hardware Model|Chassis|Operating System' | sed 's/^ *//' || true)
    if [ -n "$modele" ]; then
        printf '%s\n' "$modele"
    fi
fi

section "PROCESSEUR (CPU)"
if require lscpu; then
    # LC_ALL=C garde des libellés anglais stables quelle que soit la langue du système.
    LC_ALL=C lscpu | grep -E '^(Architecture|CPU\(s\)|Thread\(s\) per core|Core\(s\) per socket|Socket\(s\)|Model name|CPU max MHz|CPU MHz|Virtualization)' || true
fi

section "MEMOIRE VIVE (RAM)"
if require free; then
    free -h
fi

section "MODULES MEMOIRE"
if [ "$NO_SUDO" -eq 1 ]; then
    echo "Lecture ignorée (--no-sudo)."
elif ! command -v dmidecode >/dev/null 2>&1; then
    echo "dmidecode n'est pas installé sur cette machine."
elif [ "$(id -u)" -eq 0 ]; then
    dmidecode -t memory | grep -E '^(Handle|\s+(Size|Type|Speed|Configured Memory Speed|Manufacturer|Part Number))' || true
elif sudo -n true 2>/dev/null; then
    sudo dmidecode -t memory | grep -E '^(Handle|\s+(Size|Type|Speed|Configured Memory Speed|Manufacturer|Part Number))' || true
else
    echo "dmidecode nécessite les droits d'administrateur :"
    echo "  sudo scripts/synthese.sh   ou   sudo dmidecode -t memory"
fi

section "DISQUES"
if command -v lsblk >/dev/null 2>&1; then
    lsblk -d -o NAME,MODEL,SIZE,TYPE,ROTA,TRAN 2>/dev/null || lsblk -o NAME,MODEL,SIZE,TYPE,MOUNTPOINT 2>/dev/null || true
else
    echo "lsblk n'est pas disponible."
fi
if command -v df >/dev/null 2>&1; then
    echo
    df -h -x tmpfs -x devtmpfs 2>/dev/null || df -h 2>/dev/null || true
fi

section "CARTE GRAPHIQUE / AFFICHAGE"
if command -v lspci >/dev/null 2>&1; then
    lspci | grep -Ei 'vga|3d|display' || echo "Aucun périphérique graphique détecté via lspci."
else
    echo "lspci n'est pas installé (paquet pciutils)."
fi

printf '\n'
