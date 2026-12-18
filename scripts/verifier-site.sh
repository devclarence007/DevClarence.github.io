#!/usr/bin/env bash
#
# verifier-site.sh - contrôles statiques du site avant publication sur GitHub Pages.
# Usage : scripts/verifier-site.sh

set -u

cd "$(dirname "$0")/.." || exit 1

PAGES=(index.html jour1.html jour2.html technologies.html bilan.html)
erreurs=0

fail() {
    echo "  ERREUR : $1"
    erreurs=$((erreurs + 1))
}

ok() {
    echo "  OK : $1"
}

echo "== Fichiers HTML =="
for page in "${PAGES[@]}"; do
    if [ ! -f "$page" ]; then
        fail "$page est absent"
        continue
    fi

    grep -q '<title>' "$page" || fail "$page : <title> manquant"
    grep -q 'name="description"' "$page" || fail "$page : meta description manquante"
    grep -q 'href="style.css"' "$page" || fail "$page : style.css non lié"
    grep -q 'src="main.js"' "$page" || fail "$page : main.js non lié"
    grep -q 'lang="fr"' "$page" || fail "$page : attribut lang manquant"
    grep -q '<main id="contenu">' "$page" || fail "$page : contenu principal manquant"

    doublons=$(grep -oE 'id="[^"]+"' "$page" | sort | uniq -d)
    if [ -n "$doublons" ]; then
        fail "$page : identifiants dupliqués : $doublons"
    fi

    ok "$page"
done

echo
echo "== Liens et ressources locales =="
erreurs_liens=$erreurs
for page in "${PAGES[@]}"; do
    [ -f "$page" ] || continue

    while IFS= read -r cible; do
        case "$cible" in
            http*|mailto:*) continue ;;
        esac
        fichier="${cible%%#*}"
        [ -z "$fichier" ] && continue
        if [ ! -e "$fichier" ]; then
            fail "$page référence '$cible' (fichier absent)"
        fi
    done < <(grep -oE '(href|src)="[^"]+"' "$page" | sed -E 's/^(href|src)="//; s/"$//' | sort -u)

    while IFS= read -r ancre; do
        id="${ancre#\#}"
        [ -z "$id" ] && continue
        grep -q "id=\"$id\"" "$page" || fail "$page : ancre '#$id' sans cible"
    done < <(grep -oE 'href="#[^"]+"' "$page" | sed -E 's/^href="//; s/"$//' | sort -u)
done

if [ "$erreurs" -eq "$erreurs_liens" ]; then
    ok "tous les liens et ancres pointent vers une cible existante"
fi

echo
echo "== Feuille de styles =="
if [ -f style.css ]; then
    ouvrantes=$(grep -o '{' style.css | wc -l)
    fermantes=$(grep -o '}' style.css | wc -l)
    if [ "$ouvrantes" -eq "$fermantes" ]; then
        ok "style.css : accolades équilibrées ($ouvrantes blocs)"
    else
        fail "style.css : $ouvrantes accolades ouvrantes / $fermantes fermantes"
    fi
else
    fail "style.css est absent"
fi

echo
echo "== JavaScript =="
for fichier in theme-init.js main.js; do
    if [ -f "$fichier" ]; then
        ok "$fichier présent"
    else
        fail "$fichier est absent"
    fi
done

echo
if [ "$erreurs" -eq 0 ]; then
    echo "Site valide : aucune erreur détectée."
    exit 0
fi

echo "$erreurs erreur(s) détectée(s)."
exit 1
