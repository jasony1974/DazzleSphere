/* ============================================================
   MERMAID TALE SCENE ENGINE

   The HTML marks each reading section with data-scene="name".
   The scene list below assigns colors to each name.
   While scrolling, the script blends from the current scene's
   three colors toward the next scene's three colors.
   ============================================================ */

const SCENES = {
  dawn: {
    colors: ["#d9b690", "#617080", "#17344b"]
  },
  "open-water": {
    colors: ["#3fa8bd", "#0f718f", "#083550"]
  },
  lighthouse: {
    colors: ["#63705d", "#2d3b34", "#111916"]
  },
  blackout: {
    colors: ["#050706", "#000000", "#000000"]
  },
  "deep-lighthouse": {
    colors: ["#283329", "#101612", "#030504"]
  },
  escape: {
    colors: ["#2d9cb3", "#0e6987", "#052d46"]
  }
};

const sceneSections = [...document.querySelectorAll("[data-scene]")];
const gradientLayer = document.querySelector(".gradient-layer");

function hexToRgb(hex) {
  const value = hex.replace("#", "");
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16)
  };
}

function mixColor(from, to, amount) {
  const a = hexToRgb(from);
  const b = hexToRgb(to);
  const channel = key => Math.round(a[key] + (b[key] - a[key]) * amount);
  return `rgb(${channel("r")}, ${channel("g")}, ${channel("b")})`;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function updateBackground() {
  const readingLine = window.scrollY + window.innerHeight * 0.48;

  let currentIndex = 0;
  sceneSections.forEach((section, index) => {
    if (section.offsetTop <= readingLine) currentIndex = index;
  });

  const currentSection = sceneSections[currentIndex];
  const nextSection = sceneSections[currentIndex + 1] || currentSection;
  const currentScene = SCENES[currentSection.dataset.scene];
  const nextScene = SCENES[nextSection.dataset.scene];

  const start = currentSection.offsetTop;
  const end = nextSection.offsetTop;
  const progress = end === start ? 0 : clamp((readingLine - start) / (end - start), 0, 1);

  const mixed = currentScene.colors.map((color, index) =>
    mixColor(color, nextScene.colors[index], progress)
  );

  gradientLayer.style.background =
    `linear-gradient(155deg, ${mixed[0]}, ${mixed[1]} 52%, ${mixed[2]})`;
}

let updateQueued = false;
function requestBackgroundUpdate() {
  if (updateQueued) return;
  updateQueued = true;
  requestAnimationFrame(() => {
    updateBackground();
    updateQueued = false;
  });
}

window.addEventListener("scroll", requestBackgroundUpdate, { passive: true });
window.addEventListener("resize", requestBackgroundUpdate);
window.addEventListener("load", updateBackground);
