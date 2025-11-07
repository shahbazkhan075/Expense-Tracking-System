import mongoose from "mongoose";
const userSchema=new mongoose.Schema({
    name:{
        type:String,
        require:true
    },
    email:{
        type:String,
        require:true,
        unique:true
    },
    password:{
        type:String,
        require:true,
    },
    role:{
        type:String,
        enum:['user','admin'],
        default:'user'
    },
    status:{
        type:String,
        enum:['active','inactive'],
        default:'inactive'
    }
},
{timestamps:true}
)

const userModel=mongoose.model('users',userSchema)

export default userModel;