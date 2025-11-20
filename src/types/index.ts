/**
 * Type Definitions
 *
 * Central type definitions for the application data models.
 * These types ensure type safety across the application.
 */

// User role in the household
export type UserRole = 'admin' | 'member';

// Household member information
export interface HouseholdMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  householdId: string;
  createdAt: Date;
  photoURL?: string;
  phoneNumber?: string;
}

// Shopping list item
export interface ShoppingItem {
  id: string;
  name: string;
  householdId: string;
  addedBy: string; // User ID
  addedByName: string; // User display name for easy display
  dateAdded: Date;
  purchased: boolean;
  purchasedBy?: string; // User ID
  purchasedByName?: string; // User display name
  purchasedAt?: Date;
  category?: string; // Optional: for future categorization feature
  notes?: string; // Optional: for future notes feature
}

// Task item
export interface Task {
  id: string;
  name: string;
  householdId: string;
  createdBy: string; // User ID
  createdByName: string; // User display name
  assignedTo?: string; // User ID (optional - can be unassigned)
  assignedToName?: string; // User display name
  dateCreated: Date;
  dueDate?: Date; // Optional due date
  completed: boolean;
  completedBy?: string; // User ID
  completedByName?: string; // User display name
  completedAt?: Date;
  priority?: 'low' | 'medium' | 'high'; // Optional: for future priority feature
  notes?: string; // Optional: for future notes feature
  recurring?: boolean; // Optional: for future recurring tasks feature
}

// Household information
export interface Household {
  id: string;
  name: string;
  createdBy: string; // User ID
  createdAt: Date;
  memberIds: string[]; // Array of user IDs
  inviteCode?: string; // Optional: for inviting members
}

// Notification payload
export interface NotificationPayload {
  type: 'shopping_item_added' | 'task_added' | 'task_assigned' | 'task_completed';
  householdId: string;
  itemId: string;
  itemName: string;
  actionBy: string; // User name who performed the action
  timestamp: Date;
}

// User context (for authentication state)
export interface UserContext {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  phoneNumber: string | null;
}

// Form data types for input validation
export interface ShoppingItemFormData {
  name: string;
}

export interface TaskFormData {
  name: string;
  assignedTo?: string;
  dueDate?: string;
}

export interface HouseholdFormData {
  name: string;
}

export interface MemberFormData {
  name: string;
  email: string;
  role: UserRole;
}
