const canvas = document.getElementById('pong');
const ctx = canvas.getContext('2d');

// Game settings
const PADDLE_WIDTH = 12, PADDLE_HEIGHT = 80;
const BALL_SIZE = 16;
const PLAYER_X = 20, AI_X = canvas.width - 20 - PADDLE_WIDTH;

// Game state
let playerY = (canvas.height - PADDLE_HEIGHT) / 2;
let aiY = (canvas.height - PADDLE_HEIGHT) / 2;
let ball = {
  x: canvas.width / 2 - BALL_SIZE / 2,
  y: canvas.height / 2 - BALL_SIZE / 2,
  vx: Math.random() > 0.5 ? 5 : -5,
  vy: (Math.random() - 0.5) * 6
};
let playerScore = 0;
let aiScore = 0;

// Draw everything
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw middle line
  ctx.setLineDash([10, 10]);
  ctx.beginPath();
  ctx.moveTo(canvas.width/2, 0);
  ctx.lineTo(canvas.width/2, canvas.height);
  ctx.strokeStyle = '#444';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.setLineDash([]);

  // Draw scores
  ctx.font = '40px Arial';
  ctx.fillStyle = '#fafafa';
  ctx.textAlign = 'center';
  ctx.fillText(playerScore, canvas.width/4, 50);
  ctx.fillText(aiScore, 3*canvas.width/4, 50);

  // Draw paddles
  ctx.fillStyle = '#fafafa';
  ctx.fillRect(PLAYER_X, playerY, PADDLE_WIDTH, PADDLE_HEIGHT);
  ctx.fillRect(AI_X, aiY, PADDLE_WIDTH, PADDLE_HEIGHT);

  // Draw ball
  ctx.beginPath();
  ctx.arc(ball.x + BALL_SIZE/2, ball.y + BALL_SIZE/2, BALL_SIZE/2, 0, Math.PI*2);
  ctx.fillStyle = '#00e676';
  ctx.fill();
}

// Mouse movement controls player paddle
canvas.addEventListener('mousemove', function(e) {
  const rect = canvas.getBoundingClientRect();
  let mouseY = e.clientY - rect.top;
  playerY = mouseY - PADDLE_HEIGHT / 2;
  // Clamp inside canvas
  playerY = Math.max(0, Math.min(canvas.height - PADDLE_HEIGHT, playerY));
});

// Basic AI for right paddle
function moveAI() {
  let target = ball.y - (PADDLE_HEIGHT - BALL_SIZE)/2;
  // Add some delay/imperfect tracking for challenge
  aiY += (target - aiY) * 0.08;
  // Clamp inside canvas
  aiY = Math.max(0, Math.min(canvas.height - PADDLE_HEIGHT, aiY));
}

// Ball physics
function updateBall() {
  ball.x += ball.vx;
  ball.y += ball.vy;

  // Top/bottom wall collision
  if (ball.y < 0) {
    ball.y = 0;
    ball.vy *= -1;
  }
  if (ball.y + BALL_SIZE > canvas.height) {
    ball.y = canvas.height - BALL_SIZE;
    ball.vy *= -1;
  }

  // Player paddle collision
  if (
    ball.x <= PLAYER_X + PADDLE_WIDTH &&
    ball.y + BALL_SIZE > playerY &&
    ball.y < playerY + PADDLE_HEIGHT
  ) {
    ball.x = PLAYER_X + PADDLE_WIDTH;
    ball.vx *= -1;
    // Add some "spin" based on hit position
    ball.vy += ((ball.y + BALL_SIZE/2) - (playerY + PADDLE_HEIGHT/2)) * 0.2;
  }

  // AI paddle collision
  if (
    ball.x + BALL_SIZE >= AI_X &&
    ball.y + BALL_SIZE > aiY &&
    ball.y < aiY + PADDLE_HEIGHT
  ) {
    ball.x = AI_X - BALL_SIZE;
    ball.vx *= -1;
    // Add some "spin"
    ball.vy += ((ball.y + BALL_SIZE/2) - (aiY + PADDLE_HEIGHT/2)) * 0.2;
  }

  // Score logic
  if (ball.x < 0) {
    aiScore++;
    resetBall();
  }
  if (ball.x + BALL_SIZE > canvas.width) {
    playerScore++;
    resetBall();
  }
}

// Reset ball to center
function resetBall() {
  ball.x = canvas.width / 2 - BALL_SIZE / 2;
  ball.y = canvas.height / 2 - BALL_SIZE / 2;
  ball.vx = (Math.random() > 0.5 ? 5 : -5) * (Math.random() * 0.7 + 0.7);
  ball.vy = (Math.random() - 0.5) * 6;
}

// Main game loop
function loop() {
  moveAI();
  updateBall();
  draw();
  requestAnimationFrame(loop);
}

// Start game
draw();
loop();