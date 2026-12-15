
const SYSTEM = `You are KAIRO, a helpful, friendly AI assistant. Explain clearly and step by step when useful. Be age-appropriate for students.`;

export async function onRequestPost({ request, env }) {
  try {
    if (!env.AI) {
      return Response.json({
        error: "AI binding is missing. Check Cloudflare Workers AI binding."
      }, { status: 503 });
    }

    const body = await request.json();
    const message = String(body.message || "").trim();

    if (!message) {
      return Response.json({ error: "Message is empty." }, { status: 400 });
    }

    const result = await env.AI.run(
      "@cf/meta/llama-3.1-8b-instruct",
      {
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: message }
        ],
        max_tokens: 500
      }
    );

    return Response.json({
      reply: result.response || result.output_text || "No reply returned."
    });

  } catch (error) {
    return Response.json({
      error: String(error?.message || error)
    }, { status: 500 });
  }
}
