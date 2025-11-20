# Home Management App - Setup Guide

This guide will help you set up and deploy the Home Management web application.

## Prerequisites

- Node.js (version 18 or higher)
- npm (comes with Node.js)
- A Firebase account (free tier is sufficient)
- Basic command line knowledge

## Step 1: Clone and Install

```bash
# Navigate to the project directory
cd home-management-app

# Install dependencies
npm install
```

## Step 2: Firebase Setup

### 2.1 Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Add Project"
3. Enter project name (e.g., "home-management-app")
4. Disable Google Analytics (optional, not needed for this app)
5. Click "Create Project"

### 2.2 Enable Authentication

1. In Firebase Console, go to "Authentication"
2. Click "Get Started"
3. Enable "Email/Password" sign-in method
4. (Optional) Enable "Phone" sign-in method for phone authentication

### 2.3 Create Firestore Database

1. In Firebase Console, go to "Firestore Database"
2. Click "Create Database"
3. Start in "Production mode"
4. Choose a Cloud Firestore location (choose closest to South Africa: `europe-west1` or `asia-south1`)
5. Click "Enable"

### 2.4 Set Up Firestore Security Rules

In Firestore Database > Rules, replace the default rules with:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow authenticated users to read/write their household data
    match /households/{householdId} {
      allow read, write: if request.auth != null &&
        request.auth.uid in resource.data.memberIds;
    }

    match /householdMembers/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }

    match /shoppingItems/{itemId} {
      allow read, write: if request.auth != null;
    }

    match /tasks/{taskId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### 2.5 Enable Cloud Messaging

1. In Firebase Console, go to "Cloud Messaging"
2. Under "Web Push certificates", click "Generate key pair"
3. Save this VAPID key for later

### 2.6 Get Firebase Configuration

1. In Firebase Console, go to Project Settings (gear icon)
2. Scroll down to "Your apps"
3. Click the web icon (`</>`) to add a web app
4. Register app with a nickname (e.g., "Home Management Web")
5. Copy the `firebaseConfig` object

## Step 3: Configure Environment Variables

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Open `.env` and replace the placeholder values with your Firebase config:
   ```
   VITE_FIREBASE_API_KEY=your-actual-api-key
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
   VITE_FIREBASE_APP_ID=your-app-id
   VITE_FIREBASE_MEASUREMENT_ID=your-measurement-id
   VITE_FIREBASE_VAPID_KEY=your-vapid-key-from-step-2.5
   ```

3. Also update `public/firebase-messaging-sw.js` with the same config values

## Step 4: Create PWA Icons

You need to create app icons for the PWA. The easiest way:

### Option A: Using an online tool
1. Create a simple logo (512x512 pixels recommended)
2. Go to [https://realfavicongenerator.net/](https://realfavicongenerator.net/)
3. Upload your logo
4. Download the generated icons
5. Copy `android-chrome-192x192.png` and `android-chrome-512x512.png` to `public/` folder
6. Rename them to `pwa-192x192.png` and `pwa-512x512.png`

### Option B: Simple placeholder icons
For testing, you can use a simple colored square:

```bash
# Install ImageMagick (if not already installed)
# On Ubuntu/Debian:
sudo apt-get install imagemagick

# On macOS:
brew install imagemagick

# Generate placeholder icons
convert -size 192x192 xc:#2563eb public/pwa-192x192.png
convert -size 512x512 xc:#2563eb public/pwa-512x512.png
```

## Step 5: Run Locally

```bash
npm run dev
```

The app should open at `http://localhost:5173`

### Test the app:
1. Create an account with email and password
2. Add shopping items and tasks
3. Test all features

## Step 6: Build for Production

```bash
npm run build
```

This creates an optimized production build in the `dist/` folder.

## Step 7: Deploy

### Option A: Firebase Hosting (Recommended)

Firebase Hosting is free and optimized for Firebase apps.

1. Install Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```

2. Login to Firebase:
   ```bash
   firebase login
   ```

3. Initialize Firebase Hosting:
   ```bash
   firebase init hosting
   ```
   - Select your Firebase project
   - Set public directory to: `dist`
   - Configure as single-page app: `Yes`
   - Set up automatic builds with GitHub: `No` (unless you want to)

4. Deploy:
   ```bash
   npm run build
   firebase deploy --only hosting
   ```

5. Your app will be live at: `https://your-project-id.web.app`

### Option B: Netlify

1. Create account at [netlify.com](https://netlify.com)
2. Click "Add new site" > "Import an existing project"
3. Connect your Git repository
4. Build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
5. Add environment variables in Netlify dashboard (Settings > Environment variables)
6. Deploy!

### Option C: Vercel

1. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Deploy:
   ```bash
   npm run build
   vercel --prod
   ```

3. Add environment variables in Vercel dashboard

## Step 8: Test on Mobile Devices

1. Open the deployed URL on your mobile device
2. In Chrome/Edge: Look for "Add to Home Screen" prompt
3. In Safari (iOS): Tap Share > "Add to Home Screen"
4. Test the app works offline (turn on airplane mode)
5. Test push notifications

## Firestore Indexes

If you see errors about missing indexes, Firestore will provide a link to create them automatically. Click the link and wait for the index to build (usually takes a few minutes).

## Troubleshooting

### "Firebase not configured" error
- Check that `.env` file exists and has correct values
- Restart the dev server after changing `.env`

### Icons not showing
- Make sure icon files are in the `public/` folder
- Check browser console for 404 errors
- Clear browser cache and reload

### Push notifications not working
- Check VAPID key is correctly set in `.env`
- Ensure `firebase-messaging-sw.js` has correct config
- Check browser console for errors
- Make sure you allowed notifications when prompted

### App not working offline
- Check that service worker is registered (DevTools > Application > Service Workers)
- Make sure you're using HTTPS (required for service workers)
- Clear site data and reload

### Firestore permission denied
- Check that security rules are set up correctly
- Make sure user is authenticated
- Check browser console for detailed error messages

## Performance Optimization for Slow Connections

The app is already optimized for slow connections (3G speeds):

1. **Workbox caching** - Static assets are cached for offline use
2. **Firestore offline persistence** - Data is cached locally
3. **Minimal dependencies** - Small bundle size
4. **Code splitting** - Not implemented by default, but Vite handles this
5. **Image optimization** - Use compressed images for icons

## Security Best Practices

1. **Never commit `.env` file** - It's already in `.gitignore`
2. **Use Firestore security rules** - See Step 2.4
3. **Keep Firebase SDK updated** - Run `npm update` regularly
4. **Monitor Firebase usage** - Check Firebase Console > Usage tab

## Adding Features Later

The code is structured to make it easy to add features:

- **Categories for shopping items**: Add `category` field in Firestore, update UI to filter by category
- **Recurring tasks**: Add `recurring` field and a Cloud Function to recreate tasks
- **Photos**: Use Firebase Storage to store item photos
- **Due dates with reminders**: Add Cloud Functions to send notifications
- **Invite system**: Generate invite codes in Firestore, add join household flow

## Support

If you encounter issues:

1. Check the browser console for errors (F12 > Console)
2. Check Firebase Console for usage limits
3. Review Firestore security rules
4. Check that all environment variables are set correctly

## Costs

Firebase free tier includes:
- Firestore: 50K reads/20K writes per day
- Authentication: Unlimited
- Hosting: 10GB storage, 360MB/day bandwidth
- Cloud Messaging: Unlimited

This is sufficient for a household of up to 20 people with normal usage. If you exceed limits, costs are minimal (typically $1-5/month).
