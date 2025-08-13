import { NonRetriableError } from 'inngest';
import User from '../../models/user.js';
import { inngestAssistant } from '../client.js';
import { sendEmail } from '../../utils/mailer.js';
export const onUserSignUp = inngestAssistant.createFunction(
    {id: "on-user-signup", retries: 2},
    {event: "user/signup"},
    async ({event, step })=>{
        try {
            const {email} = event.data;
            const user = await step.run("get-user-email", async()=>{
               const userObj = await User.findOne({email});
               if(!userObj){
                throw new NonRetriableError("User doesn't exist in the database");
               }
               return userObj;
            });
            await step.run("send-welcome-email", async()=>{
                const subject = "Welcome to Inngest AI Ticket Assistant";
                const message = `Hello ${user.email},\n\nThank you for signing up for the Inngest AI Ticket Assistant. We are excited to have you on board!`;
                await sendEmail(user.email, subject, message);
            });
            return {status: "success"};
        } catch (error) {
        console.log("Error in onUserSignUp function:", error); 
        return {status: "error", message: error.message};
        }
    }
);
