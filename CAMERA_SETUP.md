# Configuration de la Caméra - Capacitor

## ✅ Configuration terminée

Le plugin `@capacitor/camera` est déjà installé et configuré dans l'application.

## 📱 Pour tester sur un appareil mobile

### 1. Build de l'application
```bash
ionic build
```

### 2. Ajouter la plateforme Android
```bash
npx cap add android
npx cap sync
npx cap open android
```

### 3. Ajouter la plateforme iOS (Mac uniquement)
```bash
npx cap add ios
npx cap sync
npx cap open ios
```

## 🔧 Permissions requises

### Android (automatique)
Les permissions suivantes seront automatiquement ajoutées dans `AndroidManifest.xml` :
- `CAMERA` - Pour prendre des photos
- `READ_EXTERNAL_STORAGE` - Pour accéder à la galerie
- `WRITE_EXTERNAL_STORAGE` - Pour sauvegarder les photos

### iOS (automatique)
Les permissions suivantes seront automatiquement ajoutées dans `Info.plist` :
- `NSCameraUsageDescription` - "Cette app a besoin d'accéder à votre caméra pour prendre des photos"
- `NSPhotoLibraryUsageDescription` - "Cette app a besoin d'accéder à votre galerie pour sélectionner des photos"

## 🧪 Test dans le navigateur

La fonctionnalité caméra ne fonctionne **pas** dans le navigateur web (ionic serve).
Elle fonctionne uniquement sur :
- Émulateur Android
- Appareil Android physique
- Simulateur iOS
- Appareil iOS physique

## 🎯 Fonctionnalités disponibles

Dans la page **Profil** :
1. Cliquez sur l'icône caméra sur votre photo de profil
2. Choisissez :
   - **Prendre une photo** : Ouvre la caméra
   - **Choisir de la galerie** : Ouvre la galerie photo
3. La photo est automatiquement mise à jour dans Firebase

## 🔄 Synchronisation

Après chaque modification du code :
```bash
ionic build
npx cap sync
```

Cela copie les fichiers web dans les projets natifs.
