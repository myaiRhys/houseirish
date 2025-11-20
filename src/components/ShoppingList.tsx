/**
 * Shopping List Component
 *
 * Displays and manages shopping items with:
 * - Real-time sync across all household members
 * - Large, easy-to-tap buttons
 * - Clear visual feedback
 * - Simple add/check/delete actions
 */

import { useState, useEffect } from 'react';
import {
  addShoppingItem,
  markShoppingItemPurchased,
  deleteShoppingItem,
  subscribeToShoppingItems,
} from '../services/firestoreService';
import type { ShoppingItem } from '../types';
import './ShoppingList.css';

interface ShoppingListProps {
  householdId: string;
  userId: string;
  userName: string;
}

export const ShoppingList: React.FC<ShoppingListProps> = ({
  householdId,
  userId,
  userName,
}) => {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [newItemName, setNewItemName] = useState('');
  const [adding, setAdding] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  // Subscribe to real-time updates
  useEffect(() => {
    const unsubscribe = subscribeToShoppingItems(householdId, (updatedItems) => {
      setItems(updatedItems);
    });

    return unsubscribe;
  }, [householdId]);

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newItemName.trim()) return;

    setAdding(true);
    try {
      await addShoppingItem(householdId, newItemName, userId, userName);
      setNewItemName('');
      setShowAddForm(false);
    } catch (error) {
      console.error('Error adding item:', error);
      alert('Failed to add item. Please try again.');
    } finally {
      setAdding(false);
    }
  };

  const handleTogglePurchased = async (item: ShoppingItem) => {
    try {
      await markShoppingItemPurchased(
        item.id,
        !item.purchased,
        userId,
        userName
      );
    } catch (error) {
      console.error('Error updating item:', error);
      alert('Failed to update item. Please try again.');
    }
  };

  const handleDeleteItem = async (item: ShoppingItem) => {
    // Confirmation dialog
    const confirmed = window.confirm(
      `Delete "${item.name}" from the list?`
    );

    if (!confirmed) return;

    try {
      await deleteShoppingItem(item.id);
    } catch (error) {
      console.error('Error deleting item:', error);
      alert('Failed to delete item. Please try again.');
    }
  };

  // Separate items into purchased and not purchased
  const notPurchased = items.filter((item) => !item.purchased);
  const purchased = items.filter((item) => item.purchased);

  return (
    <div className="shopping-list">
      <div className="list-header">
        <h2 className="list-title">Shopping List</h2>
        {!showAddForm && (
          <button
            className="btn-primary add-button"
            onClick={() => setShowAddForm(true)}
          >
            <span className="button-icon">+</span>
            <span>Add Item</span>
          </button>
        )}
      </div>

      {/* Add Item Form */}
      {showAddForm && (
        <form onSubmit={handleAddItem} className="add-form">
          <input
            type="text"
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            placeholder="What do you need?"
            autoFocus
            disabled={adding}
          />
          <div className="form-actions">
            <button
              type="submit"
              className="btn-success"
              disabled={adding || !newItemName.trim()}
            >
              {adding ? 'Adding...' : 'Add'}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setShowAddForm(false);
                setNewItemName('');
              }}
              disabled={adding}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Items to Buy */}
      {notPurchased.length > 0 && (
        <div className="items-section">
          <h3 className="section-title">To Buy ({notPurchased.length})</h3>
          <div className="items-list">
            {notPurchased.map((item) => (
              <div key={item.id} className="item-card">
                <button
                  className="item-check"
                  onClick={() => handleTogglePurchased(item)}
                  aria-label="Mark as bought"
                >
                  <span className="checkbox unchecked"></span>
                </button>

                <div className="item-content">
                  <p className="item-name">{item.name}</p>
                  <p className="item-meta">Added by {item.addedByName}</p>
                </div>

                <button
                  className="item-delete"
                  onClick={() => handleDeleteItem(item)}
                  aria-label="Delete item"
                >
                  🗑️
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Purchased Items */}
      {purchased.length > 0 && (
        <div className="items-section">
          <h3 className="section-title">Bought ({purchased.length})</h3>
          <div className="items-list">
            {purchased.map((item) => (
              <div key={item.id} className="item-card purchased">
                <button
                  className="item-check"
                  onClick={() => handleTogglePurchased(item)}
                  aria-label="Mark as not bought"
                >
                  <span className="checkbox checked">✓</span>
                </button>

                <div className="item-content">
                  <p className="item-name">{item.name}</p>
                  <p className="item-meta">
                    Bought by {item.purchasedByName || 'someone'}
                  </p>
                </div>

                <button
                  className="item-delete"
                  onClick={() => handleDeleteItem(item)}
                  aria-label="Delete item"
                >
                  🗑️
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {items.length === 0 && !showAddForm && (
        <div className="empty-state">
          <p className="empty-icon">🛒</p>
          <p className="empty-text">No items yet</p>
          <p className="empty-subtext">Add your first item to get started</p>
        </div>
      )}
    </div>
  );
};
