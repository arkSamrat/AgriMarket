var express = require('express');
var router = express.Router();
const userInfoModel=require('./farmerpersonalInfo');
const bcrypt=require('bcrypt');
// const multer=require('multer');
const upload=require('./userInfoMulter');
const jwt=require('jsonwebtoken');
const cookieParser=require('cookie-parser');
//const bodyParser=require('body-parser');
// const {token}=require('morgan');
const product=require('./productData');
const productImage=require('./productMulter');
const query=require('./queryData');
const session=require('express-session');
const buyerInfoModel = require('./buyerpersonalInfo');
const mongoose=require('mongoose');
require("dotenv").config();

router.use(cookieParser());
router.use(express.urlencoded({extended:true}));
router.use(session(
  {
    resave:false,
    secret:'noone',
    saveUninitialized:true
  }
));


let t =process.env.MONGO_URI;
console.log(t);

mongoose.connect(process.env.MONGO_URI)
.then(() => {
    console.log("MongoDB Atlas Connected Successfully!");
})
.catch((err) => {
    console.error("MongoDB Connection Error:", err);
});




const isBuyer = async (req,res,next)=>
{
        let user = req.user;
        let email=user.email;

        let isFarmer = await userInfoModel.findOne({email});
        let isBuyer = await buyerInfoModel.findOne({email});

        if(isFarmer ==null && isBuyer!=null)
        {
          return  next();
        }
        else
        {
          return  res.status(200).send("Is not a Buyer");
        }
}

const isFarmer = async (req,res,next)=>
{
        let user = req.user;
        let email=user.email;

        let isFarmer = await userInfoModel.findOne({email});
        let isBuyer = await buyerInfoModel.findOne({email});

        if(isFarmer !=null && isBuyer == null)
        {
            next();
        }
        else
        {
            res.status(200).send("Is not a Farmer");
        }
}


router.get('/', function(req, res, next) {
  res.render('01landingPage');
});

router.get('/farmer_register',(req,res)=>
{
  res.render('02register');
})
router.get('/buyer_register',(req,res)=>
{
  res.render('002buyer_registration');
})

router.post('/farmer_register',upload.single('profilePic'),async (req,res)=>
{
   let {username,email,password,contactInfo,name}=req.body;
   let file=req.file;
   //console.log(file);
    //console.log(username);
    //console.log(profilePic);
    //let profilePic=files[0];;

    try{

    let user=await userInfoModel.findOne({email});
    if(user)
    {
      return res.send("User Already Exists");
    }
    let salt=await bcrypt.genSalt(10);
    let hashPassword=await bcrypt.hash(password,salt);
    //console.log(hashPassword);
    let newUser=await userInfoModel.create({
      username,
      email,
      password:hashPassword,
      contactInfo,
      name,
      profilePic:file.filename
    });
    //console.log(newUser);
    //newUser.save();
    let token=jwt.sign({email},"radheradhe");
    res.cookie("token",token).redirect('/everyone');
  }catch(e)
  {
    console.log(e);
    res.send("Error in registration");
  }
});

router.post('/buyer_register',upload.single('profilePic'),async (req,res)=>
{
   let {username,email,password,contactInfo,name}=req.body;
   let file=req.file;
   //console.log(file);
    //console.log(username);
    //console.log(profilePic);
    //let profilePic=files[0];;

    try{

    let user_buyer=await buyerInfoModel.findOne({email});
    let user_farmer = await userInfoModel.findOne({email});
    if(user_farmer || user_buyer)
    {
      return res.send("User Already Exists");
    }
    let salt=await bcrypt.genSalt(10);
    let hashPassword=await bcrypt.hash(password,salt);
    //console.log(hashPassword);
    let newUser=await buyerInfoModel.create({
      username,
      email,
      password:hashPassword,
      contactInfo,
      name,
      profilePic:file.filename
    });
    //console.log(newUser);
    //newUser.save();
    let token=jwt.sign({email},"radheradhe");
    res.cookie("token",token).redirect('/everyone');
  }catch(e)
  {
    console.log(e);
    res.send("Error in registration");
  }
});


router.get('/login',(req,res)=>
{
  res.render('03login');
})


//Login Route
router.post('/login',async (req,res)=>
{
  let {email,password}=req.body;
  //console.log(username);
  //console.log(userInfoModel.name);
  try{
    if(email==="" || password==="")
      {
        return res.status(400).send("<h1>Fill first </h1>");
      }
      let farmer=await userInfoModel.findOne({email});
      let buyer =await buyerInfoModel.findOne({email});

      // console.log(farmer,buyer);

        if(farmer==null && buyer==null)
        {
          return res.status(404).send("User Not Found");
        }
        let user;
        if(farmer==null)
        {
          user = buyer;
        }
        else
        {
          user=farmer;
        }
        let result = await bcrypt.compare(req.body.password,user.password);
        
       if(result==true)
       {
        req.user=user;
        console.log(user);
        let mail=user.email;
        let token=jwt.sign({email:user.email},"radheradhe");
        
        req.session.user=user;
     //   res.cookie()
        res.cookie("token",token).redirect('/everyone');
       }
       else
       {
        res.send("Password is wrong");
       }

  }
  catch(err)
  {
    res.status(500).send(err);
  }
  //  user.com
});

//iSLoggedIn
const isLoggedIn = async (req, res, next) => {
  let cookie = req.cookies.token;

  if (!cookie) {
    return res.render('03login', { error: "Please login first" });
  }

  try {
    let decoded = jwt.verify(cookie, "radheradhe");

    let farmer = await userInfoModel.findOne({ email: decoded.email });
    let buyer = await buyerInfoModel.findOne({ email: decoded.email });

    if (farmer) {
      req.user = farmer;
      return next();
    }

    if (buyer) {
      req.user = buyer;
      return next();
    }

    return res.render('03login', { error: "User not found. Please login." });

  } catch (err) {   
    console.log("JWT error:", err.message);
    return res.render('03login', { error: "Invalid token. Please login." }); 
  }
};


//homepage
router.get('/homepage',isLoggedIn,async (req,res)=>
{
  try
  {
    // let products=await product.find();
    // let queries=await querydata.find();
   // console.log(productData);
    res.redirect('/everyone');
  }
  catch(e)
  {
    res.send("Error in this message");
  }
  
});

router.get('/product',isLoggedIn,(req,res)=>
{
    res.render('05product');
});

router.post('/submitProduct',productImage.single('image'), isLoggedIn , isFarmer ,async (req,res)=>
{
  let {name,price,quantity,quality,id}=req.body;
  
  //console.log(name);
  try
  {
    let productimage=req.file;
    let productData = await product.create(
      {
        name,
        price,
        quantity,
        quality,
        image:productimage.filename,
        farmerId:req.user.email
      }
    );
   res.redirect('/everyone');
  }catch(e)
  {
    res.send("Error in submitting Product")
  }

});

router.get('/query',isLoggedIn,async (req,res)=>
{
  try{

    let username=req.user.email;

    let user1=await userInfoModel.findOne({email:username});
    let user2=await buyerInfoModel.findOne({email:username});
    let olduser=null;
    if(user1==null)
    {
      olduser=user2;
    }
    else
    {
      olduser=user1;
    }
    if(!olduser)
    {
      return res.send("No user Found");
    }

    res.render('06query',{olduser});
  }
    catch(e)
    {
      res.status(500).send("Error");
    }
});
router.post('/newQuery',isLoggedIn, isBuyer ,async (req,res)=>
{
  try{
    let {productName,desiredPrice,desiredQuantity,desiredQuality}=req.body;
    let querydata=await query.create(
      {
        productName,
        desiredPrice,
        desiredQuantity,
        desiredQuality,
        buyerId:req.user.email
      });
   // console.log(querydata);
    res.redirect('/everyone');
  }
  catch(e)
  {
    res.send("Error in making Requiremets")
  }
});

//Landing Page
router.get('/everyone',isLoggedIn,async (req,res)=>
{
  let email=req.user.email;
  try{

    let farmer=await userInfoModel.findOne({email});
    let buyer = await buyerInfoModel.findOne({email});
    let user;
    if(farmer==null)
    {
      user=buyer;
    }
    else
    {
      user=farmer;
    }
    //console.log(user);

    let products=await product.find();
   // console.log(products[0]);

    let queries=await query.find();
   // console.log(queries[0]);

    res.render('04homepage',{user,products,queries,error:null});
  }
  catch(e)
  {
    res.send("Nothing to show");
  }
});

router.get('/logout',(req,res)=>
{
    if(req.cookies.token)
    {
      res.clearCookie('token').render('01landingPage');
    }
});

router.get('/connection',(req,res)=>
{
  res.render('connection');
});

router.get('/buy',isLoggedIn,isBuyer,async (req,res)=>
{
    try{
      let data = await product.find();
      res.render('buying',{products:data});
    }
    catch(err)
    {
        res.status(400).send("Backend Error ",err);
    }

    
})

router.get('/product/:id',async (req,res)=>
{
    try
    {
      let p_data = await product.findById(req.params.id);
      let farmer_id = await p_data.farmerId;
      
      let farmer= await userInfoModel.findOne({email:farmer_id});
      
      res.render('productdetails',{product:p_data,farmer});

    }
    catch(err)
    {
      res.status(400).send("Try After sometime " + err);
    }
    
})

router.get('/query/:id',async (req,res)=>
{
    try{
     let q=await query.findById(req.params.id);

     let buyer = await buyerInfoModel.findOne({email:q.buyerId});
      
      res.render('queryDetails',{query:q,buyer});
    }
    catch(err)
    {
      res.send("Backend err " + err);
    }

})

module.exports = router;
