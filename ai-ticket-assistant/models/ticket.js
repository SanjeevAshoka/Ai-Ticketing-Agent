import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    status: { type: String, default: 'open'},
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    priority: String,
    deadline: Date,
    createdAt: { type: Date, default: Date.now },
    relatedSkills: { type: [String], default: [] },
    helpfulNotes: String,
});
export default mongoose.model('Ticket', ticketSchema);