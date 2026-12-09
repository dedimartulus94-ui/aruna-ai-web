import { GoogleGenAI } from "@google/genai";
import "./style.css";

const root = document.querySelector("#app");
const KEY_NAME = "aruna_gemini_key";
const HISTORY_NAME = "aruna_chat_history";
let messages = JSON.parse(localStorage.getItem(HISTORY_NAME) || "[]");
let busy = false;

root.innerHTML = `
<div class="layout">
  <aside class="sidebar" id="sidebar">
    <div class="brand"><div class="brand-icon">✦</div><div><b>ARUNA AI</b><small>Personal assistant</small></div></div>
    <button class="new-chat" id="newChat">＋ Percakapan baru</button>
    <div class="side-label">MENU</div>
    <button class="side-item active" id="chatNav">▤　AI Chat</button>
    <button class="side-item" id="promptNav">✧　Prompt Generator</button>
    <button class="side-item" id="settingsNav">⚙　Pengaturan API</button>
    <div class="side-bottom"><span class="dot"></span> Model Gemini <small>Perlu API key</small></div>
  </aside>
  <main class="main">
    <header><button class="mobile-menu" id="menuBtn">☰</button><div><b id="pageTitle">AI Chat</b><small>Asisten AI pribadi</small></div><button class="clear" id="clearChat">Hapus chat</button></header>
    <section class="content" id="content">
      <div class="welcome" id="welcome"><div class="spark">✦</div><h1>Ada yang bisa saya bantu?</h1><p>Tanyakan apa saja, buat kode, analisis ide, atau susun prompt kreatif.</p>
      <div class="suggestions">
        <button data-prompt="Buatkan website modern untuk bisnis saya">✧ Buat website</button>
        <button data-prompt="Jelaskan konsep JavaScript untuk pemula">⌘ Belajar coding</button>
        <button data-prompt="Buat prompt text-to-video sinematik berdurasi 10 detik">▣ Prompt video</button>
        <button data-prompt="Bantu saya menyusun rencana proyek">◎ Rencana proyek</button>
      </div></div>
      <div class="messages" id="messages"></div>
    </section>
    <form class="composer" id="composer">
      <textarea id="input" rows="1" placeholder="Ketik pesan untuk ARUNA AI..." required></textarea>
      <div class="composer-bottom"><span>Gemini • Periksa hasil penting sebelum digunakan</span><button id="send" type="submit">Kirim ↑</button></div>
    </form>
  </main>
</div>
<div class="modal hidden" id="settingsModal"><div class="modal-card"><button class="x" id="closeSettings">×</button><h2>Pengaturan API Gemini</h2><p>Masukkan API key Google AI Studio milikmu. Untuk demo lokal, key disimpan di browser ini.</p><label>Gemini API Key</label><input id="apiKey" type="password" placeholder="Tempel API key di sini" autocomplete="off"><div class="modal-actions"><a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">Dapatkan API key ↗</a><button id="saveKey">Simpan API</button></div><p class="warning">Jangan bagikan API key atau unggah file .env ke repositori publik. Untuk website publik, gunakan backend/proxy agar key tidak terekspos.</p></div></div>
`;
const $ = (s) => document.querySelector(s);
const messagesEl = $("#messages");
const welcome = $("#welcome");
const keyInput = $("#apiKey");
keyInput.value = localStorage.getItem(KEY_NAME) || "";

function saveHistory(){ localStorage.setItem(HISTORY_NAME, JSON.stringify(messages)); }
function escapeHtml(s){ return s.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function render(){
  welcome.classList.toggle("hidden", messages.length > 0);
  messagesEl.innerHTML = messages.map(m => `<article class="message ${m.role}"><div class="avatar">${m.role==="user"?"K":"✦"}</div><div class="bubble"><b>${m.role==="user"?"Kamu":"ARUNA AI"}</b><div class="message-text">${escapeHtml(m.text).replace(/\n/g,"<br>").replace(/```([\s\S]*?)```/g,"<pre><code>$1</code></pre>")}</div></div></article>`).join("");
  $("#content").scrollTop = $("#content").scrollHeight;
}
function openSettings(){ $("#settingsModal").classList.remove("hidden"); }
function closeSettings(){ $("#settingsModal").classList.add("hidden"); }
async function askGemini(history, prompt){
  const apiKey = localStorage.getItem(KEY_NAME);
  if(!apiKey) { openSettings(); throw new Error("Masukkan API key Gemini terlebih dahulu melalui Pengaturan API."); }
  const genAI = new GoogleGenAI({ apiKey });
  const contents = [...history, { role: "user", text: prompt }].map(m => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.text }]
  }));
  const result = await genAI.models.generateContent({
    model: "gemini-3.8-flash",
    contents,
    config: { systemInstruction: "Kamu adalah ARUNA AI, asisten yang ramah, cerdas, jelas, dan membantu. Jawab dalam bahasa yang digunakan pengguna; utamakan bahasa Indonesia. Untuk kode, berikan kode lengkap dan petunjuk menjalankan. Jangan mengarang fakta." }
  });
  return result.text || "Gemini tidak mengembalikan teks.";
}
async function sendMessage(text){
  if(busy || !text.trim()) return;
  busy = true; $("#send").disabled = true;
  const prior = [...messages];
  messages.push({role:"user",text:text.trim()}); saveHistory(); render();
  const wait = document.createElement("div"); wait.className="typing"; wait.id="typing"; wait.textContent="ARUNA sedang berpikir…"; messagesEl.append(wait);
  try{
    const answer = await askGemini(prior, text.trim());
    messages.push({role:"assistant",text:answer}); saveHistory();
  }catch(e){ messages.push({role:"assistant",text:"Terjadi kendala: "+(e.message || "Gagal menghubungi Gemini.")}); saveHistory(); }
  finally{ $("#typing")?.remove(); busy=false; $("#send").disabled=false; render(); }
}
$("#composer").addEventListener("submit", e=>{e.preventDefault(); const v=$("#input").value; $("#input").value=""; sendMessage(v);});
$("#input").addEventListener("keydown", e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("#composer").requestSubmit();}});
$("#newChat").onclick=()=>{messages=[];saveHistory();render();};
$("#clearChat").onclick=()=>{if(confirm("Hapus semua percakapan?")){messages=[];saveHistory();render();}};
$("#settingsNav").onclick=openSettings; $("#closeSettings").onclick=closeSettings;
$("#saveKey").onclick=()=>{const v=keyInput.value.trim();if(!v){alert("API key belum diisi.");return;}localStorage.setItem(KEY_NAME,v);closeSettings();alert("API key tersimpan di browser ini.");};
$("#menuBtn").onclick=()=>$("#sidebar").classList.toggle("show");
$("#promptNav").onclick=()=>{ $("#pageTitle").textContent="Prompt Generator"; $("#input").value="Buatkan prompt text-to-video yang sinematik, detail, dan siap digunakan tentang: "; $("#input").focus(); };
$("#chatNav").onclick=()=>$("#pageTitle").textContent="AI Chat";
document.querySelectorAll("[data-prompt]").forEach(b=>b.onclick=()=>sendMessage(b.dataset.prompt));
render();
