const revealTargets = document.querySelectorAll(
  ".hero-copy, .hero-aside, .project-card, .about-copy, .contact"
);

revealTargets.forEach((target) => target.classList.add("reveal"));

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

revealTargets.forEach((target) => observer.observe(target));

const navLinks = document.querySelectorAll(".nav-links a");
navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
  });
});

const lightbox = document.querySelector(".lightbox");
const lightboxImage = lightbox.querySelector("img");

document.querySelectorAll(".photo-item").forEach((item) => {
  item.addEventListener("click", () => {
    const image = item.querySelector("img");
    lightboxImage.src = item.dataset.full;
    lightboxImage.alt = image.alt;
    lightbox.showModal();
  });
});

document.querySelector(".lightbox-close").addEventListener("click", () => {
  lightbox.close();
});

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) lightbox.close();
});

const filmScenes = [
  "雨落老街，夜色初醒。",
  "旅人循著微光歸來。",
  "老屋的門，悄悄開了。",
  "守店人，提燈相迎。",
  "種子，留給回來的人。",
  "他們在老樹旁種下希望。",
  "風雨漸深，兩人護住新芽。",
  "暖燈下，布偶肩並肩。",
  "雨聲遠去，嫩葉悄悄展開。",
  "一片新葉，喚醒整條街。",
  "天亮了，老屋前有了新生命。",
  "被記得的地方，會一直生長。"
];
const filmScreen = document.querySelector(".film-screen");
const filmCanvas = filmScreen.querySelector("canvas");
const context = filmCanvas.getContext("2d");
const filmCaption = document.querySelector(".film-caption");
const filmCounter = document.querySelector(".film-counter");
const filmToggle = document.querySelector(".film-toggle");
const filmSound = document.querySelector(".film-sound");
const filmAudio = document.querySelector(".film-audio");
const filmAudioStatus = document.querySelector(".film-audio-status");
const filmProgress = [...document.querySelectorAll(".film-progress li")];
const filmDuration = 60_000;
const frameDuration = 1000 / 12;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let currentScene = 0;
let elapsedMs = 0;
let startedAt = 0;
let lastFrameAt = 0;
let lastDisplayedSecond = -1;
let lastDrawnFrame = -1;
let filmRequest = null;
let isPlaying = false;
let ambienceEnabled = true;

function playAmbience() {
  if (!ambienceEnabled) return;
  filmAudio.currentTime = elapsedMs / 1000;
  filmAudio.play().catch((error) => {
    if (error.name === "AbortError") return;
    ambienceEnabled = false;
    filmAudio.muted = true;
    filmSound.textContent = "環境音：關";
    filmSound.setAttribute("aria-pressed", "false");
    filmAudioStatus.textContent = "環境音無法播放，請檢查瀏覽器的音訊設定。";
    console.error("無法播放偶動畫環境音軌。", error);
  });
}

function roundedRect(x, y, width, height, radius) {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
  context.fill();
}

function drawLantern(x, y, scale, time) {
  const swing = Math.sin(time * 2.4) * 3;
  context.save();
  context.translate(x, y);
  context.rotate(swing * 0.008);
  const glow = context.createRadialGradient(0, 15, 5, 0, 15, 82 * scale);
  glow.addColorStop(0, "rgba(255, 184, 93, 0.32)");
  glow.addColorStop(1, "rgba(255, 184, 93, 0)");
  context.fillStyle = glow;
  context.beginPath();
  context.arc(0, 15, 82 * scale, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#b7844c";
  context.lineWidth = 2 * scale;
  context.beginPath();
  context.moveTo(0, -22 * scale);
  context.lineTo(0, -8 * scale);
  context.stroke();
  context.fillStyle = "#a34f3c";
  context.beginPath();
  context.moveTo(-14 * scale, -8 * scale);
  context.quadraticCurveTo(-20 * scale, 12 * scale, -11 * scale, 31 * scale);
  context.quadraticCurveTo(0, 38 * scale, 11 * scale, 31 * scale);
  context.quadraticCurveTo(20 * scale, 12 * scale, 14 * scale, -8 * scale);
  context.closePath();
  context.fill();
  context.fillStyle = "#ffc56f";
  context.fillRect(-2 * scale, -5 * scale, 4 * scale, 34 * scale);
  context.strokeStyle = "#e0a55c";
  context.lineWidth = 2 * scale;
  context.beginPath();
  context.moveTo(-14 * scale, -8 * scale);
  context.lineTo(14 * scale, -8 * scale);
  context.moveTo(-11 * scale, 31 * scale);
  context.lineTo(11 * scale, 31 * scale);
  context.stroke();
  context.restore();
}

function drawHouse(time) {
  context.save();
  context.fillStyle = "#292532";
  context.beginPath();
  context.moveTo(105, 230);
  context.lineTo(318, 105);
  context.lineTo(594, 202);
  context.lineTo(584, 405);
  context.lineTo(107, 405);
  context.closePath();
  context.fill();

  context.fillStyle = "#4a3940";
  context.beginPath();
  context.moveTo(92, 228);
  context.lineTo(314, 88);
  context.lineTo(606, 192);
  context.lineTo(589, 222);
  context.lineTo(316, 126);
  context.lineTo(108, 258);
  context.closePath();
  context.fill();

  context.strokeStyle = "#75534b";
  context.lineWidth = 5;
  for (let x = 119; x < 590; x += 34) {
    context.beginPath();
    context.moveTo(x, 215 + Math.sin(x) * 3);
    context.lineTo(x + 14, 224 + Math.sin(x) * 3);
    context.stroke();
  }

  context.fillStyle = "#b17b51";
  context.fillRect(165, 154, 280, 35);
  context.fillStyle = "#302532";
  context.textAlign = "center";
  context.font = "600 21px 'Noto Sans TC', sans-serif";
  context.fillText("時光雜貨", 305, 179);

  const windowGlow = 0.6 + Math.sin(time * 1.7) * 0.08;
  context.fillStyle = `rgba(246, 173, 86, ${windowGlow})`;
  roundedRect(145, 260, 121, 93, 4);
  context.fillStyle = "#432f31";
  context.fillRect(155, 270, 101, 73);
  context.fillStyle = "#d99b58";
  context.fillRect(158, 273, 95, 67);
  context.fillStyle = "#593c38";
  for (let x = 167; x <= 245; x += 26) context.fillRect(x, 276, 5, 61);
  context.fillRect(160, 304, 92, 5);

  context.fillStyle = "#332a34";
  context.fillRect(342, 217, 134, 188);
  context.fillStyle = "#70504a";
  context.fillRect(354, 230, 110, 175);
  context.fillStyle = "#332a34";
  context.fillRect(364, 239, 89, 166);
  context.fillStyle = "#e5aa60";
  context.beginPath();
  context.arc(439, 321, 4, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#997057";
  context.lineWidth = 4;
  for (let y = 247; y < 396; y += 25) {
    context.beginPath();
    context.moveTo(366, y);
    context.lineTo(451, y);
    context.stroke();
  }
  context.fillStyle = "#46343b";
  context.fillRect(110, 390, 482, 16);
  context.fillStyle = "#72534a";
  context.fillRect(127, 406, 455, 8);

  context.fillStyle = "#a97855";
  context.fillRect(489, 282, 64, 112);
  context.fillStyle = "#352b37";
  context.fillRect(496, 290, 51, 96);
  context.fillStyle = "#e7aa5d";
  context.beginPath();
  context.arc(538, 340, 3, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawTree(time, leafGrowth) {
  context.save();
  context.lineCap = "round";
  context.strokeStyle = "#4b3838";
  context.lineWidth = 34;
  context.beginPath();
  context.moveTo(765, 417);
  context.bezierCurveTo(738, 343, 781, 287, 751, 229);
  context.bezierCurveTo(734, 192, 739, 155, 719, 118);
  context.stroke();
  context.lineWidth = 18;
  context.beginPath();
  context.moveTo(753, 277);
  context.bezierCurveTo(690, 246, 694, 193, 652, 165);
  context.moveTo(751, 238);
  context.bezierCurveTo(800, 205, 817, 161, 853, 145);
  context.moveTo(756, 193);
  context.bezierCurveTo(780, 152, 772, 118, 787, 88);
  context.moveTo(747, 321);
  context.bezierCurveTo(700, 304, 670, 278, 631, 274);
  context.stroke();
  context.lineWidth = 5;
  context.strokeStyle = "#947051";
  for (let i = 0; i < 7; i += 1) {
    const x = 725 + i * 12;
    context.beginPath();
    context.moveTo(x, 371);
    context.bezierCurveTo(x + Math.sin(i) * 18, 328, x - 13, 290, x + Math.cos(i) * 15, 254);
    context.stroke();
  }

  if (leafGrowth > 0) {
    const leafCount = Math.floor(leafGrowth * 28);
    for (let i = 0; i < leafCount; i += 1) {
      const angle = i * 2.399;
      const radius = 20 + (i % 7) * 15;
      const x = 760 + Math.cos(angle) * radius * 2.3;
      const y = 130 + Math.sin(angle) * radius * 1.25;
      const size = 5 + (i % 4) + Math.sin(time * 2 + i) * 1.5;
      context.fillStyle = i % 3 === 0 ? "#9a7958" : "#596b50";
      context.beginPath();
      context.ellipse(x, y, size * 1.6, size, Math.sin(angle), 0, Math.PI * 2);
      context.fill();
    }
  }
  context.restore();
}

function drawSeedling(time, growth) {
  if (growth <= 0) return;
  const height = 68 * growth;
  context.save();
  context.strokeStyle = "#798b60";
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(630, 414);
  context.quadraticCurveTo(625 + Math.sin(time * 2) * 3, 414 - height / 2, 632, 414 - height);
  context.stroke();
  context.fillStyle = "#a6aa69";
  context.beginPath();
  context.ellipse(620, 414 - height * 0.62, 12 * growth, 5 * growth, -0.5, 0, Math.PI * 2);
  context.ellipse(642, 414 - height * 0.84, 11 * growth, 5 * growth, 0.5, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#4c3a35";
  context.beginPath();
  context.ellipse(630, 414, 21, 5, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawPuppet(x, time, role, walk, reach) {
  if (x < -70) return;
  const isKeeper = role === "keeper";
  const scale = isKeeper ? 1.05 : 1;
  const stride = Math.sin(time * 7) * 12 * walk;
  const bob = Math.abs(Math.sin(time * 7)) * 4 * walk;
  const coat = isKeeper ? "#786344" : "#33404e";
  const trim = isKeeper ? "#c39a61" : "#af735f";
  const skin = "#d1b092";

  context.save();
  context.translate(x, 403 - bob);
  context.scale(scale, scale);
  context.fillStyle = "rgba(10, 10, 15, 0.42)";
  context.beginPath();
  context.ellipse(0, 2, 33, 8, 0, 0, Math.PI * 2);
  context.fill();

  const drawLimb = (a, b, c, color, width) => {
    context.strokeStyle = color;
    context.lineWidth = width;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(a[0], a[1]);
    context.lineTo(b[0], b[1]);
    context.lineTo(c[0], c[1]);
    context.stroke();
    [b, c].forEach((point, index) => {
      context.fillStyle = index === 0 ? "#b99372" : skin;
      context.beginPath();
      context.arc(point[0], point[1], index === 0 ? 5 : 4, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "#59434a";
      context.lineWidth = 1.5;
      context.stroke();
    });
  };

  const step = stride;
  drawLimb([-8, -39], [-10 + step * 0.3, -19], [-13 + step, -3], "#403440", 9);
  drawLimb([8, -39], [10 - step * 0.3, -19], [13 - step, -3], "#403440", 9);
  context.fillStyle = "#b78361";
  roundedRect(-24 + step, -7, 18, 8, 3);
  roundedRect(7 - step, -7, 18, 8, 3);

  context.fillStyle = coat;
  context.beginPath();
  context.moveTo(-19, -83);
  context.lineTo(19, -83);
  context.lineTo(24, -39);
  context.lineTo(-23, -39);
  context.closePath();
  context.fill();
  context.fillStyle = trim;
  context.beginPath();
  context.moveTo(0, -81);
  context.lineTo(7, -61);
  context.lineTo(0, -44);
  context.lineTo(-6, -61);
  context.closePath();
  context.fill();
  for (let i = 0; i < 3; i += 1) {
    context.fillStyle = "#e0b16d";
    context.beginPath();
    context.arc(0, -70 + i * 10, 1.8, 0, Math.PI * 2);
    context.fill();
  }

  const armLift = reach * 16;
  drawLimb([-15, -76], [-28, -59 - armLift], [-34 + reach * 35, -53 - armLift], coat, 8);
  drawLimb([15, -76], [28, -58 + armLift], [34 - reach * 22, -50 + armLift], coat, 8);

  context.fillStyle = skin;
  context.beginPath();
  context.ellipse(0, -105, 20, 23, 0, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#6d5150";
  context.lineWidth = 1;
  context.stroke();
  context.fillStyle = isKeeper ? "#8f9290" : "#29313c";
  context.beginPath();
  context.arc(0, -115, 21, Math.PI, Math.PI * 2);
  context.lineTo(20, -108);
  context.quadraticCurveTo(0, -100, -20, -108);
  context.closePath();
  context.fill();
  context.fillStyle = "#302934";
  context.beginPath();
  context.arc(-7, -105, 2, 0, Math.PI * 2);
  context.arc(7, -105, 2, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#77514a";
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(-4, -96);
  context.quadraticCurveTo(0, -93, 4, -96);
  context.stroke();
  if (isKeeper) {
    context.strokeStyle = "#544853";
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(-7, -105, 5, 0, Math.PI * 2);
    context.arc(7, -105, 5, 0, Math.PI * 2);
    context.moveTo(-2, -105);
    context.lineTo(2, -105);
    context.stroke();
    context.fillStyle = "#c5beb0";
    context.beginPath();
    context.arc(18, -118, 8, 0, Math.PI * 2);
    context.arc(-18, -118, 7, 0, Math.PI * 2);
    context.fill();
  } else {
    context.fillStyle = trim;
    context.fillRect(-14, -86, 28, 7);
    context.fillStyle = "#59434a";
    context.fillRect(11, -74, 10, 17);
  }

  if (!isKeeper && time < 21) {
    context.strokeStyle = "#40353b";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(31, -53);
    context.lineTo(34, -139);
    context.stroke();
    context.fillStyle = "#382e39";
    context.beginPath();
    context.arc(34, -145, 29, Math.PI, Math.PI * 2);
    context.lineTo(63, -141);
    context.quadraticCurveTo(34, -128, 5, -141);
    context.closePath();
    context.fill();
    context.strokeStyle = "#a87658";
    context.lineWidth = 2;
    for (let i = -1; i <= 1; i += 1) {
      context.beginPath();
      context.moveTo(34, -143);
      context.lineTo(34 + i * 25, -136);
      context.stroke();
    }
  }
  context.restore();
}

function drawAnimation(time, frame) {
  const width = filmCanvas.width;
  const height = filmCanvas.height;
  const night = context.createLinearGradient(0, 0, 0, height);
  night.addColorStop(0, "#111827");
  night.addColorStop(0.68, "#34303b");
  night.addColorStop(1, "#544044");
  context.fillStyle = night;
  context.fillRect(0, 0, width, height);

  const moonGlow = context.createRadialGradient(790, 83, 5, 790, 83, 125);
  moonGlow.addColorStop(0, "rgba(238, 210, 165, .16)");
  moonGlow.addColorStop(1, "rgba(238, 210, 165, 0)");
  context.fillStyle = moonGlow;
  context.fillRect(650, 0, 280, 220);
  context.fillStyle = "#e6d7b6";
  context.beginPath();
  context.arc(790, 80, 27, 0, Math.PI * 2);
  context.fill();

  for (let i = 0; i < 28; i += 1) {
    const x = (i * 137 + 41) % width;
    const y = 24 + ((i * 71) % 152);
    context.fillStyle = `rgba(235, 212, 166, ${0.22 + (Math.sin(time * 1.8 + i) + 1) * 0.12})`;
    context.fillRect(x, y, 2, 2);
  }
  context.fillStyle = "#1c202c";
  context.beginPath();
  context.moveTo(0, 290);
  context.lineTo(115, 212);
  context.lineTo(201, 288);
  context.lineTo(286, 224);
  context.lineTo(358, 289);
  context.lineTo(475, 215);
  context.lineTo(565, 294);
  context.lineTo(679, 226);
  context.lineTo(796, 291);
  context.lineTo(887, 213);
  context.lineTo(960, 270);
  context.lineTo(960, 415);
  context.lineTo(0, 415);
  context.closePath();
  context.fill();

  drawTree(time, Math.max(0, Math.min(1, (time - 39) / 17)));
  drawHouse(time);

  context.fillStyle = "#39303a";
  context.fillRect(0, 410, width, 90);
  context.strokeStyle = "rgba(198, 155, 117, .25)";
  context.lineWidth = 2;
  for (let y = 432; y < 500; y += 27) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }
  for (let row = 0; row < 3; row += 1) {
    const y = 421 + row * 27;
    for (let x = (row % 2) * 32; x < width; x += 65) {
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x + 18, y + 9);
      context.lineTo(x + 46, y + 9);
      context.stroke();
    }
  }

  const puddleGlow = context.createRadialGradient(544, 462, 4, 544, 462, 180);
  puddleGlow.addColorStop(0, "rgba(194, 131, 81, .48)");
  puddleGlow.addColorStop(1, "rgba(194, 131, 81, 0)");
  context.fillStyle = puddleGlow;
  context.fillRect(365, 414, 370, 86);
  context.fillStyle = "rgba(20, 28, 39, .75)";
  context.beginPath();
  context.ellipse(549, 458, 159, 20 + Math.sin(time * 2) * 2, 0, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "rgba(225, 175, 111, .55)";
  context.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    const ripple = (time * 18 + i * 31) % 120;
    context.beginPath();
    context.ellipse(551, 458, 28 + ripple, 4 + ripple * 0.08, 0, 0, Math.PI * 2);
    context.stroke();
  }

  drawLantern(577, 254, 1.05, time);
  const visitorX = time < 4 ? -60 : time < 15 ? -60 + (time - 4) * 47 : 457;
  const walk = time >= 4 && time < 15 ? 1 : 0;
  const reach = time > 20 && time < 34 ? Math.sin(Math.min(1, (time - 20) / 14) * Math.PI) : 0;
  drawPuppet(visitorX, time, "visitor", walk, reach);
  if (time > 12) {
    const keeperReach = time > 19 && time < 31 ? Math.sin(Math.min(1, (time - 19) / 12) * Math.PI) : 0;
    drawPuppet(390, time + 0.45, "keeper", 0, keeperReach);
    drawLantern(431, 302, 0.43, time + 1);
  }
  drawSeedling(time, Math.max(0, Math.min(1, (time - 30) / 19)));

  const rainLevel = time < 43 ? 1 : Math.max(0, 1 - (time - 43) / 12);
  if (rainLevel > 0) {
    context.strokeStyle = `rgba(213, 220, 228, ${0.24 * rainLevel})`;
    context.lineWidth = 1;
    for (let i = 0; i < 85; i += 1) {
      const x = (i * 89 + frame * 19) % (width + 40);
      const y = (i * 53 + frame * 31) % (height + 30);
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x - 6, y + 13);
      context.stroke();
    }
  }

  const edge = context.createRadialGradient(480, 250, 140, 480, 250, 560);
  edge.addColorStop(0, "rgba(10, 12, 20, 0)");
  edge.addColorStop(1, "rgba(8, 9, 15, .55)");
  context.fillStyle = edge;
  context.fillRect(0, 0, width, height);
  context.fillStyle = "rgba(224, 192, 140, .25)";
  for (let i = 0; i < 32; i += 1) {
    const x = (i * 151 + frame * 3) % width;
    const y = (i * 67 + frame * 5) % height;
    context.fillRect(x, y, 1, 1);
  }
}

function updateFilmReadout(seconds) {
  const sceneIndex = Math.min(filmScenes.length - 1, Math.floor(seconds / 5));
  if (sceneIndex !== currentScene || seconds !== lastDisplayedSecond) {
    currentScene = sceneIndex;
    filmCaption.textContent = filmScenes[sceneIndex];
    const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
    const remainder = String(seconds % 60).padStart(2, "0");
    filmCounter.textContent = `${String(sceneIndex + 1).padStart(2, "0")} / 12 · ${minutes}:${remainder}`;
    filmProgress.forEach((segment, index) => {
      segment.classList.toggle("done", index < sceneIndex);
      segment.classList.toggle("current", index === sceneIndex);
    });
    lastDisplayedSecond = seconds;
  }
}

function renderFilmFrame(timestamp) {
  if (!isPlaying) return;
  if (timestamp - lastFrameAt >= frameDuration || elapsedMs === 0) {
    elapsedMs = Math.min(filmDuration, timestamp - startedAt);
    const frame = reduceMotion
      ? Math.floor(elapsedMs / 5000) * 60
      : Math.floor(elapsedMs / frameDuration);
    const seconds = Math.floor(elapsedMs / 1000);
    updateFilmReadout(seconds);
    if (frame !== lastDrawnFrame) {
      drawAnimation(frame / 12, frame);
      lastDrawnFrame = frame;
    }
    lastFrameAt = timestamp;
    if (elapsedMs >= filmDuration) {
      isPlaying = false;
      filmScreen.classList.remove("is-playing");
      filmAudio.pause();
      filmToggle.textContent = "↻ 重播偶動畫";
      filmToggle.setAttribute("aria-pressed", "false");
      filmRequest = null;
      return;
    }
  }
  filmRequest = window.requestAnimationFrame(renderFilmFrame);
}

filmToggle.addEventListener("click", () => {
  if (isPlaying) {
    isPlaying = false;
    window.cancelAnimationFrame(filmRequest);
    filmScreen.classList.remove("is-playing");
    filmAudio.pause();
    filmToggle.textContent = "▶ 繼續播放";
    filmToggle.setAttribute("aria-pressed", "false");
    return;
  }

  if (elapsedMs >= filmDuration) {
    elapsedMs = 0;
    currentScene = 0;
    lastDisplayedSecond = -1;
  }
  isPlaying = true;
  startedAt = performance.now() - elapsedMs;
  lastFrameAt = 0;
  if (!reduceMotion) filmScreen.classList.add("is-playing");
  filmToggle.textContent = "Ⅱ 暫停偶動畫";
  filmToggle.setAttribute("aria-pressed", "true");
  playAmbience();
  filmRequest = window.requestAnimationFrame(renderFilmFrame);
});

filmSound.addEventListener("click", () => {
  ambienceEnabled = !ambienceEnabled;
  filmAudio.muted = !ambienceEnabled;
  filmSound.textContent = ambienceEnabled ? "環境音：開" : "環境音：關";
  filmSound.setAttribute("aria-pressed", String(ambienceEnabled));
  filmAudioStatus.textContent = "";
  if (ambienceEnabled && isPlaying && filmAudio.paused) playAmbience();
});

filmAudio.muted = !ambienceEnabled;
drawAnimation(0, 0);
lastDrawnFrame = 0;
updateFilmReadout(0);
