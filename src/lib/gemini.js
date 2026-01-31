import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini
// NOTE: Make sure to add VITE_GEMINI_API_KEY to your .env file
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

export const generateMagicContent = async (prompt, onChunk = null) => {
    if (!API_KEY) {
        throw new Error("Gemini API Key is missing. Please check your .env file.");
    }

    try {
        const result = await model.generateContentStream(prompt);
        let fullText = '';

        for await (const chunk of result.stream) {
            const chunkText = chunk.text();
            fullText += chunkText;
            if (onChunk) onChunk(chunkText, fullText);
        }

        return fullText;
    } catch (error) {
        console.error("Gemini Error:", error);
        throw error;
    }
};

export const generateSimpleContent = async (prompt) => {
    if (!API_KEY) {
        throw new Error("Gemini API Key is missing. Please check your .env file.");
    }

    try {
        const result = await model.generateContent(prompt);
        return result.response.text();
    } catch (error) {
        console.error("Gemini Error:", error);
        throw error;
    }
};
