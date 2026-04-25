let mic;
let fft;
let isStarted = false;
let time = 0;

// THE PALETTE: Electric Teal and Pure Green
const COLORS = [
  '#00FF00', // 0: Pure Green (Horizontal Weft)
  '#00FFFF', // 1: Bright Electric Teal (Vertical Warp)
  '#0000FF', // 2: Pure Blue (Volume Peaks)
  '#000000', // 3: Black
  '#FFFFFF'  // 4: White (Glitch)
];

function setup() {
  let cnv = createCanvas(windowWidth, windowHeight);
  cnv.id('chromaWeave-canvas');
  
  colorMode(HSB, 360, 100, 100, 1);
  rectMode(CENTER); 
  noFill(); 
  
  mic = new p5.AudioIn();
  fft = new p5.FFT(0.8, 64); 
  fft.setInput(mic);
}

function draw() {
  background(0); // Solid black background

  drawNavigation();

  if (!isStarted) {
    drawSyncPrompt(); // Center-aligned standard prompt from Var 08
    return;
  }

  fft.analyze();
  let vol = mic.getLevel();
  let bass = fft.getEnergy("bass");
  let treble = fft.getEnergy("treble"); 

  // Grid Configuration (20x20)
  let cols = 20; 
  let rows = 20;
  let w = width / cols;
  let h = height / rows;

  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      push();
      translate(i * w + w / 2, j * h + h / 2);
      
      let noiseVal = noise(i * 0.1, j * 0.1, time);
      let angleOffset = map(noiseVal, 0, 1, -PI, PI);
      let isWarp = (i + j) % 2 === 0;
      
      if (isWarp) {
        rotate(angleOffset + (treble * 0.03));
      } else {
        rotate(HALF_PI + angleOffset + (bass * 0.03));
      }

      // Physics: Variable length ribbons (v22 style)
      let cellSize = map(bass, 0, 255, w * 3, w * 7);
      let morph = map(treble, 0, 255, w * 0.5, w * 1.3);
      
      let currentWeight = max(3.0, vol * 25);
      let strokeCol;

      // Color logic: Teal Warp, Green Weft, Blue peaks
      let isGlitch = random() > 0.994; 
      
      if (isGlitch) {
        strokeCol = color(COLORS[4]); // White
        currentWeight = 15; 
        translate(random(-30, 30), random(-30, 30));
      } else if (vol > 0.4) {
        strokeCol = color(COLORS[2]); // Blue Peaks
      } else if (isWarp) {
        strokeCol = color(COLORS[1]); // Bright Teal (Vertical)
      } else {
        strokeCol = color(COLORS[0]); // Green (Horizontal)
      }

      strokeCol.setAlpha(140); 
      stroke(strokeCol);
      strokeWeight(currentWeight);
      
      if (currentWeight > 0) {
        rect(0, 0, cellSize, morph, 20); 
      }
      pop();
    }
  }
  
  // Slower master clock for meditative movement
  time += 0.0035; 
}

// --- EXACT MATCH SYNC PROMPT (FROM VARIATION 08) ---
function drawSyncPrompt() {
  push();
  stroke(255, 0.6); 
  strokeWeight(1);
  noFill();
  translate(width/2, height/2);
  circle(0, 0, 80 + sin(frameCount * 0.1) * 15);
  
  fill(255);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(11);
  textStyle(BOLD);
  textFont('Inter');
  text("TOUCH TO START WEAVE", 0, 0);
  pop();
}

function drawNavigation() {
  push();
  textFont('Inter');
  noStroke();
  textAlign(RIGHT, TOP);

  let isOverHome = (mouseX > width - 100 && mouseX < width - 40 && mouseY > 30 && mouseY < 55);
  
  textSize(14);
  textStyle(BOLD);
  fill(255, isOverHome ? 255 : 180); 
  text("HOME", width - 40, 40);

  textSize(11);
  textStyle(NORMAL);
  fill(255, 100); 
  text("VARIATION 09", width - 40, 62);
  
  if (isOverHome) cursor(HAND); 
  pop();
}

function mousePressed() {
  if (mouseX > width - 100 && mouseX < width - 40 && mouseY > 30 && mouseY < 55) {
    window.location.href = 'https://riannaphillips152-crypto.github.io/CHROMAWEAVE/';
    return;
  }
  if (!isStarted) initAudio();
}

function touchStarted() {
  if (mouseX > width - 100 && mouseX < width - 40 && mouseY > 30 && mouseY < 55) {
    window.location.href = 'https://riannaphillips152-crypto.github.io/CHROMAWEAVE/';
    return false;
  }
  if (!isStarted) initAudio();
  return false; 
}

function initAudio() {
  userStartAudio().then(() => {
    mic.start(); 
    isStarted = true;
  });
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}