import mongoose from "mongoose";
import { ROLES } from "../../common/constants/roles.js";
import bcrypt from "bcryptjs";

const UserSchema = new mongoose.Schema({
     name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 50
        },
         email: {
        type: String,
        trim: true,
        required: [true, "Email is required"],
        unique: true,
        lowercase: true,
    },

    password: {
        type: String,
        required: [true, "Password is required"],
        minlength: 8,
        select: false,
    },

    role: {
        type: String,
        trim: true,
        enum: Object.values(ROLES),
        default: ROLES.USER
    },  

    isVerified: {
        type: Boolean,
        default: false
    },

    verificationToken: {type: String, select: false},
    refreshToken: {type: String, select: false},
    resetPasswordToken: {type: String, select: false},
    resetPasswordExpires: { type: Date, select: false },

}, {timestamps: true})

UserSchema.pre("save", async function(next) {
    if(!this.isModified("password")) return next();

    this.password = await bcrypt.hash(this.password, 12);

    next();
})

UserSchema.methods.comparePassword = async function(password) {
    return bcrypt.compare(password, this.password);
}


export default mongoose.model("User", UserSchema);