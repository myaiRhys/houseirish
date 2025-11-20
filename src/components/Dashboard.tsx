/**
 * Dashboard Component
 *
 * Main application screen that displays:
 * - Shopping list
 * - Task list
 * - Navigation between sections
 *
 * Design optimized for low-tech-literacy users with clear sections and large buttons.
 */

import { useState, useEffect } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../config/firebase';
import { useAuth } from '../hooks/useAuth';
import { ShoppingList } from './ShoppingList';
import { TaskList } from './TaskList';
import { HouseholdMembers } from './HouseholdMembers';
import { getHouseholdMember, createHousehold, addHouseholdMember } from '../services/firestoreService';
import type { HouseholdMember } from '../types';
import './Dashboard.css';

type View = 'shopping' | 'tasks' | 'members';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [currentView, setCurrentView] = useState<View>('shopping');
  const [householdMember, setHouseholdMember] = useState<HouseholdMember | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeHousehold = async () => {
      if (!user) return;

      try {
        // Check if user is part of a household
        let member = await getHouseholdMember(user.uid);

        if (!member) {
          // Create a new household for this user
          const householdId = await createHousehold(
            `${user.displayName || 'My'} Home`,
            user.uid
          );

          // Add user as household member
          await addHouseholdMember(
            householdId,
            user.uid,
            user.displayName || 'Me',
            user.email || '',
            'admin'
          );

          // Fetch the newly created member
          member = await getHouseholdMember(user.uid);
        }

        setHouseholdMember(member);
      } catch (error) {
        console.error('Error initializing household:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeHousehold();
  }, [user]);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p className="text-large">Loading...</p>
      </div>
    );
  }

  if (!householdMember) {
    return (
      <div className="error-container">
        <p className="text-large">Error loading household. Please try signing out and back in.</p>
        <button onClick={handleSignOut} className="btn-danger">
          Sign Out
        </button>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <h1 className="dashboard-title">Home</h1>
          <button onClick={handleSignOut} className="btn-secondary btn-small">
            Sign Out
          </button>
        </div>
      </header>

      {/* Navigation */}
      <nav className="dashboard-nav">
        <button
          className={`nav-button ${currentView === 'shopping' ? 'active' : ''}`}
          onClick={() => setCurrentView('shopping')}
        >
          <span className="nav-icon">🛒</span>
          <span className="nav-label">Shopping</span>
        </button>

        <button
          className={`nav-button ${currentView === 'tasks' ? 'active' : ''}`}
          onClick={() => setCurrentView('tasks')}
        >
          <span className="nav-icon">✓</span>
          <span className="nav-label">Tasks</span>
        </button>

        <button
          className={`nav-button ${currentView === 'members' ? 'active' : ''}`}
          onClick={() => setCurrentView('members')}
        >
          <span className="nav-icon">👥</span>
          <span className="nav-label">Family</span>
        </button>
      </nav>

      {/* Content */}
      <main className="dashboard-content">
        {currentView === 'shopping' && (
          <ShoppingList
            householdId={householdMember.householdId}
            userId={user!.uid}
            userName={user!.displayName || 'Me'}
          />
        )}

        {currentView === 'tasks' && (
          <TaskList
            householdId={householdMember.householdId}
            userId={user!.uid}
            userName={user!.displayName || 'Me'}
          />
        )}

        {currentView === 'members' && (
          <HouseholdMembers
            householdId={householdMember.householdId}
            currentUserId={user!.uid}
            currentUserRole={householdMember.role}
          />
        )}
      </main>
    </div>
  );
};
