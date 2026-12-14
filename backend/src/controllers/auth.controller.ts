import { Request, Response } from 'express';
import { User } from '../models/User';
import { hashPassword } from '../utils/password.util';
import { comparePassword } from '../utils/password.util';
import jwt from 'jsonwebtoken';
import dotenv from "dotenv";
import { UniqueConstraintError } from 'sequelize';

dotenv.config();

const jwtSecret = String(process.env.JWT_SECRET);
const refreshSecret = String(process.env.REFRESH_SECRET);

export class AuthController {
    public async registerUser(req: Request, res: Response) {
        try {
            const { name, email, password, repeatPassword, role, profile_Picture, bio} = req.body;

            //its necessary to check if the email is already register
            const emailExist = await User.findOne({where: {email}});

            if(emailExist){
                return res.status(409).json({ message: "email is already registered" });
            }
            
            //then we checkout the password match
            if (password !== repeatPassword) {
                return res.status(400).json({ message: "passwords does not match" })
            }

            //is necessary encrypt the password  with "/utils/hasPassword"
            const hash = await hashPassword(password);

            //its optional to send an activation code (email)

            //we implement the token and tokenRefresh (but the implementation in frontend will be in process)


            //finally we save the user in the DB
            const user = new User();

            user.name = name;
            user.email = email;
            user.password = hash;
            user.role = role;
            user.profile_Picture = profile_Picture;
            user.bio = bio;

            await user.save();

            res.status(201).json({ message: "user created"});
        } catch (error) {
            //to handle race conditions if two or more users try to register the same email (unique DB stop it)
            if(error instanceof UniqueConstraintError){
                return res.status(409).json({ message: "email is already registered" });
            }
            //or is an internal server error
            res.status(500).json({ message: "internal server error" });
            console.log("Error: ", error);
        }
    }

    public async loginUser(req: Request, res: Response) {
        try {
            const { email, password } = req.body;

            const user = await User.findOne({ where: { email } });

            //we need to change this part because of the hash
            if (!user || !await comparePassword(password,user.password)) {
                return res.status(401).json({ message: "invalid credentials" });
            }

            //we check if the account is inactive
            if (!user.active) {
                return res.status(403).json({ message: 'account is inactive' });
            }

            //when the user log correctly, we create the token and refresh token
            const token = jwt.sign({user:user.id, name: user.name}, jwtSecret, {expiresIn: '1h'});
            const refreshToken = jwt.sign({user:user.id, agent: req.headers["user-agent"]}, refreshSecret, {expiresIn: '72h'});

            //then we save the refresh token in the DB
            user.refreshToken = refreshToken;
            await user.save();

            res.status(202).json({ message: "login successful", token, refreshToken});
        } catch (error) {
            console.log("Error: ", error);
            res.status(500).json({ message: "internal server error" });
        }
    }
}