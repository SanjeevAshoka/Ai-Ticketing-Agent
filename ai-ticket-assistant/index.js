import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import {serve} from 'inngest/express';
import dotenv from 'dotenv';
import userRoutes from './routes/user.js';
import ticketRoutes from './routes/ticket.js';
import { inngestAssistant } from './inngest/client.js';
import { onUserSignUp } from './inngest/functions/on-signup.js';
import { onTicketCreate } from './inngest/functions/on-ticket-create.js';
dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', userRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/inngest', serve({
    client: inngestAssistant,
    functions: [onUserSignUp, onTicketCreate],
}))

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('Connected to MongoDB');
        app.listen(PORT, () => {
            console.log(`Server is running on port http:localhost:${PORT}`);
        });
    })
    .catch(err => {
        console.error('MongoDB connection error:', err);

    });
