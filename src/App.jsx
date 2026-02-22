import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

// Replace with your Vercel deployment URL
const API_BASE = "https://tp2-nodejs-rest-api.vercel.app/api/members";

function App() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");

  // Fetch all members
  const fetchMembers = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.get(API_BASE);
      if (response.data.status === "success") {
        setMembers(response.data.result);
      } else {
        setError(response.data.message || "Failed to fetch members");
      }
    } catch (err) {
      setError(err.message || "Network error");
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Create new member
  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;

    setLoading(true);
    setError("");
    try {
      const response = await axios.post(API_BASE, { name: newName });
      if (response.data.status === "success") {
        setNewName("");
        fetchMembers();
      } else {
        setError(response.data.message || "Failed to create member");
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to create");
      console.error("Create error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Update member
  const handleUpdate = async (id) => {
    if (!editName.trim()) return;

    setLoading(true);
    setError("");
    try {
      const response = await axios.put(`${API_BASE}/${id}`, { name: editName });
      if (response.data.status === "success") {
        setEditingId(null);
        setEditName("");
        fetchMembers();
      } else {
        setError(response.data.message || "Failed to update member");
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to update");
      console.error("Update error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Delete member
  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this member?")) return;

    setLoading(true);
    setError("");
    try {
      const response = await axios.delete(`${API_BASE}/${id}`);
      if (response.data.status === "success") {
        fetchMembers();
      } else {
        setError(response.data.message || "Failed to delete member");
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to delete");
      console.error("Delete error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Start editing
  const startEdit = (member) => {
    setEditingId(member.id);
    setEditName(member.name);
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    setEditName("");
  };

  // Load members on mount
  useEffect(() => {
    fetchMembers();
  }, []);

  return (
    <div className="app-container">
      <h1>🚀 Members CRUD App</h1>
      <p className="subtitle">REST API Integration</p>

      {/* Error Display */}
      {error && (
        <div className="error-box">
          ❌ {error}
        </div>
      )}

      {/* Create Form */}
      <form onSubmit={handleCreate} className="create-form">
        <input
          type="text"
          placeholder="Enter member name..."
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          disabled={loading}
          className="input-field"
        />
        <button type="submit" disabled={loading} className="btn btn-primary">
          {loading ? "Adding..." : "➕ Add Member"}
        </button>
      </form>

      {/* Loading State */}
      {loading && <div className="loading">⏳ Loading...</div>}

      {/* Members List */}
      <div className="members-list">
        <h2>📋 Members ({members.length})</h2>
        {members.length === 0 && !loading ? (
          <p className="empty-state">No members yet. Add one above!</p>
        ) : (
          <div className="members-grid">
            {members.map((member) => (
              <div key={member.id} className="member-card">
                {editingId === member.id ? (
                  // Edit Mode
                  <div className="edit-mode">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="input-field"
                      autoFocus
                    />
                    <div className="action-buttons">
                      <button
                        onClick={() => handleUpdate(member.id)}
                        disabled={loading}
                        className="btn btn-success"
                      >
                        ✓ Save
                      </button>
                      <button
                        onClick={cancelEdit}
                        disabled={loading}
                        className="btn btn-secondary"
                      >
                        ✗ Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  // View Mode
                  <div className="view-mode">
                    <div className="member-info">
                      <span className="member-id">#{member.id}</span>
                      <h3 className="member-name">{member.name}</h3>
                    </div>
                    <div className="action-buttons">
                      <button
                        onClick={() => startEdit(member)}
                        disabled={loading}
                        className="btn btn-edit"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleDelete(member.id)}
                        disabled={loading}
                        className="btn btn-danger"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <button onClick={fetchMembers} className="btn btn-refresh" disabled={loading}>
        🔄 Refresh
      </button>
    </div>
  )
}

export default App
