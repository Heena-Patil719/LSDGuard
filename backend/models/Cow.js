const mongoose = require("mongoose");

const cowSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  ownerName: {
    type: String,
    required: true,
  },
  cowName: {
    type: String,
    required: true,
  },
  gender: {
    type: String,
    required: true,
  },
  milkProduction: {
    type: Number,
  },
  dateOfBirth: {
    type: Date,
    required: true,
  },
  ageYears: {
    type: Number,
  },
  ageMonths: {
    type: Number,
  },
 vaccinationsDone: {
  type: Number,
  required: true,
  min: 0   // 👈 prevents negative values
},

vaccinationsPending: {
  type: Number,
  required: true,
  min: 0   // 👈 prevents negative values
},

  photo: {
    type: String, // store image path
  },
  healthReport: {
    type: String, // store file path
  },
}, { timestamps: true });

module.exports = mongoose.model("Cow", cowSchema);

