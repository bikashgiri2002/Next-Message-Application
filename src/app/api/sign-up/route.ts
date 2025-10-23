import dbConnect from "@/lib/db.connect";
import bcrypt from "bcryptjs";
import UserModel from "@/model/User.model";
import { sendVarificationEmail } from "@/helpers/sendvarificationEmail";

export async function POST(request: Request) {
  try {
    // conect to db
    await dbConnect();

    const { username, email, password } = await request.json();
    const existingUserVerifiedUser = await UserModel.findOne({
      username,
      isVarified: true,
    });

    if (existingUserVerifiedUser) {
      return Response.json(
        {
          success: false,
          message: "Username already exist",
        },
        {
          status: 400,
        }
      );
    }

    // check for email
    const emailExist = await UserModel.findOne({
      email,
    });
    const varificationCode = Math.floor(
      100000 + Math.random() * 900000
    ).toString();

    if (emailExist) {
      if (emailExist.isVerified) {
        return Response.json(
          {
            success: false,
            message: "user already exist with this email",
          },
          {
            status: 400,
          }
        );
      } else {
        const hashedPassword = await bcrypt.hash(password, 10);
        const expiryDate = new Date();
        expiryDate.setMinutes(expiryDate.getMinutes() + 15);
        emailExist.password = hashedPassword;
        emailExist.verifyCodeExpires = expiryDate;
        emailExist.username = username;
        emailExist.varifyCode = varificationCode;
        await emailExist.save();
      }
    } else {
      const hashedPassword = await bcrypt.hash(password, 10);
      const expiryDate = new Date();
      expiryDate.setMinutes(expiryDate.getMinutes() + 15);

      const newUser = new UserModel({
        username,
        email,
        password: hashedPassword,
        varifyCode: varificationCode,
        verifyCodeExpires: expiryDate,
        isVerified: false,
        isAcceptingMessages: true,
        messages: [],
      });
      await newUser.save();
    }

    // send the varification code
    const varificationEmail = await sendVarificationEmail(
      email,
      username,
      varificationCode
    );

    if (!varificationEmail.success) {
      return Response.json(
        {
          success: false,
          message: varificationEmail.message,
        },
        {
          status: 500,
        }
      );
    }

    return Response.json(
      {
        success: true,
        message: "varification code send sucessfully",
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    return Response.json(
      {
        message:
          "Error in Register user : " +
          (error instanceof Error ? error.message : String(error)),
        success: false,
      },
      {
        status: 500,
      }
    );
  }
}
