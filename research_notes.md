# Recherche - Bible Audio Accessible

## API Bible Disponible

### bible-api.com
- **URL**: https://bible-api.com/
- **Type**: API JSON gratuite et open-source
- **Limitations**: Rate limited à 15 requêtes par 30 secondes
- **Support CORS**: Oui (accessible depuis le navigateur)
- **Domaine public**: Oui, toutes les traductions sont du domaine public

### Traductions Disponibles
- **Français**: Pas directement dans bible-api.com
- **Anglais**: WEB (défaut), KJV, ASV, etc.
- **Autres langues**: Chinois, Tchèque, Portugais, Roumain, Latin, Cherokee

### Endpoints Principaux
1. **User Input API**: `https://bible-api.com/BOOK+CHAPTER:VERSE`
   - Exemple: `https://bible-api.com/john+3:16`
   - Paramètre: `?translation=kjv`

2. **Parameterized API**: `/data/TRANSLATION_ID/BOOK_ID/CHAPTER`
   - Exemple: `/data/web/JHN/3`

3. **Random Verse**: `/data/TRANSLATION_ID/random[/BOOK_IDS]`

## Alternative: getbible.com
- À explorer pour trouver la version Louis Segond 1910 en français

## Synthèse Vocale
- **Web Speech API**: API native du navigateur (gratuit, pas de serveur requis)
- **Support multilingue**: Oui
- **Avantage**: Pas de dépendance externe, fonctionne offline

## Architecture Proposée
1. **Frontend**: React 19 + Tailwind 4
2. **Backend**: Express + tRPC
3. **Base de données**: MySQL (gestion des préférences utilisateur)
4. **Synthèse vocale**: Web Speech API
5. **Données bibliques**: API bible-api.com
6. **Accessibilité**: WCAG 2.1 AA (grands contrastes, typographie large, navigation clavier)

## Prochaines Étapes
1. Vérifier la disponibilité de Louis Segond 1910 sur getbible
2. Créer la structure de base de données pour les préférences
3. Développer l'interface UI accessible
4. Intégrer la synthèse vocale
5. Tester sur différents appareils


## getbible.com - Ressources Disponibles

### Traductions Françaises Trouvées
- **ls1910**: Louis Segond 1910 (CONFIRMÉ - domaine public)
- **livre**: Autre traduction française
- **livretr**: Traduction française

### API getbible
- **URL**: https://api.getbible.net/v2/
- **Format**: JSON
- **Endpoints**:
  - Traduction complète: `/v2/{translation}.json`
  - Livre: `/v2/{translation}/{book}.json`
  - Chapitre: `/v2/{translation}/{book}/{chapter}.json`
  - Exemple: `https://api.getbible.net/v2/ls1910/43.json` (Jean en Louis Segond 1910)

### Avantage de getbible
- Support complet du français (Louis Segond 1910)
- API structurée et prévisible
- Données complètes disponibles
- Domaine public confirmé

## Décision d'Implémentation
- **API Principale**: getbible.com pour accès aux versets
- **Traduction par défaut**: ls1910 (Louis Segond 1910)
- **Synthèse vocale**: Web Speech API native du navigateur
- **Langues supportées**: Français (par défaut), possibilité d'ajouter d'autres langues
