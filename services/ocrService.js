import dotenv from "dotenv";
dotenv.config();
import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Helper to clean GPT output
function cleanJSON(raw) {
  return raw.replace(/```(json)?/g, "").trim();
}

// For image input
export async function extractFromImage(buffer) {
  const base64 = buffer.toString("base64");

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are an appointment extraction AI.
Always output in pure JSON format:
{
  "status": "ok",
  "appointment": {
    "department": "<department name>",
    "date": "YYYY-MM-DD",
    "time": "HH:mm",
    "tz": "Asia/Kolkata"
  }
}
- Fill missing fields with null.
- Department normalized (Dentistry, Cardiology, etc.).
- Do NOT include markdown fences.`,
      },
      {
        role: "user",
        content: [
          { type: "text", text: "Extract appointment details from this image." },
          { type: "image_url", image_url: { url: `data:image/png;base64,${base64}` } },
        ],
      },
    ],
    max_tokens: 200,
  });

  return cleanJSON(response.choices[0].message.content.trim());
}

// For text input
export async function extractFromText(text) {
  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are an appointment extraction AI.
Always output in pure JSON format:
{
  "status": "ok",
  "appointment": {
    "department": "<department name>",
    "date": "YYYY-MM-DD",
    "time": "HH:mm",
    "tz": "Asia/Kolkata"
  }
}
- Fill missing fields with null.
- Normalize department names (Dentistry, Cardiology, Physiotherapy, Surgeon, etc.).
- Do NOT include markdown fences.`,
      },
      {
        role: "user",
        content: `Extract appointment details from this text:\n"${text}"`,
      },
    ],
    max_tokens: 200,
  });

  return cleanJSON(response.choices[0].message.content.trim());
}
