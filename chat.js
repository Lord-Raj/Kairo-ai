const SYSTEM = `You are KAIRO, a helpful, clear, friendly AI assistant. Adapt your answer to the selected mode: General, Study, Writing, Maths, or Coding. Explain step by step when useful. Be especially clear and age-appropriate for students. Do not claim to browse the live web. If you are unsure, say so.`;

export async function onRequestPost({ request, env }) {
  try {
    if (!env.AI) {
      return Response.json({ error: "AI is not connected yet. In Cloudflare, add a Workers AI binding named AI and redeploy." }, { status: 503 });
    }
    const body = await request.json();
    const message = String(body.message || "").trim();
    if (!message) return Response.json({ error: "Please enter a message." }, { status: 400 });
    if (message.length > 8000) return Response.json({ error: "Message is too long. Please shorten it." }, { status: 400 });

    const mode = ["General", "Study", "Writing", "Maths", "Coding"].includes(body.mode) ? body.mode : "General";
    const prior = Array.isArray(body.history) ? body.history.slice(-10) : [];
    const messages = [
      { role: "system", content: `${SYSTEM}\nCurrent mode: ${mode}.` },
      ...prior.filter(m => m && ["user", "assistant"].includes(m.role) && typeof m.content === "string")
        .map(m => ({ role: m.role, content: m.content.slice(0, 4000) })),
    ];
    if (!messages.length || messages[messages.length - 1].role !== "user" || messages[messages.length - 1].content !== message) {
      messages.push({ role: "user", content: message });
    }

    const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
      messages,
      max_tokens: 900,
      temperature: 0.6
    });
    const reply = result?.response || result?.output_text || "";
    if (!reply) throw new Error("The AI model returned an empty response.");
    return Response.json({ reply });
  } catch (error) {
    return Response.json({ error: error?.message || "Something went wrong. Please try again." }, { status: 500 });
  }
}