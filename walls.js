
let walls = [];

let isDrawingWall = false;
let wallStart = null;

const wallConfig = {
    thickness: 14,
    minLength: 15,
    color: "#383c43",
    previewColor: "#5d5d5d",
    maxWalls: 2,

    angleSnap: 15
};

function startWall() {
    if (walls.length >= wallConfig.maxWalls) {
        return;
    }

    isDrawingWall = true;

    wallStart = {
        x: mouseX,
        y: mouseY
    };
}

function getSnappedEnd() {
    // Posição do mouse dentro do canvas.
    const endX = constrain(mouseX, 0, width);
    const endY = constrain(mouseY, 0, height);

    const dx = endX - wallStart.x;
    const dy = endY - wallStart.y;

    let length = Math.hypot(dx, dy);

    // Calcula o ângulo original.
    const angle = atan2(dy, dx);

    // Converte o intervalo para radianos.
    const snap = radians(wallConfig.angleSnap);

    // Encaixa no ângulo permitido mais próximo.
    const snappedAngle =
        Math.round(angle / snap) * snap;

    const directionX = cos(snappedAngle);
    const directionY = sin(snappedAngle);

    // Limita o comprimento para que a parede
    // não ultrapasse os limites do canvas.
    if (directionX > 0.000001) {
        length = Math.min(
            length,
            (width - wallStart.x) / directionX
        );
    } else if (directionX < -0.000001) {
        length = Math.min(
            length,
            -wallStart.x / directionX
        );
    }

    if (directionY > 0.000001) {
        length = Math.min(
            length,
            (height - wallStart.y) / directionY
        );
    } else if (directionY < -0.000001) {
        length = Math.min(
            length,
            -wallStart.y / directionY
        );
    }

    // Calcula a nova posição final.
    return {
        x: wallStart.x + directionX * length,
        y: wallStart.y + directionY * length
    };
}

function finishWall() {
    if (!isDrawingWall) {
        return;
    }

    const end = getSnappedEnd();

    createWall(
        wallStart.x,
        wallStart.y,
        end.x,
        end.y
    );

    isDrawingWall = false;
    wallStart = null;
}

function createWall(x1, y1, x2, y2) {
    if (walls.length >= wallConfig.maxWalls) {
        return;
    }

    const length = dist(x1, y1, x2, y2);

    if (length < wallConfig.minLength) {
        return;
    }

    const centerX = (x1 + x2) / 2;
    const centerY = (y1 + y2) / 2;

    const angle = atan2(y2 - y1, x2 - x1);

    // Raio das extremidades arredondadas.
    const radius = Math.min(
        wallConfig.thickness / 2,
        length / 2
    );

    const wall = Bodies.rectangle(
        centerX,
        centerY,
        length,
        wallConfig.thickness,
        {
            isStatic: true,
            angle: angle,
            label: "wall",

            chamfer: {
                radius: radius,
                quality: 8
            }
        }
    );

    Composite.add(world, wall);

    walls.push(wall);
}

function drawWalls() {
    push();

    fill(wallConfig.color);
    noStroke();

    for (let i = 0; i < walls.length; i++) {
        const wall = walls[i];

        beginShape();

        for (let j = 0; j < wall.vertices.length; j++) {
            vertex(
                wall.vertices[j].x,
                wall.vertices[j].y
            );
        }

        endShape(CLOSE);
    }

    pop();
}

function drawWallPreview() {
    if (!isDrawingWall) {
        return;
    }

    const end = getSnappedEnd();

    const length = dist(
        wallStart.x,
        wallStart.y,
        end.x,
        end.y
    );

    const angle = atan2(
        end.y - wallStart.y,
        end.x - wallStart.x
    );

    push();

    translate(
        (wallStart.x + end.x) / 2,
        (wallStart.y + end.y) / 2
    );

    rotate(angle);

    rectMode(CENTER);

    noStroke();
    fill(wallConfig.previewColor);

    rect(
        0,
        0,
        length,
        wallConfig.thickness,
        wallConfig.thickness / 2
    );

    pop();
}

function clearWalls() {
    for (let i = 0; i < walls.length; i++) {
        Composite.remove(world, walls[i]);
    }

    walls = [];

    isDrawingWall = false;
    wallStart = null;
}
