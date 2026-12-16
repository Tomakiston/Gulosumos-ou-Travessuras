let gulosumosFrames = [];
let gulosumosCurrentFrame = 0;

let gulosumosEatingDuration = 10;
let gulosumosEatingTimer = 0;

let gulosumosMouthHitbox = null;
let gulosumosBodyHitbox = null;

let showGulosumosHitboxes = true;

let candyBucketFrames = [];
let candyBucketCurrentFrame = 0;
let candyBucketFrameDelay = 10;

const gulosumosConfig = {
    x: 410,
    y: 550,
    size: 160,
    direction: -90,
    flipY: false,

    imageOffsetX: -10,
    imageOffsetY: -50,

    mouthWidth: 74,
    mouthHeight: 30,
    mouthOffsetX: 97,
    mouthOffsetY: 87,

    bodyWidth: 80,
    bodyHeight: 100,
    bodyOffsetX: 31,
    bodyOffsetY: 50
};

const bucketConfig = {
    x: 130,
    y: 500,
    size: 100,
    direction: -90,

    mouthDistance: 26,
    mouthOffset: 30,

    spriteRotationOffset: -90,

    imageOffsetX: -30,
    imageOffsetY: -30
};

function loadEntityImages() {
    gulosumosFrames.push(
        loadImage("images/gulosumos.png"),
        loadImage("images/gulosumos-eating.png")
    );

    candyBucketFrames.push(
        loadImage("images/halloween-candy-bucket.png"),
        loadImage("images/halloween-candy-bucket-open.png")
    );
}

function drawGulosumos() {
    push();

    translate(
        gulosumosConfig.x,
        gulosumosConfig.y
    );

    rotate(radians(gulosumosConfig.direction));

    if (gulosumosConfig.flipY) {
        const centerY =
            gulosumosConfig.imageOffsetY +
            gulosumosConfig.size / 2;

        translate(0, centerY);
        scale(1, -1);
        translate(0, -centerY);
    }

    if (gulosumosEatingTimer > 0) {
        gulosumosCurrentFrame = 1;
        gulosumosEatingTimer--;
    } else {
        gulosumosCurrentFrame = 0;
    }

    imageMode(CORNER);
    image(
        gulosumosFrames[gulosumosCurrentFrame],
        gulosumosConfig.imageOffsetX,
        gulosumosConfig.imageOffsetY,
        gulosumosConfig.size,
        gulosumosConfig.size
    );

    pop();
}

function drawCandyBucket() {
    push();

    translate(bucketConfig.x, bucketConfig.y);

    const spriteRotation = radians(
        bucketConfig.direction +
        bucketConfig.spriteRotationOffset
    );

    rotate(spriteRotation);

    if (levelFrame % candyBucketFrameDelay === 0) {
        candyBucketCurrentFrame++;

        if (candyBucketCurrentFrame >= candyBucketFrames.length) {
            candyBucketCurrentFrame = 0;
        }
    }

    imageMode(CENTER);

    image(
        candyBucketFrames[candyBucketCurrentFrame],
        bucketConfig.imageOffsetX,
        bucketConfig.imageOffsetY,
        bucketConfig.size,
        bucketConfig.size
    );

    pop();
}

function createGulosumosHitboxes() {
    const angle = radians(gulosumosConfig.direction);

    const mouthOffset = rotateLocalPoint(
        gulosumosConfig.mouthOffsetX,
        gulosumosConfig.mouthOffsetY,
        angle
    );

    const mouthX = gulosumosConfig.x + mouthOffset.x;
    const mouthY = gulosumosConfig.y + mouthOffset.y;
    gulosumosMouthHitbox = Bodies.rectangle(
        mouthX,
        mouthY,
        gulosumosConfig.mouthWidth,
        gulosumosConfig.mouthHeight,
        {
            isStatic: true,
            isSensor: true,
            label: "gulosumos-mouth",
            angle: angle,
            chamfer: {
                radius: 8
            }
        }
    );

    const bodyOffset = rotateLocalPoint(
        gulosumosConfig.bodyOffsetX,
        gulosumosConfig.bodyOffsetY,
        angle
    );

    const bodyX = gulosumosConfig.x + bodyOffset.x;
    const bodyY = gulosumosConfig.y + bodyOffset.y;
    gulosumosBodyHitbox = Bodies.rectangle(
        bodyX,
        bodyY,
        gulosumosConfig.bodyWidth,
        gulosumosConfig.bodyHeight,
        {
            isStatic: true,
            isSensor: false,
            label: "gulosumos-body",
            angle: angle,
            chamfer: {
                radius: 12
            }
        }
    );
}

function drawGulosumosHitboxes() {
    if (!showGulosumosHitboxes) {
        return;
    }

    if (gulosumosBodyHitbox) {
        push();
        fill(255, 0, 0, 60);
        stroke("red");
        strokeWeight(2);

        beginShape();
        for (let vertexPoint of gulosumosBodyHitbox.vertices) {
            vertex(vertexPoint.x, vertexPoint.y);
        }
        endShape(CLOSE);
        pop();
    }

    if (gulosumosMouthHitbox) {
        push();
        fill(0, 255, 0, 60);
        stroke("lime");
        strokeWeight(2);

        beginShape();
        for (let vertexPoint of gulosumosMouthHitbox.vertices) {
            vertex(vertexPoint.x, vertexPoint.y);
        }
        endShape(CLOSE);
        pop();
    }
}

function eatCandy() {
    gulosumosEatingTimer = gulosumosEatingDuration;

    eatenCandies++;
}

function rotateLocalPoint(localX, localY, angle) {
    if (gulosumosConfig.flipY) {
        const centerY =
            gulosumosConfig.imageOffsetY +
            gulosumosConfig.size / 2;

        localY = 2 * centerY - localY;
    }

    return {
        x: localX * cos(angle) - localY * sin(angle),
        y: localX * sin(angle) + localY * cos(angle)
    };
}