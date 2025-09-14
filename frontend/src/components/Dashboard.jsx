import React from "react";
import { useAuth } from "../context/AuthProvider";

function Dashboard() {
  const {user, logout} = useAuth();
  
  return (
    <div>
      <h2>Dashboard</h2>
      <p><strong>Name:</strong> {user?.name}</p>
      <p><strong>Email:</strong> {user?.email}</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}

export default Dashboard;
