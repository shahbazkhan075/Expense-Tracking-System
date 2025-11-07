// src/pages/AdminPanel/AdminPanel.jsx
import React, { useState, useEffect } from "react";
import "./AdminPanel.css";
import Cookies from "js-cookie";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaPlusCircle, FaDownload } from "react-icons/fa";
import { IoSearchOutline, IoFilter } from "react-icons/io5";

const AdminPanel = () => {
  const navigate = useNavigate();

  // =================== STATE ===================
  const [users, setUsers] = useState([]);
  const [userSummary, setUserSummary] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({ name: "" });
  const [selectedMenu, setSelectedMenu] = useState("users");
  const [filters, setFilters] = useState({
    user: "",
    category: "",
    startDate: "",
    endDate: "",
  });

  // =================== ADMIN AUTH ===================
  useEffect(() => {
    const userInfo = Cookies.get("userInfo");
    if (!userInfo) {
      navigate("/login");
      return;
    }
  }, [navigate]);

  // =================== LOGOUT ===================
  const logout = () => {
    Cookies.remove("userInfo");
    navigate("/login", { replace: true });
  };

  // =================== FETCH USERS ===================
  const fetchUsers = async () => {
    try {
      const response = await axios.get("http://localhost:4000/api/admin/users");
      const data = Array.isArray(response.data.data) ? response.data.data : [];
      const registeredUsers = data.filter((u) => u.role !== "admin");
      setUsers(registeredUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  // =================== FETCH CATEGORIES ===================
  const getAllCategory = async () => {
    try {
      const userInfo = Cookies.get("userInfo");
      if (!userInfo) return;
      const user = JSON.parse(userInfo);

      const response = await axios.get("http://localhost:4000/api/getCategories");
      const allCat = Array.isArray(response.data.data) ? response.data.data : [];

      let filteredCategories = [];

      if (user.role === "admin") {
        filteredCategories = allCat;
      } else {
        filteredCategories = allCat.filter(
          (cat) => cat.createdBy === user._id
        );
      }

      setCategories(filteredCategories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      alert("Error getting data");
    }
  };

  // =================== DELETE CATEGORY ===================
  const deleteCategory = async (index) => {
    try {
      const catId = categories[index]?._id;
      if (!catId) {
        alert(" Category ID not found.");
        return;
      }

      await axios.delete(`http://localhost:4000/api/delCategories/${catId}`);

      //  Update correct state
      setCategories(categories.filter((category) => category._id !== catId));

      alert(" Category deleted successfully!");
    } catch (error) {
      console.error("Error deleting category:", error);
      alert(error.response?.data?.message || " Something went wrong while deleting category");
    }
  };


  // =================== FETCH TRANSACTIONS ===================
  const fetchTransactions = async () => {
    try {
      const res = await axios.get("http://localhost:4000/api/getTransactions");
      const data = Array.isArray(res.data.data) ? res.data.data : [];
      setTransactions(data);
      setFilteredTransactions(data);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    }
  };

  useEffect(() => {
    fetchUsers();
    getAllCategory();
    fetchTransactions();
  }, []);



  const [selectedUserForCategory, setSelectedUserForCategory] = useState("");
  const [filteredCategory, setFilteredCategory] = useState([]);
  // Filter categories based on selected user
  useEffect(() => {
    if (!selectedUserForCategory) {
      setFilteredCategory(categories);
    } else {
      const filtered = categories.filter(
        (cat) => cat.createdBy === selectedUserForCategory
      );
      setFilteredCategory(filtered);
    }
  }, [selectedUserForCategory, categories]);

  // =================== USER SUMMARY ===================
  const getAllUserSummary = () => {
    const summary = users.map((user) => {
      const userTrans = transactions.filter((t) => t.userId === user._id);
      const totalIncome = userTrans
        .filter((t) => t.type === "income")
        .reduce((sum, t) => sum + Number(t.amount), 0);
      const totalExpense = userTrans
        .filter((t) => t.type === "expense")
        .reduce((sum, t) => sum + Number(t.amount), 0);

      return {
        name: user.name,
        email: user.email,
        totalIncome,
        totalExpense,
        balance: totalIncome - totalExpense,
      };
    });
    setUserSummary(summary);
  };

  useEffect(() => {
    if (users.length > 0 && transactions.length > 0) {
      getAllUserSummary();
    }
  }, [users, transactions]);

  // =================== CHANGE USER STATUS ===================
  const changeStatus = async (userId, currentStatus) => {
    try {
      const newStatus = currentStatus === "active" ? "inactive" : "active";
      await axios.put(`http://localhost:4000/api/admin/user/${userId}/status`, {
        status: newStatus,
      });
      alert("User status updated");
      setUsers((prev) =>
        prev.map((u) =>
          u._id === userId ? { ...u, status: newStatus } : u
        )
      );
    } catch (error) {
      console.error("Error changing status:", error);
    }
  };

  // =================== ADD CATEGORY ===================
  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });


  const addCategory = async (e) => {
    e.preventDefault();
    const userinfo = Cookies.get("userInfo");
    if (!userinfo) {
      alert("User not logged in!");
      return;
    }
    try {
      const user = JSON.parse(userinfo);
      const newCategory = {
        name: formData.name,
        createdBy: user.role === "admin" ? "admin" : user._id,
      };
      const response = await axios.post(
        "http://localhost:4000/api/categories",
        newCategory
      );

      setCategories([...categories, response.data.data]);
      setFormData({ name: "" });
      alert(" New category added successfully!");
    } catch (error) {
      console.error("Add category error:", error.response?.data || error.message);
      alert(error.response?.data?.message || "Category addition failed");
    }
  };


  // =================== TRANSACTION FILTER ===================
  const applyFilters = () => {
    let filtered = [...transactions];

    if (filters.user)
      filtered = filtered.filter((t) => t.userId === filters.user);
    if (filters.category)
      filtered = filtered.filter((t) => t.category === filters.category);
    if (filters.startDate)
      filtered = filtered.filter(
        (t) => new Date(t.date) >= new Date(filters.startDate)
      );
    if (filters.endDate)
      filtered = filtered.filter(
        (t) => new Date(t.date) <= new Date(filters.endDate)
      );

    setFilteredTransactions(filtered);
  };

  // =================== REPORT DOWNLOAD ===================
  const downloadReport = () => {
    const headers = ["Name", "Email", "Total Income", "Total Expense", "Balance"];
    const csvRows = [
      headers.join(","),
      ...userSummary.map(
        (u) =>
          `${u.name},${u.email},${u.totalIncome},${u.totalExpense},${u.balance}`
      ),
    ];
    const blob = new Blob([csvRows.join("\n")], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Admin_Report.csv";
    a.click();
  };




  const [currentPage, setCurrentPage] = useState(1);
  const transPerPage = 3;

  const totalTransaction = Math.ceil(filteredTransactions.length / transPerPage);

  const currentTrans = filteredTransactions.slice(
    (currentPage - 1) * transPerPage,
    currentPage * transPerPage
  );

  const goToPage = (page) => {
    if (page >= 1 && page <= totalTransaction) {
      setCurrentPage(page);
    }
  };

  const getPageNumber = () => {
    const pages = [];

    if (totalTransaction <= 5) {
      for (let i = 1; i <= totalTransaction; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, "...", totalTransaction);
      } else if (currentPage >= totalTransaction - 2) {
        pages.push(
          1, "...", totalTransaction - 2, totalTransaction - 1, totalTransaction
        );
      } else {
        pages.push(
          1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalTransaction
        );
      }
    }
    return pages;
  };

  // =================== UI ===================
  return (
    <div className="admin-container">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="logo">
          <h1 className="head">
            <span>₹</span>eckon
          </h1>
        </div>

        <ul className="menu">
          <li
            className={selectedMenu === "users" ? "active" : ""}
            onClick={() => setSelectedMenu("users")}
          >
            User Management
          </li>
          <li
            className={selectedMenu === "transactions" ? "active" : ""}
            onClick={() => setSelectedMenu("transactions")}
          >
            Transactions
          </li>
          <li
            className={selectedMenu === "reports" ? "active" : ""}
            onClick={() => setSelectedMenu("reports")}
          >
            Reports & Analytics
          </li>
          <li
            className={selectedMenu === "categories" ? "active" : ""}
            onClick={() => setSelectedMenu("categories")}
          >
            Categories
          </li>
        </ul>

        <button onClick={logout} className="logout">
          Logout
        </button>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <div className="top-bar">
          <h1>Admin Panel</h1>
        </div>

        {/* DASHBOARD CARDS */}
        <div className="cards">
          <div className="card">
            <h2>Total Users</h2>
            <p>{users.length}</p>
          </div>
          <div className="card">
            <h2>Total Transactions</h2>
            <p>{transactions.length}</p>
          </div>
          <div className="card">
            <h2>Total Income of System</h2>
            <p>
              ₹
              {transactions
                .filter((t) => t.type === "income")
                .reduce((a, b) => a + Number(b.amount), 0)}
            </p>
          </div>
        </div>

        {/* USER MANAGEMENT */}
        {selectedMenu === "users" && (
          <div className="users">
            <h2>All Registered Users</h2>
            <table className="users-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Created Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.role || "User"}</td>
                    <td>
                      {u.createdAt
                        ? new Date(u.createdAt).toLocaleDateString("en-IN")
                        : "N/A"}
                    </td>
                    <td>
                      <p
                        className={`status-badge ${u.status === "active" ? "active" : "inactive"
                          }`}
                        onClick={() => changeStatus(u._id, u.status)}
                      >
                        {u.status === "active" ? "Active" : "Inactive"}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="user-summary-container">
              <h2>User Income / Expense Summary</h2>
              <button onClick={downloadReport} className="download-btn">
                <FaDownload /> Download Report
              </button>
              <table className="user-summary-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Total Income</th>
                    <th>Total Expense</th>
                    <th>Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {userSummary.map((u, i) => (
                    <tr key={i}>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>₹{u.totalIncome}</td>
                      <td>₹{u.totalExpense}</td>
                      <td
                        className={
                          u.balance >= 0
                            ? "positive-balance"
                            : "negative-balance"
                        }
                      >
                        ₹{u.balance}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TRANSACTION MONITORING */}
        {selectedMenu === "transactions" && (
          <div className="transactions">
            <h2>Transaction Monitoring</h2>

            <div className="filters">
              <IoFilter />
              <input 
              list="users"
              value={filters.user}
                onChange={(e) =>
                  setFilters({ ...filters, user: e.target.value })
                }
                placeholder="Search By Users"
               />
               <datalist id="users">
                {users.map((u) => (
                  <option key={u._id} value={u.name}>
                    {u.name}
                  </option>
                ))}
               </datalist>

              {/* <select
                value={filters.user}
                onChange={(e) =>
                  setFilters({ ...filters, user: e.target.value })
                }
              >
                <option value="">All Users</option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name}
                  </option>
                ))}
              </select> */}

              {/* <select
                value={filters.category}
                onChange={(e) =>
                  setFilters({ ...filters, category: e.target.value })
                }
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select> */}

              <input 
              list="categories"
              value={filters.category}
                onChange={(e) =>
                  setFilters({ ...filters, category: e.target.value })
                }
                placeholder="Search By Categories"
               />
               <datalist id="categories">
                {categories.map((cat) => (
                  <option key={cat._id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
               </datalist>

              <input
                type="date"
                value={filters.startDate}
                onChange={(e) =>
                  setFilters({ ...filters, startDate: e.target.value })
                }
              />
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) =>
                  setFilters({ ...filters, endDate: e.target.value })
                }
              />
              <button className="search" onClick={applyFilters}>
                <IoSearchOutline />
              </button>
            </div>

            <table className="users-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {currentTrans.map((t, i) => (
                  <tr key={i}>
                    <td>
                      {users.find((u) => u._id === t.userId)?.name || "N/A"}
                    </td>
                    <td>{t.category}</td>
                    <td>{t.type}</td>
                    <td>₹{t.amount}</td>
                    <td>{new Date(t.date).toLocaleDateString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {/* Pagination Section */}
            <div className="pagination">
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
              >
                &lt;
              </button>

              {getPageNumber().map((num, idx) =>
                num === "..." ? (
                  <span key={idx} className="dots">
                    ...
                  </span>
                ) : (
                  <button
                    key={idx}
                    className={num === currentPage ? "active" : ""}
                    onClick={() => goToPage(num)}
                  >
                    {num}
                  </button>
                )
              )}

              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalTransaction}
              >
                &gt;
              </button>
            </div>
          </div>
        )}

        {/* REPORTS & ANALYTICS */}
        {selectedMenu === "reports" && (
          <div className="reports">
            <h2>Reports & Analytics</h2>
            <p>
              Download reports, view system summaries, and export
              income/expense details for all users.
            </p>
            <button onClick={downloadReport} className="download-btn">
              <FaDownload /> Download System Report
            </button>
          </div>
        )}

        {/* CATEGORIES SECTION */}
        {selectedMenu === "categories" && (
          <div className="categories">
            <h2>Add New Category</h2>

            {/*  Add category by admin  */}
            <div className="add-category-admin">
              <input
                type="text"
                name="name"
                placeholder="Enter new category..."
                value={formData.name}
                onChange={handleChange}
              />
              <button onClick={addCategory}>
                <FaPlusCircle /> Add
              </button>
            </div>

            <div className="admin-categories-list">
              {categories.length === 0 ? (
                <p className="no-cat">
                  No categories yet — start by adding one above ✨
                </p>
              ) : (
                <div>
                  <h5>Filter Categories By User</h5>

                  <div className="cat-filter">
                    <IoFilter />
                    <select
                      value={selectedUserForCategory}
                      onChange={(e) => setSelectedUserForCategory(e.target.value)}
                    >
                      <option value="">All Users</option>
                      {users.map((u) => (
                        <option key={u._id} value={u._id}>
                          {u.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* ===== All categories ===== */}
                  {filteredCategory.length > 0 ? (
                    <ul className="admin-category-list">
                      {filteredCategory.map((category, index) => (
                        <li className="category-item" key={category._id}>
                          <span className="category-name">{category.name}</span>
                          <button
                            className="delete-btn"
                            onClick={() => deleteCategory(index)}
                            title="Delete"
                          >
                            X
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <h3 className="no-cat">No categories found for this user </h3>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminPanel;
