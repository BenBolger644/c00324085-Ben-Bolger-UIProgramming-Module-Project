const canvas = document.getElementById("gameCanvas"); // stores the element "the canvas" by Id into canvas
const context = canvas.getContext("2d"); // gets the 2d context

let character = new Image(); // Image for the player
character.src = "assets/img/Grey-16x18-spritesheet.png"; // character spritesheet file reference

let evidenceSprite = new Image(); // Image for the evidence picked up by players
evidenceSprite.src = "assets/img/harddrive.png"; // harddrive evidence file reference

let exitSignSprite = new Image(); // image for the exit sign above the exit
exitSignSprite.src = "assets/img/ExitSign.png"; // exitSign file reference

let exitKeycardSprite = new Image(); // image for the exit keycard collected by the player
exitKeycardSprite.src = "assets/img/ExitKeycard.png"; // pickupable exit keycard file reference

let levelMain = new Image() // Image for the level background
levelMain.src = "assets/img/LevelMain.png"; // level background file reference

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
darkOverlayCanvas.width = canvas.width; // the same width as the main canvas
darkOverlayCanvas.height = canvas.height; // same height as the main canvas
const darkOverlayContext = darkOverlayCanvas.getContext('2d');

if (scoreCount)
{
    score = scoreCount;
}

// Audio
const pickupSound = new Audio('assets/media/PickupSoundEffect.mp3'); // pickupSound file reference

// formats the raw seconds integer into minutes and seconds, then converts to string and pads correctly for displaying
function formatTime(totalSeconds) // takes one parameter, 125 seconds = 2:05m
{
    const minutes = Math.floor(totalSeconds / 60); // divide by 60 to convert seconds into minutes
    const seconds = Math.floor(totalSeconds % 60); // This gives the remainder or whats left over after dividing by minutes
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
     // seconds.toString converts int to string as pad start does not work with integers
     // .padStart(2, '0') pads the string to the left with 0 until its atleast two characters long
     // so 5 = 05 so 2 minutes 5 seconds is displayed as 2:05 rather than 2:5.
}

// displays the users name and a message above the main canvas
function addName()
{
    let header = document.getElementById("main-header"); // finds the html element with the Id of "main-header"
    //header.innerHTML = username + " Is Escaping..."; // combines the username entered on the main menu with the text
}

addName(); // runs the above function

// GameObject
function GameObject(spritesheet, x, y, width, height) // parameters that are passed when calling this function
{
    this.spritesheet = spritesheet;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
}

// sets the players texture, defaultX, defaultY, width and height
let player = new GameObject(character, defaultPlayerX, defaultPlayerY, scaledWidth, scaledHeight);

// All 8 evidence piece locations
// these are sifted through further down and spawned one by one in a for loop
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

// contains all walls with their position x, y, width and height
// these correpond with the walls that are drawn onto the level background giving the illusion of walls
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

// converts 8 entries in the evidencLocations array into their own gameObjects
// using the array data, evidenceSprite, evidenceWidth and evidenceHeight
let evidences = evidenceLocations.map(loc => new GameObject(evidenceSprite, loc.x, loc.y, evidenceWidth, evidenceHeight));


function drawFrame(image, frameX, frameY, canvasX, canvasY)
{
    context.drawImage(image,
        frameX *width, frameY * height, width, height,
        canvasX, canvasY, scaledWidth, scaledHeight
    );
}


// Walking Animation

const walkLoop = [0, 1, 0, 2]; // state 0, then 1, then 0, then 2 in the spritesheet
let currentLoopIndex = 0; // tracks which state we are currently in (0, 1, 2 or 3);
let frameCount = 0; // goes with frame limit to keep animation steady.
let frameLimit = 7; // every frameLimit, the sprite changes
let currentDirection = 0; // the direction the player is facing.

function animate()
{
    if (gamerInput.action != "None") // if there is an input action
    {
        frameCount++; // increment frameCount
        if (frameCount >= frameLimit) // if frameCount is greater than or equal to frame limit
        {
            frameCount = 0; // reset frameCount back to 0 for incrementing again
            currentLoopIndex++; // increment the loopIndex
            if (currentLoopIndex >= walkLoop.length) // reset the loop index back to 0 if it passes the max length of animation states (eg. 4)
            {
                currentLoopIndex = 0;
            }
        }
    }
    else
    {
        currentLoopIndex = 0; // if no action is happening, reset currentLoop index to 0 as the player is now stationary
    }
    drawFrame(player.spritesheet, walkLoop[currentLoopIndex], currentDirection, player.x, player.y);
    // draw the player with the spritesheet, the current animation, currentDirection, the x and the y
}

// Input System

function GamerInput(input)
{
    this.action = input;
}

let gamerInput = new GamerInput("None"); // input starts out at None because the player is stationary when the game starts
let debugOn = false; // debug mode if off by default

function input(event)
{

    if (event.type === "keydown") // if a key is down
    {
        switch (event.key) // sift through and check if the keydown is in the switch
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
                currentSpeed = sprintSpeed; // make the players speed equal to sprint speed
                break;
            case "f":
                flashlightOn = !flashlightOn; // simply inverts the state of flashlight, if its on, now its off and vice versa

                if (!flashlightUsed) // if the player presses f and flashlight hasn't been used, flashlightUsed becomes true
                {
                    flashlightUsed = true; // this is for one of the hidden messages on the win screen if you beat the game without using your flashlight
                }

                break;
            case "F":
                flashlightOn = !flashlightOn; // same as above but with lowercase f

                if (!flashlightUsed)
                {
                    flashlightUsed = true;
                }

                break;
            case "I":
                debugOn = !debugOn; // same system as flashlightUsed. Tracks if debug has been used for a hidden message saying "You Cheated";

                if (!debugUsed)
                {
                    debugUsed = true;
                }

                break;
            case "i":
                debugOn = !debugOn; // same as above but for lowercase i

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
        currentSpeed = walkSpeed; // if not input then reset the players speed back to walkspeed because they are stationary and no longer sprinting
    }
}

// Fruit Collision Check

function checkEvidencetCollision()
{
    for (let i = evidences.length - 1; i >= 0; i--) // cycle through all evidence pieces in the array and check collision
    {
        const evidence = evidences[i]; // gets the evidence piece at the current index in the loop for checking
        // The longest line of code in my project. I have it as a single line here and a stacked line below showing the difference and that it still functions as intended
        // AABB overlap check which tests whether two rectangles intersect by splitting it into 4 seperate conditions

        // player.x + evidenceOverlapOffset < evidence.x +e evidence.width - the players left edge is to the left edge of evidence
        // player.x + scaledwdth > evidence.x + evidenceOverlapOffset - the players right edge is to the right of the evidences left edge
        // Last two conditions are just mirrors of these conditions but for the y axis and uses height instead of width
        if (player.x + evidenceOverlapOffset < evidence.x + evidence.width && player.x + scaledWidth > evidence.x + evidenceOverlapOffset && player.y + evidenceOverlapOffset < evidence.y + evidence.height && player.y + scaledHeight > evidence.y + evidenceOverlapOffset)
        {
            console.log("Collected A piece of Evidence"); // prints a debug line that can be seen by using f12 in browser
            evidences.splice(i, 1); // removes the piece of evidence that was collided with from the array so it will no redraw
            pickupSound.play(); //play the pickup sound
            score++; // increment score

            if (score > totalEvidence) score = totalEvidence; // safety check for if score ever becomes greater than totalEvidence, resets it back to total
            localStorage.setItem("score", score); // saves the updated score into local storage for loading, reloading and saving the game progress
        }
    }
}

function checkKeycardCollision()
{
    if (keycardCollected) return; // if the keycard has already been collected, running this code and just return

    // same collision logic above just changed the names for keycard
    if (player.x < chosenKeycardLocation.x + keycardWidth &&
        player.x + scaledWidth > chosenKeycardLocation.x &&
        player.y < chosenKeycardLocation.y + keycardHeight &&
        player.y + scaledHeight > chosenKeycardLocation.y)
    {
        console.log("Collected the exit keycard"); // prints a similar f12 message like evidenceCollision
        pickupSound.play();
        keycardCollected = true; // sets keycardCollected to true, making this function not run again and allows the player to access the exit door
    }
    
}

const exitDoor = {x:460, y:645, width:20, height: 105} // position x, position y, width and height of the exit door

function checkExitCollision()
{
    // normally (keycardCollected && score == 8) it is changed for presentation and testing purposes
    // and prevents me from having to beat the game everytime to test everything is working properly
    // checks if the player has picked up the keycard and has picked up all 8 evidence pieces
    if (!keycardCollected && score < 8)
    {
        // same collision detection as both functions above
        if (player.x < exitDoor.x + exitDoor.width &&
            player.x + scaledWidth > exitDoor.x &&
            player.y < exitDoor.y + exitDoor.height &&
            player.y + scaledHeight > exitDoor.y)
        {
            console.log("Exited the Building");
            showGameOverScreen(true); // passes true to showGameOverScreen for ending the game with a win
        }
    }
}

function showGameOverScreen(won) // 1 parameter which is either passed as true or false
{
    gameOver = true; // sets the bool for gameOver to be true
                     // this stops game features like animation and movement when the game is already over

    const headingElement = document.getElementById("gameOverHeading"); // finds the html element with the id of "gameOverHeading";
    const textElement = document.getElementById("finalTimeText"); // similarly finds the html element with id of "finalTimeText";

    if (won) // if won was true (opassed from the checkExitCollision function)
    {
        // gets the current time and substracts the time the game started at, then divides by 1000 to give the result in seconds
        const elapsedSeconds = (Date.now() - gameStartTime) / 1000;
        localStorage.setItem("elapsedTime", Math.floor(elapsedSeconds)); // stores the elapsedTime of this run into localStorage

        headingElement.textContent = "You've Escaped"; // Set the text of the headingElement to "You've escaped", this is the header

        if (flashlightUsed) // normal win message whioch displays Time Taken: and then the time of the run, formatted from eg. 125s to 2:05
        {
            textElement.textContent = "Time Taken: " + formatTime(elapsedSeconds);
        }
        else if (debugUsed) // 1st hidden win message, this will tell you you have cheated if you pressed the Debugkey at any point in the run
        {
            textElement.textContent = "Time Taken: " + formatTime(elapsedSeconds) + " BUT YOU CHEATED!";
        }
        else // 2nd hidden win message, works the same as above but instead will exclaim that you never used a flashlight
        {
            textElement.textContent = "Time Taken: " + formatTime(elapsedSeconds) + " WITH NO FLASHLIGHT!";
        }
    }
    else
    {
        headingElement.textContent = "You're Locked In"; // if the showGameOverScreen was called with false, these text will be shown in the heading and time taken fields instead
        textElement.textContent = "You ran out of time";
    }

    // this is set as default to "None", so when we make it "flex" the html element appears, after all the text changing is done above
    document.getElementById("gameOverScreen").style.display = "flex";

}

const hudTopOffset = 14; // used as a vertical anchor to line up the hud text

const totalEvidence = 8; // max amount of evidence obtainable in the game

// taken from my labsheet 5
function drawScoreCounter()
{
    context.fillStyle = 'white';
    // this font displays on my machine at home, but on my laptop it defaults back to one of the fonts because I must not have it installed
    // I left it in here as it looks cool when it does display
    context.font = '20px Overlock, sans-serif';
    // uses "Evidence Found: ", the score and then the scoreMax to give the text effect of 0/8 or 1/8. then the x position and y position
    context.fillText("Evidence Found: " + `${score}/${totalEvidence}`, 10, hudTopOffset + 10);
}

// This functions draws the darkness and flashlight overlay over my game, giving the darkness effect
// code was sampled from a public github repo that had made a game with the same effect
function drawFlashlightOverlay()
{
    // clears the previous, so we don't draw darkness on darkness repeatedly
    darkOverlayContext.clearRect(0, 0, darkOverlayCanvas.width, darkOverlayCanvas.height); 
    // sets the colour to completetly pitch black, I had tried adjusting the opacity here but I didn't like the effect and stuck with solid black
    darkOverlayContext.fillStyle = 'rgba(0, 0, 0, 1)';
    // draws the overlay again
    darkOverlayContext.fillRect(0, 0, darkOverlayCanvas.width, darkOverlayCanvas.height);

    if (flashlightOn) // if flashlight is currently on
    {
        // x and y are just the players top left corner position so we have to get the center
        // adding half the sprites width and height shifts this to the center
        const centerX = player.x + scaledWidth / 2;
        const centerY = player.y + scaledHeight / 2;

        // this was new to me and took some research to work out how it works.
        // normally drawing operationsadd pixels on top of whats already been drawn which is "source-over"
        // "destination-out" flips this and makes anything you draw erase whats already on the canvas based on the shapes opacity
        // basically we are punching transparent holes into the solid black
        darkOverlayContext.globalCompositeOperation = 'destination-out';

        // creates a circular gradient definition with two circles one with a radius of 0 and then another with our max radius we defined
        const gradient = darkOverlayContext.createRadialGradient(centerX, centerY, 0, centerX, centerY, lightRadius);
        gradient.addColorStop(0, 'rgba(255,255,255,1)'); // the very center will be fully solid white
        gradient.addColorStop(1, 'rgba(255,255,255,0)'); // the outside will be fully soli fully transparent (as it is transparent, the colour doesnt matter here)

        darkOverlayContext.fillStyle = gradient; // sets the fillstyle to the gradient we made above
        darkOverlayContext.beginPath(); // starts a new shape path
        darkOverlayContext.arc(centerX, centerY, lightRadius, 0, Math.PI * 2); // defines the full circle with our centerx, centery, our lightradius (0 to MATH.PI * 2) is a full circle
        darkOverlayContext.fill(); // then finally fills it in

        darkOverlayContext.globalCompositeOperation = 'source-over'; // switches the compositing mode back from "destination--out" to "source-over"
    }

    context.drawImage(darkOverlayCanvas, 0, 0); // draws the final product onto the screen
}

function drawTimer()
{
    // same logic as we used further above, gets the current time, minuses the game start time, and divides by 1000 to convert miliseconds to seconds
    const elapsedSeconds = (Date.now() - gameStartTime) / 1000;
    // remaining seconds is the Max of the difference of the timeLimit and the seconds that have passed
    const remainingSeconds = Math.max(timeLimitSeconds - elapsedSeconds, 0);

    context.fillStyle = 'white';
    context.font = '20px Overlock, sans-serif'; // here ive used the overlock font again
    context.textAlign = 'center';
    context.fillText("Time Until Lockdown: " + formatTime(remainingSeconds), 127, hudTopOffset + 40);
    context.textAlign = 'left';
}

let keycardLocationChosen = false; // has the keycard location been chosen yet

// keycardWiidth and Height in pixels
const keycardWidth = 32;
const keycardHeight = 32;

// All possible keycard locations
const keycardLocations = [
    {x:460, y:65},
    {x:1160, y:920},
    {x:800, y:920},
    {x:65, y:580},
    {x:220, y:590},
    {x:1680, y:500}
];

// picks a random number between 0 and the the last entry in the array.
const randomNumber =  Math.floor(Math.random() * keycardLocations.length);
// chosenKeycardLocation is equal to the equivalent in the array
const chosenKeycardLocation = keycardLocations[randomNumber];

function drawKeycardElements()
{
    if (!keycardCollected)
    {
        context.shadowBlur = 10; // gives the object a shadow distance of 10, lower the smaller, bigger the wider
        context.shadowColor = 'white'; // sets the colour.

        context.drawImage(exitKeycardSprite, chosenKeycardLocation.x, chosenKeycardLocation.y, keycardWidth, keycardHeight);

        // returns these back to default so that any other items drawn don't have the same effect
        context.shadowBlur = 0; 
        context.shadowColor = 'transparent';
    }
}

// this was an additonal feature that I added and was simply for lining up walls visually with their collidable counterparts
function drawDebugWalls()
{
    context.strokeStyle = 'red'; // gives the collidable walls a red outline so I can see them
    context.lineWidth = 2; // changes the line width

    // cycles through the array and gives each the above properties
    for (const wall of walls)
    {
        context.strokeRect(wall.x, wall.y, wall.width, wall.height);
    }

    context.strokeStyle = 'white'; // changes the style to white for the exit door

    if (debugOn) // if debug is On
    {
        // executes the code once on the exit door with the colour white
        context.strokeRect(exitDoor.x, exitDoor.y, exitDoor.width, exitDoor.height);
    }
}

// same logic as our other 3 collision checks, this one just checks if the player is colliding with a wall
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

    const elapsedSeconds = (Date.now() - gameStartTime) / 1000; // updates the elapsed time every frame
    if (elapsedSeconds >= timeLimitSeconds)
    {
        showGameOverScreen(false); // show game over screen if the elapsed seconds becomes greater than the time limit
        return;
    }

    // Movement: instead of moving the player, I decided for to go down the route of calculating where the player will end up
    // and checking if that is a wall
    // nextX and NextY is found by adding or subtracting the current speed to the players position
    // two conditions must be true for the player to move is the nextY or nextX is not off the screen
    // and if the position they are movint to is not in a wall by feeding it nextY or nextX and checking what returns


    if (gamerInput.action === "Up")
    {
        const nextY = player.y - currentSpeed;
        if (nextY >= 0 && !isCollidingWithWalls(player.x, nextY, scaledWidth, scaledHeight))
        {
            player.y = nextY;
        }

        currentDirection = 1; // current direction the player is facing, for animations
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

    // executes the other collision checks to see if anything has changed
    checkEvidencetCollision();
    checkKeycardCollision();
    checkExitCollision();

}

// this function is responsible for calling all the drawFunctions and smaller drawing functions, its part of the game loop
function draw()
{
    // wipe the previous frame, then render the current frame, which gives us moving objects
    context.clearRect(0, 0, canvas.width, canvas.height);

    // draws the canvas again, same reason as before, so that we aren't stacking pixels on pixels and lagging the game down rapidly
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

    // draw the exit sprite, this doesn't need a function as its simply just one line
    context.drawImage(exitSignSprite, 470, 640, 64, 32);

    drawKeycardElements();

    // making sure to draw anything that needs to be hidden by the darkness before drawing the flashlight overlay so it covers it, like evidence and keycard
    drawFlashlightOverlay();

    // if keycard is collected, draw a keycard image at the top left corner for indication that the player has picked up the keycard
    if (keycardCollected)
    {
        context.drawImage(exitKeycardSprite, 5, hudTopOffset + 50, keycardWidth, keycardHeight);
    }

    // if debug is on, then draw the debug related visuals
    if (debugOn === true)
    {

        drawDebugWalls();

        context.shadowBlur = 10;
        context.shadowColor = "green";

        // redraws the evidence but with a green shadow underneath, they will now appear above darkness layer, hence why its cheating
        for (const evidence of evidences)
        {
            context.drawImage(evidence.spritesheet, evidence.x, evidence.y, evidence.width, evidence.height);
        }

        context.shadowColor = "red";

        // do the same with the keycard but with the colour of red
        context.drawImage(exitKeycardSprite, chosenKeycardLocation.x, chosenKeycardLocation.y, keycardWidth, keycardHeight);

        context.shadowBlur = 0;
        context.shadowColor = "transparent";
    }

    // draw score Counter, timer and animate the player over the darkness
    drawScoreCounter();

    // only call these if the game hasn't ended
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

// listener events for the restart and mainMenuButtons when the game ends
document.getElementById("restartButton").addEventListener("click", function()
{
    window.location.reload();
});

document.getElementById("mainMenuButton").addEventListener("click", function()
{
    sessionStorage.setItem("skipSessionModal", "true");
    window.location.href = "index.html";
});