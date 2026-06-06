# Configuration de l'authentification Google OAuth

Ce document explique comment configurer l'authentification Google OAuth pour l'application.

## Prérequis

1. Un compte Google Cloud Platform (GCP)
2. Un projet créé dans Google Cloud Console

## Étapes de configuration

### 1. Créer un projet Google Cloud

1. Allez sur [Google Cloud Console](https://console.cloud.google.com/)
2. Créez un nouveau projet ou sélectionnez un projet existant
3. Activez l'API "Google+ API" ou "Google Identity Services" pour votre projet

### 2. Configurer l'écran de consentement OAuth

1. Dans Google Cloud Console, allez dans **APIs & Services** > **OAuth consent screen**
2. Choisissez **External** (ou **Internal** si vous utilisez Google Workspace)
3. Remplissez les informations requises :
   - **App name** : Nom de votre application
   - **User support email** : Votre email de support
   - **Developer contact information** : Votre email
4. Ajoutez les scopes nécessaires :
   - `email`
   - `profile`
   - `openid`
5. Ajoutez des utilisateurs de test si nécessaire (pour le mode test)

### 3. Créer les identifiants OAuth 2.0

1. Allez dans **APIs & Services** > **Credentials**
2. Cliquez sur **Create Credentials** > **OAuth client ID**
3. Choisissez **Web application** comme type d'application
4. Configurez :
   - **Name** : Nom de votre client OAuth (ex: "Propulso Dashboard")
   - **Authorized JavaScript origins** :
     - `http://localhost:3500` (pour le développement)
     - `https://votre-domaine.com` (pour la production)
   - **Authorized redirect URIs** :
     - `http://localhost:3500` (pour le développement)
     - `https://votre-domaine.com` (pour la production)
5. Cliquez sur **Create**
6. **Copiez le Client ID** généré

### 4. Configurer les variables d'environnement

Créez un fichier `.env` à la racine du projet `apps/dashboard/` (ou ajoutez à votre fichier `.env` existant) :

```env
VITE_GOOGLE_CLIENT_ID=votre-client-id-google.apps.googleusercontent.com
```

**Important** : 
- Remplacez `votre-client-id-google.apps.googleusercontent.com` par le Client ID que vous avez copié
- Ne commitez jamais le fichier `.env` contenant des secrets dans le dépôt Git
- Ajoutez `.env` à votre `.gitignore` si ce n'est pas déjà fait

### 5. Configuration du backend

Le backend doit avoir un endpoint pour gérer l'authentification Google. L'endpoint attendu est :

**POST** `/api/auth/google`

**Body** :
```json
{
  "token": "access_token_from_google"
}
```

**Response** :
```json
{
  "token": "jwt_token_from_backend",
  "type": "Bearer",
  "user": {
    "id": 1,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "username": "johndoe",
    "avatar": "https://...",
    "role": ["user"]
  }
}
```

Le backend doit :
1. Recevoir le `access_token` de Google
2. Valider le token avec Google (appeler l'API Google pour obtenir les informations utilisateur)
3. Créer ou mettre à jour l'utilisateur dans votre base de données
4. Générer un JWT token pour votre application
5. Retourner le token et les informations utilisateur

### 6. Tester l'authentification

1. Démarrez l'application : `yarn dev`
2. Allez sur la page de connexion
3. Cliquez sur "Se connecter avec Google"
4. Sélectionnez un compte Google
5. Autorisez l'application
6. Vous devriez être redirigé vers le tableau de bord

## Dépannage

### Erreur : "Invalid client ID"
- Vérifiez que `VITE_GOOGLE_CLIENT_ID` est correctement défini dans votre `.env`
- Vérifiez que le Client ID correspond à celui dans Google Cloud Console
- Redémarrez le serveur de développement après avoir modifié le `.env`

### Erreur : "Redirect URI mismatch"
- Vérifiez que l'URL actuelle (ex: `http://localhost:3500`) est dans la liste des "Authorized JavaScript origins" et "Authorized redirect URIs" dans Google Cloud Console

### Le bouton Google ne fonctionne pas
- Vérifiez que `GoogleOAuthProvider` est bien configuré dans `main.tsx`
- Vérifiez que le `GOOGLE_CLIENT_ID` n'est pas vide
- Ouvrez la console du navigateur pour voir les erreurs éventuelles

## Notes importantes

- En production, utilisez un Client ID différent pour chaque environnement (dev, staging, prod)
- Assurez-vous que les URLs autorisées dans Google Cloud Console correspondent exactement à vos URLs de production
- Le token Google est échangé contre un token JWT de votre backend pour maintenir la sécurité

