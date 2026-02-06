const multer=require('multer');
const path=require('path');

const storage=multer.diskStorage({
    destination:(req,file,cb)=>{
       // const uploadPath = path.join(__dirname, 'public/images/uploads');
        cb(null,'D:/AgriMarket/public/images/productUpload');
    },
    filename:(req,file,cb)=>
    {
        const uniqueSuffix=Date.now()+"-"+Math.round(Math.random()*1E9)
        cb(null,uniqueSuffix+path.extname(file.originalname));
    }

});

const productUpload=multer({storage:storage});
module.exports=productUpload;