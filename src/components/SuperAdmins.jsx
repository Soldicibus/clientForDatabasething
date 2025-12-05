import React, { useEffect, useState, useCallback } from "react";
import useDebouncedCallback from "../hooks/useDebouncedCallback";
import useThrottledCallback from "../hooks/useThrottledCallback";
import "../style.css";

export default function SuperAdminPanel() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editedUsers, setEditedUsers] = useState({}); // тимчасові зміни
  const [inputValue, setInputValue] = useState("");   // миттєвий input
  const [search, setSearch] = useState("");           // debounce для фільтру

  const [newUser, setNewUser] = useState({ name: "", email: "", role: "User", password: "" });

  useEffect(() => {
    fetch("http://localhost:5000/api/user/all")
      .then((res) => res.json())
      .then((data) => {
        setUsers(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const debouncedSetSearch = useDebouncedCallback((value) => setSearch(value), 300);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setInputValue(val);
    debouncedSetSearch(val);
  };

  const handleChange = (id, field, value) => {
    setEditedUsers((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value,
      },
    }));
  };

  const saveUserImmediate = useCallback(
    async (id) => {
      const edited = editedUsers[id] || {};
      const user = users.find((u) => u.id === id) || {};

      const updatedUser = {
        name: edited.name ?? user.name,
        email: edited.email ?? user.email,
        role: edited.role ?? user.role,
        password: edited.password && edited.password.trim() !== "" ? edited.password : user.password,
      };

      try {
        const res = await fetch(`http://localhost:5000/api/user/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatedUser),
        });
        const updated = await res.json();

        setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));

        setEditedUsers((prev) => {
          const copy = { ...prev };
          delete copy[id];
          return copy;
        });

        alert("User updated successfully!");
      } catch (err) {
        alert("Failed to update user: " + err.message);
      }
    },
    [editedUsers, users]
  );

  const saveUserThrottled = useThrottledCallback(saveUserImmediate, 1000);

  const addUserImmediate = async () => {
    if (!newUser.name || !newUser.email || !newUser.password) {
      return alert("Please fill in all fields for new user");
    }

    try {
      const res = await fetch("http://localhost:5000/api/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
      });
      const added = await res.json();
      setUsers((prev) => [...prev, added]);
      setNewUser({ name: "", email: "", role: "User", password: "" });
      alert("New user added successfully!");
    } catch (err) {
      alert("Failed to add user: " + err.message);
    }
  };

  const addUserThrottled = useThrottledCallback(addUserImmediate, 1000); // max 1 раз на 1 сек

  const filtered = users.filter((u) => u.name?.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <p>Loading users...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <main className="table">
      <div className="table__header">
        <h1>SuperAdmin Panel</h1>
        <input
          placeholder="Search user..."
          value={inputValue}
          onChange={handleSearchChange}
          style={{ padding: "8px", marginTop: "10px", width: "300px" }}
        />

        <div style={{ marginTop: "20px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <input
            placeholder="Name"
            value={newUser.name}
            onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
          />
          <input
            placeholder="Email"
            value={newUser.email}
            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
          />
          <select
            value={newUser.role}
            onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
          >
            <option>User</option>
            <option>Admin</option>
            <option>Moderator</option>
            <option>SuperAdmin</option>
          </select>
          <input
            placeholder="Password"
            type="password"
            value={newUser.password}
            onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
          />
          <button onClick={addUserThrottled}>Add User</button>
        </div>
      </div>

      <div className="table__body">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Password</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => {
              const edited = editedUsers[u.id] || {};
              return (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>
                    <input
                      value={edited.name ?? u.name}
                      onChange={(e) => handleChange(u.id, "name", e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      value={edited.email ?? u.email}
                      onChange={(e) => handleChange(u.id, "email", e.target.value)}
                    />
                  </td>
                  <td>
                    <select
                      value={edited.role ?? u.role}
                      onChange={(e) => handleChange(u.id, "role", e.target.value)}
                    >
                      <option>User</option>
                      <option>Admin</option>
                      <option>Moderator</option>
                      <option>SuperAdmin</option>
                    </select>
                  </td>
                  <td>
                    <input
                      value={edited.password ?? ""}
                      onChange={(e) => handleChange(u.id, "password", e.target.value)}
                      placeholder="New password"
                    />
                  </td>
                  <td>
                    <button onClick={() => saveUserThrottled(u.id)}>Save</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </main>
  );
}
