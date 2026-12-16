const levels = [
    // Fase 1
    {
        background: "#34e3af",

        bucket: {
            x: 150,
            y: 520,
            direction: -90
        },

        gulosumos: {
            x: 430,
            y: 520,
            direction: -90,
            flipY: false
        }
    },

    // Fase 2
    {
        background: "#34e3af",

        bucket: {
            x: 150,
            y: 170,
            direction: 0
        },

        gulosumos: {
            x: 450,
            y: 470,
            direction: 180,
            flipY: true
        }
    },

    // Fase 3
    {
        background: "#34e3af",

        bucket: {
            x: 100,
            y: 330,
            direction: -90
        },

        gulosumos: {
            x: 500,
            y: 310,
            direction: 90,
            flipY: true
        }
    }
];

let currentLevel = 0;
let levelFrame = 0;

let eatenCandies = 0;
const candyGoal = 10;

function loadLevel(levelNumber) {
    const level = levels[levelNumber - 1];

    if (!level) {
        return;
    }

    currentLevel = levelNumber;
    levelFrame = 0;

    eatenCandies = 0;

    // Remove os doces da fase anterior.
    candies = [];

    clearWalls();

    // Limpa os objetos físicos da fase anterior.
    Composite.clear(world, false, true);
    Engine.clear(engine);

    // Atualiza o balde.
    bucketConfig.x = level.bucket.x;
    bucketConfig.y = level.bucket.y;
    bucketConfig.direction = level.bucket.direction;

    // Atualiza o Gulosumos.
    gulosumosConfig.x = level.gulosumos.x;
    gulosumosConfig.y = level.gulosumos.y;
    gulosumosConfig.direction = level.gulosumos.direction;
    gulosumosConfig.flipY = level.gulosumos.flipY ?? false;

    // Reinicia as animações.
    candyBucketCurrentFrame = 0;
    gulosumosCurrentFrame = 0;
    gulosumosEatingTimer = 0;

    createGulosumosHitboxes();

    gameState = "playing";

    spawnCandy();
}

function nextLevel() {
    if (currentLevel < levels.length) {
        loadLevel(currentLevel + 1);
    } else {
        returnToMenu();
    }
}

function restartLevel() {
    loadLevel(currentLevel);
}

function checkLevelCompletion() {
    if (
        eatenCandies >= candyGoal &&
        gulosumosEatingTimer === 0
    ) {
        gameState = "levelCompleted";
    }
}