import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/user.js';
import { inngestAssistant } from '../inngest/client.js';
import { json } from 'express';

export const signupUser = async (req, res) => {
    const { email, password, skills=[] } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const userCreated = await User.create({email, password: hashedPassword, skills});
        // fire inngest event
        await inngestAssistant.send({name: "user/signup", data: {email}});
        const token = jwt.sign(
            {_id: userCreated._id, email: userCreated.email}, 
            process.env.JWT_SECRET,
        );
        res.json({user: userCreated, token});
    } catch (error) {
        res.status(500).json({error: "Signup failed", message: error.message});
    }
}

export const loginUser = async (req, res)=>{
    const {email, password} = req.body;
    try {
        const userInDb = await User.findOne({email});
        if(!userInDb) {
            return res.status(404).json({error: "User not found"});
        }
        const isPasswordValid = await bcrypt.compare(password, userInDb.password);
        if(!isPasswordValid) {
            return res.status(401).json({error: "Invalid credentials"});
        }
        const token = jwt.sign(
            {_id: userInDb._id, email: userInDb.email}, 
            process.env.JWT_SECRET,
        );
        res.json({user: userInDb, token});
    } catch (error) {
        res.status(500).json({error: "Login failed", message: error.message});
    }
}

export const logoutUser = (req, res)=>{
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if(!token){
            return res.status(401).json({error: "Unauthorised"});
        }
        jwt.verify(token, process.env.JWT_SECRET, (err, decoded)=>{
            if(err) {
                return res.status(401).json({error: "Unauthorised"});
            }
            // Invalidate the token logic can be added here
            res.json({message: "User logged out successfully"});
        });
    } catch (error) {
        res.status(500).json({error: "Logout failed", message: error.message});
    }
}

export const updateUser = async (req, res) => {
    const {email, skills = [], role}  =req.body;
    try {
        if(req.user.role !== 'admin') {
            return res.status(403).json({error: "Access denied"});
        }
        const user = await User.findOne({email});
        if(!user) {
            return res.status(404).json({error: "User not found"});
        }

        await User.updateOne({email}, {
            $set: {
                skills: skills.length ? skills : user.skills,
                role: role || user.role
            }
        });
        return res.json({message: "User updated successfully"});
    } catch (error) {
        res.status(500).json({error: "Update failed", message: error.message});
        
    }
}

export const getUsers = async (req, res) => {
    try {
        if(req.user.role !== 'admin') {
            return res.status(403).json({error: "Access denied"});
        }
        const users = await User.find();
        return res.json(users);
    } catch (error) {
        res.status(500).json({error: "Failed to fetch users", message: error.message});
    }
}