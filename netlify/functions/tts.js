export async function handler(event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey) {
    return { statusCode: 500, body: JSON.stringify({ error: "Missing SARVAM_API_KEY" }) };
  }

  try {
    const body = JSON.parse(event.body || "{}");
    const text = String(body.text || "").trim().slice(0, 500);
    const langCode = String(body.lang || "en-IN");
    const pace = Math.max(0.75, Math.min(1.25, Number(body.pace) || 0.92));

    if (!text) {
      return { statusCode: 400, body: JSON.stringify({ error: "Empty text" }) };
    }

    const res = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": apiKey
      },
      body: JSON.stringify({
        inputs: [text],
        target_language_code: langCode,
        speaker: "shubh", // Natural Indian male voice (Sarvam AI)
        pace,
        model: "bulbul:v3"
      })
    });

    if (!res.ok) {
      const errText = await res.text();
      return { statusCode: res.status, body: JSON.stringify({ error: errText }) };
    }

    const data = await res.json();
    const audioBase64 = data?.audios?.[0];
    if (!audioBase64) {
      return { statusCode: 502, body: JSON.stringify({ error: "No audio returned" }) };
    }

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ audioBase64 })
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: String(err) }) };
  }
}
