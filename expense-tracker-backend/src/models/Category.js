import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Category name is required"],
      trim: true,
    },
    type: {
      type: String,
      enum: ["income", "expense"],
      required: true,
      default: "expense",
    },
    createdBy: {
      type: mongoose.Schema.Types.Mixed, 
      required: true,
    },
  },
  { timestamps: true }
);

categorySchema.index({ name: 1, createdBy: 1 }, { unique: true });

const categoryModel = mongoose.model("Category", categorySchema);
export default categoryModel;
