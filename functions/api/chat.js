
const SYSTEM = `You are KAIRO, a helpful, friendly AI assistant. Adapt to General, Study, Writing, Maths, or Coding mode. Explain clearly and step by step when useful. Be age-appropriate for students. Do not claim to browse the live web.`;

export async function onRequestPost({ request, env }) {
  try {
    if (!env.AI) {
      return Response.json(
        { error: "Workers AI binding named AI is not configured." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const message = String(body.message || "").trim();

    if (!message) {
      return Response.json({ error: "Please enter a message." }, { status: 400 });
    }

    const modes = ["General", "Study", "Writing", "Maths", "Coding"];
    const mode = modes.includes(body.mode) ? body.mode : "General";

    const history = Array.isArray(body.history)
      ? body.history.slice(-10)
      : [];

    const messages = [
      { role: "system", content: `${SYSTEM}\nCurrent mode: ${mode}.` },
      ...history
        .filter(m =>
          m &&
          ["user", "assistant"].includes(m.role) &&
          typeof m.content === "string"
        )
        .map(m => ({
          role: m.role,
          content: m.content.slice(0, 4000)
        }))
    ];

    if (
      messages[messages.length - 1]?.role !== "user" ||
      messages[messages.length - 1]?.content !== message
    ) {
      messages.push({ role: "user", content: message });
    }

    const result = await env.AI.run(
      "@cf/meta/llama-3.1-8b-instruct",
      {
        messages,
        max_tokens: 900,
        temperature: 0.6
      }
    );

    const reply = result?.response || result?.output_text;

    if (typeof reply !== "string" || !reply.trim()) {
      throw new Error("The AI model returned an empty response.");
    }

    return Response.json({ reply });

  } catch (error) {
    return Response.json(
      { error: error.message || "KAIRO encountered an error." },
      { status: 500 }
    );
  }
}
