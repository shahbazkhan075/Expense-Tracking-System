import React, { useState, useEffect } from "react";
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
import "./Reports.css";
import Cookies from "js-cookie";
import axios from "axios";

const Reports = () => {
  const [transaction, setAllTransaction] = useState([]);
  const [reportType, setReportType] = useState("Monthly");

  //  Fetch all transactions & filter only for logged-in user
  const getAllTransaction = async () => {
    try {
      const rawuser = Cookies.get("userInfo");
      const user = JSON.parse(rawuser);

      const response = await axios.get("http://localhost:4000/api/getTransactions");
      const allTrans = Array.isArray(response.data.data) ? response.data.data : [];

      //  Filter transactions by current logged-in user
      const userTransactions = allTrans.filter(
        (t) => t.userId === user._id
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

  //  Calculate totals
  const totalIncome = transaction
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpense = transaction
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const balance = totalIncome - totalExpense;

  // Dynamic Monthly/Yearly report data
  const reportData = transaction.reduce((acc, curr) => {
    if (!curr.date) return acc;

    const date = new Date(curr.date);
    let key;

    if (reportType === "Monthly") {
      key = date.toLocaleString("default", { month: "short" });
    } else if (reportType === "Yearly") {
      key = date.getFullYear().toString();
    }

    if (!acc[key])
      acc[key] = {
        period: key,
        income: 0,
        expense: 0
      };
    if (curr.type === "income")
      acc[key].income += Number(curr.amount);
    if (curr.type === "expense")
      acc[key].expense += Number(curr.amount);

    return acc;
  }, {});

  const chartData = Object.values(reportData).sort((a, b) => {
    if (reportType === "Monthly") {
      const monthOrder = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      return monthOrder.indexOf(a.period) - monthOrder.indexOf(b.period);
    } else {
      return a.period - b.period;
    }
  });

  const downloadCSV = () => {
    const headers = ["Period", "Income", "Expense"];
    const csvRows = [
      headers.join(","),
      ...chartData.map((item) => `${item.period},${item.income},${item.expense}`),
    ];
    const blob = new Blob([csvRows.join("\n")], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${reportType}_Report.csv`;
    a.click();
  };

  const downloadPDF = () => {
    const printContent = document.getElementById("report-section").innerHTML;
    const printWindow = window.open("", "", "width=800,height=600");
    printWindow.document.write("<html><head><title>Report</title></head><body>");
    printWindow.document.write(printContent);
    printWindow.document.write("</body></html>");
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="reports-page">
      <h1 className="reports-title">Reports</h1>
      <p className="reports-subtitle">
        View and download your {reportType.toLowerCase()} income & expense reports.
      </p>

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

      <div className="report-type">
        <label>Select Report Type:</label>
        <select value={reportType} onChange={(e) => setReportType(e.target.value)}>
          <option>Monthly</option>
          <option>Yearly</option>
        </select>
      </div>

      <div id="report-section" className="chart-container">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="period" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="income" stroke="#28a745" name="Income" />
            <Line type="monotone" dataKey="expense" stroke="#dc3545" name="Expense" />
          </LineChart>
        </ResponsiveContainer>

        <table className="report-table">
          <thead>
            <tr>
              <th>{reportType === "Monthly" ? "Month" : "Year"}</th>
              <th>Income (₹)</th>
              <th>Expense (₹)</th>
              <th>Balance (₹)</th>
            </tr>
          </thead>
          <tbody>
            {chartData.map((item, i) => (
              <tr key={i}>
                <td>{item.period}</td>
                <td>{item.income}</td>
                <td>{item.expense}</td>
                <td>{item.income - item.expense}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="download-buttons">
        <button onClick={downloadCSV}>Download CSV</button>
        <button onClick={downloadPDF}>Download PDF</button>
      </div>
    </div>
  );
};

export default Reports;
