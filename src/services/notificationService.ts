/**
 * Notification Service
 *
 * Handles push notifications using Firebase Cloud Messaging (FCM).
 * This allows users to receive notifications when items/tasks are added or assigned.
 *
 * SETUP INSTRUCTIONS:
 * 1. Generate a VAPID key in Firebase Console (Project Settings > Cloud Messaging > Web Push certificates)
 * 2. Add the VAPID key to .env as VITE_FIREBASE_VAPID_KEY
 * 3. Create firebase-messaging-sw.js in the public folder (see deployment docs)
 */

import { getToken, onMessage } from 'firebase/messaging';
import { messaging } from '../config/firebase';

// VAPID key for push notifications (from Firebase Console)
const VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY;

/**
 * Request notification permission from the user
 * Returns the FCM token if permission is granted
 */
export const requestNotificationPermission = async (): Promise<string | null> => {
  if (!messaging) {
    console.warn('Firebase Messaging is not supported in this browser');
    return null;
  }

  try {
    // Request permission
    const permission = await Notification.requestPermission();

    if (permission === 'granted') {
      console.log('Notification permission granted');

      // Get FCM token
      const token = await getToken(messaging, {
        vapidKey: VAPID_KEY,
      });

      if (token) {
        console.log('FCM Token:', token);
        // Store this token in Firestore associated with the user
        // This will be used to send notifications to this device
        return token;
      } else {
        console.warn('No registration token available');
        return null;
      }
    } else {
      console.warn('Notification permission denied');
      return null;
    }
  } catch (error) {
    console.error('Error getting notification permission:', error);
    return null;
  }
};

/**
 * Save FCM token to Firestore for this user
 * This allows the backend to send push notifications to this device
 */
export const saveFCMToken = async (
  userId: string,
  token: string
): Promise<void> => {
  // In a production app, you would save this to Firestore
  // For now, we'll just log it
  console.log(`Saving FCM token for user ${userId}:`, token);

  // TODO: Implement Firestore save
  // const userRef = doc(db, 'users', userId);
  // await updateDoc(userRef, {
  //   fcmTokens: arrayUnion(token),
  // });
};

/**
 * Listen for foreground messages (when app is open)
 */
export const onForegroundMessage = (
  callback: (payload: any) => void
): (() => void) => {
  if (!messaging) {
    console.warn('Firebase Messaging is not supported');
    return () => {};
  }

  return onMessage(messaging, (payload) => {
    console.log('Foreground message received:', payload);
    callback(payload);

    // Show browser notification
    if (payload.notification) {
      new Notification(payload.notification.title || 'Home Management', {
        body: payload.notification.body,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        tag: payload.data?.type || 'general',
      });
    }
  });
};

/**
 * Send a notification (this would typically be done on the backend)
 * For the MVP, we'll create a simple client-side implementation
 *
 * NOTE: In production, this should be a Firebase Cloud Function
 * that sends notifications via the Admin SDK
 */
export const sendNotification = async (
  type: 'shopping_item_added' | 'task_added' | 'task_assigned' | 'task_completed',
  itemName: string,
  actionBy: string,
  recipientTokens: string[]
): Promise<void> => {
  console.log('Notification to send:', {
    type,
    itemName,
    actionBy,
    recipientTokens,
  });

  // TODO: Implement server-side notification sending
  // This would be a Firebase Cloud Function that uses the Admin SDK:
  //
  // const message = {
  //   notification: {
  //     title: getNotificationTitle(type),
  //     body: `${actionBy} ${getNotificationBody(type, itemName)}`,
  //   },
  //   data: {
  //     type,
  //     itemName,
  //     actionBy,
  //   },
  //   tokens: recipientTokens,
  // };
  //
  // await admin.messaging().sendMulticast(message);
};

// Helper functions for notification text
const getNotificationTitle = (type: string): string => {
  switch (type) {
    case 'shopping_item_added':
      return 'New Shopping Item';
    case 'task_added':
      return 'New Task';
    case 'task_assigned':
      return 'Task Assigned to You';
    case 'task_completed':
      return 'Task Completed';
    default:
      return 'Home Management';
  }
};

const getNotificationBody = (type: string, itemName: string): string => {
  switch (type) {
    case 'shopping_item_added':
      return `added "${itemName}" to the shopping list`;
    case 'task_added':
      return `created task "${itemName}"`;
    case 'task_assigned':
      return `assigned "${itemName}" to you`;
    case 'task_completed':
      return `completed "${itemName}"`;
    default:
      return itemName;
  }
};
