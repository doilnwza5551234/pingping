const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let paddleWidth, paddleHeight, paddleMargin;

function initDimensions() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    paddleWidth = Math.max(canvas.width * 0.25, 80);
    paddleHeight = 15;
    paddleMargin = 20;

    player.width = paddleWidth;
    player.height = paddleHeight;
    player.y = canvas.height - paddleMargin - paddleHeight;

    computer.width = paddleWidth;
    computer.height = paddleHeight;
    computer.y = paddleMargin;

    net.y = canvas.height / 2 - 1;
    net.width = canvas.width;
}

const player = {
    x: 0, y: 0, width: 0, height: 0,
    color: "#FFF",
    score: 0
};

const computer = {
    x: 0, y: 0, width: 0, height: 0,
    color: "#FFF",
    score: 0
};

const ball = {
    x: 0,
    y: 0,
    radius: 10,
    speed: 5,
    velocityX: 5,
    velocityY: 5,
    color: "#05EDFF"
};

const net = {
    x: 0, y: 0, width: 0, height: 2,
    color: "#FFF"
};

function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.speed = 5;
    // Serve ball towards player who just scored, or random if starting
    ball.velocityY = (Math.random() > 0.5 ? 5 : -5);
    ball.velocityX = (Math.random() > 0.5 ? 5 : -5);
}

// Draw functions
function drawRect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
}

function drawCircle(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2, false);
    ctx.closePath();
    ctx.fill();
}

function drawText(text, x, y, color) {
    ctx.fillStyle = color;
    ctx.font = "35px sans-serif";
    ctx.fillText(text, x, y);
}

function drawNet() {
    for (let i = 0; i <= canvas.width; i += 15) {
        drawRect(i, net.y, 10, net.height, net.color);
    }
}

function render() {
    // Clear canvas
    drawRect(0, 0, canvas.width, canvas.height, "#000");

    // Draw net
    drawNet();

    // Draw scores
    drawText(computer.score, 20, canvas.height / 2 - 30, "#FFF");
    drawText(player.score, 20, canvas.height / 2 + 50, "#FFF");

    // Draw paddles
    drawRect(player.x, player.y, player.width, player.height, player.color);
    drawRect(computer.x, computer.y, computer.width, computer.height, computer.color);

    // Draw ball
    drawCircle(ball.x, ball.y, ball.radius, ball.color);
}

function collision(b, p) {
    let bTop = b.y - b.radius;
    let bBottom = b.y + b.radius;
    let bLeft = b.x - b.radius;
    let bRight = b.x + b.radius;

    let pTop = p.y;
    let pBottom = p.y + p.height;
    let pLeft = p.x;
    let pRight = p.x + p.width;

    return pLeft < bRight && pTop < bBottom && pRight > bLeft && pBottom > bTop;
}

function update() {
    ball.x += ball.velocityX;
    ball.y += ball.velocityY;

    // AI
    let computerLevel = 0.1;
    computer.x += ((ball.x - (computer.x + computer.width / 2))) * computerLevel;

    // Boundaries for paddles
    if (computer.x < 0) computer.x = 0;
    if (computer.x + computer.width > canvas.width) computer.x = canvas.width - computer.width;

    if (player.x < 0) player.x = 0;
    if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;

    // Ball wall collision (left/right)
    if (ball.x + ball.radius > canvas.width || ball.x - ball.radius < 0) {
        ball.velocityX = -ball.velocityX;
    }

    // Scoring (top/bottom)
    if (ball.y - ball.radius < 0) {
        player.score++;
        resetBall();
    } else if (ball.y + ball.radius > canvas.height) {
        computer.score++;
        resetBall();
    }

    // Paddle collision
    let currentPaddle = (ball.y < canvas.height / 2) ? computer : player;

    if (collision(ball, currentPaddle)) {
        let collidePoint = (ball.x - (currentPaddle.x + currentPaddle.width / 2));
        collidePoint = collidePoint / (currentPaddle.width / 2);

        let angleRad = (Math.PI / 4) * collidePoint;
        let direction = (ball.y < canvas.height / 2) ? 1 : -1;

        ball.velocityX = ball.speed * Math.sin(angleRad);
        ball.velocityY = direction * ball.speed * Math.cos(angleRad);

        ball.speed += 0.5;
    }
}

function gameLoop() {
    update();
    render();
    requestAnimationFrame(gameLoop);
}

// Touch event handlers
function handleTouch(e) {
    e.preventDefault();
    let touch = e.touches[0];
    player.x = touch.clientX - player.width / 2;
}

canvas.addEventListener("touchmove", handleTouch, { passive: false });
canvas.addEventListener("touchstart", handleTouch, { passive: false });

window.addEventListener('resize', () => {
    initDimensions();
    resetBall();
});

// Init
initDimensions();
player.x = canvas.width / 2 - player.width / 2;
computer.x = canvas.width / 2 - computer.width / 2;
resetBall();
gameLoop();
