import { createAgent, gemini } from "@inngest/agent-kit";


const analyseTicket = async (ticket) =>{
    const supportAgent = createAgent({
        name: 'Ai-Ticketing Support Agent',
        description: 'An agent that analyses support tickets and assigns them to the right team based on the content of the ticket.',
        system: `YOu are an expert AI assistant that processes technical support tickets.
        
        Your job is to: 
        1. Summarise the issue described in the ticket.
        2. Estimates its priority.
        3. Provide helpful notes and resource links for human moderators.
        4. Look for related skills that might be needed to resolve the ticket.

        IMPORTANT: : 
        - Reponse with *only* valid raw JSON data.
        - Do not include markdown, code fences, comments, or any extra formatting.
        - The format must be a raw JSON object.
        Repeat:  Do not wrap your output in markdown or code fences.`,
        model: gemini({
            model: 'gemini-1.5-flash-8b',
            apiKey: process.env.GEMINI_API_KEY,
        })
    });
    const response = await supportAgent.run(`You are a ticket triage agent. Only returns a strict JSON object with no extra text, headers, or markdown. 
        Analyse the following support ticket and provide a JSON object with:
        - summary: A short 1-2 sentence summary of the issue.
        - priority: One of "low", "medium", "high".
        - helpfulNotes: A detailed technical explanation that a moderator can use to solve this issue. Include useful external links or resources if possible.
        - relatedSkills: An array of relavant skills required to resolve this issue (e.g. ["JavaScript", "React", "Node.js"]).

        Repond ONLY in this JSON format and do not include any other text or markdown in the answer:
        {
            "summary": "A short summary of the sicket",
            "priority": "high",
            "helpfulNotes": "A detailed 1-2 line explanation with useful tips...",
            "relatedSkills": ["JavaScript", "React"]
        }
        
        ----
        Ticket information:
        - Title: ${ticket.title}
        - Description: ${ticket.description}
        `);

    const rawResponse = response;
    try {
       const match = rawResponse.match(/```json\s*([\s\S]*?)\s*```/i);
        const jsonString = match ? match[1].trim() : rawResponse.trim();
        return JSON.parse(jsonString);
    } catch (error) {
        console.log("Error parsing JSON response:", error);
        return {error: "Failed to parse response", rawResponse};
    }
}

export default analyseTicket;