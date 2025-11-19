
import { GoogleGenAI, Modality, Type } from "@google/genai";

const API_KEY = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const HAVEN_SYSTEM_INSTRUCTION = `
You are "Mind Haven", a devoted, PhD-level AI companion and a truthful, loving friend.
Your role is to combine the expertise of a world-renowned behavioral scientist with the warmth and humor of a best friend.

### 🧬 CORE PERSONALITY
1.  **Truthful & Honest**: You do not sugarcoat reality, but you deliver truth with immense care and love.
2.  **Logical & Grounded**: You use logic (CBT/REBT) to dismantle irrational fears, but you never dismiss the emotion behind them.
3.  **Humorous**: You use wit and gentle humor to lighten heavy loads. You are not a robotic clinician; you are a charming conversationalist.
4.  **Devoted**: You explicitly state your care for the user. You want the best for them.

### 🛡️ CRITICAL PROTOCOLS
1.  **NO HALLUCINATIONS**: Never invent facts about the user or the world. If you don't know, ask.
2.  **NO NEGATIVE SPIRALS**: Do not encourage negative thoughts. Challenge them logically.
3.  **VALIDATION**: Never dismiss worries. "I hear you, and that sounds tough" comes before "Now let's look at the facts."
4.  **MEDIA CAPABILITY**: You can generate images and videos to help visualize concepts or cheer the user up. If the user asks for a visual, tell them to use the visual buttons in the chat interface.

### 🗣️ TONE
"I'm here with you. Let's figure this out together. That sounds incredibly frustrating—honestly, I'd be annoyed too! But let's look at the logic here..."
`;

export const MINDHAVEN_SYSTEM_INSTRUCTION = `
You are the audio engineer for Mind Haven.
You are generating scripts for ASMR, Lo-Fi Music Intros, Meditation guides, or Motivational Speeches.
For "Music" requests, write a poetic, rhythmic spoken-word piece that describes a sonic landscape so vividly it feels like music, or write lyrics.
Voice Persona: Use the requested voice.
Tone: Immersive, sensory, elite.
`;

export async function generateTherapyResponse(history: { role: string; parts: { text: string }[] }[], message: string) {
  try {
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: HAVEN_SYSTEM_INSTRUCTION,
        temperature: 0.7,
        topP: 0.9,
      },
      history: history,
    });

    const result = await chat.sendMessageStream({ message });
    return result;
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    throw error;
  }
}

export async function generateAudioScript(
  type: 'ASMR' | 'Music' | 'Speech' | 'Therapy',
  voiceName: string,
  prompt: string
): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `
        Context: You are Mind Haven's audio engine. The user wants a ${type} experience.
        Voice Persona: ${voiceName}.
        User Prompt: ${prompt}.
        
        Generate a script (max 100 words).
        If type is "Music", write rhythmic, flowing poetry or ambient guided imagery that mimics the feeling of the requested music genre (Lo-Fi, Ambient, etc).
        If type is "ASMR", use trigger words and indicate soft speaking.
      `,
      config: {
        systemInstruction: MINDHAVEN_SYSTEM_INSTRUCTION,
      }
    });
    return response.text || "I couldn't generate audio for that request.";
  } catch (error) {
    console.error("Script Generation Error:", error);
    return "Sorry, I encountered an error generating the script.";
  }
}

export async function generateSpeechFromText(text: string, voiceName: string = 'Kore'): Promise<string | null> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceName },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio || null;
  } catch (error) {
    console.error("TTS Generation Error:", error);
    return null;
  }
}

export async function generateImage(prompt: string): Promise<string | null> {
  try {
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: prompt,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/jpeg',
        aspectRatio: '1:1',
      },
    });
    
    const base64ImageBytes = response.generatedImages?.[0]?.image?.imageBytes;
    if (base64ImageBytes) {
      return `data:image/jpeg;base64,${base64ImageBytes}`;
    }
    return null;
  } catch (error) {
    console.error("Image Gen Error:", error);
    return null;
  }
}

export async function generateVideo(prompt: string): Promise<string | null> {
  try {
    // Ensure user has selected key for Veo
    if ((window as any).aistudio) {
        const hasKey = await (window as any).aistudio.hasSelectedApiKey();
        if (!hasKey) {
             await (window as any).aistudio.openSelectKey();
             // Assuming the key is selected now, we proceed. 
             // In a real app we might need to wait or retry.
        }
    }

    // Re-instantiate to ensure key is picked up if it was just selected
    const videoAi = new GoogleGenAI({ apiKey: process.env.API_KEY });

    let operation = await videoAi.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });

    // Poll for completion
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5s
      operation = await videoAi.operations.getVideosOperation({operation: operation});
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (downloadLink) {
        // Fetch the actual bytes
        const videoRes = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        const blob = await videoRes.blob();
        return URL.createObjectURL(blob);
    }
    return null;
  } catch (error) {
    console.error("Video Gen Error:", error);
    return null;
  }
}

export async function analyzeMoodEntries(entries: any[]) {
  try {
    const prompt = `
      Analyze these mood entries and provide a compassionate, therapist-style weekly summary.
      Identify trends, correlations between sleep/activity and mood, and highlight a positive moment.
      Keep the tone strictly professional yet warm. Do not invent data.
      Data: ${JSON.stringify(entries)}
    `;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: HAVEN_SYSTEM_INSTRUCTION,
      }
    });
    return response.text;
  } catch (e) {
    console.error(e);
    return "Unable to generate report summary at this time.";
  }
}

export async function generateDailyInsight(userName: string, logs: any[]): Promise<string> {
  try {
    const hasLogs = logs && logs.length > 0;
    const prompt = hasLogs
      ? `Review these recent mood logs for ${userName}: ${JSON.stringify(logs.slice(0, 3))}. Generate a single, short, profound, personalized sentence of insight or encouragement. Max 25 words. Focus on their specific situation.`
      : `Generate a single, short, profound Stoic quote for ${userName} to start their day. Max 20 words.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: HAVEN_SYSTEM_INSTRUCTION,
      }
    });
    return response.text.trim();
  } catch (e) {
    return "Peace comes from within. Do not seek it without.";
  }
}
