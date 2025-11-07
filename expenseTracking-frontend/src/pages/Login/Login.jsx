import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Cookies from "js-cookie";
import './Login.css';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const navigate = useNavigate(); // navigation ke liye
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  // Form submit handler
  const loginUser = async (e) => {
    e.preventDefault();

    try {
      const { email, password } = formData;
      const response = await axios.post("http://localhost:4000/api/auth/login", {
        email,
        password,
      });

      const user = response.data?.data;
      console.log("User Response:", user);

      if (user) {
        Cookies.set("userInfo", JSON.stringify(user), { expires: 1 });

        if (user.status === "active") {
          if (user.role === "admin") {
            alert("Login successful! Redirecting to Admin Panel...");
            navigate("/adminPanel");
          } else if (user.role === "user") {
            alert("Login successful! Redirecting to User Dashboard...");
            navigate("/userDashboard");
          } else {
            alert("Unknown role — cannot redirect!");
          }
        } else {
          alert("Your account is inactive. Please contact admin.");
        }

        setFormData({ email: "", password: "" });
      } else {
        alert("Incorrect email or password!");
      }
    } catch (error) {
      console.error("Login Error:", error.response?.data || error.message);
      alert(error.response?.data?.message || "Something went wrong while logging in!");
    }
  };


  return (
    <div className="login-page">
      <div className="login-container">
        <h2>Welcome Back</h2>
        <p className="subtitle">Login to continue tracking your expenses</p>

        <form className="login-form" onSubmit={loginUser}>
          <div className="input-group">
            <label htmlFor="email">Email*</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="Enter your email"
              required
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Password*</label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="Enter your password"
              required
              value={formData.password}
              onChange={handleChange}
            />
          </div>

          <button type="submit" className="login-btn">Login</button>

          <p className="signup-text">
            Don’t have an account?{' '}
            <Link to="/" className="signup-link">Create account</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
