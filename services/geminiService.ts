import { GoogleGenAI, Type } from "@google/genai";
import { AppState, Task } from "../types";

const getClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) throw new Error("API_KEY not found in environment");
    return new GoogleGenAI({ apiKey });
};

export const generateStrategicAdvice = async (
    userMessage: string,
    appState: AppState
): Promise<string> => {
    try {
        const ai = getClient();
        
        // Construct context from current app state
        const contextStr = `
        Current User Context:
        - Areas of Focus: ${appState.areas.map(a => a.name).join(', ')}
        - Active Projects: ${appState.projects.map(p => `${p.name} (under ${appState.areas.find(a => a.id === p.areaId)?.name})`).join(', ')}
        - Recent Tasks: ${appState.tasks.slice(0, 10).map(t => t.title).join(', ')}
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `
            You are a productivity expert and strategist for a hustler with multiple hobbies and businesses.
            ${contextStr}
            
            User Query: ${userMessage}
            
            Provide actionable, concise, and motivating advice. If suggesting tasks, format them clearly.
            `,
            config: {
                systemInstruction: "You are Nexus, an AI sophisticated task organizer assistant. Keep responses professional yet encouraging. Use markdown for formatting.",
            }
        });

        return response.text || "I couldn't generate a response at this time.";
    } catch (error) {
        console.error("Gemini Error:", error);
        return "Sorry, I encountered an error connecting to the strategist engine.";
    }
};

export const suggestTasks = async (
    goal: string,
    projectId: string,
    timeframe: 'daily' | 'weekly' | 'monthly'
): Promise<{ title: string }[]> => {
    try {
        const ai = getClient();
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `The user wants to achieve this goal: "${goal}" within a ${timeframe} timeframe for their project. Generate 3-5 specific, actionable tasks.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            title: { type: Type.STRING, description: "A concise task title" }
                        }
                    }
                }
            }
        });

        const text = response.text;
        if (!text) return [];
        return JSON.parse(text);
    } catch (error) {
        console.error("Gemini Task Generation Error:", error);
        return [];
    }
};
