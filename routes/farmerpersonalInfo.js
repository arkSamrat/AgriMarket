const mongoose=require('mongoose');
// mongoose.connect('mongodb://localhost:27017/AgriMarket');

let userInfo=mongoose.Schema(
    {
        username:String,
        email:String,
        password:String,
        contactInfo:String,
        name:String,
        profilePic:{
            type:String,
            default:'/public/images/avtar.jpg'
        }
    }
)

let userInfoModel=mongoose.model('myModel',userInfo);

module.exports=userInfoModel;