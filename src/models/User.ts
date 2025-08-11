import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  dob: { type: Date, required: true }, // Store DOB instead of age
  age: { type: Number }, // Optional, updated by cron job
  phone: { type: Number, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["client", "admin"], default: "client" },
});

export default mongoose.model("User", UserSchema);
