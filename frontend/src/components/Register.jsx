import React, { useState } from "react";
import { useAuth } from "../context/AuthProvider";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";


function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");
      const res =  await register(form);
      console.log('response', res.data)
      navigate("/login");
    } catch (err) {
      console.log('err', err)
      setError(
        err.response?.data?.message || err.message || "Registration failed"
      );
    }
  };
  return (
    <div style={{ maxWidth: 420 }}>
      <h2>Registration Form</h2>
      {error && <div style={{ color: "red" }}>{error}</div>}
      <form onSubmit={handleSubmit}>
        <label htmlFor="name">Name:</label>
        <input
          type="text"
          placeholder="name"
          id="name"
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <br />
        <label htmlFor="email">Email:</label>
        <input
          type="email"
          placeholder="email"
          id="email"
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <br />
        <label htmlFor="password">Password:</label>
        <input
          type="password"
          placeholder="password"
          id="password"
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        <br />
        <button type="submit">Register</button>
      </form>
    </div>
  );
}

export default Register;
