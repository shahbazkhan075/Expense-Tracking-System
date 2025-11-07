import express from "express";
import cors from 'cors'

import routes from "./routes/authRoutes.js";
import TransactionRouter from "./routes/transactionRoutes.js";
import categoryRoutes from './routes/categoryRoutes.js'
import connectDB from "./config/db.js";
import adminRoutes from "./routes/adminRoutes.js";

const server=express()

server.use(cors())
server.use(express.json())

connectDB()

server.use(routes);
server.use(TransactionRouter)
server.use(categoryRoutes);
server.use(adminRoutes)

export default server