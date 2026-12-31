const bgMusic = document.getElementById("bgMusic");
const audioBtn = document.getElementById("audioBtn");
let beatTimer = null;

  function playFullVolume() {
    if (!bgMusic) return;
    bgMusic.muted = false;
    bgMusic.volume = 1.0;
    const p = bgMusic.play();
    if (p !== undefined) {
      p.then(() => {
        startBeatVisuals();
      }).catch(() => {});
    }
  }

  playFullVolume();

  document.addEventListener("click", () => {
    if (bgMusic && bgMusic.paused) playFullVolume();
  }, { once: true });


document.addEventListener("click", playAudio, { once: true });
audioBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  if (bgMusic.paused) { playAudio(); }
  else { bgMusic.pause(); audioBtn.textContent = "🔇 MUSIC: MUTED"; }
});

const app = {
  socials: [], qr: false, sub: false, pts: 0, streak: 1, invToday: 0, invTotal: 0, likes: 0,
  songs: [
    { id: 1, tag: "🌴 TOP REGGAE BISAYA", title: "Suliton Nato - KentoyBisayaVibes", lyrics: "Suliton nato ang matag gutlo bai,\nReggae beat sa baybayon walay mahay!", likes: 142, liked: false, fav: false, rate: 5, comments: ["Solid kaayo bai!"] },
    { id: 2, tag: "🎸 LYRICS VIDEO ROCK", title: "Paghuman Sa Misyon - Kentoynibai", lyrics: "Sa kusog sa gitara ug bundak sa tambol,\nBisaya rock steady hangtod sa hangtod!", likes: 198, liked: false, fav: false, rate: 5, comments: ["Grabe ang guitar riff!"] }
  ]
};

function toast(msg, err = false) {
  const w = document.getElementById("toastWrap");
  const d = document.createElement("div");
  d.className = "toast" + (err ? " err" : "");
  d.textContent = msg;
  w.appendChild(d);
  setTimeout(() => d.remove(), 4000);
}

function connectSoc(name, btnId, tagId) {
  if (!app.socials.includes(name)) app.socials.push(name);
  document.getElementById(btnId).classList.add("done");
  document.getElementById(tagId).textContent = "CONNECTED ✔";
  document.getElementById("socStatus").textContent = "Connected: " + app.socials.join(", ");
  toast(`🔔 [${name} Notif]: I-subscribe ang youtube.com/kentoynibai para ma-unlock!`);
}

function scanQr() {
  app.qr = true;
  const b = document.getElementById("qrBtn");
  b.classList.add("done");
  b.textContent = "✅ QR CODE VERIFIED";
  toast("📲 QR Code na-scan na!");
}

function markSub() {
  app.sub = true;
  document.getElementById("subCheck").checked = true;
}

function unlockSite() {
  const warn = document.getElementById("gateWarn");
  const checked = document.getElementById("subCheck").checked;
  if (app.socials.length === 0) {
    warn.textContent = "⚠️ WARNING: I-connect usa ang TikTok, Gmail, o Facebook!";
    warn.classList.remove("hidden");
    return;
  }
  if (!app.qr) {
    warn.textContent = "⚠️ WARNING: I-scan usa ang QR Code sa tunga!";
    warn.classList.remove("hidden");
    return;
  }
  if (!app.sub || !checked) {
    warn.textContent = "⚠️ WARNING: I-subscribe usa ang youtube.com/kentoynibai ug i-check ang box!";
    warn.classList.remove("hidden");
    return;
  }
  warn.classList.add("hidden");
  document.getElementById("lockOverlay").classList.add("hide");
  document.getElementById("dashboard").classList.remove("blurred");
  toast("🎉 UNLOCKED! Welcome sa KentoyBisayaVibes!");
  renderSongs();
}

function lockSite() {
  document.getElementById("dashboard").classList.add("blurred");
  document.getElementById("lockOverlay").classList.remove("hide");
}

function changeImg(e, id, isBg) {
  const f = e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = (ev) => {
    const el = document.getElementById(id);
    if (isBg) el.style.backgroundImage = `url('${ev.target.result}')`;
    else el.src = ev.target.result;
  };
  r.readAsDataURL(f);
}

function addInvite(n) {
  app.invToday += n;
  app.invTotal += n;
  if (app.invToday >= 50) {
    const earned = Math.floor(app.invToday / 50) * 15;
    app.pts += earned;
    app.invToday = app.invToday % 50;
    app.streak += 1;
    toast(`🎉 50 Invites Complete! +${earned} PTS!`);
  }
  updateUI();
}

function missDay() {
  app.streak = 0;
  app.invToday = 0;
  toast("⚠️ Naputol ang Invite Sign-in! Na-restart ang streak sa 0.", true);
  updateUI();
}

function updateUI() {
  document.getElementById("pts").textContent = app.pts;
  document.getElementById("streak").textContent = app.streak;
  document.getElementById("invToday").textContent = app.invToday;
  document.getElementById("invTotal").textContent = app.invTotal;
  document.getElementById("invBar").style.width = Math.min((app.invToday / 50) * 100, 100) + "%";
  if (app.invTotal >= 50 || app.likes >= 3) {
    document.getElementById("vipBadge").classList.remove("hidden");
  }
}

function reqSong(e) {
  e.preventDefault();
  if (app.pts < 5) { toast("⚠️ Kulang imong points (5 PTS required)!", true); return; }
  app.pts -= 5;
  updateUI();
  const div = document.createElement("div");
  div.style.cssText = "background:rgba(0,255,102,0.12); padding:6px; border-radius:6px; margin-top:6px;";
  div.innerHTML = `🎵 <strong>${document.getElementById("rGenre").value}</strong> (${document.getElementById("rKey").value}): "${document.getElementById("rLyrics").value}"`;
  document.getElementById("reqList").prepend(div);
  e.target.reset();
  toast("✅ Song Request submitted (-5 PTS)!");
}

function renderSongs() {
  const g = document.getElementById("mediaGrid");
  g.innerHTML = "";
  app.songs.forEach(s => {
    const stars = [1, 2, 3, 4, 5].map(i => `<span class="${i <= s.rate ? 'on' : ''}" onclick="rate(${s.id},${i})">★</span>`).join("");
    const c = document.createElement("div");
    c.className = "song-card";
    c.innerHTML = `
      <span style="font-size:0.75rem; color:var(--gold); font-weight:700;">${s.tag}</span>
      <h4 style="margin-top:4px;">${s.title}</h4>
      <div class="lyrics">${s.lyrics}</div>
      <div class="stars">Rate: ${stars}</div>
      <div style="display:flex; gap:8px; margin:8px 0;">
        <button class="btn btn-g" onclick="likeSong(${s.id})">👍 Like (${s.likes})</button>
        <button class="btn btn-y" onclick="favSong(${s.id})">${s.fav ? '❤️ Favorited' : '🤍 Favorite'}</button>
      </div>
      <div style="display:flex; gap:6px;">
        <input type="text" id="cIn-${s.id}" placeholder="Write comment..." style="margin:0;">
        <button class="btn btn-g" onclick="addComm(${s.id})">Send</button>
      </div>
      <div style="font-size:0.78rem; color:#ccc; margin-top:6px;">${s.comments.map(x => `💬 ${x}`).join("")}</div>
    `;
    g.appendChild(c);
  });
}

function rate(id, r) { app.songs.find(x => x.id === id).rate = r; renderSongs(); }
function likeSong(id) {
  const s = app.songs.find(x => x.id === id);
  s.liked = !s.liked; s.likes += s.liked ? 1 : -1;
  if (s.liked) app.likes++;
  updateUI(); renderSongs();
}
function favSong(id) { const s = app.songs.find(x => x.id === id); s.fav = !s.fav; renderSongs(); }
function addComm(id) {
  const inp = document.getElementById(`cIn-${id}`);
  if (!inp.value.trim()) return;
  app.songs.find(x => x.id === id).comments.push(inp.value.trim());
  renderSongs();
}
