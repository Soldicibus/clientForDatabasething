import React, { useEffect, useState, useCallback } from "react";
import useDebouncedCallback from "../hooks/useDebouncedCallback";
import useThrottledCallback from "../hooks/useThrottledCallback";
import "../style.css";

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [inputValue, setInputValue] = useState(""); // для пошуку (миттєвий)
  const [search, setSearch] = useState("");         // debounce для фільтру
  const [newPassword, setNewPassword] = useState(""); // для reset password

  // Завантаження користувачів
  useEffect(() => {
    const url = import.meta.env?.VITE_API_URL + `/user/all` ||"http://localhost:5000/api/user/all";
    if (import.meta.env?.VITE_DEV === "true") {
      console.log(`[AJAX] GET ${url}`);
    }
    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        if (import.meta.env?.VITE_DEV === "true") {
          console.log(`[AJAX] Response from ${url}:`, data);
        }
        setUsers(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const debouncedSetSearch = useDebouncedCallback((val) => setSearch(val), 300);
  const handleSearchChange = (e) => {
    const val = e.target.value;
    setInputValue(val);         // миттєво відображає input
    debouncedSetSearch(val);    // debounce для фільтру
  };

  const deleteUserImmediate = useCallback(async (id) => {
    try {
      const url = import.meta.env?.VITE_API_URL + `/user/${id}` || `http://localhost:5000/api/user/${id}`;
      if (import.meta.env?.VITE_DEV === "true") {
        console.log(`[AJAX] DELETE ${url}`);
      }
      await fetch(url, { method: "DELETE" });
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      alert("Failed to delete user: " + err.message);
    }
  }, []);

  const deleteUser = useThrottledCallback(deleteUserImmediate, 500); // max 1 раз на 1/2 сек

  const resetPasswordImmediate = useCallback(
    async (id) => {
      if (!newPassword) return alert("Enter a new password");
      try {
        const url = import.meta.env?.VITE_API_URL + `/user/${id}/pass` || `http://localhost:5000/api/user/${id}/pass`;
        if (import.meta.env?.VITE_DEV === "true") {
          console.log(`[AJAX] PUT ${url}`, { id, newPassword });
        }
        await fetch(url, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, newPassword }),
        });
        alert("Password reset successfully");
        setNewPassword("");
      } catch (err) {
        alert("Failed to reset password: " + err.message);
      }
    },
    [newPassword]
  );

  const resetPassword = useThrottledCallback(resetPasswordImmediate, 500); // max 1 раз на 1/2 сек

  const filtered = users.filter((u) =>
    u.name?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <p>Loading users...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <main className="table">
      <div className="table__header">
        <h1>Admin Panel</h1>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "10px" }}>
          <input
            placeholder="Search user..."
            value={inputValue}
            onChange={handleSearchChange}
          />
          <input
            placeholder="New password for reset"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </div>
      </div>

      <div className="table__body">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td style={{ display: "flex", gap: "5px", justifyContent: "center" }}>
                  <button onClick={() => deleteUser(u.id)}>Delete</button>
                  <button onClick={() => resetPassword(u.id)}>Reset Password</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
