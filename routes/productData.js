const mongoose=require('mongoose');


let productData=mongoose.Schema({
    name:String,
    price:String,
    quantity:String,
    quality:String,
    image:String,
    farmerId:String
});

module.exports=mongoose.model('product',productData);