// Bedrock utilities for WinterWarden
import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";

const bedrock = new BedrockRuntimeClient({ region: "us-west-2" });
export const MODEL_ID = process.env.BEDROCK_MODEL_ID || "anthropic.claude-3-haiku-20240307-v1:0";

export interface BedrockMessage {
  role: "user" | "assistant";
  content: string;
}

export async function invokeBedrock(messages: BedrockMessage[], options?: { maxTokens?: number; temperature?: number }) {
  const command = new InvokeModelCommand({
    modelId: MODEL_ID,
    contentType: "application/json",
    accept: "application/json",
    body: JSON.stringify({
      anthropic_version: "bedrock-2023-05-31",
      max_tokens: options?.maxTokens || 500,
      temperature: options?.temperature || 0.5,
      messages,
    }),
  });

  const result = await bedrock.send(command);
  return result.body;
}

export function extractText(responseBody: any): string {
  try {
    const parsed = typeof responseBody === "string" ? JSON.parse(responseBody) : responseBody;
    return parsed.content?.[0]?.text || JSON.stringify(parsed);
  } catch {
    return responseBody.toString();
  }
}

// Pre-built prompts
export const PROMPTS = {
  wellnessCall: (name: string, context?: string) => `You are WinterWarden, a caring AI companion checking on elderly/vulnerable people during winter emergencies.
Generate a brief, warm phone call script (max 30 seconds spoken) for ${name}.
Context: ${context || "routine winter wellness check"}.
Tone: Gentle, respectful, concerned but not alarming. Ask how they're feeling, if they have heat/food/meds, if they need anything.
End with: "Press 1 if you're okay, press 2 if you need help, or stay on the line for a volunteer to call you."
Return ONLY the script text.`,

  analyzeCheckin: (response: string) => `Analyze this wellness check-in response for risk level: "${response}"
Return ONLY a JSON object: {"riskLevel": "low|medium|high", "summary": "brief summary", "actionNeeded": "none|followup|urgent"}.
Risk indicators: mentions of cold, no heat, no food, illness, confusion, no response, "I'm fine" but tone suggests otherwise.`,

  matchVolunteers: (vulnerable: any, volunteers: any[]) => `Match the best volunteer for this vulnerable person during winter:
Vulnerable: ${JSON.stringify(vulnerable)}
Volunteers: ${JSON.stringify(volunteers)}
Consider: proximity, availability, skills, language.
Return JSON: {"bestMatch": "volunteerId", "reason": "why this match", "backup": "volunteerId"}`,
};