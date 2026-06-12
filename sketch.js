/* ============================================================
   AgroHerói 2.0 — Edição Sustentabilidade & Biodiversidade
   Versão Final Corrigida e Completa
   ============================================================ */

const W = 860;
const H = 540;

let gameState = "MENU";
let score = 0;
let lives = 3;
let level = 0;
let frameCounter = 0;
let combo = 0;
let lastHarvestTime = 0;

// Objetos
let farmer;
let plots = [];
let drops = [];
let bees = [];
let clouds = [];
let birds = [];
let particles = [];
let messages = [];
let stars = [];
let flowers = [];

// Configurações
const PHASE_CONFIG = [
  { label: "🌱 Fase 1 — Plantio Consciente", plotCount: 4, target: 150 },
  { label: "🌿 Fase 2 — Equilíbrio Biológico", plotCount: 5, target: 350 },
  { label: "🌽 Fase 3 — Biodiversidade Total", plotCount: 6, target: 650 },
  { label: "🚜 Fase 4 — Mestre Sustentável", plotCount: 7, target: 1000 },
];

const EDU_MESSAGES = [
  "🐝 Abelhas saudáveis aumentam a colheita em até 30%!",
  "🧪 O controle biológico usa a própria natureza contra pragas.",
  "🌻 Flores nas bordas da plantação atraem polinizadores.",
  "📈 Colheitas rápidas geram bônus de combo sustentável!",
  "💧 Irrigação por gotejamento é o futuro do agro.",
  "🐞 Joaninhas são aliadas naturais contra pulgões.",
  "🌾 A rotação de culturas mantém o solo rico em nutrientes.",
  "🤝 Agro sustentável une tecnologia e respeito à terra.",
];

const HARVEST_EMOJIS = ["🌽", "🍅", "🥕", "🥦", "🍓", "🫑", "🥬", "🌻"];
const WEED_EMOJI = "🪲";

function setup() {
  let cnv = createCanvas(W, H);
  cnv.parent("canvas-container");
  initMenu();
}

function draw() {
  frameCounter++;
  if (gameState === "MENU") drawMenu();
  else if (gameState === "PLAY") drawPlay();
  else if (gameState === "GAMEOVER") drawGameOver();
  else if (gameState === "WIN") drawWin();
}

// ── MENU ──
function initMenu() {
  clouds = [];
  for (let i = 0; i < 5; i++) clouds.push({ x: random(W), y: random(40, 120), speed: random(0.3, 0.7), size: random(60, 120) });
  birds = [];
  for (let i = 0; i < 4; i++) birds.push({ x: random(W), y: random(60, 180), speed: random(0.8, 1.8) });
}

function drawMenu() {
  drawSky();
  updateClouds();
  drawField();
  
  fill(255, 255, 255, 220);
  stroke(40, 120, 40);
  strokeWeight(3);
  rectMode(CENTER);
  rect(W / 2, H / 2 - 10, 620, 390, 30);

  noStroke();
  fill(27, 94, 32);
  textAlign(CENTER, CENTER);
  textSize(46);
  textStyle(BOLD);
  text("🌱 AgroHerói 2.0", W / 2, H / 2 - 135);

  textSize(18);
  textStyle(NORMAL);
  fill(60, 100, 40);
  text("Edição Sustentabilidade & Biodiversidade", W / 2, H / 2 - 90);

  textSize(15);
  fill(50, 80, 30);
  textAlign(LEFT);
  let ix = W/2 - 250;
  text("🧑‍🌾 Mova com o MOUSE (o fazendeiro segue você)", ix, H / 2 - 45);
  text("💧 CLIQUE ou ESPAÇO: Plantar / Irrigar / Colher", ix, H / 2 - 20);
  text("🐞 Controle Biológico: Elimine pragas (🪲) para bônus extras", ix, H / 2 + 5);
  text("🐝 Cuidado com Abelhas: Elas precisam de flores (🌻) para energia", ix, H / 2 + 30);
  text("📈 Combo: Colha rápido para multiplicar seus pontos!", ix, H / 2 + 55);

  textAlign(CENTER);
  let bx = W / 2, by = H / 2 + 135;
  let hover = dist(mouseX, mouseY, bx, by) < 70;
  fill(hover ? color(56, 142, 60) : color(27, 94, 32));
  stroke(255);
  rect(bx, by, 220, 55, 28);
  noStroke();
  fill(255);
  textSize(22);
  text("▶ INICIAR", bx, by);
}

// ── JOGO ──
function startGame() {
  score = 0;
  lives = 3;
  level = 0;
  combo = 0;
  frameCounter = 0;
  drops = [];
  particles = [];
  messages = [];
  stars = [];
  flowers = [];
  
  farmer = { x: W / 2, y: H - 110, emoji: "🧑‍🌾", watering: false, waterTimer: 0 };
  initLevel();
  gameState = "PLAY";
}

function initLevel() {
  let cfg = PHASE_CONFIG[level] || PHASE_CONFIG[PHASE_CONFIG.length - 1];
  plots = [];
  let spacing = (W - 100) / cfg.plotCount;
  for (let i = 0; i < cfg.plotCount; i++) {
    plots.push({
      x: 50 + spacing * i + spacing / 2,
      y: H - 155,
      w: min(spacing - 15, 85),
      stage: 0, 
      growTimer: 0,
      growMax: random(250, 400),
      waterLevel: 0,
      harvestEmoji: random(HARVEST_EMOJIS),
      harvestTimer: 0
    });
  }
  
  bees = [];
  for (let i = 0; i < 3 + level; i++) {
    bees.push({ x: random(W), y: random(100, 300), vx: random(-2, 2), vy: random(-1, 1), energy: 100, angle: 0 });
  }
  
  flowers = [];
  spawnMessage(cfg.label, W / 2, H / 2, color(27, 94, 32), 150, 24);
}

function drawPlay() {
  drawSky();
  updateClouds();
  drawField();
  drawPlots();
  updateBees();
  updateFlowers();
  updateFarmer();
  updateParticles();
  updateStars();
  updateMessages();
  updateDrops();
  drawHUD();
  checkLevelProgress();
}

function drawPlots() {
  for (let p of plots) {
    fill(101, 67, 33);
    stroke(80, 50, 20);
    strokeWeight(2);
    rectMode(CENTER);
    rect(p.x, p.y, p.w, 35, 8);
    
    if (p.stage === 1 || p.stage === 2) {
      if (p.waterLevel > 10) {
        let beeBonus = 0;
        for (let b of bees) { if (b.energy > 0 && dist(p.x, p.y, b.x, b.y) < 80) beeBonus += 0.5; }
        p.growTimer += (1 + beeBonus);
        p.waterLevel -= 0.12;
      }
      if (p.stage === 1 && p.growTimer > p.growMax * 0.4) p.stage = 2;
      if (p.stage === 2 && p.growTimer >= p.growMax) p.stage = 3;
    }
    
    if (p.stage === 3) {
      p.harvestTimer++;
      if (p.harvestTimer > 350) {
        p.stage = 5;
        combo = 0;
        lives--;
        spawnMessage("⚠️ Colheita perdida!", p.x, p.y - 40, color(200, 0, 0), 100, 16);
        if (lives <= 0) gameState = "GAMEOVER";
      }
    }

    noStroke();
    textAlign(CENTER, CENTER);
    textSize(32);
    if (p.stage === 1) text("🌱", p.x, p.y - 25);
    else if (p.stage === 2) text("🌿", p.x, p.y - 28);
    else if (p.stage === 3) {
      let bounce = sin(frameCounter * 0.2) * 5;
      text(p.harvestEmoji, p.x, p.y - 30 + bounce);
    }
    else if (p.stage === 5) text(WEED_EMOJI, p.x, p.y - 25);

    if (p.stage > 0 && p.stage < 4) {
      fill(60, 60, 60, 150);
      rect(p.x, p.y + 22, p.w - 10, 6, 3);
      fill(100, 180, 255);
      let bw = p.w - 10;
      rect(p.x - bw/2 + (bw * p.waterLevel/100)/2, p.y + 22, bw * p.waterLevel/100, 6, 3);
    }
  }
}

function updateBees() {
  for (let b of bees) {
    b.x += b.vx;
    b.y += b.vy;
    b.angle += 0.1;
    b.energy -= 0.06;
    
    if (frameCounter % 60 === 0) { b.vx = random(-2.5, 2.5); b.vy = random(-1.5, 1.5); }
    if (b.x < 20 || b.x > W - 20) b.vx *= -1;
    if (b.y < 50 || b.y > H - 200) b.vy *= -1;
    
    for (let f of flowers) {
      if (dist(b.x, b.y, f.x, f.y) < 35) {
        b.energy = min(100, b.energy + 0.8);
        f.life -= 0.2;
      }
    }
    
    push();
    translate(b.x, b.y);
    rotate(sin(b.angle) * 0.2);
    textSize(24);
    textAlign(CENTER, CENTER);
    text("🐝", 0, 0);
    noStroke();
    fill(0, 100); rect(0, 20, 24, 4, 2);
    fill(b.energy > 30 ? color(255, 235, 59) : color(255, 82, 82));
    rect(-12 + (24 * b.energy/100)/2, 20, 24 * b.energy/100, 4, 2);
    pop();
    
    if (b.energy <= 0) {
      b.energy = 0; b.vy = 3;
      if (b.y > H) {
        b.x = random(W); b.y = 100; b.energy = 60;
        score = max(0, score - 30);
        spawnMessage("🐝 Abelha cansada! Plante flores 🌻", W/2, 80, color(200, 0, 0), 120, 16);
      }
    }
  }
}

function updateFlowers() {
  for (let i = flowers.length - 1; i >= 0; i--) {
    let f = flowers[i];
    textSize(26);
    textAlign(CENTER, CENTER);
    text("🌻", f.x, f.y);
    if (f.life <= 0) flowers.splice(i, 1);
  }
}

function handleAction() {
  for (let p of plots) {
    if (abs(farmer.x - p.x) < 45) {
      if (p.stage === 0) {
        p.stage = 1; p.waterLevel = 60; p.growTimer = 0; score += 10; spawnStar(p.x, p.y - 40);
      } else if (p.stage === 1 || p.stage === 2) {
        p.waterLevel = min(100, p.waterLevel + 45); spawnDrop(p.x, p.y - 30);
      } else if (p.stage === 3) {
        let now = millis();
        if (now - lastHarvestTime < 2500) combo++; else combo = 1;
        lastHarvestTime = now;
        let points = 20 * combo;
        score += points;
        p.stage = 0; p.harvestTimer = 0; p.harvestEmoji = random(HARVEST_EMOJIS);
        spawnHarvestBurst(p.x, p.y - 40, p.harvestEmoji);
        spawnMessage("+" + points + " (Combo x" + combo + ")", p.x, p.y - 65, color(255, 215, 0), 90, 22);
        if (random() < 0.35) {
          flowers.push({ x: p.x + random(-40, 40), y: p.y - 15, life: 120 });
          spawnMessage("🌻 Flor!", p.x, p.y - 85, color(56, 142, 60), 100, 16);
        }
        if (random() < 0.25) spawnEduMessage();
      } else if (p.stage === 5) {
        p.stage = 0; score += 60;
        spawnMessage("🐞 Controle Biológico!", p.x, p.y - 50, color(56, 142, 60), 130, 20);
        spawnStar(p.x, p.y - 75);
      }
    }
  }
}

function updateFarmer() {
  farmer.x = lerp(farmer.x, mouseX, 0.15);
  farmer.x = constrain(farmer.x, 35, W - 35);
  if (farmer.watering) { farmer.waterTimer++; if (farmer.waterTimer > 18) farmer.watering = false; }
  textSize(48); textAlign(CENTER, CENTER); text(farmer.emoji, farmer.x, farmer.y);
  if (farmer.watering) { textSize(22); text("💧", farmer.x + 28, farmer.y - 25 - farmer.waterTimer * 2.2); }
}

function drawHUD() {
  fill(0, 120); noStroke(); rectMode(CORNER); rect(0, 0, W, 55);
  fill(255); textSize(19); textAlign(LEFT, CENTER);
  text("⭐ Pontos: " + score, 25, 27);
  text("🔥 Combo: x" + combo, 190, 27);
  textAlign(CENTER, CENTER);
  text(PHASE_CONFIG[level].label, W/2, 27);
  textAlign(RIGHT, CENTER);
  let hearts = ""; for(let i=0; i<3; i++) hearts += (i < lives ? "❤️" : "🖤");
  text(hearts, W - 25, 27);
  let target = PHASE_CONFIG[level].target;
  fill(60); rect(W/2 - 100, 48, 200, 6, 3);
  fill(0, 255, 0); rect(W/2 - 100, 48, 200 * min(score/target, 1), 6, 3);
}

function checkLevelProgress() {
  if (score >= PHASE_CONFIG[level].target) {
    level++;
    if (level >= PHASE_CONFIG.length) gameState = "WIN"; else initLevel();
  }
  if (frameCounter % 350 === 0) {
    let active = plots.filter(p => p.stage > 0 && p.stage < 4);
    if (active.length > 0) random(active).stage = 5;
  }
}

function drawSky() {
  for (let i = 0; i < H * 0.6; i++) {
    let inter = map(i, 0, H * 0.6, 0, 1);
    stroke(lerpColor(color(135, 206, 250), color(255, 255, 255), inter));
    line(0, i, W, i);
  }
  noStroke(); fill(255, 235, 59); ellipse(W - 85, 75, 65, 65);
}

function drawField() {
  fill(76, 153, 0); rect(0, H * 0.55, W, H * 0.45);
  fill(121, 85, 72); rect(0, H - 180, W, 95);
}

function updateClouds() {
  for (let c of clouds) {
    c.x += c.speed; if (c.x > W + 60) c.x = -60;
    fill(255, 210); noStroke(); ellipse(c.x, c.y, c.size, c.size * 0.6);
  }
}

function spawnDrop(x, y) { drops.push({ x, y, vy: -2.5, life: 35 }); }
function updateDrops() {
  for (let i = drops.length - 1; i >= 0; i--) {
    let d = drops[i]; d.y += d.vy; d.life--;
    textSize(18); text("💧", d.x, d.y);
    if (d.life <= 0) drops.splice(i, 1);
  }
}

function spawnStar(x, y) { stars.push({ x, y, vy: -2.2, life: 55 }); }
function updateStars() {
  for (let i = stars.length - 1; i >= 0; i--) {
    let s = stars[i]; s.y += s.vy; s.life--;
    textSize(22); text("⭐", s.x, s.y);
    if (s.life <= 0) stars.splice(i, 1);
  }
}

function spawnMessage(txt, x, y, col, life, sz) { messages.push({ txt, x, y, col, life, maxLife: life, sz }); }
function updateMessages() {
  for (let i = messages.length - 1; i >= 0; i--) {
    let m = messages[i]; m.life--;
    let alpha = map(m.life, 0, m.maxLife, 0, 255);
    fill(0, alpha * 0.4); textSize(m.sz); text(m.txt, m.x + 1, m.y + 1);
    fill(m.col.levels[0], m.col.levels[1], m.col.levels[2], alpha);
    text(m.txt, m.x, m.y);
    if (m.life <= 0) messages.splice(i, 1);
  }
}

function spawnEduMessage() { spawnMessage(random(EDU_MESSAGES), W/2, H/2 + 60, color(27, 94, 32), 180, 17); }

function spawnHarvestBurst(x, y, emoji) {
  for (let i = 0; i < 6; i++) { particles.push({ x, y, vx: random(-3, 3), vy: random(-5, -2), emoji, life: 65 }); }
}

function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    let p = particles[i]; p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.life--;
    textSize(22); text(p.emoji, p.x, p.y);
    if (p.life <= 0) particles.splice(i, 1);
  }
}

function drawGameOver() {
  background(0, 180); fill(255); textAlign(CENTER, CENTER);
  textSize(50); text("💔 Fim de Jogo", W/2, H/2 - 50);
  textSize(22); text("Pontuação: " + score + "\nClique para tentar novamente", W/2, H/2 + 40);
}

function drawWin() {
  background(27, 94, 32, 200); fill(255); textAlign(CENTER, CENTER);
  textSize(50); text("🏆 AgroHerói Supremo!", W/2, H/2 - 50);
  textSize(22); text("Você salvou o ecossistema!\nPontuação: " + score + "\nClique para jogar de novo", W/2, H/2 + 40);
}

function keyPressed() { if (key === ' ') { farmer.watering = true; handleAction(); } }
function mousePressed() {
  if (gameState === "MENU") startGame();
  else if (gameState === "PLAY") { farmer.watering = true; handleAction(); }
  else if (gameState === "GAMEOVER" || gameState === "WIN") gameState = "MENU";
}
