import express from "express";
import { addTransaction, deleteTransaction, getAllTransaction, updateTransaction } from "../controllers/transactionController.js";

const TransactionRouter = express.Router();

TransactionRouter.post("/api/transactions", addTransaction);
TransactionRouter.get('/api/getTransactions',getAllTransaction)
TransactionRouter.put('/api/updateTransactions/:id',updateTransaction)
TransactionRouter.delete('/api/deleteTransactions/:id',deleteTransaction)

export default TransactionRouter;
