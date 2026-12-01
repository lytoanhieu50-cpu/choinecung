
/* ===== HIẾU MINI GAME ENGINE ===== */

(() => {
  const canvas = document.getElementById("hiCanvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const scoreText = document.getElementById("hiScore");
  const bestText = document.getElementById("hiBest");
  const message = document.getElementById("hiMessage");
  const startBtn = document.getElementById("hiStart");
  const jumpBtn = document.getElementById("hiJump");

  let W = 800;
  let H = 230;
  let running = false;
  let gameOver = false;
  let score = 0;
  let best = 0;
  let speed = 260;
  let lastTime = 0;
  let spawnTimer = 0;
  let obstacles = [];
  let clouds = [];

  try {
    best = Number(localStorage.getItem("hieuGameBest")) || 0;
  } catch (e) {}

  bestText.textContent = best;

  const player = {
    x: 65,
    y: 0,
    w: 38,
    h: 38,
    vy: 0,
    jumping: false
  };

  function ground() {
    return H - 38;
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    W = rect.width || 800;
    H = rect.height || 230;
    canvas.width = W;
    canvas.height = H;
    player.x = Math.min(65, W * 0.15);
    player.y = ground() - player.h;
    draw();
  }

  function reset() {
    score = 0;
    speed = 260;
    spawnTimer = 0;
    obstacles = [];
    player.y = ground() - player.h;
    player.vy = 0;
    player.jumping = false;
    scoreText.textContent = "0";
  }

 function start() {
  if (running) return;

  reset();

  document.getElementById("hiVictoryImage")
    .classList.remove("show");

  document.querySelector(".hi-game-box")
    .classList.remove("hi-victory");

  message.classList.remove("hi-win");

  running = true;
  gameOver = false;
  message.textContent = "你加油！😂";
  startBtn.textContent = "🔄 重新開始";
  lastTime = 0;

  requestAnimationFrame(loop);
}

  function jump() {
    if (!running || player.jumping) return;

    player.vy = -570;
    player.jumping = true;
  }

  function endGame() {
    running = false;
    gameOver = true;

    message.textContent =
      "🤣 Hiếu bị bắt rồi! Điểm: " + Math.floor(score);

    if (Math.floor(score) > best) {
      best = Math.floor(score);
      bestText.textContent = best;

      try {
        localStorage.setItem("hieuGameBest", best);
      } catch (e) {}
    }

    startBtn.textContent = "🔄 Chơi lại";
    draw();
  }

  function spawnObstacle() {
    const types = ["🤡", "💩", "🧟", "🐸"];
    obstacles.push({
      x: W + 20,
      y: ground() - 36,
      w: 34,
      h: 36,
      emoji: types[Math.floor(Math.random() * types.length)]
    });
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Bầu trời
    ctx.fillStyle = "#dff6ff";
    ctx.fillRect(0, 0, W, H);

    // Mây
    ctx.font = "25px Arial";
    ctx.fillText("☁️", W * 0.25, 55);
    ctx.fillText("☁️", W * 0.72, 80);

    // Mặt đất
    ctx.fillStyle = "#8edb91";
    ctx.fillRect(0, ground(), W, H - ground());

    ctx.fillStyle = "#4baf68";
    ctx.fillRect(0, ground(), W, 5);

    // Nhân vật Hiếu
    ctx.font = "36px Arial";
    ctx.textAlign = "center";
    ctx.fillText(
      "😎",
      player.x + player.w / 2,
      player.y + 34
    );

    // Chướng ngại vật
    obstacles.forEach(o => {
      ctx.font = "32px Arial";
      ctx.fillText(o.emoji, o.x + 17, o.y + 31);
    });

    ctx.textAlign = "left";
  }

  function loop(time) {
    if (!running) return;

    if (!lastTime) lastTime = time;
    const dt = Math.min((time - lastTime) / 1000, 0.035);
    lastTime = time;

    // Trọng lực
    player.vy += 1500 * dt;
    player.y += player.vy * dt;

    if (player.y >= ground() - player.h) {
      player.y = ground() - player.h;
      player.vy = 0;
      player.jumping = false;
    }

    // Tăng tốc độ
    speed += 8 * dt;
   score += dt * 10;
scoreText.textContent = Math.floor(score);

// Đạt 200 điểm là chiến thắng
if (score >= 200) {
  score = 200;
  scoreText.textContent = 200;
  running = false;
  message.textContent = "🎉 你獲勝！太厲害了!";
  document.getElementById("hiVictoryImage")
  .classList.add("show");
  startBtn.textContent = "🔄 重新遊玩";
  return;
}

    // Sinh chướng ngại vật
    spawnTimer -= dt;

    if (spawnTimer <= 0) {
      spawnObstacle();
      spawnTimer = 1.1 + Math.random() * 0.8;
    }

    obstacles.forEach(o => {
      o.x -= speed * dt;

      // Kiểm tra va chạm
      const hit =
        player.x + 8 < o.x + o.w - 7 &&
        player.x + player.w - 8 > o.x + 7 &&
        player.y + 7 < o.y + o.h - 5 &&
        player.y + player.h - 5 > o.y + 5;

      if (hit) endGame();
    });

    obstacles = obstacles.filter(o => o.x > -60);

    draw();

    if (running) {
      requestAnimationFrame(loop);
    }
  }

  startBtn.addEventListener("click", start);
  jumpBtn.addEventListener("click", jump);
  canvas.addEventListener("pointerdown", jump);

  document.addEventListener("keydown", e => {
    if (
      e.code === "Space" ||
      e.code === "ArrowUp"
    ) {
      if (running) {
        e.preventDefault();
        jump();
      }
    }
  });

  window.addEventListener("resize", resize);

  resize();
})();

function playVictorySound() {
  const AudioContext =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContext) return;

  const audio = new AudioContext();

  const notes = [523, 659, 784, 1047, 784, 1047];

  notes.forEach((frequency, i) => {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.connect(gain);
    gain.connect(audio.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = "sine";

    const start = audio.currentTime + i * 0.18;

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.2, start + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.3);

    oscillator.start(start);
    oscillator.stop(start + 0.32);
  });
}
