const mongoose = require("mongoose");

const scanSchema = new mongoose.Schema({

cowId:{
type: mongoose.Schema.Types.ObjectId,
required:true
},

side:String,
neck:String,
back:String,
legs:String,
under:String,

lsd_percent:{
type:Number,
default:0
},

severity:{
type:String,
default:"None"
},

daylight:Boolean,
centered:Boolean,
clear:Boolean,

createdAt:{
type:Date,
default:Date.now
}

});

module.exports = mongoose.model("Scan", scanSchema);
