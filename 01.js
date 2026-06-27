const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

// --- AJUSTE DE TELA CHEIA E ALTA DEFINIÇÃO ---
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    // Se suas imagens forem Pixel Art, mantenha a linha abaixo para não borrar.
    // Se forem imagens de alta resolução, você pode apagá-la.
    ctx.imageSmoothingEnabled = false; 
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);
// ---------------------------------------------

// --- CARREGAMENTO DAS IMAGENS ---
const birdImg = new Image();
birdImg.src = "gabieiei2.png";

const pipeTopImg = new Image();
pipeTopImg.src = "joninao2.png";

const pipeBottomImg = new Image();
pipeBottomImg.src = "joninao3.png";
// ---------------------------------

// Configurações de física adaptadas para telas maiores
const GRAVIDADE = 0.3;
const JUMP = -6.5;
let score = 0;
let gameOver = false;

// Objeto do Pássaro (Aumentamos um pouco o tamanho para telas maiores)
const bird = {
    x: 500, // Um pouco mais para a direita
    y: window.innerHeight / 2,
    width: 100,  
    height: 100, 
    velocity: 20,
    
    draw() {
        ctx.drawImage(birdImg, this.x, this.y, this.width, this.height);
    },
    
    update() {
        this.velocity += GRAVIDADE;
        this.y += this.velocity;
        
        if (this.y + this.height >= canvas.height) {
            this.y = canvas.height - this.height;
            gameOver = true;
        }
        if (this.y <= 0) {
            this.y = 0;
            this.velocity = 0;
        }
    },
    
    jump() {
        this.velocity = JUMP;
    }
};

// Array e configurações dos Canos
const pipes = [];
const PIPE_WIDTH = 150; // Canos ligeiramente maiores para preencher a tela
const PIPE_GAP = 340;  // Espaço entre os canos aumentado para ficar justo
let frameCount = 0;

function generatePipes() {
    // Gera canos a cada 90 frames para manter um fluxo bom em telas largas
    if (frameCount % 140 === 0) {
        // Altura limite para o cano não sumir na tela
        const minHeight = 50;
        const maxHeight = canvas.height - PIPE_GAP - 100;
        const topPipeHeight = Math.floor(Math.random() * (maxHeight - minHeight)) + minHeight;
        
        pipes.push({
            x: canvas.width,
            topHeight: topPipeHeight,
            bottomY: topPipeHeight + PIPE_GAP,
            passed: false
        });
    }
}

function updateAndDrawPipes() {
    for (let i = pipes.length - 1; i >= 0; i--) {
        const p = pipes[i];
        p.x -= 3; // Velocidade ligeiramente maior para compensar telas largas

        // Desenha os canos
        ctx.drawImage(pipeTopImg, p.x, 0, PIPE_WIDTH, p.topHeight);
        ctx.drawImage(pipeBottomImg, p.x, p.bottomY, PIPE_WIDTH, canvas.height - p.bottomY);

        // Colisão  
        if (
            bird.x < p.x + PIPE_WIDTH &&
            bird.x + bird.width > p.x &&
            (bird.y < p.topHeight || bird.y + bird.height > p.bottomY)
        ) {
            gameOver = true;
        }

        // Pontuação
        if (!p.passed && p.x + PIPE_WIDTH < bird.x) {
            score++;
            p.passed = true;
        }

        if (p.x + PIPE_WIDTH < 0) {
            pipes.splice(i, 1);
        }
    }
}

function drawScore() {
    ctx.fillStyle = "#fff";
    ctx.font = "bold 32px Arial";
    ctx.shadowBlur = 4; // Adiciona uma leve sombra para destacar o texto
    ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
    ctx.fillText(`Score: ${score}`, 20, 50);
    ctx.shadowBlur = 0; // Reseta a sombra
}

function resetGame() {
    bird.y = canvas.height / 2;
    bird.velocity = 0;
    pipes.length = 0;
    score = 0;
    gameOver = false;
    frameCount = 0;
}

function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!gameOver) {
        frameCount++;
        bird.update();
        generatePipes();
        updateAndDrawPipes();
    } else {
        ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = "#fff";
        ctx.font = "bold 40px Arial";
        ctx.textAlign = "center";
        ctx.fillText("Game Over", canvas.width / 2, canvas.height / 2 - 20);
        ctx.font = "20px Arial";
        ctx.fillText("Clique, Toque ou Espaço para reiniciar", canvas.width / 2, canvas.height / 2 + 30);
        ctx.textAlign = "start";
    }

    bird.draw();
    drawScore();

    requestAnimationFrame(gameLoop);
}

function handleAction() {
    if (gameOver) {
        resetGame();
    } else {
        bird.jump();
    }
}

window.addEventListener("keydown", (e) => {
    if (e.code === "Space") handleAction();
});
canvas.addEventListener("touchstart", (e) => {
    e.preventDefault(); // Evita o zoom de duplo toque no celular
    handleAction();
});
canvas.addEventListener("mousedown", handleAction);

gameLoop();