 const adminauth=(req,res,next)=>{
    console.log("admin auth is gettig check");
     const token="xyz";
    const isadminauth=token==="xyz";
    if(!isadminauth)
    {
        res.status(401).send("unauthorized");
    }
    else{
        next();
    }

};


const userauth=(req,res,next)=>{
    console.log("user auth is gettig check");
     const token="xyzsdsf";
    const isadminauth=token==="xyz";
    if(!isadminauth)
    {
        res.status(401).send("unauthorized");
    }
    else{
        next();
    }
    

};

module.exports={
    adminauth,
    userauth
}