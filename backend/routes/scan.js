const express = require("express");
const router = express.Router();
const multer = require("multer");
const Scan = require("../models/Scan");

const storage = multer.diskStorage({
destination: function(req,file,cb){
cb(null,"uploads/");
},
filename:function(req,file,cb){
cb(null,Date.now()+"-"+file.originalname);
}
});

const upload = multer({ storage });

router.post(
"/upload",
upload.fields([
{ name:"side", maxCount:1 },
{ name:"neck", maxCount:1 },
{ name:"back", maxCount:1 },
{ name:"legs", maxCount:1 },
{ name:"under", maxCount:1 }
]),
async(req,res)=>{

try{

console.log("FILES:",req.files);
console.log("BODY:",req.body);

const scan = new Scan({

cowId:req.body.cowId,

side:req.files?.side?.[0]?.filename || null,
neck:req.files?.neck?.[0]?.filename || null,
back:req.files?.back?.[0]?.filename || null,
legs:req.files?.legs?.[0]?.filename || null,
under:req.files?.under?.[0]?.filename || null,

lsd_percent:Number(req.body.lsd_percent || 0),
severity:req.body.severity || "None",

daylight:req.body.daylight,
centered:req.body.centered,
clear:req.body.clear

});

await scan.save();

res.json({
success:true,
message:"Scan saved successfully",
scan
});

}catch(err){

console.log(err);
res.status(500).json({message:"Upload failed"});

}

});

router.get("/cow/:cowId", async (req, res) => {

  try {

    console.log("Fetching scans for cow:", req.params.cowId);

    const scans = await Scan.find({
      cowId: req.params.cowId   // ✅ FIXED HERE
    }).sort({ createdAt: -1 });

    console.log("Scans found:", scans.length);

    res.json(scans);

  } catch (err) {

    console.error("SCAN FETCH ERROR:", err);
    res.status(500).json({ message: "Failed to fetch scans" });

  }

});

module.exports = router;
