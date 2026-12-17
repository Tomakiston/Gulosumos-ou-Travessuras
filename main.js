const Engine = Matter.Engine;
const World = Matter.World;
const Bodies = Matter.Bodies;
const Body = Matter.Body;
const Composite = Matter.Composite;
const Constraint = Matter.Constraint;

let engine;
let world;
let canvas;

let gameState = "menu";

function preload() {
    loadEntityImages();
    loadCandyImage();
}

function setup() {
    canvas = createCanvas(620, 680);

    canvas.parent("game-container");

    noSmooth();
    drawingContext.imageSmoothingEnabled = false;

    engine = Engine.create();
    world = engine.world;
}

function draw() {
    if (gameState === "menu") {
        drawMenu();
    } 
    else if (gameState === "playing") {
        drawGame();
    } 
    else if (gameState === "levelCompleted") {
        renderGame();
        drawLevelCompleted();
    }
}

function drawGame() {
    levelFrame++;

    Engine.update(engine);

    updateCandies();
    renderGame();
    checkLevelCompletion();
}

function renderGame() {
    const level = levels[currentLevel - 1];

    background(level.background);

    drawCandyBucket();
    drawGulosumos();
    drawGulosumosHitboxes();

    drawWalls();
    drawCandies();

    if (gameState === "playing") {
        drawWallPreview();
    }

    drawLevelInterface();
}