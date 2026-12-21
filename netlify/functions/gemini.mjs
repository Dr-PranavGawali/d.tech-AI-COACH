export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "Missing GEMINI_API_KEY" }, { status: 500 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { contents, system_instruction, generationConfig } = body;
  if (!Array.isArray(contents) || contents.length === 0) {
    return Response.json({ error: "Missing contents" }, { status: 400 });
  }

  const safeConfig = generationConfig?.maxOutputTokens
    ? { maxOutputTokens: generationConfig.maxOutputTokens }
    : undefined;

  const payload = {
    contents,
    ...(system_instruction ? { system_instruction } : {}),
    ...(safeConfig ? { generationConfig: safeConfig } : {})
  };

  try {
    const res = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify(payload)
      }
    );

    const data = await res.json();
    return Response.json(data, { status: res.status });
  } catch {
    return Response.json({ error: "Upstream Gemini request failed" }, { status: 502 });
  }
};

export const config = { path: "/api/gemini" };
