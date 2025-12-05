import { Link } from "react-router-dom";
import React from "react";

function Header() {
  return (
    <header className="navbar">
      <Link style={{ color: "white" }} to="/"><h2>Navigation</h2></Link>

      <nav>
        <ul style={{
          display: "flex",
          gap: "20px",
          listStyle: "none",
          padding: 0
        }}>
          <li><Link style={{ color: "white" }} to="/users">Users</Link></li>
          <li><Link style={{ color: "white" }} to="/superadmins">SuperAdmins</Link></li>
          <li><Link style={{ color: "white" }} to="/admins">Admins</Link></li>
        </ul>
      </nav>
    </header>
  );
}

export default Header;
