import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import {
  collection,
  getDocs,
  doc,
  deleteDoc,
  updateDoc
} from "firebase/firestore";

function UserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortKey, setSortKey] = useState("name");
  const [sortDir, setSortDir] = useState("asc");

  // Editing state
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [operationMsg, setOperationMsg] = useState("");

  // Delete confirmation modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  // Fetch users once
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setFetchError("");
      const snap = await getDocs(collection(db, "users"));
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setUsers(data);
    } catch (err) {
      console.error("Fetch users error:", err);
      setFetchError("Failed to load users. Check console.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Sorting & searching
  const filtered = users.filter((u) =>
    (u.name || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sorted = [...filtered].sort((a, b) => {
    const av = (a[sortKey] ?? "").toString().toLowerCase();
    const bv = (b[sortKey] ?? "").toString().toLowerCase();
    if (av < bv) return sortDir === "asc" ? -1 : 1;
    if (av > bv) return sortDir === "asc" ? 1 : -1;
    return 0;
  });

  const sortBy = (key) => {
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const sortIcon = (key) => {
    if (sortKey !== key) return "";
    return sortDir === "asc" ? " ▲" : " ▼";
  };

  // Open edit modal and pre-fill
  const handleEdit = (user) => {
    setEditingUser(user);
    setEditName(user.name || "");
    setEditEmail(user.email || "");
    setEditPhone(user.phone || "");
    setOperationMsg("");
    setShowEditModal(true);
  };

  // Validate fields (same rules as registration)
  const validateEdit = () => {
    if (editName.trim().length < 3) {
      setOperationMsg("Name must be at least 3 characters.");
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(editEmail)) {
      setOperationMsg("Invalid email format.");
      return false;
    }
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(editPhone)) {
      setOperationMsg("Phone must be exactly 10 digits.");
      return false;
    }
    setOperationMsg("");
    return true;
  };

  // Update user in Firestore + local state
  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editingUser) return;
    if (!validateEdit()) return;

    setIsProcessing(true);
    try {
      const userRef = doc(db, "users", editingUser.id);
      await updateDoc(userRef, {
        name: editName.trim(),
        email: editEmail.trim(),
        phone: editPhone.trim()
      });
      // Update local state instantly
      setUsers((prev) =>
        prev.map((u) =>
          u.id === editingUser.id ? { ...u, name: editName, email: editEmail, phone: editPhone } : u
        )
      );
      setShowEditModal(false);
      setEditingUser(null);
      setOperationMsg("");
      alert("User updated successfully!");
    } catch (err) {
      console.error("Update error:", err);
      setOperationMsg("Error updating user. Check console.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Open delete modal
  const openDeleteModal = (user) => {
    setUserToDelete(user);
    setShowDeleteModal(true);
  };

  // Confirm delete
  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    setIsProcessing(true);
    try {
      await deleteDoc(doc(db, "users", userToDelete.id));
      setUsers((prev) => prev.filter((u) => u.id !== userToDelete.id));
      setShowDeleteModal(false);
      setUserToDelete(null);
      alert("User deleted successfully!");
    } catch (err) {
      console.error("Delete error:", err);
      alert("Error deleting user. Check console.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="container mt-5">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h2 className="mb-0">Registered Users</h2>
        <div>
          <button className="btn btn-outline-secondary me-2" onClick={fetchUsers} disabled={loading}>
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      <input
        type="text"
        placeholder="Search by name"
        className="form-control mb-3"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      {loading && (
        <div className="d-flex align-items-center mb-3">
          <div className="spinner-border me-2" role="status" aria-hidden="true"></div>
          <span>Loading users...</span>
        </div>
      )}

      {fetchError && <div className="alert alert-danger">{fetchError}</div>}

      {!loading && !fetchError && (
        <>
          <table className="table table-bordered table-hover table-striped d-none d-md-table">
            <thead>
              <tr>
                <th role="button" onClick={() => sortBy("name")}>Name{sortIcon("name")}</th>
                <th role="button" onClick={() => sortBy("email")}>Email{sortIcon("email")}</th>
                <th role="button" onClick={() => sortBy("phone")}>Phone{sortIcon("phone")}</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((user) => (
                <tr key={user.id}>
                  <td>{user.name || "-"}</td>
                  <td>{user.email || "-"}</td>
                  <td>{user.phone || "-"}</td>
                  <td>
                    <button className="btn btn-primary btn-sm me-2" onClick={() => handleEdit(user)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => openDeleteModal(user)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Mobile cards */}
          <div className="d-md-none">
            {sorted.map((user) => (
              <div className="card mb-3" key={user.id}>
                <div className="card-body">
                  <h5 className="card-title">{user.name || "Unnamed"}</h5>
                  <p className="card-text mb-1"><strong>Email:</strong> {user.email || "-"}</p>
                  <p className="card-text mb-2"><strong>Phone:</strong> {user.phone || "-"}</p>
                  <button className="btn btn-primary btn-sm me-2" onClick={() => handleEdit(user)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => openDeleteModal(user)}>Delete</button>
                </div>
              </div>
            ))}
          </div>

          {sorted.length === 0 && <div className="alert alert-info">No users found.</div>}
        </>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <>
          <div className="modal fade show d-block" tabIndex="-1" role="dialog" aria-modal="true">
            <div className="modal-dialog" role="document" onClick={() => { /* allow backdrop to close below */ }}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h5 className="modal-title">Edit User</h5>
                  <button type="button" className="btn-close" aria-label="Close" onClick={() => setShowEditModal(false)}></button>
                </div>
                <form onSubmit={handleUpdate}>
                  <div className="modal-body">
                    {operationMsg && <div className="alert alert-danger">{operationMsg}</div>}
                    <div className="mb-3">
                      <label className="form-label">Name</label>
                      <input className="form-control" value={editName} onChange={(e) => setEditName(e.target.value)} disabled={isProcessing} />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Email</label>
                      <input className="form-control" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} disabled={isProcessing} />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Phone</label>
                      <input className="form-control" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} disabled={isProcessing} maxLength={10} />
                    </div>
                  </div>

                  <div className="modal-footer">
                    <button type="button" className="btn btn-secondary" onClick={() => setShowEditModal(false)} disabled={isProcessing}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={isProcessing}>
                      {isProcessing ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Updating...
                        </>
                      ) : (
                        "Update"
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show"></div>
        </>
      )}

      {/* Delete Modal */}
      {showDeleteModal && userToDelete && (
        <>
          <div className="modal fade show d-block" tabIndex="-1" role="dialog" aria-modal="true" onClick={() => setShowDeleteModal(false)}>
            <div className="modal-dialog" role="document" onClick={(e) => e.stopPropagation()}>
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">Confirm Delete</h5>
                  <button type="button" className="btn-close" aria-label="Close" onClick={() => setShowDeleteModal(false)}></button>
                </div>
                <div className="modal-body">
                  <p>Are you sure you want to delete <strong>{userToDelete.name || userToDelete.id}</strong>?</p>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowDeleteModal(false)} disabled={isProcessing}>Cancel</button>
                  <button type="button" className="btn btn-danger" onClick={handleConfirmDelete} disabled={isProcessing}>
                    {isProcessing ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Deleting...
                      </>
                    ) : (
                      "Delete"
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show"></div>
        </>
      )}
    </div>
  );
}

export default UserList;