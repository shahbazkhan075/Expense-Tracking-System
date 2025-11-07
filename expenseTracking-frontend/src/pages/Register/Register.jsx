import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from "axios";
import './Register.css';

const Register = () => {
  const [users, setUsers] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  // Input field change handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const register = async (e) => {
    e.preventDefault();
    try {
      const { name, email, password } = formData;

      if (/\s/.test(password)) {
        alert('password should not contain space')
        return
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        alert("Please enter a valid email address");
        return;
      }
      const response = await axios.post('http://localhost:4000/api/auth/register', {
        name,
        email,
        password
      });

      setUsers([...users, formData]);

      alert(response.data.message || "User registered successfully!");
      console.log("Response:", response.data);

      setFormData({
        name: "",
        email: "",
        password: "",
      });

    } catch (error) {
      console.error("Registration Error:", error.response?.data || error.message);
      alert(error.response?.data?.message || "Something went wrong while registering!");
    }
  };

  return (
    <div className="register-page">
      <div className="register-container">
        <h2>Create Account</h2>
        <p className="subtitle">Join us and start tracking your expenses effortlessly</p>

        <form className="register-form" onSubmit={register}>
          {/* Full Name */}
          <div className="input-group">
            <label htmlFor="name">Full Name*</label>
            <input
              type="text"
              id="name"
              name="name"
              placeholder="Enter your name"
              value={formData.name}
              onChange={handleChange}
            />
          </div>

          {/* Email */}
          <div className="input-group">
            <label htmlFor="email">Email*</label>
            <input
              type="text"
              id="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          {/* Password */}
          <div className="input-group">
            <label htmlFor="password">Password*</label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
            />
          </div>

          <button type="submit" className="register-btn">
            Sign Up
          </button>

          <p className="login-text">
            Already have an account?{" "}
            <Link to="/login" className="login-link">
              Login here
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;
