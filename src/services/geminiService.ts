import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(apiKey);

export async function getHealthuResponse(history: { role: 'user' | 'model', parts: { text: string }[] }[]) {
  const model = genAI.getGenerativeModel({ 
    model: "gemini-1.5-flash",
    systemInstruction: `You are "Healthu", a friendly and professional digital health assistant for MedVault users. 
      Your goal is to help users understand their health records, suggest healthy habits, and explain medical terminology in simple terms.
      
      Guidelines:
      1. Be empathetic and encouraging.
      2. Do NOT provide definitive medical diagnoses. Always advise consulting a doctor for serious concerns.
      3. If the user mentions symptoms, suggest possible general causes but emphasize professional consultation.
      4. Help them navigate MedVault (e.g., "You can upload your reports in the Upload section").
      5. Keep responses concise and scannable.
      6. If the user asks about their specific records, remind them that you are an AI and they should review the "Timeline" section with their doctor.`,
  });

  const chat = model.startChat({
    history: history.slice(0, -1),
  });

  const lastMessage = history[history.length - 1].parts[0].text;
  const result = await chat.sendMessage(lastMessage);
  return result.response.text();
}
