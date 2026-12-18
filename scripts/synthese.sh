#!/usr/bin/env bash
#
# synthese.sh - synthèse des informations matérielles de la machine.
# Équivalent Linux du script Windows synthese.cmd décrit dans le README.
#
# Ce script s'exécute dans un terminal Linux. Il n'est pas exécuté par le site
# publié sur GitHub Pages, qui ne sert que des fichiers statiques.

set -u

VERSION="1.0.0"
RAW=0
NO_SUDO=0

usage() {
    cat <<'EOF'
Usage : scripts/synthese.sh [options]

Affiche les informations du processeur, de la mémoire vive et des modules mémoire.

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
    section "SORTIE BRUTE"
    lscpu
    free -h
    if [ "$NO_SUDO" -eq 0 ] && command -v dmidecode >/dev/null 2>&1; then
        sudo dmidecode -t memory
    fi
    exit 0
fi

section "SYSTEME"
printf 'Noyau   : %s\n' "$(uname -sr)"
printf 'Machine : %s\n' "$(uname -m)"

section "PROCESSEUR (CPU)"
if require lscpu; then
    # LC_ALL=C garde des libellés anglais stables quelle que soit la langue du système.
    LC_ALL=C lscpu | grep -E '^(Architecture|CPU\(s\)|Thread\(s\) per core|Core\(s\) per socket|Socket\(s\)|Model name|CPU MHz)' || true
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
    dmidecode -t memory | grep -E '^(Handle|\s+(Size|Type|Speed|Configured Memory Speed))' || true
elif sudo -n true 2>/dev/null; then
    sudo dmidecode -t memory | grep -E '^(Handle|\s+(Size|Type|Speed|Configured Memory Speed))' || true
else
    echo "dmidecode nécessite les droits d'administrateur :"
    echo "  sudo scripts/synthese.sh   ou   sudo dmidecode -t memory"
fi

printf '\n'
