import React, { useEffect, useState } from "react";
import "./Transactions.css";
import Cookies from "js-cookie";
import axios from "axios";
import { IoFilter, IoSearchOutline } from "react-icons/io5";

const Transactions = () => {
  const [formData, setFormdata] = useState({
    type: "",
    category: "",
    amount: "",
    description: "",
    date: new Date().toISOString().split("T")[0]
  });
  const [categories, setCategories] = useState([]);
  const [allTransaction, setAllTransaction] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);
  const [filters, setFilters] = useState({
    category: "",
    startDate: "",
    endDate: ""
  });

  //  Handle Input Change
  const handleTransaction = (e) => {
    const { name, value } = e.target;
    setFormdata({ ...formData, [name]: value });
  };

  //  Fetch Categories
  const fetchCategories = async () => {
    try {
      const rawUser = Cookies.get("userInfo");
      if (!rawUser) {
        console.warn("User not logged in");
        return;
      }
      const user = JSON.parse(rawUser);
      const response = await axios.get("http://localhost:4000/api/getCategories");
      const data = Array.isArray(response.data.data) ? response.data.data : [];
      let filteredCategories = [];
      if (user.role === "admin") {
        filteredCategories = data;
      } else {
        filteredCategories = data.filter(
          (cat) => cat.createdBy === "admin" || cat.createdBy === user._id
        );
      }
      setCategories(filteredCategories);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };



  // Add New Transaction
  const addTransaction = async (e) => {
    e.preventDefault();

    const userInfo = Cookies.get("userInfo");
    if (!userInfo) return alert("User not logged in!");

    try {
      const user = JSON.parse(userInfo);
      const userId = user.data?._id || user._id;
      if (!userId) return alert("User ID not found!");
      const newTran = {
        userId,
        type: formData.type,
        category: formData.category,
        amount: formData.amount,
        description: formData.description,
        date: formData.date,
      };

      const currentDate = new Date();
      const selectedDate = new Date(newTran.date);

      if (selectedDate >= currentDate) {
        return alert("Transaction date cannot be in the future ❌");
      }

      const response = await axios.post("http://localhost:4000/api/transactions", newTran);
      const addedTran = response.data.data || newTran;
      setAllTransaction([...allTransaction, addedTran]);
      setFilteredTransactions([...filteredTransactions, addedTran]);
      alert("Transaction added successfully ✅");
      setFormdata({
        type: "",
        category: "",
        amount: "",
        description: "",
        date: "",
      });
    } catch (error) {
      console.error("Transaction Error:", error.response?.data || error.message);
      alert(error.response?.data?.message || "Something went wrong while adding!");
    }
  };

  //  Get All Transactions
  const getTransactions = async () => {
    try {
      const rawUser = Cookies.get("userInfo");
      const user = JSON.parse(rawUser);

      const response = await axios.get("http://localhost:4000/api/getTransactions");
      const allTrans = Array.isArray(response.data.data) ? response.data.data : [];

      const userTransactions = allTrans.filter(
        (t) => t.userId === user._id || t.email === user.email
      );

      setAllTransaction(userTransactions);
      setFilteredTransactions(userTransactions);
    } catch (error) {
      console.error("Get transaction error:", error.response?.data || error.message);
      alert("Failed to fetch transactions");
    }
  };

  useEffect(() => {
    getTransactions();
    fetchCategories();
  }, []);

  //  Delete Transaction
  const deleteTransaction = async (index) => {
    try {
      const transId = filteredTransactions[index]?._id;
      if (!transId) return alert("Transaction ID not found!");

      await axios.delete(`http://localhost:4000/api/deleteTransactions/${transId}`);

      const updatedAll = allTransaction.filter((t) => t._id !== transId);
      setAllTransaction(updatedAll);
      setFilteredTransactions(updatedAll);
      alert("Transaction deleted successfully ❌");
    } catch (error) {
      alert(error.response?.data?.message || "Something went wrong while deleting!");
    }
  };

  //  Edit Transaction
  const handleEdit = (transaction) => {
    setEditMode(true);
    setEditId(transaction._id);
    setFormdata({
      type: transaction.type,
      category: transaction.category,
      amount: transaction.amount,
      description: transaction.description,
      date: transaction.date.split("T")[0],
    });
  };

  //  Update Transaction
  const updateTransaction = async (e) => {
    e.preventDefault();
    if (!editId) return alert("No transaction selected for update!");

    try {
      const updatedTran = {
        type: formData.type,
        category: formData.category,
        amount: formData.amount,
        description: formData.description,
        date: formData.date,
      };

      const response = await axios.put(
        `http://localhost:4000/api/updateTransactions/${editId}`,
        updatedTran
      );

      const updatedAll = allTransaction.map((t) =>
        t._id === editId ? response.data.data || updatedTran : t
      );
      setAllTransaction(updatedAll);
      setFilteredTransactions(updatedAll);

      alert("Transaction updated successfully ✅");
      setEditMode(false);
      setEditId(null);
      setFormdata({
        type: "",
        category: "",
        amount: "",
        description: "",
        date: "",
      });
    } catch (error) {
      console.error("Update Error:", error.response?.data || error.message);
      alert(error.response?.data?.message || "Update failed!");
    }
  };

  //  Apply Filter
  const applyFilter = () => {
    let filtered = [...allTransaction];
    if (filters.category) {
      filtered = filtered.filter((t) => t.category === filters.category);
    }

    if (filters.startDate && filters.endDate) {
      const start = new Date(filters.startDate)
      const end = new Date(filters.endDate)
      if (start > end) {
        alert('invalid date');
        return;
      }
    }
    if (filters.startDate) {
      filtered = filtered.filter(
        (t) => new Date(t.date) >= new Date(filters.startDate)
      );
    }
    if (filters.endDate) {
      filtered = filtered.filter(
        (t) => new Date(t.date) <= new Date(filters.endDate)
      );
    }
    setFilteredTransactions(filtered);
  };


  // logic for pagination

  const [currentPage, setCurrentPage] = useState(1);
  const transPerPage = 3;

  // totalTransaction = total number of pages
  const totalTransaction = Math.ceil(filteredTransactions.length / transPerPage);

  // get current transactions to show on this page
  const currentTrans = filteredTransactions.slice(
    (currentPage - 1) * transPerPage,
    currentPage * transPerPage
  );

  // go to selected page
  const goToPage = (page) => {
    if (page >= 1 && page <= totalTransaction) {
      setCurrentPage(page);
    }
  };

  // generate pagination numbers with dots (...)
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

  return (
    <div className="transactions-page">
      <h1 className="trans-title">Expense & Income Management</h1>
      <p className="trans-subtitle">
        Add, Edit, Delete, or Filter your daily transactions easily.
      </p>

      {/* Transaction Form */}
      <div className="add-transaction">
        <select name="type" value={formData.type} onChange={handleTransaction}>
          <option value="">Select Type</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        {/* <input
          list="categories"
          name="category"
          value={formData.category}
          onChange={handleTransaction}
          placeholder="Search Category"
          id="category"
        />
        <datalist id="categories">
          {categories.map((cat) => (
            <option key={cat._id} value={cat.name}>
              {cat.name}
            </option>
          ))}
        </datalist> */}

        <select
         value={formData.category}
         onChange={handleTransaction}
         >
         <option value="">All Category</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat.name}>
              {cat.name}
            </option>
          ))}
        </select>
        {/* <option value="">Select Category</option> */}

        <input
          type="number"
          name="amount"
          placeholder="Amount"
          value={formData.amount}
          onChange={handleTransaction}
        />

        <input
          type="text"
          name="description"
          placeholder="Description"
          value={formData.description}
          onChange={handleTransaction}
        />

        <input
          type="date"
          name="date"
          value={formData.date}
          onChange={handleTransaction}
        />

        {editMode ? (
          <button className="update-btn" onClick={updateTransaction}>
            Update
          </button>
        ) : (
          <button className="add-btn" onClick={addTransaction}>
            Add
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="transaction-filters">
        <IoFilter />

        <input
          list="categories"
          name="category"
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          placeholder="Search By Categories"
          id="category"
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
          onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
        />
        <input
          type="date"
          value={filters.endDate}
          onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
        />

        <button className="search" onClick={applyFilter}>
          <IoSearchOutline />
        </button>
      </div>

      {/* Transactions Table */}
      <table className="transactions-table">
        <thead>
          <tr>
            <th>Type</th>
            <th>Category</th>
            <th>Amount (₹)</th>
            <th>Date</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {currentTrans.length > 0 ? (
            currentTrans.map((t, index) => (
              <tr key={t._id}>
                <td className={t.type === "income" ? "income" : "expense"}>
                  {t.type}
                </td>
                <td>{t.category}</td>
                <td>{t.amount}</td>
                <td>{new Date(t.date).toLocaleDateString()}</td>
                <td>
                  <button onClick={() => handleEdit(t)}>Edit</button>
                  <button className="delete" onClick={() => deleteTransaction(index)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5">No transactions found.</td>
            </tr>
          )}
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
  );
};

export default Transactions;