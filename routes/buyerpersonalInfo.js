const mongoose=require('mongoose');

let userInfo=mongoose.Schema(
    {
        username:String,
        email:String,
        password:String,
        contactInfo:String,
        name:String,
        profilePic:
        {
            type:String,
            default:'/public/images/avtar.jpg'
        }
    }
)

let buyerInfoModel=mongoose.model('buyerModel',userInfo);

module.exports=buyerInfoModel;