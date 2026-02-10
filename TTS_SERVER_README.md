# Serveur Coqui TTS - Configuration et Utilisation

## Vue d'ensemble

Ce projet utilise **Coqui TTS** pour fournir une synthèse vocale de haute qualité en français et d'autres langues. Le serveur Python Flask expose une API REST que le backend Express utilise via une procédure tRPC.

## Architecture

```
Frontend (React)
    ↓
BibleAudioPlayer Component
    ↓
useCoquiTTS Hook
    ↓
tRPC Client (trpc.bible.synthesizeAudio)
    ↓
Express Backend
    ↓
tRPC Procedure (bible.synthesizeAudio)
    ↓
Python Flask Server (TTS)
    ↓
Coqui TTS Library
```

## Installation

### Dépendances Python

Le serveur TTS nécessite Python 3.8+ et les packages suivants:

```bash
pip install flask flask-cors torch tts scipy numpy
```

### Modèles TTS

Coqui TTS télécharge automatiquement les modèles lors de la première utilisation. Les modèles sont stockés dans `~/.local/share/tts_models/`.

**Modèles supportés:**
- Français: `tts_models/fr/mai/glow-tts`
- Anglais: `tts_models/en/ljspeech/glow-tts`
- Allemand: `tts_models/de/thorsten/glow-tts`
- Espagnol: `tts_models/es/mai/glow-tts`
- Italien: `tts_models/it/mai/glow-tts`

## Démarrage du serveur

### Mode développement

```bash
# Depuis la racine du projet
python3 tts_server.py

# Ou avec un port personnalisé
TTS_PORT=5000 python3 tts_server.py
```

Le serveur démarre sur `http://localhost:5000` par défaut.

### Mode production

Pour la production, utilisez un serveur WSGI comme Gunicorn:

```bash
pip install gunicorn
gunicorn -w 1 -b 0.0.0.0:5000 tts_server:app
```

## API Endpoints

### POST /synthesize

Synthétise du texte en audio WAV.

**Paramètres (JSON):**
```json
{
  "text": "Et Jésus dit: Celui qui croit en moi, bien qu'il soit mort, vivra.",
  "language": "fr",
  "speed": 1.0
}
```

**Réponse (200 OK):**
```
Content-Type: audio/wav
[Données audio WAV binaires]
```

**Erreurs:**
- `400 Bad Request`: Texte vide ou paramètres invalides
- `500 Internal Server Error`: Erreur de synthèse

### GET /health

Vérifie l'état du serveur.

**Réponse (200 OK):**
```json
{
  "status": "ok",
  "device": "cpu",
  "model": "tts_models/fr/cv/glow-tts"
}
```

### GET /voices

Obtient la liste des langues supportées.

**Réponse (200 OK):**
```json
{
  "voices": {
    "fr": "Français",
    "en": "English",
    "de": "Deutsch",
    "es": "Español",
    "it": "Italiano"
  }
}
```

## Intégration avec Express

La procédure tRPC `bible.synthesizeAudio` dans `server/routers/bible.ts` proxie les requêtes vers le serveur Python:

```typescript
synthesizeAudio: publicProcedure
  .input(
    z.object({
      text: z.string().min(1).max(5000),
      language: z.string().default("fr"),
      speed: z.number().min(0.5).max(2.0).default(1.0),
    })
  )
  .mutation(async ({ input }) => {
    // Appelle le serveur TTS Python
    const audioBuffer = await synthesizeWithCoqui(
      input.text,
      input.language,
      input.speed
    );
    
    // Retourne l'audio en base64
    return {
      success: true,
      audio: audioBuffer.toString("base64"),
      mimeType: "audio/wav",
    };
  })
```

## Configuration des variables d'environnement

### Frontend (.env)
```
VITE_TTS_SERVER_URL=http://localhost:5000
```

### Backend (.env)
```
TTS_SERVER_URL=http://localhost:5000
```

## Limitations et considérations

### Limitations de texte
- **Longueur maximale**: 5000 caractères
- **Langues supportées**: fr, en, de, es, it
- **Vitesse**: 0.5x à 2.0x

### Performance
- **Temps de synthèse**: 2-10 secondes selon la longueur du texte
- **Utilisation mémoire**: ~500MB pour charger un modèle
- **Recommandation**: Utiliser CPU pour la compatibilité, GPU pour la performance

### Qualité vocale
- Les modèles Coqui TTS offrent une qualité vocale supérieure à la Web Speech API
- La qualité varie selon la langue et le modèle utilisé
- Le français utilise le modèle `glow-tts` de mai qui offre une bonne qualité

## Dépannage

### Le serveur ne démarre pas
```bash
# Vérifier que Python 3.8+ est installé
python3 --version

# Vérifier que les dépendances sont installées
pip list | grep -E "flask|torch|tts"
```

### Erreur "Modèle TTS non disponible"
- Les modèles sont téléchargés automatiquement lors de la première utilisation
- Vérifier la connexion Internet
- Vérifier l'espace disque disponible (~2GB par modèle)

### Synthèse vocale lente
- Utiliser GPU si disponible (CUDA)
- Réduire la longueur du texte
- Augmenter la vitesse de lecture

### Erreur "TTS error: 503"
- Le serveur Python n'est pas accessible
- Vérifier que le serveur est en cours d'exécution
- Vérifier la variable `TTS_SERVER_URL`

## Développement futur

### Améliorations possibles
1. **Cache audio**: Stocker les audios synthétisés pour éviter les recalculs
2. **Streaming**: Retourner l'audio en streaming au lieu de base64
3. **Sélection de voix**: Permettre de choisir parmi plusieurs voix par langue
4. **Contrôle émotionnel**: Ajouter des paramètres pour contrôler l'émotion
5. **Multi-langue**: Supporter la synthèse de textes multilingues

### Modèles alternatifs
- **Glow-TTS**: Modèle actuel (rapide, bonne qualité)
- **Tacotron2**: Meilleure qualité mais plus lent
- **FastPitch**: Meilleur contrôle de la prosodie
- **VITS**: Synthèse rapide et naturelle

## Ressources

- [Coqui TTS Documentation](https://github.com/coqui-ai/TTS)
- [Modèles disponibles](https://github.com/coqui-ai/TTS/blob/dev/docs/source/models/model_list.md)
- [Flask Documentation](https://flask.palletsprojects.com/)
