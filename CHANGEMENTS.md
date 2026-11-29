# Changements - Traitement de la couverture

## Problème identifié
La couverture était traitée comme un chapitre normal dans le catalogue, ce qui causait :
- Une présence non-pertinente du `chapitre_000` dans la liste des chapitres
- Une confusion entre la couverture et les vrais chapitres de la BD
- Une mauvaise organisation structurelle

## Solution implémentée
La couverture est désormais traitée comme un **banneau héro** distinct :

### 1. **Restructuration du JSON** (`chapitres.json`)
```json
{
  "titre": "Fort Green Rock",
  "couverture": {
    "id": "couverture",
    "titre": "Couverture",
    "image": "chapitres/chapitre_000/planche_001.png"
  },
  "chapitres": [
    // Les vrais chapitres ici
  ]
}
```

**Avant :** `chapitre_000` était dans le tableau `chapitres`
**Après :** Separé dans un objet `couverture` au top-level

### 2. **Mise à jour du JavaScript** (`reader.js`)
- Ajout d'une variable `cover` pour gérer la couverture
- Validation de la structure `couverture` dans la fonction `validate()`
- Création d'une section `.cover-hero` injectée en haut du catalogue
- La couverture n'est **pas cliquable** (simple banneau)

### 3. **Nouveaux styles CSS** (`style.css`)
```css
.cover-hero {
  margin: 0 -1rem 2rem;
  overflow: hidden;
}
.cover-hero img {
  display: block;
  width: 100%;
  height: auto;
  max-height: 60vh;
  object-fit: cover;
}
```

La couverture s'affiche comme un banneau qui s'étend à la largeur de la page et peut faire jusqu'à 60% de la hauteur de la fenêtre.

## Résultat

- ✅ La couverture s'affiche comme un banneau impressionnant en haut de la page
- ✅ Le catalogue ne liste que les vrais chapitres (`chapitre_001` et suivants)
- ✅ Structure JSON plus claire et sémantique
- ✅ Responsive design préservé sur mobile
- ✅ Accessibilité préservée (`aria-label`)

## Fichiers modifiés

| Fichier | Changement |
|---------|-----------|
| `chapitres.json` | Déplacement de `chapitre_000` → objet `couverture` |
| `reader.js` | Support du chargement et affichage de la couverture |
| `style.css` | Ajout des styles `.cover-hero` |
| `index.html` | Pas de changement (structure HTML identique) |

## Notes de déploiement

- ⚠️ Le dossier `chapitres/chapitre_000/` n'est plus utilisé par le lecteur
- 📝 Optionnel : Vous pouvez le conserver pour archivage ou le supprimer
- 🔄 Pas de migration de données nécessaire
