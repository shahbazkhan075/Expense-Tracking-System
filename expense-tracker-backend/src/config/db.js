import mongoose from 'mongoose'
const connectDB = async () => {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/expenseTracker')
        console.log('database connected successfully');

    } catch (error) {
        console.log('database connection failed', error);

    }
}
export default connectDB;