import React from "react";
import "./Navbar.css";
import Cookies from "js-cookie";
import { Link, useLocation, useNavigate } from "react-router-dom";

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Check if current page is login or register
  const isLoginPage =
    location.pathname === "/login" || location.pathname === "/";

  // Logout handler
  const handleLogout = () => {
  const userInfo = Cookies.get("userInfo");
  console.log(userInfo)
  if (userInfo) {
    Cookies.remove("userInfo", { path: "/" });
    console.log(" User logged out successfully");
    navigate("/login");
  } else {
    console.warn(" No user session found to log out!");
    navigate("/login"); // still redirect safely
  }
};

  return (
    <div className="navbar">
      {/* Logo */}
      <div className="logo">
        <h1 className="he">
          <span>₹</span>eckon
        </h1>
      </div>

      {/* Show only when NOT on login/register page */}
      {!isLoginPage && (
        <>
          {/* Links */}
          <div className="links">
            <ul>
               <li
                className={
                  location.pathname === "/userDashboard" ? "active" : ""
                }
              >
                <Link to="/userDashboard">Dashboard</Link>
              </li>

              <li
                className={
                  location.pathname === "/category" ? "active" : ""
                }
              >
                <Link to="/category">Categories</Link>
              </li>
              <li
                className={
                  location.pathname === "/reports" ? "active" : ""
                }
              >
                <Link to="/reports">Reports</Link>
              </li>
              <li
                className={
                  location.pathname === "/transaction" ? "active" : ""
                }
              >
                <Link to="/transaction">Transactions</Link>
              </li>
            </ul>
          </div>
          {/* Logout Button */}
          <div className="btns">
            <button className="login" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </>
      )}

      {/* Show Login + Register only on login/register page */}
      {isLoginPage && (
        <div className="btns">
          <button className="login">
            <Link to="/login">Login</Link>
          </button>
          <p className="register">
            <Link to="/">New Here? Join Us</Link>
          </p>
        </div>
      )}
    </div>
  );
};

export default Navbar;
