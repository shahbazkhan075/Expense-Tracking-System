import React, { useState } from 'react';
import './TransactionForm.css';
import Cookies from 'js-cookie';
import axios from 'axios';

const TransactionForm = () => {
  const [formData, setFormdata] = useState({
    type: "",
    category: "",
    amount: "",
    description: "",
    date: "",
  });

  const [allTransaction, setAllTransaction] = useState([]);

  const handleTransaction = (e) => {
    const { name, value } = e.target;
    setFormdata({
      ...formData,
      [name]: value,
    });
  };

  const addTransaction = async (e) => {
    e.preventDefault();

    const userInfo = Cookies.get("userInfo");
    console.log("Raw Cookies Data--:", userInfo);

    try {
      const user = JSON.parse(userInfo);
      console.log("userInfo is--:", user);
      console.log(user.data._id);

      const newTran = {
        userId: user.data._id,
        type: formData.type,
        category: formData.category,
        amount: formData.amount,
        description: formData.description,
        date: formData.date,
      };

      const response = await axios.post("http://localhost:4000/api/transactions", newTran);
      console.log("Response:", response.data);

      setAllTransaction([...allTransaction, newTran]);
      alert("Transaction added successfully ✅");

      // Clear form after adding
      setFormdata({
        type: "",
        category: "",
        amount: "",
        description: "",
        date: "",
      });
    } catch (error) {
      console.error("Transaction Error:", error.response?.data || error.message);
      alert(error.response?.data?.message || "Something went wrong while adding new transaction!");
    }
  };

  const getTransactions=async (e)=>{
    e.preventDefault();
    try {
      const response=await axios.get('http://localhost:4000/api/getTransactions')
      const allTrans=Array.isArray(response.data.data?response.data.data:[])
      setAllTransaction(allTrans)
    } catch (error) {
      console.error(error.message);
      alert("error to getting data");
    }
  }
  return (
    <div className="add-transaction">
      <select
        name="type"
        value={formData.type}
        onChange={handleTransaction}
      >
        <option value="">Select Type</option>
        <option value="income">Income</option>
        <option value="expense">Expense</option>
      </select>


      <input
        type="text"
        name="category"
        placeholder="Category"
        value={formData.category}
        onChange={handleTransaction}
      />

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

      <button onClick={addTransaction}>Add</button>
    </div>
  );
};

export default TransactionForm;
