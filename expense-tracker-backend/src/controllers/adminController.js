import userModel from "../models/User.js";
const getAllRegisterUsers = async (req, res) => {
  try {
    const allUsers = await userModel.find();

    res.status(200).json({
      status: 200,
      count: allUsers.length,
      data: allUsers,
    });
  } catch (error) {
    console.error("Error fetching users:", error.message);

    res.status(500).json({
      status: 500,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

const changeUserStatus=async(req,res)=>{
  try {
    const _id=req.params.id;
    const{status}=req.body;
    const exitUser=await userModel.findById(_id)
    if(!exitUser){
      return res.status(404).json({
        status:404,
        message:'user not found'
      })
    }
    const updatedStatus=await userModel.findByIdAndUpdate(
      _id,
      {status},{new:true}
    )
    res.status(200).json({
      status:200,
      message:'status updated successfully',
      data:updatedStatus
    })
  } catch (error) {
    res.status(500).json({
      status:500,
      message:error.message,

    })
  }
}
export {getAllRegisterUsers,changeUserStatus}