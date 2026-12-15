const $ = (s) => document.querySelector(s);
const messages = $("#messages"), promptBox = $("#prompt"), sendBtn = $("#sendBtn");
let mode = "General";
let history = [];
const saved = localStorage.getItem("kairo-history");
if (saved) { try { history = JSON.parse(saved); history.forEach(m => addMessage(m.role, m.content)); if(history.length) $("#welcome").hidden = true; } catch {} }

function addMessage(role, content, error=false) {
  const row = document.createElement("div");
  row.className = `message ${role === "user" ? "user" : "assistant"}`;
  const avatar = document.createElement("div"); avatar.className="avatar"; avatar.textContent=role==="user"?"Y":"K";
  const bubble = document.createElement("div"); bubble.className="bubble"+(error?" error":""); bubble.textContent=content;
  row.append(avatar,bubble); messages.append(row); row.scrollIntoView({behavior:"smooth",block:"end"});
  return bubble;
}
function save(){ localStorage.setItem("kairo-history", JSON.stringify(history.slice(-30))); }
function reset(){ history=[]; messages.innerHTML=""; $("#welcome").hidden=false; save(); }
$("#newChat").addEventListener("click",reset);
$("#clearChat").addEventListener("click",reset);
document.querySelectorAll(".mode").forEach(btn=>btn.addEventListener("click",()=>{
  mode=btn.dataset.mode; document.querySelectorAll(".mode").forEach(b=>b.classList.toggle("active",b===btn));
  $("#modeLabel").textContent=mode+" mode"; $("#sidebar").classList.remove("open");
}));
$("#menuBtn").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
document.querySelectorAll(".suggestion").forEach(btn=>btn.addEventListener("click",()=>{promptBox.value=btn.dataset.prompt;send();}));
promptBox.addEventListener("input",()=>{promptBox.style.height="auto";promptBox.style.height=Math.min(promptBox.scrollHeight,150)+"px";});
promptBox.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}});
sendBtn.addEventListener("click",send);


async function send() {
  const text = promptBox.value.trim();
  if (!text || sendBtn.disabled) return;

  $("#welcome").hidden = true;
  promptBox.value = "";
  promptBox.style.height = "auto";

  addMessage("user", text);
  history.push({ role: "user", content: text });
  save();

  sendBtn.disabled = true;
  const waiting = addMessage("assistant", "KAIRO is thinking…");

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: text,
        mode,
        history: history.slice(-12)
      })
    });

    const raw = await res.text();
    let data;

    try {
      data = JSON.parse(raw);
    } catch {
      throw new Error(
        "Server response: " + (raw || "EMPTY RESPONSE") +
        " | HTTP status: " + res.status
      );
    }

    if (!res.ok) {
      throw new Error(data.error || "HTTP error: " + res.status);
    }

    waiting.textContent = data.reply || "No reply received.";
    history.push({ role: "assistant", content: waiting.textContent });
    save();

  } catch (err) {
    waiting.textContent = err.message;
    waiting.classList.add("error");
  } finally {
    sendBtn.disabled = false;
    promptBox.focus();
  }
}
