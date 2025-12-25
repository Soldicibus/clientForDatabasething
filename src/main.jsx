import { BrowserRouter, Routes, Route } from "react-router-dom";
import { createRoot } from "react-dom/client";
import React from "react";
import Header from "./components/Header";
import Users from "./components/Users";
import Admins from "./components/Admins";
import SuperAdmins from "./components/SuperAdmins";
import { UserCountProvider } from "./context/UserCountContext";

function App() {
  return (
    <UserCountProvider>
      <BrowserRouter>

        <Header />

        <Routes>
          <Route path="/users" element={<Users />} />
          <Route path="/admins" element={<Admins />} />
          <Route path="/superadmins" element={<SuperAdmins />} />
          <Route path="/" element={<h2>Hello World!</h2>} />
          <Route path="*" element={<h1 style={{color:'white'}}>404 Not Found</h1>} />
        </Routes>

      </BrowserRouter>
    </UserCountProvider>
  );
}

createRoot(document.getElementById("app")).render(<App />);
export default App;
