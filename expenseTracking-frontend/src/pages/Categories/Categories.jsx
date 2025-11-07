import React, { useEffect, useState } from "react";
import "./Categories.css";
import { FaPlusCircle } from "react-icons/fa";
import axios from "axios";
import Cookies from "js-cookie";

const Categories = () => {
  const [formData, setFormdata] = useState({ name: "" });
  const [allCategory, setAllCategory] = useState([]);

  // Handle Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormdata({ ...formData, [name]: value });
  };

  //  Add New Category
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
        name: formData.name.toLowerCase().trim(),
        createdBy: user.role === "admin" ? "admin" : user._id,
      };

      const response = await axios.post(
        "http://localhost:4000/api/categories",
        newCategory
      );

      setAllCategory([...allCategory, response.data.data]);
      setFormdata({ name: "" });
      alert(" New category added successfully!");
    } catch (error) {
      console.error("Add category error:", error.response?.data || error.message);
      alert(error.response?.data?.message || "Category addition failed");
    }
  };

  // Fetch All Categories (and filter by user)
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
      setAllCategory(filteredCategories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      alert("Error getting data");
    }
  };

  useEffect(() => {
    getAllCategory();
  }, []);

  //  Delete Category
  const deleteCategory = async (index) => {
    try {
      const catId = allCategory[index]?._id;
      if (!catId) {
        alert("Category ID not found.");
        return;
      }
      await axios.delete(`http://localhost:4000/api/delCategories/${catId}`);
      setAllCategory(allCategory.filter((category) => category._id !== catId));
      alert(" Category deleted successfully");
    } catch (error) {
      console.error("Delete error:", error);
      alert("Something went wrong while deleting category");
    }
  };

  return (
    <div className="categories-page">
      <h1 className="cat-title">Manage Categories</h1>
      <p className="cat-subtitle">
        Add, Edit or Delete your custom categories easily.
      </p>

      {/* Add Category Form */}
      <div className="add-category">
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

      {/* Category List */}
      <div className="categories-list">
        {allCategory.length === 0 ? (
          <p className="no-cat">
            No categories yet — start by adding one above ✨
          </p>
        ) : (
          <ul className="category-list">
            {allCategory.map((category, index) => (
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
        )}
      </div>
    </div>
  );
};

export default Categories;
