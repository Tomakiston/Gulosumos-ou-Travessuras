
const playButton = {
    x: 210,
    y: 310,
    width: 200,
    height: 60
};

const restartButton = {
    x: 450,
    y: 20,
    width: 150,
    height: 40
};

const continueButton = {
    x: 140,
    y: 355,
    width: 340,
    height: 60
};

function drawMenu() {
    background("#49325f");

    drawButton(playButton, "Jogar", 26);
}


function drawLevelInterface() {
    push();

    fill("#39204f");
    noStroke();

    textSize(24);
    textAlign(LEFT, CENTER);

    text("Fase " + currentLevel, 20, 40);

    // Contador de paredes.
    const remainingWalls =
        wallConfig.maxWalls - walls.length;

    if (remainingWalls === 0) {
        fill("#b22222");
    } else {
        fill("#222222");
    }

    textSize(16);

    text(
        "Paredes restantes: " +
        remainingWalls + "/" + wallConfig.maxWalls,
        20,
        75
    );

    // Contador de doces.
    fill("#222222");

    text(
        "Doces consumidos: " +
        eatenCandies + "/" + candyGoal,
        20,
        100
    );

    pop();

    drawButton(restartButton, "Reiniciar (R)", 16);
}




function drawLevelCompleted() {
    push();

    rectMode(CORNER);
    noStroke();

    // Escurece o fundo da fase.
    fill(0, 0, 0, 150);
    rect(0, 0, width, height);

    // Janela de conclusão.
    fill("#39204f");
    stroke("#75449b");
    strokeWeight(4);

    rect(60, 200, 500, 280, 20);

    noStroke();
    textAlign(CENTER, CENTER);

    // Título.
    fill("#ffffff");
    textSize(36);
    textStyle(BOLD);

    text("Fase concluída!", width / 2, 260);

    // Quantidade de doces consumidos.
    fill("#dfcce9");
    textSize(20);
    textStyle(NORMAL);

    text(
        eatenCandies + "/" + candyGoal +
        " doces consumidos",
        width / 2,
        310
    );

    pop();

    // Botão de continuação.
    drawButton(
        continueButton,
        currentLevel < levels.length
            ? "Próxima fase"
            : "Voltar ao menu",
        24
    );
}

function drawButton(
    button,
    label,
    fontSize,
    buttonColor = "#ff8c24",
    hoverColor = "#ffae42",
    textColor = "#39204f",
    boldText = true
) {
    push();

    rectMode(CORNER);

    if (isMouseOver(button)) {
        fill(hoverColor);
    } else {
        fill(buttonColor);
    }

    noStroke();

    rect(
        button.x,
        button.y,
        button.width,
        button.height,
        10
    );

    fill(textColor);
    textSize(fontSize);
    textAlign(CENTER, CENTER);

    if (boldText) {
        textStyle(BOLD);
    } else {
        textStyle(NORMAL);
    }

    text(
        label,
        button.x + button.width / 2,
        button.y + button.height / 2
    );

    pop();
}

function isMouseOver(button) {
    return (
        mouseX >= button.x &&
        mouseX <= button.x + button.width &&
        mouseY >= button.y &&
        mouseY <= button.y + button.height
    );
}


function mousePressed() {
    if (mouseButton !== LEFT) {
        return;
    }

    if (gameState === "menu") {
        if (isMouseOver(playButton)) {
            loadLevel(1);
        }

    } else if (gameState === "playing") {

        if (isMouseOver(restartButton)) {
            restartLevel();
            return;
        }

        if (eatenCandies >= candyGoal) {
            return;
        }

        if (
            mouseX >= 0 &&
            mouseX < width &&
            mouseY >= 0 &&
            mouseY < height
        ) {
            startWall();
        }

    } else if (gameState === "levelCompleted") {

        if (isMouseOver(continueButton)) {
            nextLevel();
        }
    }
}

function mouseReleased() {
    if (gameState === "playing") {
        if (mouseButton === LEFT && isDrawingWall) {
            finishWall();
        }
    }
}

function returnToMenu() {
    gameState = "menu";

    currentLevel = 0;
    levelFrame = 0;

    eatenCandies = 0;
    gulosumosEatingTimer = 0;
    gulosumosMouthHitbox = null;
    gulosumosBodyHitbox = null;

    candies = [];

    clearWalls();

    Composite.clear(world, false, true);
    Engine.clear(engine);
}

function keyPressed() {
    if (
        gameState === "playing" ||
        gameState === "levelCompleted"
    ) {
        if (key === "r" || key === "R") {
            restartLevel();
        }
    }
}