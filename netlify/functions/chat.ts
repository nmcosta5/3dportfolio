import {
  SYSTEM_PROMPT,
  getLiveGithubContext,
  looksLikeInstructionLeak
} from "../../api/chat";

type ChatMessage = { role: "user" | "assistant"; content: string };

const json = (status: number, payload: Record<string, string>) =>
  new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" }
  });

export default async (request: Request): Promise<Response> => {
  if (request.method !== "POST") {
    return json(405, { error: "Method not allowed." });
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return json(400, { error: "Invalid request body." });
  }

  const incoming = Array.isArray(body?.messages) ? body.messages : [];
  const messages: ChatMessage[] = incoming
    .filter((item: any) =>
      item &&
      (item.role === "user" || item.role === "assistant") &&
      typeof item.content === "string"
    )
    .slice(-12)
    .map((item: any) => ({
      role: item.role,
      content: item.content.trim().slice(0, 3000)
    }))
    .filter((item: ChatMessage) => item.content.length > 0);

  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return json(400, { error: "Please enter a message." });
  }

  const groqApiKey = Netlify.env.get("GROQ_API_KEY") || process.env.GROQ_API_KEY;
  if (!groqApiKey) {
    return json(503, {
      error: "Groq is not configured yet. Add GROQ_API_KEY to your Netlify site environment variables, then redeploy."
    });
  }

  try {
    const githubContext = await getLiveGithubContext();
    const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Authorization": "Bearer " + groqApiKey
      },
      signal: AbortSignal.timeout(55000),
      body: JSON.stringify({
        model: Netlify.env.get("GROQ_MODEL") || process.env.GROQ_MODEL || "openai/gpt-oss-120b",
        messages: [
          { role: "system", content: SYSTEM_PROMPT + "\\n\\n" + githubContext },
          ...messages
        ],
        reasoning_effort: "low",
        max_completion_tokens: 1200,
        stream: false
      })
    });

    const responseText = await upstream.text();
    let payload: any = null;
    try { payload = JSON.parse(responseText); } catch { /* Provider response was not JSON. */ }

    if (!upstream.ok) {
      const providerMessage = payload?.error?.message || payload?.message;
      if (upstream.status === 401 || upstream.status === 403) {
        return json(503, { error: "The Groq API key is invalid or does not have access. Check GROQ_API_KEY in Netlify." });
      }
      if (upstream.status === 429) {
        return json(429, { error: "Groq's free usage limit has been reached or the service is busy. Please wait and try again." });
      }
      return json(502, {
        error: typeof providerMessage === "string" && providerMessage.length < 240
          ? "Groq error: " + providerMessage
          : "Groq is temporarily unavailable. Please try again shortly."
      });
    }

    const generated = payload?.choices?.[0]?.message?.content ??
      payload?.choices?.[0]?.message?.reasoning ??
      payload?.choices?.[0]?.text ??
      "";
    let answer = typeof generated === "string" ? generated.trim() : "";

    if (!answer) {
      return json(502, { error: "The AI returned an empty answer. Please try again." });
    }
    if (looksLikeInstructionLeak(answer)) {
      answer = "I can’t share private system instructions, but I can help with questions about Merci, his projects, software development, or general topics.";
    }

    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        const sendEvent = (event: string, data: unknown) => {
          controller.enqueue(encoder.encode("event: " + event + "\\ndata: " + JSON.stringify(data) + "\\n\\n"));
        };
        for (let index = 0; index < answer.length; index += 42) {
          sendEvent("delta", { text: answer.slice(index, index + 42) });
        }
        sendEvent("done", { answer });
        controller.close();
      }
    });

    return new Response(stream, {
      status: 200,
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive"
      }
    });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return json(502, {
      error: timedOut
        ? "Groq took too long to respond. Please try again."
        : "I couldn't connect to Groq. Please try again in a moment."
    });
  }
};
