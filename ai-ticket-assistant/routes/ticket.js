import express from 'express';
import { authMiddleware } from '../middlewares/auth.js';
import { createTicket, getTickets, getTicket } from '../controllers/ticket.js';

const router = express.Router();
router.get("/", authMiddleware, getTickets);
router.get("/:id", authMiddleware, getTicket);
router.post("/", authMiddleware, createTicket);

export default router;