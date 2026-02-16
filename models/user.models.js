const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username:{
        type:String,
        required:true,
        trim: true,
        lowercase:true,
        unique:true,
        minlength :[3,'Username must be at least 3 characters long']
    },
    email:{
        type : String,
        required:true,
        trim: true,
        lowercase:true,
        unique:true,
        minlength:[5,'Email must be at least 5 characters long'],
    },
    password:{
        type:String,
        required:true,
        trim: true,
        minlength:[5,'Password must be at least 5 characters long']
    },
    isAdmin:{
        type: Boolean,
        default: false
    },
    createdAt:{
        type: Date,
        default: Date.now
    }
});

const User = mongoose.model('User',userSchema);

module.exports = User;