const canvas = document.getElementById("bouquetCanvas");
const floatingNotesLayer = document.getElementById("floatingNotesLayer");
const invitationCard = document.getElementById("invitationCard");
const acceptedBanner = document.getElementById("acceptedBanner");
const admireBtn = document.getElementById("admireBtn");
const showBannerBtn = document.getElementById("showBannerBtn");
const promptText = document.getElementById("promptText");
const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const acceptedTitle = document.getElementById("acceptedTitle");
const acceptedMessage = document.getElementById("acceptedMessage");
const teaseNote = document.getElementById("teaseNote");
const replayBtn = document.getElementById("replayBtn");
const fullscreenBtn = document.getElementById("fullscreenBtn");
const recordBtn = document.getElementById("recordBtn");

const NO_PROMPTS = [
  "Oops, that button seems a little shy... try Yes instead.",
  "Nope, not letting you say no to these flowers. Hit Yes!",
  "Look, No is already shrinking—just give in and click Yes.",
  "Almost gone... only Yes is left standing ✨",
  "No has officially left the chat. Press Yes already 💖"
];

const ADMIRE_MESSAGES = [
  // Compliments
  "You make everything look effortless without even trying ✨",
  "Honestly, your vibe is better than the whole bouquet.",
  "You've got a smile that could outshine every flower here.",
  "Good taste in company—and in saying yes 😉",
  "There's something effortlessly magnetic about you.",
  // Flirty & love notes
  "These flowers never die—unlike my crush on you.",
  "Still admiring? Careful, I might get used to this 💕",
  "Doomsday on the 18th of December is officially on my mind.",
  "No watering needed, just show up on the 18th 💖",
  "Admit it, the blooms look even better now that you said yes.",
  "Counting down to the 18th of December already 🌹",
  "Real flowers fade—tonight on the 18th won't."
];

// Normalized screen zones (x%, y%) spread across the entire page
const SCREEN_ZONES = [
  { x: 0.16, y: 0.22 },
  { x: 0.5,  y: 0.20 },
  { x: 0.84, y: 0.22 },
  { x: 0.15, y: 0.48 },
  { x: 0.85, y: 0.48 },
  { x: 0.18, y: 0.74 },
  { x: 0.5,  y: 0.76 },
  { x: 0.82, y: 0.74 }
];

const MAX_NO_CLICKS = 4;
const POPUP_INTERVAL_MS = 3600;
const POPUP_LIFETIME_MS = 4400;

let noCount = 0;
let admireMode = false;
let popupTimer = null;
let messageIndex = 0;
let zoneIndex = 0;
let activePopups = [];
let mediaRecorder = null;
let recordedChunks = [];

const bouquet = new BouquetRenderer(canvas, () => {
  invitationCard.classList.remove("hidden");
});

function pickNonOverlappingPosition() {
  const minX = 135;
  const maxX = Math.max(minX + 40, window.innerWidth - 135);
  const minY = 95;
  const maxY = Math.max(minY + 40, window.innerHeight - 105);

  for (let attempt = 0; attempt < SCREEN_ZONES.length; attempt++) {
    const zone = SCREEN_ZONES[zoneIndex % SCREEN_ZONES.length];
    zoneIndex += 1;

    const jitterX = (Math.random() - 0.5) * 70;
    const jitterY = (Math.random() - 0.5) * 55;

    const x = Math.max(minX, Math.min(maxX, zone.x * window.innerWidth + jitterX));
    const y = Math.max(minY, Math.min(maxY, zone.y * window.innerHeight + jitterY));

    const tooClose = activePopups.some((p) => {
      const dx = p.x - x;
      const dy = p.y - y;
      return Math.hypot(dx, dy) < 230;
    });

    if (!tooClose) {
      return { x, y };
    }
  }

  return {
    x: minX + Math.random() * (maxX - minX),
    y: minY + Math.random() * (maxY - minY)
  };
}

function spawnLovePopup() {
  if (!admireMode) return;
  if (activePopups.length >= 3) return;

  const { x, y } = pickNonOverlappingPosition();

  const el = document.createElement("div");
  el.className = "love-popup";
  el.textContent = ADMIRE_MESSAGES[messageIndex % ADMIRE_MESSAGES.length];
  messageIndex += 1;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;

  floatingNotesLayer.appendChild(el);
  const record = { el, x, y };
  activePopups.push(record);

  requestAnimationFrame(() => {
    el.classList.add("visible");
  });

  setTimeout(() => {
    el.classList.add("fading");
    el.classList.remove("visible");
    setTimeout(() => {
      el.remove();
      activePopups = activePopups.filter((item) => item !== record);
    }, 720);
  }, POPUP_LIFETIME_MS);
}

function startAdmireMode() {
  admireMode = true;
  acceptedBanner.classList.add("hidden");
  showBannerBtn.classList.remove("hidden");
  floatingNotesLayer.classList.remove("hidden");
  bouquet.setSideBySide(false);

  clearInterval(popupTimer);
  spawnLovePopup();
  popupTimer = setInterval(spawnLovePopup, POPUP_INTERVAL_MS);
}

function stopAdmireMode() {
  admireMode = false;
  clearInterval(popupTimer);
  popupTimer = null;
  activePopups = [];
  floatingNotesLayer.classList.add("hidden");
  floatingNotesLayer.innerHTML = "";
  showBannerBtn.classList.add("hidden");
}

function resetNoButton() {
  noCount = 0;
  promptText.textContent =
    "Real flowers fade, so I brought ones that don't—and a simple question for you.";
  noBtn.classList.remove("vanished");
  noBtn.style.opacity = "1";
  noBtn.style.transform = "scale(1)";
  yesBtn.style.transform = "scale(1)";
}

function loop(time) {
  bouquet.update();
  bouquet.draw(time);
  requestAnimationFrame(loop);
}

window.addEventListener("resize", () => {
  bouquet.resize();
  const cardVisible = !invitationCard.classList.contains("hidden");
  bouquet.reset();
  bouquet.progress = 1;
  bouquet.notifiedComplete = true;
  bouquet.setSideBySide(cardVisible);
});

noBtn.addEventListener("click", () => {
  noCount += 1;
  const promptIdx = Math.min(noCount - 1, NO_PROMPTS.length - 1);
  promptText.textContent = NO_PROMPTS[promptIdx];

  const yesScale = Math.min(1.28, 1 + noCount * 0.07);
  yesBtn.style.transform = `scale(${yesScale})`;

  if (noCount >= MAX_NO_CLICKS) {
    noBtn.classList.add("vanished");
  } else {
    const remaining = Math.max(0.15, 1 - noCount / MAX_NO_CLICKS);
    const noScale = Math.max(0.35, 1 - noCount * 0.2);
    noBtn.style.opacity = String(remaining);
    noBtn.style.transform = `scale(${noScale})`;
  }
});

yesBtn.addEventListener("click", () => {
  stopAdmireMode();
  invitationCard.classList.add("hidden");
  bouquet.setSideBySide(false);
  bouquet.burstCelebration();

  acceptedTitle.textContent = "Doomsday is set: 18th of December 💖";
  acceptedMessage.textContent =
    "Flowers that never die leading up to Doomsday on the 18th of December.";

  if (noCount === 1) {
    teaseNote.textContent = "Took one 'No' before giving in to the 18th of December, huh? Smooth.";
  } else if (noCount > 1) {
    teaseNote.textContent = `Clicked "No" ${noCount} times and still ended up saying yes to Doomsday 😉`;
  } else {
    teaseNote.textContent = "Straight to Yes for the 18th of December—zero hesitation ✨";
  }

  acceptedBanner.classList.remove("hidden");
});

admireBtn.addEventListener("click", () => {
  startAdmireMode();
});

showBannerBtn.addEventListener("click", () => {
  stopAdmireMode();
  acceptedBanner.classList.remove("hidden");
});

replayBtn.addEventListener("click", () => {
  stopAdmireMode();
  resetNoButton();
  teaseNote.textContent = "";
  invitationCard.classList.add("hidden");
  acceptedBanner.classList.add("hidden");
  bouquet.reset();
});

fullscreenBtn.addEventListener("click", () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen().catch(() => {});
  }
});

recordBtn.addEventListener("click", () => {
  if (mediaRecorder && mediaRecorder.state === "recording") {
    mediaRecorder.stop();
    return;
  }

  const stream = canvas.captureStream(30);
  recordedChunks = [];
  mediaRecorder = new MediaRecorder(stream, { mimeType: "video/webm" });

  mediaRecorder.ondataavailable = (e) => {
    if (e.data.size > 0) recordedChunks.push(e.data);
  };

  mediaRecorder.onstop = () => {
    const blob = new Blob(recordedChunks, { type: "video/webm" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "flowers-that-never-die.webm";
    a.click();
    URL.revokeObjectURL(url);
    recordBtn.textContent = "Record ⏺";
    recordBtn.classList.remove("recording");
  };

  stopAdmireMode();
  resetNoButton();
  teaseNote.textContent = "";
  invitationCard.classList.add("hidden");
  acceptedBanner.classList.add("hidden");
  bouquet.reset();
  mediaRecorder.start();
  recordBtn.textContent = "Stop ⏹";
  recordBtn.classList.add("recording");
});

requestAnimationFrame(loop);