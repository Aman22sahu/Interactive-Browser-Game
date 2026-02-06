const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const overlay = document.getElementById("overlay");
const restartBtn = document.getElementById("restart-btn");

let score = 0, maxDistance = 0, lives = 3, gameOver = false, cameraX = 0;
const keys = {};
let jumpPressed = false;
let platforms = [];
let nextPlatformX = 0;

const player = { x: 100, y: 300, w: 35, h: 35, vx: 0, vy: 0, jumpCount: 0, maxJumps: 2 };

function spawnPlatform() {
    const gap = 130 + Math.random() * 160;
    const width = 140 + Math.random() * 180;
    const y = 280 + Math.random() * 140;
    platforms.push({ x: nextPlatformX + gap, y, w: width, h: 15 });
    nextPlatformX += gap + width;
}

function initGame() {
    score = 0; maxDistance = 0; lives = 3; gameOver = false; cameraX = 0;
    player.x = 100; player.y = 300; player.vx = 0; player.vy = 0;
    platforms = [{ x: 0, y: 400, w: 450, h: 15 }];
    nextPlatformX = 450;
    for (let i = 0; i < 10; i++) spawnPlatform();
    overlay.classList.add("hidden");
}

restartBtn.addEventListener("click", initGame);

window.addEventListener("keydown", e => {
    if (e.code === "Space" && !keys.Space) jumpPressed = true;
    keys[e.code] = true;
    if (gameOver && e.code === "Enter") initGame();
});

window.addEventListener("keyup", e => keys[e.code] = false);

function update() {
    if (gameOver) {
        overlay.classList.remove("hidden");
        return;
    }

    let currentSpeed = 6 + (score / 150);
    if (keys.ArrowLeft || keys.KeyA) player.vx = -currentSpeed;
    else if (keys.ArrowRight || keys.KeyD) player.vx = currentSpeed;
    else player.vx *= 0.8;

    player.x += player.vx;
    player.vy += 0.8;
    player.y += player.vy;

    if (player.x > maxDistance) {
        maxDistance = player.x;
        score = Math.floor(maxDistance / 50);
    }

    platforms.forEach(p => {
        if (player.x < p.x + p.w && player.x + player.w > p.x &&
            player.y + player.h <= p.y + player.vy + 6 && player.y + player.h + player.vy >= p.y) {
            player.y = p.y - player.h; player.vy = 0; player.jumpCount = 0;
        }
    });

    if (jumpPressed && player.jumpCount < player.maxJumps) {
        player.vy = player.jumpCount === 0 ? -15 : -12;
        player.jumpCount++;
    }
    jumpPressed = false;

    if (player.x > cameraX + 350) cameraX = player.x - 350;
    if (platforms[platforms.length - 1].x - cameraX < canvas.width) spawnPlatform();

    if (player.y > canvas.height + 50 || player.x < cameraX - 100) {
        lives--;
        if (lives <= 0) gameOver = true;
        else { player.x = cameraX + 150; player.y = 50; player.vy = 0; }
    }

    document.getElementById("score").innerText = score;
    document.getElementById("lives").innerText = lives;
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(-cameraX, 0);
    ctx.shadowBlur = 12; ctx.shadowColor = "#f0f"; ctx.fillStyle = "#f0f";
    platforms.forEach(p => ctx.fillRect(p.x, p.y, p.w, p.h));
    ctx.shadowBlur = 18; ctx.shadowColor = "#0ff"; ctx.fillStyle = "#0ff";
    ctx.fillRect(player.x, player.y, player.w, player.h);
    ctx.restore();
}

function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
}

initGame();
loop();