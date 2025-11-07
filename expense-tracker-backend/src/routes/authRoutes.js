import express from 'express'
import {home,loginUser,registerUser, updateInfo} from '../controllers/authController.js'
const routes=express.Router()

routes.get('/',home)
routes.post('/api/auth/register',registerUser)
routes.post('/api/auth/login',loginUser)
routes.put('/api/auth/updateInfo/:id',updateInfo)

export default routes;