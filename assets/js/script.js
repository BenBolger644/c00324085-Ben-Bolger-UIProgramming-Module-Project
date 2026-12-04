const canvas = document.getElementById("gameCanvas"); // stores the element "the canvas" by Id into canvas
const context = canvas.getContext("2d"); // gets the 2d context

let character = new Image(); // Image for the player
character.src = "assets/img/Grey-16x18-spritesheet.png";

let evidenceSprite = new Image(); // Image for the evidence picked up by players
evidenceSprite.src = "assets/img/harddrive.png";

let exitSignSprite = new Image(); // image for the exit sign above the exit
exitSignSprite.src = "assets/img/ExitSign.png";

let exitKeycardSprite = new Image(); // image for the exit keycard collected by the player
exitKeycardSprite.src = "assets/img/ExitKeycard.png";

let levelMain = new Image()
levelMain.src = "assets/img/LevelMain.png";

// Sprite Constants

const scale = 2; // scale factor
const width = 16; // width of the player
const height = 18; // height of the player
const scaledWidth = scale * width; // players width * 2 (scale)
const scaledHeight = scale * height; // players height * 2 (scale)
const evidenceWidth = 32; // Width of the evidence in pixels
const evidenceHeight = 32; // height of the evidence in pixels
const defaultPlayerX = 1220; // the default player X position
const defaultPlayerY = 535; // the default player Y position

const evidenceOverlapOffset = 16; // the offset given to evidence so that collision feels smooth with the object

const walkSpeed = 0.5; // Walkspeed of the player
const sprintSpeed = 1; // Sprint speed of the player

let username = localStorage.getItem('username');
//if (username = "null")
//{
//    username = "{USER NOT DEFINED}";
//}
const scoreCount = localStorage.getItem('score');

// Sprite Variables

let currentSpeed = walkSpeed; // let the current speed be equal to the walkspeed
let score = 0; // How many evidences have been collected

let flashlightOn = false; // is the flashlight on or not
let flashlightUsed = false; // has the flashlight been switched on before
const lightRadius = 100; //How far the light reaches in pixels

const timeLimitSeconds = 180; // How long the player has to escape
let gameStartTime = Date.now(); // Set the start time to now (When the game starts)
let gameOver = false; // Is the game over or not

let keycardCollected = false; // Has the player found the exit keycard

let debugUsed = false; // Has the player used debug mode (cheated)

// placing a canvas over our original canvas, this will be the darkness
const darkOverlayCanvas = document.createElement("canvas");
darkOverlayCanvas.width = canvas.width;
darkOverlayCanvas.height = canvas.height;
const darkOverlayContext = darkOverlayCanvas.getContext('2d');
if (scoreCount)
{
    score = scoreCount;
}


// Audio
const pickupSound = new Audio('assets/media/PickupSoundEffect.mp3');

function formatTime(totalSeconds)
{
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = Math.floor(totalSeconds % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function addName()
{
    let header = document.getElementById("main-header");
    header.innerHTML = "Hello " + username;
}

addName();

// GameObject
function GameObject(spritesheet, x, y, width, height) // parameters that are passed when calling this function
{
    this.spritesheet = spritesheet;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
}

// All evidence peices with their position x and y
let player = new GameObject(character, defaultPlayerX, defaultPlayerY, scaledWidth, scaledHeight);
const evidenceLocations = [
    {x: 70, y: 90},
    {x: 540, y: 485},
    {x: 1390, y: 65},
    {x: 1655, y: 135},
    {x: 60, y: 870},
    {x: 1050, y: 900},
    {x: 1065, y: 305},
    {x: 1560, y: 925}
];

// All walls with their position x, y, width and height
const walls = [
    {x: 0, y: 0, width: 1800, height: 50},
    {x: 0, y: 0, width: 40, height: 1000},
    {x: 38, y: 245, width: 106, height: 185},
    {x:220, y:50, width:40, height:140},
    {x:260, y:125, width:70, height:65},
    {x:220, y:310, width:130, height:270},
    {x:135, y:520, width:85, height:60},
    {x:135, y:580, width:65, height:140},
    {x:40, y:660, width: 95, height:60},
    {x:260, y:640, width: 90, height:140},
    {x:120, y:850, width:215, height:90},
    {x:40, y:940, width:750, height:60},
    {x:420, y:120, width:240, height: 70},
    {x:525, y:50, width:65, height:70},
    {x:410, y:310, width:200, height:160},
    {x:410, y:470, width:105, height:160},
    {x:410, y:630, width:50, height:240},
    {x:515, y:530, width:140, height:100},
    {x:540, y:630, width:115, height:30},
    {x:460, y:770, width:200, height:100},
    {x:545, y:730, width:115, height:40},
    {x:620, y:875, width:170, height:65},
    {x:790, y:970, width:1010, height:30},
    {x:925, y:885, width:110, height:85},
    {x:790, y:660, width:170, height:85},
    {x:790, y:745, width:65, height:55},
    {x:655, y:530, width:115, height:50},
    {x:700, y:310, width:70, height:220},
    {x:770, y:310, width:115, height:115},
    {x:735, y:110, width:95, height:80},
    {x:830, y:110, width:685, height:40},
    {x:1400, y:150, width:115, height:130},
    {x:1450, y:50, width:65, height:60},
    {x:1580, y:95, width:60, height:180},
    {x:1640, y:185, width:75, height:90},
    {x:1115, y:200, width:100, height:260},
    {x:1215, y:360, width:160, height:100},
    {x:1750, y:50, width:50, height:650},
    {x:1475, y:365, width:275, height:115},
    {x:1440, y:560, width:110, height:225},
    {x:1610, y:555, width:140, height:145},
    {x:1775, y:700, width:25, height:270},
    {x:1315, y:460, width:60, height:450},
    {x:1250, y:670, width:65, height:240},
    {x:1515, y:850, width:160, height:65},
    {x:1515, y:915, width:35, height:55},
    {x:1095, y:870, width:55, height:100},
    {x:1150, y:870, width:100, height:40},
    {x:875, y:490, width:270, height:85},
    {x:955, y:305, width:95, height:185},
    {x:1050, y:460, width:95, height:30},
    {x:1050, y:360, width:65, height:100},
    {x:1030, y:575, width:115, height:70},
    {x:1090, y:645, width:55, height: 155},
    {x:1145, y:680, width:35, height:120}



]

let evidences = evidenceLocations.map(loc => new GameObject(evidenceSprite, loc.x, loc.y, evidenceWidth, evidenceHeight));

function drawFrame(image, frameX, frameY, canvasX, canvasY)
{
    context.drawImage(image,
        frameX *width, frameY * height, width, height,
        canvasX, canvasY, scaledWidth, scaledHeight
    );
}


// Walking Animation

const walkLoop = [0, 1, 0, 2];
let currentLoopIndex = 0;
let frameCount = 0;
let frameLimit = 7;
let currentDirection = 0;

function animate()
{
    if (gamerInput.action != "None")
    {
        frameCount++;
        if (frameCount >= frameLimit)
        {
            frameCount = 0;
            currentLoopIndex++;
            if (currentLoopIndex >= walkLoop.length)
            {
                currentLoopIndex = 0;
            }
        }
    }
    else
    {
        currentLoopIndex = 0;
    }
    drawFrame(player.spritesheet, walkLoop[currentLoopIndex], currentDirection, player.x, player.y);
}

// Input System

function GamerInput(input)
{
    this.action = input;
}

let gamerInput = new GamerInput("None");
let debugOn = false;

function input(event)
{

    if (event.type === "keydown")
    {
        switch (event.key)
        {
            case "A":
                gamerInput = new GamerInput("Left");
                break;
            case "a":
                gamerInput = new GamerInput("Left");
                break;
            case "W":
                gamerInput = new GamerInput("Up");
                break;
            case "w":
                gamerInput = new GamerInput("Up");
                break;
            case "D":
                gamerInput = new GamerInput("Right");
                break;
            case "d":
                gamerInput = new GamerInput("Right");
                break;
            case "S":
                gamerInput = new GamerInput("Down");
                break;
            case "s":
                gamerInput = new GamerInput("Down");
                break;
            case "Shift":
                currentSpeed = sprintSpeed;
                break;
            case "f":
                flashlightOn = !flashlightOn;

                if (!flashlightUsed)
                {
                    flashlightUsed = true;
                }

                break;
            case "F":
                flashlightOn = !flashlightOn;

                if (!flashlightUsed)
                {
                    flashlightUsed = true;
                }

                break;
            case "I":
                debugOn = !debugOn;

                if (!debugUsed)
                {
                    debugUsed = true;
                }

                break;
            case "i":
                debugOn = !debugOn;

                if (!debugUsed)
                {
                    debugUsed = true;
                }

                break;
            default:
                gamerInput = new GamerInput("None");
        }
    }
    else
    {
        gamerInput = new GamerInput("None");
        currentSpeed = walkSpeed;
    }
}

// Fruit Collision Check

function checkEvidencetCollision()
{
    for (let i = evidences.length - 1; i >= 0; i--)
    {
        const evidence = evidences[i];
        if (player.x + evidenceOverlapOffset < evidence.x + evidence.width && player.x + scaledWidth > evidence.x + evidenceOverlapOffset && player.y + evidenceOverlapOffset < evidence.y + evidence.height && player.y + scaledHeight > evidence.y + evidenceOverlapOffset)
        {
            console.log("Collected A piece of Evidence");
            evidences.splice(i, 1);
            pickupSound.play();
            score++;
            if (score > totalEvidence) score = totalEvidence;
            localStorage.setItem("score", score);
        }
    }
}

function checkKeycardCollision()
{
    if (keycardCollected) return;

    if (player.x < chosenKeycardLocation.x + keycardWidth &&
        player.x + scaledWidth > chosenKeycardLocation.x &&
        player.y < chosenKeycardLocation.y + keycardHeight &&
        player.y + scaledHeight > chosenKeycardLocation.y)
    {
        console.log("Collected the exit keycard");
        pickupSound.play();
        keycardCollected = true;
    }
    
}

const exitDoor = {x:460, y:645, width:20, height: 105}

function checkExitCollision()
{
    if (!keycardCollected && score < 8)
    {
        if (player.x < exitDoor.x + exitDoor.width &&
            player.x + scaledWidth > exitDoor.x &&
            player.y < exitDoor.y + exitDoor.height &&
            player.y + scaledHeight > exitDoor.y)
        {
            console.log("Exited the Building");
            showGameOverScreen(true);
        }
    }
}

function showGameOverScreen(won)
{
    gameOver = true;

    const headingElement = document.getElementById("gameOverHeading");
    const textElement = document.getElementById("finalTimeText");

    if (won)
    {
        const elapsedSeconds = (Date.now() - gameStartTime) / 1000;
        localStorage.setItem("elapsedTime", Math.floor(elapsedSeconds));

        headingElement.textContent = "You've Escaped";

        if (flashlightUsed)
        {
            textElement.textContent = "Time Taken: " + formatTime(elapsedSeconds);
        }
        else if (debugUsed)
        {
            textElement.textContent = "Time Taken: " + formatTime(elapsedSeconds) + " BUT YOU CHEATED!";
        }
        else
        {
            textElement.textContent = "Time Taken: " + formatTime(elapsedSeconds) + " WITH NO FLASHLIGHT!";
        }
    }
    else
    {
        headingElement.textContent = "You're Locked In";
        textElement.textContent = "You ran out of time";
    }

    document.getElementById("gameOverScreen").style.display = "flex";
}

const hudTopOffset = 14; // used as a vertical anchor to line up the hud text

const totalEvidence = 8;

function drawScoreCounter()
{
    context.fillStyle = 'white';
    context.font = '20px Overlock, sans-serif';
    context.fillText("Evidence Found: " + `${score}/${totalEvidence}`, 10, hudTopOffset + 10);
}

function drawFlashlightOverlay()
{
    darkOverlayContext.clearRect(0, 0, darkOverlayCanvas.width, darkOverlayCanvas.height);
    darkOverlayContext.fillStyle = 'rgba(0, 0, 0, 1)';
    darkOverlayContext.fillRect(0, 0, darkOverlayCanvas.width, darkOverlayCanvas.height);

    if (flashlightOn)
    {
        const centerX = player.x + scaledWidth / 2;
        const centerY = player.y + scaledHeight / 2;

        darkOverlayContext.globalCompositeOperation = 'destination-out';

        const gradient = darkOverlayContext.createRadialGradient(centerX, centerY, 0, centerX, centerY, lightRadius);
        gradient.addColorStop(0, 'rgba(255,255,255,1)');
        gradient.addColorStop(1, 'rgba(255,255,255,0)');

        darkOverlayContext.fillStyle = gradient;
        darkOverlayContext.beginPath();
        darkOverlayContext.arc(centerX, centerY, lightRadius, 0, Math.PI * 2);
        darkOverlayContext.fill();

        darkOverlayContext.globalCompositeOperation = 'source-over';
    }

    context.drawImage(darkOverlayCanvas, 0, 0);
}

function drawTimer()
{
    const elapsedSeconds = (Date.now() - gameStartTime) / 1000;
    const remainingSeconds = Math.max(timeLimitSeconds - elapsedSeconds, 0);

    context.fillStyle = 'white';
    context.font = '20px Overlock, sans-serif';
    context.textAlign = 'center';
    context.fillText("Time Until Lockdown: " + formatTime(remainingSeconds), 127, hudTopOffset + 40);
    context.textAlign = 'left';
}

let keycardLocationChosen = false;

const keycardWidth = 32;
const keycardHeight = 32;

const keycardLocations = [
    {x:460, y:65},
    {x:1160, y:920},
    {x:800, y:920},
    {x:65, y:580},
    {x:220, y:590},
    {x:1680, y:500}
];

const randomNumber =  Math.floor(Math.random() * keycardLocations.length);
const chosenKeycardLocation = keycardLocations[randomNumber];

function drawKeycardElements()
{
    if (!keycardCollected)
    {
        context.shadowBlur = 10;
        context.shadowColor = 'white';

        context.drawImage(exitKeycardSprite, chosenKeycardLocation.x, chosenKeycardLocation.y, keycardWidth, keycardHeight);

        context.shadowBlur = 0;
        context.shadowColor = 'transparent';
    }
}

let debugMouseX = 0;
let debugMouseY = 0;

canvas.addEventListener('mousemove', function(event)
{
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    debugMouseX = Math.round((event.clientX - rect.left) * scaleX);
    debugMouseY = Math.round((event.clientY - rect.top) * scaleY);
});

function drawDebugCoords()
{
    context.fillStyle = 'lime';
    context.font = '16px monospace';
    context.fillText(`x: ${debugMouseX}, y: ${debugMouseY}`, debugMouseX + 10, debugMouseY - 10);
}

function drawDebugWalls()
{
    context.strokeStyle = 'red';
    context.lineWidth = 2;

    for (const wall of walls)
    {
        context.strokeRect(wall.x, wall.y, wall.width, wall.height);
    }

    context.strokeStyle = 'white';

    if (debugOn)
    {
        context.strokeRect(exitDoor.x, exitDoor.y, exitDoor.width, exitDoor.height);
    }
}

function isCollidingWithWalls(x, y, width, height)
{
    for (const wall of walls)
    {
        if (x < wall.x + wall.width && x + width > wall.x && y< wall.y + wall.height && y + height > wall.y)
        {
            return true;
        }
    }
    return false
}

// update Loop

function update()
{
    if (gameOver) return;

    const elapsedSeconds = (Date.now() - gameStartTime) / 1000;
    if (elapsedSeconds >= timeLimitSeconds)
    {
        showGameOverScreen(false);
        return;
    }

    if (gamerInput.action === "Up")
    {
        const nextY = player.y - currentSpeed;
        if (nextY >= 0 && !isCollidingWithWalls(player.x, nextY, scaledWidth, scaledHeight))
        {
            player.y = nextY;
        }

        currentDirection = 1;
    }

    if (gamerInput.action === "Down")
    {
        const nextY = player.y + currentSpeed;
        if (nextY + scaledHeight <= canvas.height && !isCollidingWithWalls(player.x, nextY, scaledWidth, scaledHeight))
        {
            player.y = nextY;
        }

        currentDirection = 0;
    }

    if (gamerInput.action === "Left")
    {
        const nextX = player.x - currentSpeed;
        if (nextX >= 0 && !isCollidingWithWalls(nextX, player.y, scaledWidth, scaledHeight))
        {
            player.x = nextX;
        }
        currentDirection = 2;
    }

    if (gamerInput.action === "Right")
    {
        const nextX = player.x + currentSpeed;
        if (nextX >= 0 && !isCollidingWithWalls(nextX, player.y, scaledWidth, scaledHeight))
        {
            player.x = nextX;
        }

        currentDirection = 3;
    }

    if (gamerInput.action === "None")
    {

    }

    checkEvidencetCollision();
    checkKeycardCollision();
    checkExitCollision();

}

function draw()
{
    // wipe the previous frame, then render the current frame, which gives us moving objects
    context.clearRect(0, 0, canvas.width, canvas.height);

    context.drawImage(levelMain, 0, 0, canvas.width, canvas.height);

    // enable and disable shadow before and after the fruits are drawn so that not every object gets the shadow
    // only the sprites drawn between the enable and disable are drawn with a shadow
    context.shadowBlur = 10;
    context.shadowColor = "black";

    for (const evidence of evidences)
    {
        context.drawImage(evidence.spritesheet, evidence.x, evidence.y, evidence.width, evidence.height);
    }

    context.shadowBlur = 0;
    context.shadowColor = "transparent";

    context.drawImage(exitSignSprite, 470, 640, 64, 32);

    drawKeycardElements();

    drawFlashlightOverlay();

    if (keycardCollected)
    {
        context.drawImage(exitKeycardSprite, 5, hudTopOffset + 50, keycardWidth, keycardHeight);
    }

    if (debugOn === true)
    {
        drawDebugCoords();

        drawDebugWalls();

        context.shadowBlur = 10;
        context.shadowColor = "green";

        for (const evidence of evidences)
        {
            context.drawImage(evidence.spritesheet, evidence.x, evidence.y, evidence.width, evidence.height);
        }

        context.shadowColor = "red";

        context.drawImage(exitKeycardSprite, chosenKeycardLocation.x, chosenKeycardLocation.y, keycardWidth, keycardHeight);

        context.shadowBlur = 0;
        context.shadowColor = "transparent";
    }

    drawScoreCounter();

    if (!gameOver)
    {
        drawTimer();

        animate();
    }
}

function gameLoop()
{
    update(); // calls update function
    draw(); // calls draw function
    window.requestAnimationFrame(gameLoop); // requests this function again, enabling it to loop
}

window.requestAnimationFrame(gameLoop); // fires once to kick off game loop

window.addEventListener('keydown', input);

window.addEventListener('keyup', input);

document.getElementById("restartButton").addEventListener("click", function()
{
    window.location.reload();
});

document.getElementById("mainMenuButton").addEventListener("click", function()
{
    sessionStorage.setItem("skipSessionModal", "true");
    window.location.href = "index.html";
});