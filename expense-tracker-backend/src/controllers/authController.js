import bcrypt from "bcrypt";
import userModel from "../models/User.js";
const home = (req, res) => {
  res.write("home");
  res.end();
};

// Register User
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({
        status: 400,
        message: "All fields are required",
      });
    }
    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        status: 409,
        message: "Email already exists",
      });
    }
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    const newUser = await userModel.create({
      name,
      email,
      password: hashedPassword,
      role
    });
    res.status(201).json({
      status: 201,
      message: "User registered successfully",
      data: newUser,
    });
  } catch (error) {
    res.status(500).json({
      status: 500,
      error: error.message,
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        status: 400,
        message: "Email and password are required",
      });
    }

    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(404).json({
        status: 404,
        message: "User not found",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        status: 401,
        message: "Incorrect password",
      });
    }

    const userData = {
      _id: user._id,
      name: user.name,
      password:user.password,
      email: user.email,
      role: user.role,
      status: user.status,
    };

    res.status(200).json({
      status: 200,
      message: "Login successful",
      data: userData, //  clean user info
    });
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: error.message,
    });
  }
};


const updateInfo=async (req,res)=>{
  try {
  const _id=req.params.id;
  const {name,email,password}=req.body;

  const existingUser=await userModel.findById(_id)
  if(!existingUser){
    return res.status(404).json({
      status:404,
      message:'user not found'
    })
  }
  let hashedPassword=existingUser.password
  if(password && password.trim()!==' '){
    const saltRounds=10;
    hashedPassword= await bcrypt.hash(password,saltRounds)
  }
  const updatedInfo=await userModel.findByIdAndUpdate(
    _id,
    {name,email,password:hashedPassword},
    {new:true}
  )
  res.status(200).json({
    status:200,
    message:"user info profile updatation successfully",
    data:updatedInfo
  })
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: error.message,
    })
  }
}




export { registerUser, loginUser,updateInfo, home };
