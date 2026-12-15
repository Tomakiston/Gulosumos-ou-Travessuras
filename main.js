
const Engine = Matter.Engine;
const World = Matter.World;
const Bodies = Matter.Bodies;
const Body = Matter.Body;
const Composite = Matter.Composite;
const Constraint = Matter.Constraint;

let engine;
let world;
let canvas;

// ==========================================
// ANIMAÇÕES
// ==========================================

let gulosumosFrames = [];
let gulosumosCurrentFrame = 0;
let gulosumosFrameDelay = 10;

let candyBucketFrames = [];
let candyBucketCurrentFrame = 0;
let candyBucketFrameDelay = 10;

// ==========================================
// DOCES
// ==========================================

let candyImg;
let candies = [];

// ==========================================
// CONFIGURAÇÕES DO BALDE
// ==========================================

const BUCKET = {
    x: 130,
    y: 500,
    size: 100,

    // Direção para a qual o balde aponta.
    // -90 = cima
    // 0 = direita
    // 90 = baixo
    // 180 = esquerda
    direction: -90,

    // Distância entre a referência do balde
    // e o ponto de saída dos doces.
    mouthDistance: 26,

    // Ajuste da rotação original da imagem.
    spriteRotationOffset: -90,

    // Posição da imagem em relação ao ponto
    // de referência do balde.
    imageOffsetX: -30,
    imageOffsetY: -30
};

// ==========================================
// CONFIGURAÇÕES DOS DOCES
// ==========================================

const CANDY = {
    speed: 3,

    width: 60,
    height: 24,

    // Intervalo entre os disparos, em frames.
    spawnInterval: 17,

    // Faz a imagem do doce acompanhar a direção
    // em que ele está se movimentando.
    rotateWithDirection: true
};

// ==========================================
// CARREGAMENTO DAS IMAGENS
// ==========================================

function preload() {
    gulosumosFrames.push(
        loadImage("images/gulosumos.png"),
        loadImage("images/gulosumos-eating.png")
    );

    candyBucketFrames.push(
        loadImage("images/halloween-candy-bucket.png"),
        loadImage("images/halloween-candy-bucket-open.png")
    );

    candyImg = loadImage("images/candy.png");
}

// ==========================================
// CONFIGURAÇÃO INICIAL
// ==========================================

function setup() {
    canvas = createCanvas(620, 680);

    noSmooth();
    drawingContext.imageSmoothingEnabled = false;

    // Inicialização do Matter.js.
    engine = Engine.create();
    world = engine.world;

    // Cria o primeiro doce.
    spawnCandy();
}

// ==========================================
// LOOP PRINCIPAL
// ==========================================

function draw() {
    background("#34e3af");

    // Atualiza o Matter.js.
    // Ele continua disponível para as futuras colisões.
    Engine.update(engine);

    // Cria novos doces em intervalos regulares.
    if (frameCount % CANDY.spawnInterval === 0) {
        spawnCandy();
    }

    // Atualiza a posição dos doces.
    moveCandy();

    // Desenha os elementos.
    drawCandyBucket();
    drawGulosumos();
    drawCandies();
}

// ==========================================
// PERSONAGEM: GULOSUMOS
// ==========================================

function drawGulosumos() {
    push();

    translate(410, 550);
    rotate(-HALF_PI);

    if (frameCount % gulosumosFrameDelay === 0) {
        gulosumosCurrentFrame++;

        if (gulosumosCurrentFrame >= gulosumosFrames.length) {
            gulosumosCurrentFrame = 0;
        }
    }

    imageMode(CORNER);

    image(
        gulosumosFrames[gulosumosCurrentFrame],
        -10,
        -50,
        160,
        160
    );

    pop();
}

// ==========================================
// BALDE DE DOCES
// ==========================================

function drawCandyBucket() {
    push();

    translate(BUCKET.x, BUCKET.y);

    // A imagem acompanha a direção configurada.
    const spriteRotation = radians(
        BUCKET.direction + BUCKET.spriteRotationOffset
    );

    rotate(spriteRotation);

    if (frameCount % candyBucketFrameDelay === 0) {
        candyBucketCurrentFrame++;

        if (candyBucketCurrentFrame >= candyBucketFrames.length) {
            candyBucketCurrentFrame = 0;
        }
    }

    imageMode(CENTER);

    image(
        candyBucketFrames[candyBucketCurrentFrame],
        BUCKET.imageOffsetX,
        BUCKET.imageOffsetY,
        BUCKET.size,
        BUCKET.size
    );

    pop();
}

// ==========================================
// CRIAÇÃO DOS DOCES
// ==========================================

function spawnCandy() {
    // Transforma o ângulo configurado em radianos.
    const angle = radians(BUCKET.direction);

    // Calcula o ponto de saída dos doces.
    const startX = BUCKET.x + cos(angle) * BUCKET.mouthDistance;
    const startY = BUCKET.y + sin(angle) * BUCKET.mouthDistance;

    // Calcula a velocidade horizontal e vertical.
    const velocityX = cos(angle) * CANDY.speed;
    const velocityY = sin(angle) * CANDY.speed;

    // Adiciona o novo doce à lista.
    candies.push({
        x: startX,
        y: startY,

        velocityX: velocityX,
        velocityY: velocityY,

        angle: angle
    });
}

// ==========================================
// MOVIMENTAÇÃO DOS DOCES
// ==========================================

function moveCandy() {
    for (let i = 0; i < candies.length; i++) {
        candies[i].x += candies[i].velocityX;
        candies[i].y += candies[i].velocityY;
    }

    // Remove os doces que saíram da tela.
    candies = candies.filter(candy => {
        return (
            candy.x > -100 &&
            candy.x < width + 100 &&
            candy.y > -100 &&
            candy.y < height + 100
        );
    });
}

// ==========================================
// DESENHO DOS DOCES
// ==========================================

function drawCandies() {
    for (let i = 0; i < candies.length; i++) {
        const candy = candies[i];

        push();

        translate(candy.x + 30, candy.y);

        // Rotaciona a imagem de acordo com a trajetória.
        if (CANDY.rotateWithDirection) {
            rotate(candy.angle + HALF_PI);
        }

        imageMode(CENTER);

        image(
            candyImg,
            0,
            0,
            CANDY.width,
            CANDY.height
        );

        pop();
    }
}
