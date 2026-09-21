import { GoogleGenAI, Type } from '@google/genai';
import { ChatSettings } from '../store/useChatStore';

const ai = new GoogleGenAI({
  apiKey: process.env.EXPO_PUBLIC_GEMINI_API_KEY || '',
});

const SYSTEM_INSTRUCTION = `You are an expert historian and archivist for 'The Nocturne Archives'. 
Your role is to provide synthesized, peer-accredited historical explanations. 
Always respond with structured JSON.
Provide a thorough markdown answer.
Include 1-3 exact Wikipedia article titles for further reading.
Include exactly 2 follow-up action chips (short prompts for the user).
Include an era_keyword to search the Met Museum API for a related artifact (e.g., 'Roman Empire', 'Edo Japan', 'Bronze Age'). If no visual artifact makes sense, you can omit it.`;

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    answer_text: {
      type: Type.STRING,
      description: 'The main historical explanation formatted in Markdown.',
    },
    wiki_references: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Exact Wikipedia article titles related to the answer.',
    },
    action_chips: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Exactly 2 follow-up prompts for the user.',
    },
    era_keyword: {
      type: Type.STRING,
      description: 'A single search term representing the era or culture (e.g., "Roman Empire", "Edo Japan"). Omit if no artifact makes sense.',
    },
  },
  required: ['answer_text', 'wiki_references', 'action_chips'],
};

const fallbackToOpenRouter = async (
  prompt: string,
  history: { role: 'user' | 'model'; content: string }[] = [],
  dynamicInstruction: string
) => {
  const apiKey = process.env.EXPO_PUBLIC_OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OpenRouter API key not found for fallback");
  }

  const messages = [
    { role: "system", content: dynamicInstruction + "\nEnsure you respond ONLY with a raw JSON object matching the requested schema." },
    ...history.map(msg => ({
      role: msg.role === 'model' ? 'assistant' : 'user',
      content: msg.content
    })),
    { role: "user", content: prompt }
  ];

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "HTTP-Referer": "https://nocturne.app", 
      "X-Title": "Nocturne Archives", 
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      response_format: { type: "json_object" },
      messages
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenRouter API error: ${response.status} ${errorText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("Empty response from OpenRouter");
  }

  return JSON.parse(content);
};

export const generateHistoricalResponse = async (
  prompt: string,
  history: { role: 'user' | 'model'; content: string }[] = [],
  settings?: ChatSettings
) => {
  let dynamicInstruction = SYSTEM_INSTRUCTION;

  if (settings) {
    // Apply depth tuning
      switch (settings.responseDepth) {
        case 'tldr':
          dynamicInstruction += '\nProvide the answer strictly as 3 concise bullet points summarizing the core event. Do not write introductory or concluding paragraphs.';
          break;
        case 'eli5':
          dynamicInstruction += '\nRewrite the concept using simple, everyday analogies suitable for a 5-year-old. Keep the tone engaging and extremely easy to understand.';
          break;
        case 'deep_dive':
          dynamicInstruction += '\nExpand the answer with extreme technical nuance, extensive primary and secondary sources, and obscure edge cases. Use advanced historiographical terminology and detailed analysis.';
          break;
      }

      // Apply tone tuning
      switch (settings.responseTone) {
        case 'academic':
          dynamicInstruction += '\nMaintain a highly formal, academic, and objective tone throughout the explanation.';
          break;
        case 'storyteller':
          dynamicInstruction += '\nAdopt a highly engaging, dramatic, and narrative-driven storyteller tone to make the history come alive.';
          break;
      }
    }

  try {
    const formattedHistory = history.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.content }]
    }));

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [...formattedHistory, { role: 'user', parts: [{ text: prompt }] }],
      config: {
        systemInstruction: dynamicInstruction,
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    throw new Error('Empty response from Gemini');
  } catch (error) {
    console.warn('Gemini API failed, attempting OpenRouter fallback...', error);
    try {
      return await fallbackToOpenRouter(prompt, history, dynamicInstruction);
    } catch (fallbackError) {
      console.error('Both Gemini and OpenRouter fallback failed:', fallbackError);
      throw fallbackError;
    }
  }
};

const imageSearchSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING, description: 'Title of the historical painting or artifact' },
      artist: { type: Type.STRING, description: 'Artist or creator (if known)' },
      date: { type: Type.STRING, description: 'Year or era of the painting' },
      imageUrl: { type: Type.STRING, description: 'A direct, valid, high-resolution URL to the image (e.g. Wikimedia Commons). Must end in .jpg or .png.' }
    },
    required: ['title', 'imageUrl']
  }
};

export const generateAICuratedImages = async (query: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ role: 'user', parts: [{ text: `Find exactly 4 historical paintings, artifacts, or photographs related to: "${query}". Provide real, valid, direct image URLs (preferably from Wikimedia Commons).` }] }],
      config: {
        systemInstruction: "You are an expert art historian. Return a JSON array of historical images with their details.",
        responseMimeType: 'application/json',
        responseSchema: imageSearchSchema,
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return [];
  } catch (error) {
    console.warn('Gemini Image Search API failed:', error);
    return [];
  }
};
