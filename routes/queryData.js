const mongoose=require('mongoose');

let queryData=mongoose.Schema(
    {
        productName:String,
        desiredPrice:Number,
        desiredQuantity:Number,
        desiredQuality:{
            type: String, 
        required: true,
        enum: ['High', 'Medium', 'Low']
        },
        buyerId:String
    }
);

module.exports=mongoose.model('query',queryData);
