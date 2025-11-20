# Home Management App

A simple, accessible Progressive Web App (PWA) for managing household shopping lists and tasks. Designed specifically for users with limited tech experience, older devices, and slower internet connections.

## Features

- **Shared Shopping List** - Add items, mark as purchased, and delete
- **Shared Task List** - Create tasks, assign to household members, mark as complete
- **Household Members** - Manage family members with role-based permissions
- **Real-time Sync** - Changes appear instantly for all household members
- **Push Notifications** - Get notified when items/tasks are added or assigned
- **Offline Support** - Works without internet connection
- **Mobile-First Design** - Optimized for smartphones and tablets
- **Accessible Interface** - Large buttons, high contrast, simple language

## Design for Low-Tech-Literacy Users

This app is specifically designed for users in South Africa and similar regions with:

- ✅ Very large, easy-to-tap buttons (minimum 60px)
- ✅ High-contrast colors for readability in bright sunlight
- ✅ Minimal text - clear icons with labels
- ✅ Single-purpose screens - one task at a time
- ✅ Simple language - "Buy" not "Purchase", "Done" not "Complete"
- ✅ Confirmation dialogs to prevent accidental deletions
- ✅ Optimized for 3G speeds and older Android phones (Android 8+)
- ✅ No hidden menus or complex gestures
- ✅ Clear visual feedback for all actions

## Technology Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite (fast, optimized builds)
- **Backend**: Firebase (Authentication, Firestore, Cloud Messaging)
- **PWA**: Workbox for offline support and caching
- **Styling**: CSS with CSS custom properties (no frameworks)

## Quick Start

See [SETUP.md](./SETUP.md) for detailed setup instructions.

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
# Edit .env with your Firebase credentials

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── components/          # React components
│   ├── Auth.tsx        # Login/signup
│   ├── Dashboard.tsx   # Main app container
│   ├── ShoppingList.tsx
│   ├── TaskList.tsx
│   └── HouseholdMembers.tsx
├── config/
│   └── firebase.ts     # Firebase initialization
├── hooks/
│   └── useAuth.ts      # Authentication hook
├── services/
│   ├── firestoreService.ts    # Database operations
│   └── notificationService.ts # Push notifications
├── types/
│   └── index.ts        # TypeScript type definitions
├── App.tsx             # Root component
├── main.tsx            # App entry point
└── index.css           # Global styles
```

## Code Architecture

The app is structured for easy extension:

### Data Flow
1. **Authentication** → `useAuth` hook provides user state
2. **Firestore Subscriptions** → Real-time listeners update local state
3. **Optimistic Updates** → UI updates immediately, syncs in background
4. **Error Handling** → User-friendly error messages

### Adding New Features

**Example: Add categories to shopping items**

1. Update type in `src/types/index.ts`:
   ```typescript
   export interface ShoppingItem {
     // ... existing fields
     category?: string;
   }
   ```

2. Add Firestore field in `src/services/firestoreService.ts`

3. Update UI in `src/components/ShoppingList.tsx`

The modular structure keeps related code together, making it easy to find and modify.

## Deployment

### Firebase Hosting (Recommended)

```bash
npm install -g firebase-tools
firebase login
firebase init hosting
npm run build
firebase deploy --only hosting
```

### Other Options
- Netlify: Connect GitHub repo, set build command to `npm run build`
- Vercel: Run `vercel --prod` after building
- GitHub Pages: Use `gh-pages` package

See [SETUP.md](./SETUP.md) for detailed deployment instructions.

## Browser Support

- Chrome/Edge 90+ (recommended)
- Firefox 88+
- Safari 14+
- Chrome for Android 90+
- Safari for iOS 14+

## Performance

- **First Load**: ~150KB gzipped (including Firebase SDK)
- **Subsequent Loads**: Instant (cached by service worker)
- **Offline**: Full functionality with cached data
- **3G Network**: Optimized with Firestore offline persistence

## Security

- Email/password authentication via Firebase Auth
- Firestore security rules prevent unauthorized access
- HTTPS required for PWA features
- No sensitive data stored in localStorage

## Future Enhancements

Potential features to add later:

- 📷 **Item photos** - Take pictures of items
- 📅 **Recurring tasks** - Weekly/monthly tasks
- 🏷️ **Categories** - Organize items by category
- 📊 **Statistics** - Track completion rates
- 🔔 **Smart notifications** - Remind before due dates
- 👥 **Invite system** - Share invite codes
- 🌍 **Multi-language** - Support local languages

## License

MIT License - Feel free to use this for your household or modify as needed.

## Contributing

This is a personal/household project, but suggestions are welcome! Open an issue or submit a pull request.

## Support

For setup help, see [SETUP.md](./SETUP.md).

For bugs or feature requests, open a GitHub issue.
