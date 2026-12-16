
let candyImg;
let candies = [];

const candyConfig = {
    speed: 3,
    width: 60,
    height: 24,
    spawnInterval: 17,
    rotateWithDirection: true,

    collisionRadius: 12
};

function loadCandyImage() {
    candyImg = loadImage("images/candy.png");
}

function spawnCandy() {
    const angle = radians(bucketConfig.direction);

    const startX =
        bucketConfig.x +
        cos(angle) * bucketConfig.mouthDistance +
        cos(angle + HALF_PI) * bucketConfig.mouthOffset;

    const startY =
        bucketConfig.y +
        sin(angle) * bucketConfig.mouthDistance +
        sin(angle + HALF_PI) * bucketConfig.mouthOffset;

    const velocityX = cos(angle) * candyConfig.speed;
    const velocityY = sin(angle) * candyConfig.speed;

    // Corpo utilizado apenas para detectar colisões.
    const hitbox = Bodies.circle(
        startX,
        startY,
        candyConfig.collisionRadius
    );

    candies.push({
        x: startX,
        y: startY,

        velocityX: velocityX,
        velocityY: velocityY,

        angle: angle,

        hitbox: hitbox
    });
}

function updateCandies() {
    // Interrompe os disparos ao concluir a fase.
    if (eatenCandies >= candyGoal) {
        return;
    }

    if (levelFrame % candyConfig.spawnInterval === 0) {
        spawnCandy();
    }

    moveCandy();

    checkEatenCandies();
}

function moveCandy() {
    for (let i = 0; i < candies.length; i++) {
        const candy = candies[i];

        // Divide o movimento em passos menores
        // para reduzir falhas de colisão.
        const speed = Math.hypot(
            candy.velocityX,
            candy.velocityY
        );

        const steps = Math.max(1, Math.ceil(speed));

        for (let j = 0; j < steps; j++) {
            candy.x += candy.velocityX / steps;
            candy.y += candy.velocityY / steps;

            Body.setPosition(candy.hitbox, {
                x: candy.x,
                y: candy.y
            });

            checkWallCollision(candy);
        }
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

function checkWallCollision(candy) {
    const collisions = Matter.Query.collides(
        candy.hitbox,
        walls
    );

    for (let i = 0; i < collisions.length; i++) {
        const collision = collisions[i];

        // Obtém a normal apontando da parede
        // para o doce.
        let normalX = collision.normal.x;
        let normalY = collision.normal.y;

        if (collision.bodyB === candy.hitbox) {
            normalX *= -1;
            normalY *= -1;
        }

        // Produto escalar entre a velocidade
        // e a normal da parede.
        const dot =
            candy.velocityX * normalX +
            candy.velocityY * normalY;

        // Reflete apenas se o doce estiver
        // se movendo contra a parede.
        if (dot < 0) {
            candy.velocityX -= 2 * dot * normalX;
            candy.velocityY -= 2 * dot * normalY;

            // Mantém a velocidade constante.
            const speed = Math.hypot(
                candy.velocityX,
                candy.velocityY
            );

            if (speed > 0) {
                candy.velocityX =
                    candy.velocityX / speed *
                    candyConfig.speed;

                candy.velocityY =
                    candy.velocityY / speed *
                    candyConfig.speed;
            }

            // Atualiza o ângulo visual do doce.
            candy.angle = atan2(
                candy.velocityY,
                candy.velocityX
            );
        }

        // Retira o doce de dentro da parede.
        const separation = collision.depth + 0.1;

        candy.x += normalX * separation;
        candy.y += normalY * separation;

        Body.setPosition(candy.hitbox, {
            x: candy.x,
            y: candy.y
        });

        // As demais paredes serão verificadas
        // no próximo passo do movimento.
        break;
    }
}

function checkGulosumosMouthCollision(candy) {
    if (!gulosumosMouthHitbox) {
        return false;
    }

    const collisions = Matter.Query.collides(
        candy.hitbox,
        [gulosumosMouthHitbox]
    );

    return collisions.length > 0;
}

function checkGulosumosBodyCollision(candy) {
    if (!gulosumosBodyHitbox) {
        return null;
    }

    const collisions = Matter.Query.collides(
        candy.hitbox,
        [gulosumosBodyHitbox]
    );

    if (collisions.length === 0) {
        return null;
    }

    return collisions[0];
}

function checkEatenCandies() {
    candies = candies.filter(candy => {
        if (eatenCandies >= candyGoal) {
            return true;
        }

        // Primeiro verifica a boca
        if (checkGulosumosMouthCollision(candy)) {
            eatCandy();
            return false;
        }

        // Depois verifica o corpo
        const bodyCollision = checkGulosumosBodyCollision(candy);

        if (bodyCollision) {
            bounceCandyOnGulosumos(candy, bodyCollision);
        }

        return true;
    });
}

function drawCandies() {
    for (let i = 0; i < candies.length; i++) {
        const candy = candies[i];

        push();

        translate(candy.x, candy.y);

        if (candyConfig.rotateWithDirection) {
            rotate(candy.angle + HALF_PI);
        }

        imageMode(CENTER);

        image(
            candyImg,
            0,
            0,
            candyConfig.width,
            candyConfig.height
        );

        pop();
    }
}

function bounceCandyOnGulosumos(candy, collision) {
    let normalX = collision.normal.x;
    let normalY = collision.normal.y;

    if (collision.bodyB === candy.hitbox) {
        normalX *= -1;
        normalY *= -1;
    }

    const dot =
        candy.velocityX * normalX +
        candy.velocityY * normalY;

    if (dot < 0) {
        candy.velocityX -= 2 * dot * normalX;
        candy.velocityY -= 2 * dot * normalY;

        const speed = Math.hypot(
            candy.velocityX,
            candy.velocityY
        );

        if (speed > 0) {
            candy.velocityX =
                candy.velocityX / speed * candyConfig.speed;

            candy.velocityY =
                candy.velocityY / speed * candyConfig.speed;
        }

        candy.angle = atan2(
            candy.velocityY,
            candy.velocityX
        );
    }

    const separation = collision.depth + 0.1;

    candy.x += normalX * separation;
    candy.y += normalY * separation;

    Body.setPosition(candy.hitbox, {
        x: candy.x,
        y: candy.y
    });
}