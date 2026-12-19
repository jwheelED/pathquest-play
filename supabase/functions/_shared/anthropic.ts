// Shared AI adapter — proxies callers to OpenRouter (Gemini).
// Kept under the original filename / export name (`callClaude`) so existing
// call sites continue to work without edits. Despite the legacy name, this
// routes to Google Gemini via OpenRouter.

import { GEMINI_FLASH, DEFAULT_REASONING_EFFORT, type ReasoningEffort } from "./models.ts";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const DEFAULT_MODEL = GEMINI_FLASH;

interface OpenAIMessage {
  role: "system" | "user" | "assistant";
  content: unknown;
}

interface OpenAITool {
  type: "function";
  function: {
    name: string;
    description?: string;
    parameters: unknown;
  };
}

interface OpenAIRequest {
  model?: string;
  messages: OpenAIMessage[];
  temperature?: number;
  max_tokens?: number;
  tools?: OpenAITool[];
  tool_choice?: unknown;
  response_format?: unknown;
  reasoning_effort?: ReasoningEffort;
}

/**
 * Accepts an OpenAI-style body and returns an OpenAI-shaped Response.
 * Routes to Google Gemini via OpenRouter.
 *
 * If a caller passes `model: "claude-..."` (legacy), we override it with the
 * default Gemini model. Callers may pass any model string supported by
 * OpenRouter and it will be honored.
 */
export async function callClaude(body: OpenAIRequest): Promise<Response> {
  const OPENROUTER_API_KEY = Deno.env.get("OPENROUTER_API_KEY");
  if (!OPENROUTER_API_KEY) {
    return new Response(
      JSON.stringify({ error: { message: "OPENROUTER_API_KEY is not configured" } }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  const requestedModel = body.model;
  const model =
    requestedModel && !requestedModel.startsWith("claude")
      ? requestedModel
      : DEFAULT_MODEL;

  const hasTools = body.tools && body.tools.length > 0;
  const shimToolCall = false;

  let toolFnName: string | undefined;
  const messages = [...body.messages] as unknown as Record<string, unknown>[];

  if (shimToolCall) {
    const tool = body.tools![0];
    toolFnName = tool.function.name;
    const schema = JSON.stringify(tool.function.parameters);
    const jsonInstruction = `\nRespond with ONLY a JSON object (no markdown, no code fences) matching this schema:\n${schema}`;
    const sysIdx = messages.findIndex((m) => m.role === "system");
    if (sysIdx >= 0) {
      messages[sysIdx] = { ...messages[sysIdx], content: (messages[sysIdx].content as string) + jsonInstruction };
    } else {
      messages.unshift({ role: "system", content: jsonInstruction.trim() });
    }
  }

  const gatewayBody: Record<string, unknown> = {
    model,
    messages,
  };
  if (typeof body.temperature === "number") gatewayBody.temperature = body.temperature;
  if (model === GEMINI_FLASH) {
    gatewayBody.reasoning = { effort: body.reasoning_effort ?? DEFAULT_REASONING_EFFORT };
  } else if (typeof body.max_tokens === "number") {
    gatewayBody.max_tokens = body.max_tokens;
  }

  if (shimToolCall) {
    gatewayBody.response_format = { type: "json_object" };
  } else {
    if (hasTools) gatewayBody.tools = body.tools;
    if (body.tool_choice !== undefined) gatewayBody.tool_choice = body.tool_choice;
    if (body.response_format !== undefined) gatewayBody.response_format = body.response_format;
  }

  const upstream = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://edvana.dev",
      "X-Title": "Edvana",
    },
    body: JSON.stringify(gatewayBody),
  });

  if (!upstream.ok) {
    const errText = await upstream.text();
    console.error("OpenRouter error:", upstream.status, errText);
    const status =
      upstream.status === 429 ? 429 :
      upstream.status === 402 ? 402 :
      upstream.status === 401 || upstream.status === 403 ? 402 :
      upstream.status;
    return new Response(
      JSON.stringify({ error: { message: errText, status: upstream.status } }),
      { status, headers: { "Content-Type": "application/json" } }
    );
  }

  const data = await upstream.json();

  if (shimToolCall && data.choices?.[0]?.message?.content && toolFnName) {
    const raw = data.choices[0].message.content as string;
    const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
    data.choices[0].message.tool_calls = [
      {
        id: `shim_${Date.now()}`,
        type: "function",
        function: { name: toolFnName, arguments: cleaned },
      },
    ];
  }

  return new Response(JSON.stringify(data), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}
