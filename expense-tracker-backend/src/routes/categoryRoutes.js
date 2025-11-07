import { addcategory,getAllCategory,deleteCategory } from '../controllers/categoryController.js';
import express from 'express';
const categoryRoutes=express.Router();

categoryRoutes.post('/api/categories',addcategory);
categoryRoutes.get('/api/getCategories',getAllCategory)
categoryRoutes.delete("/api/delCategories/:id", deleteCategory);

export default categoryRoutes;