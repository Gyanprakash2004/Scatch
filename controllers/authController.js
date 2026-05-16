const userModel = require("../models/user-model")
const bcrypt = require("bcrypt");
const{ generateToken } = require("../utils/generateToken");
const jwt = require("jsonwebtoken");

module.exports.registerUser = async function (req,res){
    try{
        let{email, password, fullname} = req.body;

        let user = await userModel.findOne({email:email});
        if (user) {
            req.flash("error", "You already have an account, please login.");
            return res.redirect("/")
        }

        bcrypt.genSalt(10,function(err,salt){
            bcrypt.hash(password , salt, async function(err,hash){
                if(err) return res.send(err.message);
                else {
                    let user = await userModel.create({
                        email,
                        password : hash,
                        fullname,
                    });

                    let token = generateToken(user);
                    res.cookie("token", token);
                    
                    res.send("user created Sucessfully")

                }
            })
        })
    } catch (err) {
        res.send(err.message)
    }
};

module.exports.loginUser = async function(req,res){
    let{email, password} = req.body;

    let user = await userModel.findOne({email:email})
    if(!user) return res.send("Email or password incorrect");

    bcrypt.compare(password,user.password, function (err,result){
        if(result){
            let token = generateToken(user);
            res.cookie("token",token)
            req.session.userId = user._id;
            res.redirect("/shop")
        }else{
            req.flash("error","Email or password incorrect");
            return res.redirect("/")
        }

    });
};

module.exports.logout = function (req,res) {
    res.cookie("token","");
    res.redirect("/")
}

