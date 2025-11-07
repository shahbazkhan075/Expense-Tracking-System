import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Sidebar.css';
import Cookies from 'js-cookie';

const Sidebar = () => {
  const navigate = useNavigate(); // ✅ useNavigate() must be called here

  const logout = () => {
    Cookies.remove('userInfo');
    navigate('/login'); // ✅ use 'navigate' (lowercase), not 'Navigate'
  };

  return (
    <div className='sidebar'>
      <div className="logo">
        <h1>
          <span>₹</span>eckon
        </h1>
      </div>

      <ul className="menu">
        <li><Link to="">Users</Link></li>
        <li><Link to="/reports">Reports</Link></li>
        <li><Link to="/transactions">Transactions</Link></li>
        <li><Link to="/categories">Categories</Link></li>
        <li><Link to="/profile">Profile</Link></li>
      </ul>
      <button onClick={logout} className='btn'>Logout</button>
    </div>
  );
};

export default Sidebar;
