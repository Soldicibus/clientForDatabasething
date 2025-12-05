import { useEffect, useState } from "react";
import React from "react";
import useDebouncedCallback from "../hooks/useDebouncedCallback";
import "../style.css";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [inputValue, setInputValue] = useState(""); // для input
  const [search, setSearch] = useState(""); // для debounce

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

  const debouncedSetSearch = useDebouncedCallback((value) => {
    setSearch(value);
  }, 300);

  const handleChange = (e) => {
    const val = e.target.value;
    setInputValue(val);
    debouncedSetSearch(val);
  };

  const filtered = users.filter((u) =>
    u.name?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <p>Loading users...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <main className="table">
      <div className="table__header">
        <h1>Users</h1>
        <input
          placeholder="Search user..."
          value={inputValue}
          onChange={handleChange}
          style={{ padding: "8px", marginTop: "10px", width: "300px" }}
        />
      </div>

      <div className="table__body">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((user) => (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>{user.name}</td>
                <td>{user.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
