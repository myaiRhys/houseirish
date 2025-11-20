/**
 * Household Members Component
 *
 * Displays and manages household members with:
 * - View all family members
 * - Add new members (admin only)
 * - Remove members (admin only)
 * - Simple, clear interface
 */

import { useState, useEffect } from 'react';
import {
  subscribeToHouseholdMembers,
  addHouseholdMember,
  removeHouseholdMember,
} from '../services/firestoreService';
import type { HouseholdMember, UserRole } from '../types';
import './HouseholdMembers.css';

interface HouseholdMembersProps {
  householdId: string;
  currentUserId: string;
  currentUserRole: UserRole;
}

export const HouseholdMembers: React.FC<HouseholdMembersProps> = ({
  householdId,
  currentUserId,
  currentUserRole,
}) => {
  const [members, setMembers] = useState<HouseholdMember[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [adding, setAdding] = useState(false);

  const isAdmin = currentUserRole === 'admin';

  // Subscribe to real-time updates
  useEffect(() => {
    const unsubscribe = subscribeToHouseholdMembers(
      householdId,
      (updatedMembers) => {
        setMembers(updatedMembers);
      }
    );

    return unsubscribe;
  }, [householdId]);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newMemberName.trim() || !newMemberEmail.trim()) return;

    setAdding(true);
    try {
      // Generate a temporary user ID for the new member
      // In a production app, this would be done when the user signs up
      const tempUserId = `temp_${Date.now()}`;

      await addHouseholdMember(
        householdId,
        tempUserId,
        newMemberName,
        newMemberEmail,
        'member'
      );

      setNewMemberName('');
      setNewMemberEmail('');
      setShowAddForm(false);
    } catch (error) {
      console.error('Error adding member:', error);
      alert('Failed to add member. Please try again.');
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveMember = async (member: HouseholdMember) => {
    // Prevent removing self
    if (member.id === currentUserId) {
      alert("You can't remove yourself from the household.");
      return;
    }

    const confirmed = window.confirm(
      `Remove ${member.name} from the household?`
    );

    if (!confirmed) return;

    try {
      await removeHouseholdMember(householdId, member.id);
    } catch (error) {
      console.error('Error removing member:', error);
      alert('Failed to remove member. Please try again.');
    }
  };

  return (
    <div className="household-members">
      <div className="list-header">
        <h2 className="list-title">Family Members</h2>
        {isAdmin && !showAddForm && (
          <button
            className="btn-primary add-button"
            onClick={() => setShowAddForm(true)}
          >
            <span className="button-icon">+</span>
            <span>Add Member</span>
          </button>
        )}
      </div>

      {/* Add Member Form - Admin Only */}
      {isAdmin && showAddForm && (
        <form onSubmit={handleAddMember} className="add-form">
          <div className="form-group">
            <label htmlFor="memberName">Name</label>
            <input
              id="memberName"
              type="text"
              value={newMemberName}
              onChange={(e) => setNewMemberName(e.target.value)}
              placeholder="Enter name"
              autoFocus
              disabled={adding}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="memberEmail">Email</label>
            <input
              id="memberEmail"
              type="email"
              value={newMemberEmail}
              onChange={(e) => setNewMemberEmail(e.target.value)}
              placeholder="email@example.com"
              disabled={adding}
              required
            />
          </div>

          <div className="form-info">
            <p>
              Note: This person will need to create an account with this email
              to join the household.
            </p>
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="btn-success"
              disabled={
                adding || !newMemberName.trim() || !newMemberEmail.trim()
              }
            >
              {adding ? 'Adding...' : 'Add Member'}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setShowAddForm(false);
                setNewMemberName('');
                setNewMemberEmail('');
              }}
              disabled={adding}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Members List */}
      <div className="members-list">
        {members.map((member) => (
          <div key={member.id} className="member-card">
            <div className="member-avatar">
              {member.photoURL ? (
                <img src={member.photoURL} alt={member.name} />
              ) : (
                <span className="avatar-placeholder">
                  {member.name.charAt(0).toUpperCase()}
                </span>
              )}
            </div>

            <div className="member-content">
              <p className="member-name">
                {member.name}
                {member.id === currentUserId && (
                  <span className="member-badge">(You)</span>
                )}
              </p>
              <p className="member-email">{member.email}</p>
              {member.role === 'admin' && (
                <p className="member-role">Admin</p>
              )}
            </div>

            {isAdmin && member.id !== currentUserId && (
              <button
                className="member-remove"
                onClick={() => handleRemoveMember(member)}
                aria-label={`Remove ${member.name}`}
              >
                Remove
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Empty State */}
      {members.length === 0 && !showAddForm && (
        <div className="empty-state">
          <p className="empty-icon">👥</p>
          <p className="empty-text">No members yet</p>
        </div>
      )}

      {/* Info Section */}
      <div className="info-section">
        <h3>About Family Members</h3>
        <ul>
          <li>All members can see shopping items and tasks</li>
          <li>All members can add and complete items</li>
          <li>Admins can add or remove family members</li>
          <li>Changes sync instantly across all devices</li>
        </ul>
      </div>
    </div>
  );
};
