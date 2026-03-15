const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    mobile: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    location: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["Farmer", "Vet"],
      required: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
    },

    // 🔐 ADD THESE FOR OTP
    otp: {
      type: String,
    },

    otpExpiry: {
      type: Date,
    },
    profileImage:{
      type:String,
      default:null
    }

  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);
