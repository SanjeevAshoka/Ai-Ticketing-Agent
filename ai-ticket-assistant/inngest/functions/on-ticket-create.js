import Ticket from '../../models/ticket.js';
import User from '../../models/user.js';
import analyseTicket from '../../utils/agent.js';
import { inngestAssistant } from '../client.js';
import { NonRetriableError } from 'inngest';

export const onTicketCreate = inngestAssistant.createFunction(
    { id: "on-ticket-create", retries: 2 },
    { event: "ticket/create" },
    async ({event, step})=>{
        const { ticketId} = event.data;
        try {
            const ticket = await step.run("get-ticket", async()=>{
                const ticketObj = await Ticket.findById(ticketId);
                if(!ticketObj) {
                    throw new NonRetriableError("Ticket not found");
                }
                return ticketObj;
            });
            
            await step.run("update ticket status", async()=>{
                await Ticket.updateOne({_id: ticket._id}, {status: 'TODO'});
            });
            const airesponse = await analyseTicket(ticket);

            const relatedSkills =  await step.run("update ticket with AI analysis", async()=>{
                let skills = [];
                if(!airesponse?.error) {
                    await Ticket.updateOne({_id: ticket._id}, {helpfulNotes: airesponse?.helpfulNotes,
                        priority: !["low", "medium", "high"].includes(airesponse?.priority) ? "medium" : airesponse?.priority,
                        helpfulNotes: airesponse?.helpfulNotes,
                        status: 'IN_PROGRESS',
                        relatedSkills: airesponse?.relatedSkills,
                    });
                    skills = airesponse?.relatedSkills || [];
                    return skills;
                }
            });

            const moderator = await step.run("assign-moderator", async()=>{
                let user = await User.findOne({role: 'moderator',
                    skills:{
                        $in: relatedSkills.map(skill => new RegExp(`^${skill}$`, 'i'))
                    }
                });
                if(!user) {
                    user = await User.findOne({role: 'admin'});
                    await Ticket.findByIdAndUpdate(ticket._id, 
                        {assignedTo: user?._id || null});
                }
                return user;
            });

            await step.run("send email notification", async()=>{
                if(moderator){
                    const finalTicket = await Ticket.findById(ticket._id);
                    await sendEmail(moderator.email, "New Ticket Assigned",
                        `A new ticket has been assigned to you:\n\nTitle: ${finalTicket.title}\nDescription: ${ticket.description}\nPriority: ${finalTicket?.priority}\nRelated Skills: ${finalTicket?.relatedSkills.join(', ')}\nHelpful Notes: ${finalTicket?.helpfulNotes}`);
                }
            });
            return {status: "success"}
        } catch (error) {
            console.error("Error in onTicketCreate function:", error);
            return {status: "error", message: error.message};
        }
    }
);

