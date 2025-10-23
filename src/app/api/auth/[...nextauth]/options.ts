import { NextAuthOptions } from "next-auth";
import CredentialsProvider  from "next-auth/providers/credentials";
import dbConnect from "@/lib/db.connect";
import bcrypt from "bcryptjs";
import UserModel from "@/model/User.model";


export const authOptions : NextAuthOptions = {
    providers : [
        CredentialsProvider({
            id : "credentials",
            name: "Credentials",
            credentials: {
                username: { label: "Username", type: "text", placeholder: "jsmith" },
                password: { label: "Password", type: "password" }
              },
              async authorize(credentials, req) : Promise<any> {
                await dbConnect();
                try {
                    const user = await UserModel.findOne({
                        $or : [
                            {email : credentials.identifier},
                            {username : credentials.identifier}
                        ]
                    })
                    if(!user) {
                        throw new Error('No user found with this email')
                    }

                    if(!user.isVerified) {
                        throw new Error('User is not varified')
                    }

                   const isPassword =  await bcrypt.compare(credentials?.password, user.password);

                    if(isPassword) {
                       return user 
                    }else {
                        throw new Error("Incorrect password");
                    }
                } catch (error) {
                    throw new Error(error);
                }
              }
        })
    ]
}
