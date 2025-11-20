/**
 * Task List Component
 *
 * Displays and manages tasks with:
 * - Real-time sync across all household members
 * - Task assignment to household members
 * - Large, easy-to-tap buttons
 * - Clear visual feedback
 */

import { useState, useEffect } from 'react';
import {
  addTask,
  markTaskCompleted,
  deleteTask,
  subscribeToTasks,
  subscribeToHouseholdMembers,
} from '../services/firestoreService';
import type { Task, HouseholdMember } from '../types';
import './TaskList.css';

interface TaskListProps {
  householdId: string;
  userId: string;
  userName: string;
}

export const TaskList: React.FC<TaskListProps> = ({
  householdId,
  userId,
  userName,
}) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [members, setMembers] = useState<HouseholdMember[]>([]);
  const [newTaskName, setNewTaskName] = useState('');
  const [selectedMember, setSelectedMember] = useState('');
  const [adding, setAdding] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  // Subscribe to real-time updates
  useEffect(() => {
    const unsubscribeTasks = subscribeToTasks(householdId, (updatedTasks) => {
      setTasks(updatedTasks);
    });

    const unsubscribeMembers = subscribeToHouseholdMembers(
      householdId,
      (updatedMembers) => {
        setMembers(updatedMembers);
      }
    );

    return () => {
      unsubscribeTasks();
      unsubscribeMembers();
    };
  }, [householdId]);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newTaskName.trim()) return;

    setAdding(true);
    try {
      const assignedMember = members.find((m) => m.id === selectedMember);

      await addTask(
        householdId,
        newTaskName,
        userId,
        userName,
        selectedMember || undefined,
        assignedMember?.name
      );

      setNewTaskName('');
      setSelectedMember('');
      setShowAddForm(false);
    } catch (error) {
      console.error('Error adding task:', error);
      alert('Failed to add task. Please try again.');
    } finally {
      setAdding(false);
    }
  };

  const handleToggleCompleted = async (task: Task) => {
    try {
      await markTaskCompleted(task.id, !task.completed, userId, userName);
    } catch (error) {
      console.error('Error updating task:', error);
      alert('Failed to update task. Please try again.');
    }
  };

  const handleDeleteTask = async (task: Task) => {
    const confirmed = window.confirm(`Delete task "${task.name}"?`);

    if (!confirmed) return;

    try {
      await deleteTask(task.id);
    } catch (error) {
      console.error('Error deleting task:', error);
      alert('Failed to delete task. Please try again.');
    }
  };

  // Separate tasks into completed and not completed
  const notCompleted = tasks.filter((task) => !task.completed);
  const completed = tasks.filter((task) => task.completed);

  return (
    <div className="task-list">
      <div className="list-header">
        <h2 className="list-title">Tasks</h2>
        {!showAddForm && (
          <button
            className="btn-primary add-button"
            onClick={() => setShowAddForm(true)}
          >
            <span className="button-icon">+</span>
            <span>Add Task</span>
          </button>
        )}
      </div>

      {/* Add Task Form */}
      {showAddForm && (
        <form onSubmit={handleAddTask} className="add-form">
          <div className="form-group">
            <label htmlFor="taskName">Task</label>
            <input
              id="taskName"
              type="text"
              value={newTaskName}
              onChange={(e) => setNewTaskName(e.target.value)}
              placeholder="What needs to be done?"
              autoFocus
              disabled={adding}
            />
          </div>

          <div className="form-group">
            <label htmlFor="assignTo">Assign to (optional)</label>
            <select
              id="assignTo"
              value={selectedMember}
              onChange={(e) => setSelectedMember(e.target.value)}
              disabled={adding}
            >
              <option value="">Anyone can do it</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="btn-success"
              disabled={adding || !newTaskName.trim()}
            >
              {adding ? 'Adding...' : 'Add Task'}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setShowAddForm(false);
                setNewTaskName('');
                setSelectedMember('');
              }}
              disabled={adding}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Tasks to Do */}
      {notCompleted.length > 0 && (
        <div className="items-section">
          <h3 className="section-title">To Do ({notCompleted.length})</h3>
          <div className="items-list">
            {notCompleted.map((task) => (
              <div key={task.id} className="task-card">
                <button
                  className="task-check"
                  onClick={() => handleToggleCompleted(task)}
                  aria-label="Mark as done"
                >
                  <span className="checkbox unchecked"></span>
                </button>

                <div className="task-content">
                  <p className="task-name">{task.name}</p>
                  <p className="task-meta">
                    {task.assignedToName ? (
                      <span className="task-assigned">
                        👤 {task.assignedToName}
                      </span>
                    ) : (
                      <span className="task-unassigned">Anyone</span>
                    )}
                  </p>
                  <p className="task-submeta">
                    Created by {task.createdByName}
                  </p>
                </div>

                <button
                  className="task-delete"
                  onClick={() => handleDeleteTask(task)}
                  aria-label="Delete task"
                >
                  🗑️
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Completed Tasks */}
      {completed.length > 0 && (
        <div className="items-section">
          <h3 className="section-title">Done ({completed.length})</h3>
          <div className="items-list">
            {completed.map((task) => (
              <div key={task.id} className="task-card completed">
                <button
                  className="task-check"
                  onClick={() => handleToggleCompleted(task)}
                  aria-label="Mark as not done"
                >
                  <span className="checkbox checked">✓</span>
                </button>

                <div className="task-content">
                  <p className="task-name">{task.name}</p>
                  <p className="task-meta">
                    Done by {task.completedByName || 'someone'}
                  </p>
                </div>

                <button
                  className="task-delete"
                  onClick={() => handleDeleteTask(task)}
                  aria-label="Delete task"
                >
                  🗑️
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {tasks.length === 0 && !showAddForm && (
        <div className="empty-state">
          <p className="empty-icon">✓</p>
          <p className="empty-text">No tasks yet</p>
          <p className="empty-subtext">Add your first task to get started</p>
        </div>
      )}
    </div>
  );
};
