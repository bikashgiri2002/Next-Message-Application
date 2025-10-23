import {resend} from '@/lib/resend';
import VerificationEmail from '../../emails/VarificationEmails';
import { ApiResponse } from '@/types/apiResponse';

export const sendVarificationEmail =  async (email : string, username : string, otp : string) : Promise<ApiResponse> => {
    try {
        const response = await resend.emails.send({
            from : "Custom Messaging <onboarding@resend.dev>",
            to : email,
            subject : "Custom Messaging Verification Code",
            react : VerificationEmail({username : username, otp : otp}),
        })         
        return {
            success : true,
            message : "Verification email sent successfully"
        }
    } catch (error) {
        console.log(error);
        return {
            success : false,
            message : "Error sending verification email"
        }
    }
}
