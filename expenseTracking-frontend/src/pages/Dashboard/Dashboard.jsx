import React, { useState, useEffect } from "react";
import { CgProfile } from "react-icons/cg";
import Cookies from "js-cookie";
import axios from "axios";
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import "./Dashboard.css";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const [transaction, setAllTransaction] = useState([]);
  const [reportType, setReportType] = useState("Monthly");
  const [showProfile, setShowProfile] = useState(false);
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    newpassword: "",
  });

  //  Safely read user cookie
  const rawUser = Cookies.get("userInfo");
  const user = rawUser ? JSON.parse(rawUser) : null;
  
  const navigate = useNavigate();
  const addTran=()=>{
     navigate('/transaction')
  }
  const getAllTransaction = async () => {
    try {
      if (!user) {
        alert("User not logged in. Please login again.");
        return;
      }

      const response = await axios.get("http://localhost:4000/api/getTransactions");
      const allTrans = Array.isArray(response.data.data) ? response.data.data : [];

      // Filter only current user's transactions
      const userTransactions = allTrans.filter(
        (t) => t.userId === user._id || t.email === user.email
      );

      setAllTransaction(userTransactions);
    } catch (error) {
      console.error("Get transaction error:", error.response?.data || error.message);
      alert("Failed to fetch transactions");
    }
  };

  useEffect(() => {
    getAllTransaction();
  }, []);

  //  Compute totals
  const totalIncome = transaction
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpense = transaction
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const balance = totalIncome - totalExpense;

  //  Dynamic Monthly / Quarterly / Yearly Data
  const reportData = transaction.reduce((acc, curr) => {
    if (!curr.date) return acc;
    
    const date = new Date(curr.date);
    let key;

    if (reportType === "Monthly") {
      key = date.toLocaleString("default", { month: "short" });
    } 
    // else if (reportType === "Quarterly") {
    //   const quarter = Math.floor(date.getMonth() / 3) + 1;
    //   key = `Q${quarter}`;
    // } 
    else if (reportType === "Yearly") {
      key = date.getFullYear().toString();
    }

    if (!acc[key]) {
      acc[key] = { period: key, income: 0, expense: 0 };
    }
    if (curr.type === "income") {
      acc[key].income += Number(curr.amount);

    }
    if (curr.type === "expense") {
      acc[key].expense += Number(curr.amount);

    }

    return acc;
  }, {});

  const chartData = Object.values(reportData).sort((a, b) => {
    if (reportType === "Monthly") {
      const monthOrder = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
      ];
      return monthOrder.indexOf(a.period) - monthOrder.indexOf(b.period);
    } 
    // else if (reportType === "Quarterly") {
    //   return a.period.localeCompare(b.period);
    // } 
    else {
      return a.period - b.period;
    }
  });

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleProfileSave = async () => {
    try {
      const { name, email, newpassword } = profile;
      const response = await axios.put(
        `http://localhost:4000/api/auth/updateInfo/${user._id}`,
        { name, email, password: newpassword }
      );
      alert(response.data.message || "Profile updated successfully!");
      setShowProfile(false);
    } catch (error) {
      alert("Error updating profile: " + error.message);
    }
  };

  //  When profile modal opens, auto-fill data
  useEffect(() => {
    if (showProfile && user) {
      setProfile({
        name: user.name || "",
        email: user.email || "",
        newpassword: "",
      });
    }
  }, [showProfile]);

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>📊 Dashboard Overview</h1>
        <h1>
          <button onClick={addTran} className="add-btn">Add Transactions</button>
        </h1>
        <div className="header-actions">
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="dropdown"
          >
            <option>Monthly</option>
            {/* <option>Quarterly</option> */}
            <option>Yearly</option>
          </select>
          <button className="profile-btn" onClick={() => setShowProfile(true)}>
            <CgProfile size={28} />
          </button>
        </div>
      </div>

      <div className="dashboard-stats">
        <div className="card income">
          <h3>Total Income</h3>
          <p>₹{totalIncome}</p>
        </div>
        <div className="card expense">
          <h3>Total Expense</h3>
          <p>₹{totalExpense}</p>
        </div>
        <div className="card balance">
          <h3>Available Balance</h3>
          <p>₹{balance}</p>
        </div>
      </div>

      <div className="chart-section">
        <h2>{reportType} Report</h2>
        <ResponsiveContainer width="100%" height={320}>
          <LineChart
            data={chartData}
            margin={{ top: 20, right: 30, left: 10, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#ddd" />
            <XAxis dataKey="period" stroke="#555" />
            <YAxis stroke="#555" />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="income"
              stroke="#28a745"
              strokeWidth={3}
              dot={{ r: 5 }}
              activeDot={{ r: 7 }}
              name="Income"
            />
            <Line
              type="monotone"
              dataKey="expense"
              stroke="#dc3545"
              strokeWidth={3}
              dot={{ r: 5 }}
              activeDot={{ r: 7 }}
              name="Expense"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {showProfile && (
        <div className="profile-modal">
          <div className="profile-card">
            <h2>{user.name}</h2>
            <label>
              Name:
              <input
                type="text"
                name="name"
                value={profile.name}
                onChange={handleChange}
              />
            </label>
            <label>
              Email:
              <input
                type="email"
                name="email"
                value={profile.email}
                onChange={handleChange}
              />
            </label>
            <label>
              New Password:
              <input
                type="password"
                name="newpassword"
                value={profile.newpassword}
                onChange={handleChange}
              />
            </label>
            <div className="modal-actions">
              <button onClick={handleProfileSave} className="save-btn">
                Confirm
              </button>
              <button
                onClick={() => setShowProfile(false)}
                className="cancel-btn"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
