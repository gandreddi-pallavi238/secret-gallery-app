require("dotenv").config();

const express = require("express");
const session = require("express-session");
const path = require("path");
const multer = require("multer");
const fs = require("fs");

const app = express();


// ======================================
// MIDDLEWARE
// ======================================

app.use(express.urlencoded({ extended:true }));

app.use(express.json());

app.use(express.static("public"));


// ======================================
// SESSION
// ======================================

app.use(

session({

secret:process.env.SESSION_SECRET,

resave:false,

saveUninitialized:false

})

);


// ======================================
// ALLOWED EMAILS
// ======================================

const allowedEmails = [

"gandreedipallavi@gmail.com",

"batchalamanohar18@gmail.com"

];


// ======================================
// CREATE FOLDERS
// ======================================

if(!fs.existsSync("public")){

fs.mkdirSync("public");

}

if(!fs.existsSync("public/uploads")){

fs.mkdirSync("public/uploads");

}

if(!fs.existsSync("data.json")){

fs.writeFileSync("data.json","[]");

}


// ======================================
// MULTER
// ======================================

const storage = multer.diskStorage({

destination:function(req,file,cb){

cb(null,"public/uploads");

},

filename:function(req,file,cb){

cb(

null,

Date.now() +

path.extname(file.originalname)

);

}

});


const upload = multer({

storage:storage,

limits:{

fileSize:50 * 1024 * 1024

}

});


// ======================================
// LOGIN PAGE
// ======================================

app.get("/",(req,res)=>{

res.sendFile(

path.join(__dirname,"login.html")

);

});


// ======================================
// LOGIN
// ======================================

app.post("/login",(req,res)=>{

const { email,password } = req.body;


if(!allowedEmails.includes(email)){

return res.send("Access Denied ❌");

}


if(password !== process.env.SECRET_PASSWORD){

return res.send("Wrong Password ❌");

}


req.session.user = email;

res.redirect("/gallery");

});


// ======================================
// AUTH
// ======================================

function authMiddleware(req,res,next){

if(!req.session.user){

return res.redirect("/");

}

next();

}


// ======================================
// GALLERY PAGE
// ======================================

app.get(

"/gallery",

authMiddleware,

(req,res)=>{

res.sendFile(

path.join(__dirname,"gallery.html")

);

});


// ======================================
// UPLOAD PAGE
// ======================================

app.get(

"/upload",

authMiddleware,

(req,res)=>{

res.sendFile(

path.join(__dirname,"upload.html")

);

});


// ======================================
// FILE UPLOAD
// ======================================

app.post(

"/upload",

authMiddleware,

upload.single("photo"),

(req,res)=>{

if(!req.file){

return res.send("Upload Failed ❌");

}


// LOAD OLD DATA

const oldData = JSON.parse(

fs.readFileSync("data.json")

);


// NEW ITEM

const newItem = {

file:req.file.filename,

user:req.session.user,

note:req.body.note || "",

date:new Date().toLocaleString()

};


// SAVE

oldData.push(newItem);

fs.writeFileSync(

"data.json",

JSON.stringify(oldData,null,2)

);


res.redirect("/gallery");

});


// ======================================
// GET PHOTOS
// ======================================

app.get("/photos",(req,res)=>{

const data = JSON.parse(

fs.readFileSync("data.json")

);

res.json(data);

});


// ======================================
// LOGOUT
// ======================================

app.get("/logout",(req,res)=>{

req.session.destroy(()=>{

res.redirect("/");

});

});


// ======================================
// START SERVER
// ======================================

app.listen(process.env.PORT,()=>{

console.log(

`Server Running:
http://localhost:${process.env.PORT}`

);

});