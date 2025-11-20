/**
 * Firestore Service
 *
 * This service provides functions for interacting with Firestore database.
 * All CRUD operations for shopping items, tasks, and household members are here.
 *
 * Architecture:
 * - Each household has its own collection of shopping items and tasks
 * - Real-time listeners are used for live updates
 * - Optimistic updates for better UX on slow connections
 */

import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  onSnapshot,
  Timestamp,
  getDocs,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import type {
  ShoppingItem,
  Task,
  HouseholdMember,
  Household,
} from '../types';

// ============================================
// SHOPPING LIST OPERATIONS
// ============================================

/**
 * Add a new shopping item to the household list
 */
export const addShoppingItem = async (
  householdId: string,
  name: string,
  addedBy: string,
  addedByName: string
): Promise<string> => {
  const itemsRef = collection(db, 'shoppingItems');
  const docRef = await addDoc(itemsRef, {
    name: name.trim(),
    householdId,
    addedBy,
    addedByName,
    dateAdded: serverTimestamp(),
    purchased: false,
  });
  return docRef.id;
};

/**
 * Mark a shopping item as purchased
 */
export const markShoppingItemPurchased = async (
  itemId: string,
  purchased: boolean,
  userId?: string,
  userName?: string
): Promise<void> => {
  const itemRef = doc(db, 'shoppingItems', itemId);
  await updateDoc(itemRef, {
    purchased,
    ...(purchased && userId && userName && {
      purchasedBy: userId,
      purchasedByName: userName,
      purchasedAt: serverTimestamp(),
    }),
    ...(!purchased && {
      purchasedBy: null,
      purchasedByName: null,
      purchasedAt: null,
    }),
  });
};

/**
 * Delete a shopping item
 */
export const deleteShoppingItem = async (itemId: string): Promise<void> => {
  const itemRef = doc(db, 'shoppingItems', itemId);
  await deleteDoc(itemRef);
};

/**
 * Subscribe to shopping items for a household (real-time updates)
 */
export const subscribeToShoppingItems = (
  householdId: string,
  callback: (items: ShoppingItem[]) => void
): (() => void) => {
  const itemsRef = collection(db, 'shoppingItems');
  const q = query(
    itemsRef,
    where('householdId', '==', householdId),
    orderBy('dateAdded', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const items: ShoppingItem[] = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        name: data.name,
        householdId: data.householdId,
        addedBy: data.addedBy,
        addedByName: data.addedByName,
        dateAdded: data.dateAdded?.toDate() || new Date(),
        purchased: data.purchased,
        purchasedBy: data.purchasedBy,
        purchasedByName: data.purchasedByName,
        purchasedAt: data.purchasedAt?.toDate(),
        category: data.category,
        notes: data.notes,
      };
    });
    callback(items);
  });
};

// ============================================
// TASK OPERATIONS
// ============================================

/**
 * Add a new task to the household list
 */
export const addTask = async (
  householdId: string,
  name: string,
  createdBy: string,
  createdByName: string,
  assignedTo?: string,
  assignedToName?: string,
  dueDate?: Date
): Promise<string> => {
  const tasksRef = collection(db, 'tasks');
  const docRef = await addDoc(tasksRef, {
    name: name.trim(),
    householdId,
    createdBy,
    createdByName,
    dateCreated: serverTimestamp(),
    completed: false,
    ...(assignedTo && { assignedTo }),
    ...(assignedToName && { assignedToName }),
    ...(dueDate && { dueDate: Timestamp.fromDate(dueDate) }),
  });
  return docRef.id;
};

/**
 * Mark a task as completed
 */
export const markTaskCompleted = async (
  taskId: string,
  completed: boolean,
  userId?: string,
  userName?: string
): Promise<void> => {
  const taskRef = doc(db, 'tasks', taskId);
  await updateDoc(taskRef, {
    completed,
    ...(completed && userId && userName && {
      completedBy: userId,
      completedByName: userName,
      completedAt: serverTimestamp(),
    }),
    ...(!completed && {
      completedBy: null,
      completedByName: null,
      completedAt: null,
    }),
  });
};

/**
 * Update task assignment
 */
export const updateTaskAssignment = async (
  taskId: string,
  assignedTo: string,
  assignedToName: string
): Promise<void> => {
  const taskRef = doc(db, 'tasks', taskId);
  await updateDoc(taskRef, {
    assignedTo,
    assignedToName,
  });
};

/**
 * Delete a task
 */
export const deleteTask = async (taskId: string): Promise<void> => {
  const taskRef = doc(db, 'tasks', taskId);
  await deleteDoc(taskRef);
};

/**
 * Subscribe to tasks for a household (real-time updates)
 */
export const subscribeToTasks = (
  householdId: string,
  callback: (tasks: Task[]) => void
): (() => void) => {
  const tasksRef = collection(db, 'tasks');
  const q = query(
    tasksRef,
    where('householdId', '==', householdId),
    orderBy('dateCreated', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const tasks: Task[] = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        name: data.name,
        householdId: data.householdId,
        createdBy: data.createdBy,
        createdByName: data.createdByName,
        assignedTo: data.assignedTo,
        assignedToName: data.assignedToName,
        dateCreated: data.dateCreated?.toDate() || new Date(),
        dueDate: data.dueDate?.toDate(),
        completed: data.completed,
        completedBy: data.completedBy,
        completedByName: data.completedByName,
        completedAt: data.completedAt?.toDate(),
        priority: data.priority,
        notes: data.notes,
        recurring: data.recurring,
      };
    });
    callback(tasks);
  });
};

// ============================================
// HOUSEHOLD OPERATIONS
// ============================================

/**
 * Create a new household
 */
export const createHousehold = async (
  name: string,
  createdBy: string
): Promise<string> => {
  const householdsRef = collection(db, 'households');
  const docRef = await addDoc(householdsRef, {
    name: name.trim(),
    createdBy,
    createdAt: serverTimestamp(),
    memberIds: [createdBy],
  });
  return docRef.id;
};

/**
 * Add a member to a household
 */
export const addHouseholdMember = async (
  householdId: string,
  userId: string,
  name: string,
  email: string,
  role: 'admin' | 'member'
): Promise<void> => {
  // Add to members collection
  const memberRef = doc(db, 'householdMembers', userId);
  await setDoc(memberRef, {
    name: name.trim(),
    email,
    role,
    householdId,
    createdAt: serverTimestamp(),
  });

  // Update household's memberIds array
  const householdRef = doc(db, 'households', householdId);
  const householdSnap = await getDocs(query(collection(db, 'households'), where('__name__', '==', householdId)));
  if (!householdSnap.empty) {
    const currentData = householdSnap.docs[0].data();
    await updateDoc(householdRef, {
      memberIds: [...(currentData.memberIds || []), userId],
    });
  }
};

/**
 * Remove a member from a household
 */
export const removeHouseholdMember = async (
  householdId: string,
  userId: string
): Promise<void> => {
  // Remove from members collection
  const memberRef = doc(db, 'householdMembers', userId);
  await deleteDoc(memberRef);

  // Update household's memberIds array
  const householdRef = doc(db, 'households', householdId);
  const householdSnap = await getDocs(query(collection(db, 'households'), where('__name__', '==', householdId)));
  if (!householdSnap.empty) {
    const currentData = householdSnap.docs[0].data();
    await updateDoc(householdRef, {
      memberIds: (currentData.memberIds || []).filter((id: string) => id !== userId),
    });
  }
};

/**
 * Subscribe to household members (real-time updates)
 */
export const subscribeToHouseholdMembers = (
  householdId: string,
  callback: (members: HouseholdMember[]) => void
): (() => void) => {
  const membersRef = collection(db, 'householdMembers');
  const q = query(membersRef, where('householdId', '==', householdId));

  return onSnapshot(q, (snapshot) => {
    const members: HouseholdMember[] = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        name: data.name,
        email: data.email,
        role: data.role,
        householdId: data.householdId,
        createdAt: data.createdAt?.toDate() || new Date(),
        photoURL: data.photoURL,
        phoneNumber: data.phoneNumber,
      };
    });
    callback(members);
  });
};

/**
 * Get household member by user ID
 */
export const getHouseholdMember = async (userId: string): Promise<HouseholdMember | null> => {
  const memberRef = doc(db, 'householdMembers', userId);
  const memberSnap = await getDocs(query(collection(db, 'householdMembers'), where('__name__', '==', userId)));

  if (memberSnap.empty) {
    return null;
  }

  const data = memberSnap.docs[0].data();
  return {
    id: memberSnap.docs[0].id,
    name: data.name,
    email: data.email,
    role: data.role,
    householdId: data.householdId,
    createdAt: data.createdAt?.toDate() || new Date(),
    photoURL: data.photoURL,
    phoneNumber: data.phoneNumber,
  };
};
