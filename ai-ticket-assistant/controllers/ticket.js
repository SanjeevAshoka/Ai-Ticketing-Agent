import { inngestAssistant } from '../inngest/client.js';
import Ticket from '../models/ticket.js';


export const createTicket = async (req , res) =>{
    try {
        const {title, description}  =req.body;
        if(!title || !description){
            return res.status(400).json({error: "Title and description are required"});
        }
        const newTicket = await Ticket.create({
            title, description, createdBy: req.user._id.toString()
        });
        await inngestAssistant.send({name: "ticket/create", data: {ticketId: newTicket._id.toString(), title, description, createdBy: req.user._id.toString()}});

        res.status(201).json({newTicket, message: "Ticket created successfully"});

    } catch (error) {
        console.log("Error in createTicket:", error);
        res.status(500).json({error: "Ticket creation failed", message: error.message});
    }
}

export const getTickets = async (req, res) => {
    try {
        const user = req.user;
        let tickets = [];
        if(user?.role !== 'user'){
            tickets = await Ticket.find({}).populate('assignedTo', ['_id', 'email'])
                .sort({createdAt: -1});
        }else{
            tickets = await Ticket.find({createdBy: user._id.toString()}).select("title description status createdAt")
                .sort({createdAt: -1});
        }
        return res.status(200).json({tickets, message: "Tickets fetched successfully"});
        
    } catch (error) {
        console.log("Error in getTickets:", error);
        return res.status(500).json({error: "Failed to fetch tickets", message: error.message});
    }
}

export const getTicket = async (req, res) => {
    try {
       const user = req.user;
       let ticket = null;
       if(user?.role !== 'user'){
        ticket = await Ticket.findById(req.params.id).populate('assignedTo', ['_id', 'email']);
       }else{
        ticket = await Ticket.findOne({createdBy: user._id.toString(), _id: req.params.id}).select("title description status createdAt");
       }
       if(!ticket){
        return res.status(404).json({error: "Ticket not found"});
       }
        return res.status(200).json({ticket, message: "Ticket fetched successfully"});
    } catch (error) {
        console.log("Error in getTicket:", error);
        return res.status(500).json({error: "Failed to fetch ticket", message: error.message});
    }
}