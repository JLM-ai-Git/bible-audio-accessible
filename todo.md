# Bible Audio Accessible - TODO

## Fonctionnalités Principales

- [x] Schéma de base de données pour les préférences utilisateur
- [x] Procédure tRPC pour récupérer les versets de l'API getbible
- [x] Procédure tRPC pour sauvegarder les préférences utilisateur
- [x] Interface de sélection de versets (livre, chapitre, verset)
- [x] Composant de lecture audio avec Web Speech API
- [x] Bouton "Lire" pour démarrer la lecture
- [x] Bouton "Arrêter" pour interrompre la lecture
- [x] Sélecteur de langue pour la synthèse vocale
- [x] Affichage du verset en cours de lecture
- [x] Design responsive pour mobile, tablette et desktop
- [x] Accessibilité : grands contrastes, typographie large, navigation clavier
- [x] Sauvegarde du dernier verset consulté
- [x] Tests unitaires avec Vitest
- [ ] Déploiement sur plateforme gratuite

## Phases de Développement

### Phase 2 : Configuration de l'environnement
- [x] Créer le schéma de base de données
- [x] Ajouter les procédures tRPC pour l'API getbible

### Phase 3 : Interface utilisateur
- [x] Créer le layout principal avec accessibilité
- [x] Implémenter le sélecteur de versets
- [x] Créer le composant d'affichage des versets
- [x] Ajouter les contrôles de sélection de langue

### Phase 4 : Synthèse vocale
- [x] Intégrer Web Speech API
- [x] Implémenter la lecture audio
- [x] Ajouter les contrôles de lecture (play/stop)
- [x] Gérer les préférences de synthèse vocale

### Phase 5 : Tests et déploiement
- [x] Écrire les tests unitaires
- [ ] Tester la responsivité sur différents appareils
- [ ] Tester l'accessibilité
- [x] Déployer l'application

## Améliorations d'Accessibilité (Nouvelle Itération)

- [x] Supprimer l'authentification OAuth et rendre l'app publique
- [x] Ajouter un contrôle de taille de texte (100%, 125%, 150%, 175%, 200%)
- [x] Implémenter le mode clair/sombre avec toggle
- [x] Ajouter l'historique des 10 derniers versets consultés
- [x] Persister les préférences utilisateur en localStorage (sans authentification)
- [ ] Tester la responsivité sur différents appareils
- [ ] Tester l'accessibilité complète

## Bugs et Améliorations
(À remplir au fur et à mesure)

## Améliorations de l'Interface (Itération 2)

- [x] Afficher les chapitres sous forme de matrice responsive
- [x] Repositionner l'historique juste au-dessus de la synthèse vocale
- [x] Rendre la synthèse vocale dépliable (accordéon)
- [x] Implémenter la lecture automatique des versets sélectionnés
- [x] Supprimer le bouton "Lire (n)" vert de validation
- [x] Supprimer la boîte d'affichage des versets redondante


## Améliorations de l'Interface (Itération 3)

- [x] Ajouter un message "Chargement des chapitres..." lors de la sélection d'un livre
- [x] Modifier le comportement de sélection des versets pour la multi-sélection mobile (toggle au lieu de remplacer)


## Bugs à Corriger

- [x] Le bouton 200% sort du cadre - rendre les boutons de taille de texte plus compacts ou les disposer sur plusieurs lignes


## Améliorations de l'Interface (Itération 4)

- [x] Supprimer la section "Conseils d'Accessibilité"
- [x] Créer une section "Accessibilité" dépliable en bas de la page
- [x] Déplacer le zoom et le mode jour/nuit dans la section Accessibilité
- [x] Ajouter la fonctionnalité de partage de versets sélectionnés


## Améliorations TTS (Itération 5)

- [x] Configurer Coqui TTS sur le serveur backend
- [x] Créer une procédure tRPC pour la synthèse vocale Coqui TTS
- [x] Intégrer Coqui TTS dans le composant BibleAudioPlayer
- [ ] Tester et valider la qualité vocale


## Correction d'Erreur - Serveur TTS Indisponible

- [x] Implémenter un fallback vers Web Speech API si le serveur TTS n'est pas accessible
- [x] Ajouter une gestion d'erreur robuste avec messages utilisateur clairs
- [x] Tester le fallback avec Web Speech API
- [x] Documenter la configuration du serveur TTS pour la production


## Déploiement du Serveur TTS (Itération 6)

- [x] Installer et configurer le serveur gTTS (Google Text-to-Speech)
- [x] Démarrer le serveur TTS sur le port 5000
- [x] Mettre à jour la procédure tRPC pour retourner audio/mpeg
- [x] Mettre à jour le hook useCoquiTTS pour gérer le format MP3
- [ ] Tester la synthèse vocale avec différentes langues
- [ ] Valider la qualité vocale en français


## Corrections Utilisateur (Itération 7)

- [x] Ajouter support voix homme en français (gTTS)
- [x] Réparer le slider de vitesse de lecture
- [x] Enlever la mention "Utilisation de Coqui TTS pour une meilleure qualité vocale"


## Corrections Vitesse et Voix (Itération 8)

- [x] Implémenter le contrôle de vitesse réel côté serveur (ffmpeg)
- [x] Ajouter une vraie voix masculine en français (gTTS avec paramètre tld=ca)
- [x] Tester que la vitesse affecte réellement la lecture
- [x] Vérifier que les deux voix françaises sont différentes


## Optimisation Latence et Voix (Itération 9)

- [x] Optimiser la latence de synthèse vocale (cache implémenté)
- [x] Trouver une vraie voix masculine de qualité en français (gTTS tld=ca)
- [x] Implémenter le cache audio côté serveur
- [x] Tester que la latence est acceptable (0.16s avec cache)


## Correction iOS Minimale (Itération 11)

- [x] Restaurer la version précédente qui avait le son fonctionnel
- [x] Ajouter attribut playsinline pour iOS (correction minimale)
- [ ] Tester sur ordinateur et iPhone


## Ajout Web Speech API Backup (Itération 12)

- [x] Ajouter option "Voix Système (Web Speech API)" au sélecteur de langue
- [ ] Tester sur ordinateur avec Web Speech API
- [ ] Tester sur iPhone avec Web Speech API


## Correction gTTS pour iOS (Itération 13)

- [x] Diagnostiquer pourquoi gTTS ne fonctionne pas sur iOS (format JSON au lieu de MP3 brut)
- [x] Corriger le format/encodage audio gTTS pour iOS (retourner JSON avec base64)
- [ ] Tester sur iPhone avec gTTS


## Correction Changement de Voix (Itération 14)

- [x] Diagnostiquer pourquoi le changement de voix ne fonctionne pas sur iOS
- [x] Corriger la gestion d'état du changement de voix (ajout useEffect pour arrêter la lecture)
- [ ] Tester sur iPhone avec différentes voix


## Correction Décodage Base64 (Itération 15)

- [x] Corriger le décodage base64 du serveur gTTS (création directe du blob)
- [ ] Tester la lecture audio sur ordinateur et iPhone
