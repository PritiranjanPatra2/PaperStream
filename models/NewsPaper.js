import mongoose from "mongoose";

const newspaperSchema = new mongoose.Schema({
  title: { type: String, required: true },
  date: { type: Date, required: true },
  category: { type: String, default: "General" },
  fileUrl: { type: String, required: true },
  publicId: { type: String, required: true },
  resourceType: { type: String, required: true }, 
}, { timestamps: true });

export default mongoose.model("NewsPaper", newspaperSchema);
