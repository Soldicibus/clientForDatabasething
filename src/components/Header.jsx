import { Link } from "react-router-dom";
import React from "react";
import { useUserCount } from "../context/UserCountContext";

function Header() {
  const { count } = useUserCount();

  return (
    <header className="navbar" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
        <Link style={{ color: "white" }} to="/"><h2>Navigation</h2></Link>

        <nav>
          <ul style={{
            display: "flex",
            gap: "20px",
            listStyle: "none",
            padding: 0,
            margin: 0
          }}>
            <li><Link style={{ color: "white" }} to="/users">Users</Link></li>
            <li><Link style={{ color: "white" }} to="/superadmins">SuperAdmins</Link></li>
            <li><Link style={{ color: "white" }} to="/admins">Admins</Link></li>
          </ul>
        </nav>
      </div>
      <div style={{ color: "white", marginRight: "20px" }}>
        Total Users: {count}
      </div>
    </header>
  );
}

export default Header;
