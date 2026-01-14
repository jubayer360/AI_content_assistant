import { GoogleGenAI } from "@google/genai";
import { ModuleType } from "../types";

// Initialize content generation client
// We use the specified model for text and audio tasks.
const MODEL_NAME = 'gemini-3-flash-preview';

// Helper to get specialized AI client
const getAiClient = (apiKey?: string) => {
  if (!apiKey) {
    throw new Error("API Key is required. Please enter it in the top right corner.");
  }
  return new GoogleGenAI({ apiKey });
};

export const transcribeAudio = async (base64Audio: string, mimeType: string, apiKey?: string): Promise<string> => {
  try {
    const ai = getAiClient(apiKey);
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Audio,
            },
          },
          {
            text: "Please provide a verbatim transcription of this audio file. Do not add any commentary, just the transcript. If you Detect Bengali, keep it bengali. If you Detect English, keep it English. If you detect English within Bengali, keep it English. If you Detect other language, keep it in that language. ANd if you detect more than one speaker, generate a speaker tag for each speaker.",
          },
        ],
      },
    });

    return response.text || "No transcription generated.";
  } catch (error) {
    console.error("Transcription error:", error);
    throw new Error("Failed to transcribe audio. Please check your API Key / File type.");
  }
};

export const generateContent = async (
  moduleType: ModuleType,
  transcription: string,
  customInstruction?: string,
  apiKey?: string
): Promise<string> => {
  let systemPersona = "";
  let prompt = "";

  switch (moduleType) {
    case ModuleType.TITLES:
      systemPersona = "You are a World-class YouTube SEO Expert & Clickbait Strategist.";
      prompt = `Based on the following transcript, generate 10 high-CTR, SEO-optimized YouTube video titles.
      
      Transcript:
      ${transcription}`;
      break;
    case ModuleType.THUMBNAILS:
      systemPersona = "You are an Expert Digital Marketer & Psychologist.";
      prompt = `Based on the following transcript, suggest 10 short, punchy thumbnail text overlays (3-6 words max) that trigger curiosity.
      
      Transcript:
      ${transcription}`;
      break;
    case ModuleType.DESCRIPTION:
      systemPersona = "You are a YouTube Algorithm Specialist.";
      prompt = `Based on the following transcript, write 3 variations of a video description. Each must include a hook, a summary, and relevant hashtags. 
      Strengthen the engaging, USP and emotional pull. Make the reader feel understood, curious, or inspired within the first 3 lines. 
      Reorganize this content so it flows logically and keeps attention. Add clear transitions, and natural pacing. Use shorter+moderate sentences, remove fluff, and make every word count. 
      make it shorter and more engaging. but not that much shorter that reduces the quality of the content.

      Plz avoid emdash (—), unnecessary inverted commas, and unnecessary explanations in brackets; I'm not that dumb.
      
      Transcript:
      ${transcription}`;
      break;
    case ModuleType.TAGS:
      systemPersona = "You are a Metadata Specialist.";
      prompt = `Based on the following transcript, output a comma-separated list of high-volume keywords (max 500 chars).
      
      Transcript:
      ${transcription}`;
      break;
    case ModuleType.FACEBOOK:
      systemPersona = "You are a Meta Platform Specialist.";
      prompt = `Based on the following transcript, write 3 engaging Facebook captions optimized for the feed algorithm, focusing on shares and comments. Strengthen the engaging, USP and emotional pull. Make the reader feel understood, curious, or inspired within the first 3 lines. 
      Reorganize this content so it flows logically and keeps attention. Add clear transitions, and natural pacing. Use shorter+moderate sentences, remove fluff, and make every word count. 
      make it shorter and more engaging. but not that much shorter that reduces the quality of the content.

      Plz avoid emdash (—), unnecessary inverted commas, and unnecessary explanations in brackets; I'm not that dumb.
      
      Transcript:
      ${transcription}`;
      break;
    default:
      throw new Error("Invalid module type");
  }

  if (customInstruction) {
    prompt += `\n\nWait, consider this extra instruction also: ${customInstruction}`;
  }

  try {
    const ai = getAiClient(apiKey);
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: systemPersona,
      }
    });

    return response.text || "No content generated.";
  } catch (error) {
    console.error(`Generation error for ${moduleType}:`, error);
    throw new Error(`Failed to generate ${moduleType}. Check API Key.`);
  }
};

export const generateTimestamps = async (content: string, customInstruction?: string, apiKey?: string): Promise<string> => {
  const systemPersona = "your role is to act as an international standard seo expert and a talented marketing specialist who knows youtube very well.";
  let prompt = `Now, analyzing the file:
gimme timestamps for youtube.
MM:SS format only, Create new line everytime in the output.
For example:
00:00 - intro/glimpse/others
00:SS - main video starts 
MM:SS - Continues

And, Please be careful about the timestamp provided in the source. Make sure you you are not miscalculating the timestamps and lose the context of the video and also, important timestamp opportunities are not missed.
If the source file is in Bengali, make the titles of timestamps in Bengali. And if it is needed to add english words in the titles, do it.

Make every word count. Do not add any unnecessary words. And avoid emdash (—), unnecessary inverted commas, and unnecessary explanations in brackets. You have to hook the audience's attention as an expert psychologist, marketer, SEO and YouTube strategist, not to explain it in the titles!

But! if there is no timestamps in the source file, just return "No timestamps found.".

Input Content:
${content}`;

  if (customInstruction) {
    prompt += `\n\nWait, consider this extra instruction also: ${customInstruction}`;
  }

  try {
    const ai = getAiClient(apiKey);
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: systemPersona,
      }
    });

    return response.text || "No timestamps generated.";
  } catch (error) {
    console.error("Timestamp generation error:", error);
    throw new Error("Failed to generate timestamps. Check API Key.");
  }
};
