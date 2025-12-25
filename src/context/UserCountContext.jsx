import React, { createContext, useState, useEffect, useContext } from "react";

const UserCountContext = createContext();

export const useUserCount = () => useContext(UserCountContext);

export const UserCountProvider = ({ children }) => {
  const [count, setCount] = useState(0);

  const fetchUserCount = () => {
    const url = import.meta.env?.VITE_API_URL + `/user/count` || "http://localhost:5000/api/user/count";
    if (import.meta.env?.VITE_DEV === "true") { // debugging hehehehe ueueuehe
      console.log(`[AJAX] GET ${url}`);
    }
    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        if (import.meta.env.VITE_DEV === "true") {
          console.log(`[AJAX] Response from ${url}:`, data);
        }
        setCount(data.count);
      })
      .catch((err) => console.error("Failed to fetch user count:", err));
  };

  useEffect(() => {
    fetchUserCount();
  }, []);

  return (
    <UserCountContext.Provider value={{ count, fetchUserCount }}>
      {children}
    </UserCountContext.Provider>
  );
};
