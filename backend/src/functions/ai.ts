// AI functions: wellness call generation & check-in analysis
import { APIGatewayProxyHandler } from "aws-lambda";
import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";
import { success, error } from "../utils/responses";

const bedrock = new BedrockRuntimeClient({ region: "us-west-2" });
const MODEL_ID = process.env.BEDROCK_MODEL_ID || "anthropic.claude-3-haiku-20240307-v1:0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type,Authorization",
  "Access-Control-Allow-Methods": "OPTIONS,POST",
};

function extractTextFromResponse(responseBody: any): string {
  try {
    const parsed = typeof responseBody === "string" ? JSON.parse(responseBody) : responseBody;
    if (parsed.content?.[0]?.text) return parsed.content[0].text;
    if (parsed.Completions?.[0]?.text) return parsed.Completions[0].text;
    return JSON.stringify(parsed);
  } catch {
    return responseBody.toString();
  }
}

// Generate wellness call script via Bedrock
export const wellnessCall: APIGatewayProxyHandler = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const { vulnerableUserName, context } = body;

    const prompt = `You are WinterWarden, a caring AI companion checking on elderly/vulnerable people during winter emergencies.
Generate a brief, warm phone call script (max 30 seconds spoken) for ${vulnerableUserName || "the resident"}.
Context: ${context || "routine winter wellness check"}.
Tone: Gentle, respectful, concerned but not alarming. Ask how they're feeling, if they have heat/food/meds, if they need anything.
End with: "Press 1 if you're okay, press 2 if you need help, or stay on the line for a volunteer to call you."
Return ONLY the script text.`;

    const command = new InvokeModelCommand({
      modelId: MODEL_ID,
      contentType: "application/json",
      accept: "application/json",
      body: JSON.stringify({
        anthropic_version: "bedrock-2023-05-31",
        max_tokens: 300,
        temperature: 0.7,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    const result = await bedrock.send(command);
    const script = extractTextFromResponse(result.body);

    return success({ script, model: MODEL_ID });
  } catch (err: any) {
    return error(err.message || "Bedrock call failed", 500);
  }
};

// Analyze check-in response for risk
export const analyzeCheckin: APIGatewayProxyHandler = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const { response } = body;

    const prompt = `Analyze this wellness check-in response for risk level: "${response}"
Return ONLY a JSON object: {"riskLevel": "low|medium|high", "summary": "brief summary", "actionNeeded": "none|followup|urgent"}.
Risk indicators: mentions of cold, no heat, no food, illness, confusion, no response, "I'm fine" but tone suggests otherwise.`;

    const command = new InvokeModelCommand({
      modelId: MODEL_ID,
      contentType: "application/json",
      accept: "application/json",
      body: JSON.stringify({
        anthropic_version: "bedrock-2023-05-31",
        max_tokens: 200,
        temperature: 0.3,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    const result = await bedrock.send(command);
    const text = extractTextFromResponse(result.body);
    let analysis: any = {};
    try {
      analysis = JSON.parse(text);
    } catch {
      analysis = { riskLevel: "low", summary: text, actionNeeded: "none" };
    }

    return success(analysis);
  } catch (err: any) {
    return error(err.message || "Analysis failed", 500);
  }
};