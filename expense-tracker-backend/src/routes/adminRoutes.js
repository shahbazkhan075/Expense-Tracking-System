import express from 'express'
import { changeUserStatus, getAllRegisterUsers } from '../controllers/adminController.js'
const adminRoutes=express.Router()
adminRoutes.get('/api/admin/users',getAllRegisterUsers)
adminRoutes.put('/api/admin/user/:id/status',changeUserStatus)
export default adminRoutes;