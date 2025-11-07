import transactionsModel from "../models/Transaction.js";

const addTransaction = async (req, res) => {
  try {
    const { userId, type, category, amount, description, date } = req.body;
    if (!type || !category || !amount || !description || !date) {
      return res.status(400).json({
        status: 400,
        message: "all feilds are required",
      });
    }
    const newTransaction = await transactionsModel.create({
      userId,
      type,
      category,
      amount,
      description,
      date,
    });

    res.status(201).json({
      status: 201,
      message: "Transaction added successfully",
      data: newTransaction,
    });
  } catch (error) {
    console.error("Error adding transaction:", error);
    res.status(500).json({
      status: 500,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

const getAllTransaction = async (req, res) => {
  try {
    const allTransaction = await transactionsModel.find()
    res.status(200).json({
      status: 200,
      count: allTransaction.length,
      data: allTransaction
    })
  } catch (error) {
    console.error('error to fetching transactions: ', error.message)
    res.status(500).json({
      status: 500,
      message: 'internal server error'
    })
  }
}

const updateTransaction = async (req, res) => {
  try {
    const _id = req.params.id;
    const { amount, category } = req.body
    const exitTrans = await transactionsModel.findById(_id)
    if (!exitTrans) {
      return res.status(404).json({
        message: 'transaction not found'
      })
    }
    const updateTransactions = await
      transactionsModel.findByIdAndUpdate(
        _id, { amount, category }, { new: true }
      );
    res.status(200).json({
      status: 200,
      message: 'Transactiion updated successfully',
      data: updateTransactions
    })
  } catch (error) {
    res.status(500).json({
      message: "Internal Server Error",
      error: error.message,
    });

  }
}

const deleteTransaction = async (req, res) => {
  try {
    const _id = req.params.id;
    const exitTrans = await transactionsModel.findById(_id)
    if (!exitTrans) {
      return res.status(404).json({
        message: 'transaction not found'
      })
    }
    const deletedTransaction = await transactionsModel.findByIdAndDelete(_id)
    res.status(200).json({
      status: 200,
      message: "transaction deleted successfully",
      data: deletedTransaction
    })
  } catch (error) {
    res.status(500).json({
      message: "Internal Server Error",
      error: error.message,
    });
  }
}
export { addTransaction, getAllTransaction, updateTransaction, deleteTransaction };
