window.InitUserScripts = function()
{
var player = GetPlayer();
var object = player.object;
var once = player.once;
var addToTimeline = player.addToTimeline;
var setVar = player.SetVar;
var getVar = player.GetVar;
var update = player.update;
var pointerX = player.pointerX;
var pointerY = player.pointerY;
var showPointer = player.showPointer;
var hidePointer = player.hidePointer;
var slideWidth = player.slideWidth;
var slideHeight = player.slideHeight;
var getKeyDown = player.getKeyDown;
var keydown = player.keydown;
var keyup = player.keyup;
window.Script1 = function()
{
  var player = GetPlayer();

// Reset variables inside Storyline memory map on launch
player.SetVar("gameScore", 0);
player.SetVar("gameOver", false);

// 1. Locate and Extract the true Image Node Layers
function findTargetImage(accTextName) {
    var root = document.querySelector('[data-acc-text="' + accTextName + '"]');
    if (!root) {
        var nodes = document.querySelectorAll('*');
        for (var i = 0; i < nodes.length; i++) {
            if (nodes[i].getAttribute('data-acc-text') === accTextName) {
                root = nodes[i];
                break;
            }
        }
    }
    return root ? (root.querySelector('img') || root.querySelector('svg') || root) : null;
}

var pCar = findTargetImage("playerCar");

if (pCar) {
    // 2. Exact Physics & Lane Navigation Matrices
    var baseSpeed = 45;     
    var dashSpeed = 120;    
    var scoreValue = 0;
    var currentXOffset = 0; 
    
    // Strict pixel constraints matching your 720px portrait highway borders
    var maxLeftBoundary = -360;  
    var maxRightBoundary = 70;

    // Purge any lingering listeners or processing intervals from previous attempts
    if (window.activeCarEngine) window.removeEventListener('keydown', window.activeCarEngine);
    if (window.gameScoreLoopInterval) clearInterval(window.gameScoreLoopInterval);
    if (window.collisionCheckerInterval) clearInterval(window.collisionCheckerInterval);

    // 3. Define Left/Right Lane Navigation Movements
    window.activeCarEngine = function(e) {
        if (player.GetVar("gameOver") === true) return; // Completely freeze control inputs if dead

        if(["ArrowLeft", "ArrowRight"].includes(e.key)) {
            e.preventDefault(); 
        }

        var isDashEnabled = player.GetVar("dashActive");
        var activeStep = isDashEnabled ? dashSpeed : baseSpeed;

        if (e.key === "ArrowLeft") {
            currentXOffset -= activeStep;
            if (currentXOffset < maxLeftBoundary) currentXOffset = maxLeftBoundary;
            pCar.style.transform = "translateX(" + currentXOffset + "px)";
        } 
        else if (e.key === "ArrowRight") {
            currentXOffset += activeStep;
            if (currentXOffset > maxRightBoundary) currentXOffset = maxRightBoundary;
            pCar.style.transform = "translateX(" + currentXOffset + "px)";
        }
    };
    window.addEventListener('keydown', window.activeCarEngine);

    // 4. CONTINUOUS SCORE INCREMENT LOOP
    window.gameScoreLoopInterval = setInterval(function() {
        if (player.GetVar("gameOver") === false) {
            scoreValue += 1; // Continuous increment tracker tick
            player.SetVar("gameScore", scoreValue);
        } else {
            clearInterval(window.gameScoreLoopInterval); // Kill scoring loop on hit
        }
    }, 150); // Updates every 150ms

    // 5. REAL-TIME HITBOX INTERSECTION DETECTION LOOP
    window.collisionCheckerInterval = setInterval(function() {
        if (player.GetVar("gameOver") === true) {
            clearInterval(window.collisionCheckerInterval);
            return;
        }

        // Gather real-time screen coordinates for your player vehicle
        var pRect = pCar.getBoundingClientRect();

        // Loop array tracking your oncoming enemy entities
        var enemyNames = ["Car_Enemy1", "Car_Enemy2", "Car_Enemy3", "Car_Enemy4", "Car_Enemy5"];
        
        for (var i = 0; i < enemyNames.length; i++) {
            var eCar = findTargetImage(enemyNames[i]);
            if (eCar) {
                var eRect = eCar.getBoundingClientRect(); // Get dynamic layout position of enemy

                // Cross-check standard rectangular coordinate overlapping matrices
                var isColliding = !(
                    pRect.right < eRect.left || 
                    pRect.left > eRect.right || 
                    pRect.bottom < eRect.top || 
                    pRect.top > eRect.bottom
                );

                if (isColliding) {
                    // --- IMPACT IDENTIFIED: EXECUTE GAME OVER ---
                    player.SetVar("gameOver", true);
                    
                    // Stop loops immediately
                    clearInterval(window.gameScoreLoopInterval);
                    clearInterval(window.collisionCheckerInterval);
                    window.removeEventListener('keydown', window.activeCarEngine);
                    
                    console.log("CRASH DETECTED! Hit enemy: " + enemyNames[i]);
                    break;
                }
            }
        }
    }, 30); // Evaluates hit status 33 times per second for fluid responsive tracking

} else {
    alert("System Alert: Unable to anchor to playerCar element template.");
}

// Clean up background loop memory instances safely when shifting course components
if (typeof player.addEventListener === 'function') {
    player.addEventListener('onTimelineEnd', function() {
        window.removeEventListener('keydown', window.activeCarEngine);
        clearInterval(window.gameScoreLoopInterval);
        clearInterval(window.collisionCheckerInterval);
    });
}

}

window.Script2 = function()
{
  var player = GetPlayer();

// 1. Reset Storyline core game loop variables back to defaults
player.SetVar("gameOver", false);
player.SetVar("gameScore", 0);

// Helper function to extract the native slide layer components cleanly
function fetchGraphicNode(accTextLabel) {
    var item = document.querySelector('[data-acc-text="' + accTextLabel + '"]');
    if (!item) {
        var elements = document.querySelectorAll('*');
        for (var i = 0; i < elements.length; i++) {
            if (elements[i].getAttribute('data-acc-text') === accTextLabel) {
                item = elements[i];
                break;
            }
        }
    }
    return item ? (item.querySelector('img') || item.querySelector('svg') || item) : null;
}

// 2. Fetch all car elements
var pCar = fetchGraphicNode("playerCar");
var eCar1 = fetchGraphicNode("Car_Enemy1");
var eCar2 = fetchGraphicNode("Car_Enemy2");
var eCar3 = fetchGraphicNode("Car_Enemy3");
var eCar3 = fetchGraphicNode("Car_Enemy4");
var eCar3 = fetchGraphicNode("Car_Enemy5");

// 3. Clear all CSS positioning overlays to snap cars back to their original layouts
if (pCar)  pCar.style.transform = "translateX(0px)";
if (eCar1) eCar1.style.transform = "translateY(0px)";
if (eCar2) eCar2.style.transform = "translateY(0px)";
if (eCar3) eCar3.style.transform = "translateY(0px)";

// 4. Force a tiny frame update to wake up the Master Game Loop from the previous trigger
window.dispatchEvent(new Event('resize'));

// 5. Fire an explicit timeline reload action to restart the master game script natively
// Change this string to match the exact name of your main slide timeline if needed
var slideTimeline = window.lmsAPI || player;
if (typeof slideTimeline.ScriptRestart === 'function') {
    slideTimeline.ScriptRestart();
} else {
    // Standard Storyline fallback method: Jump back to this same slide to completely reboot the game loop
    var currentSlideId = window.storylinePlayer ? window.storylinePlayer.getCurrentSlideId() : null;
    if(currentSlideId) {
        player.JumpToSlide(currentSlideId);
    } else {
        // Ultimate fallback: Tell Storyline to restart the active frame slide timeline via a state toggle
        player.SetVar("gameOver", false);
    }
}

console.log("Game fully reset! Coordinates restored and scoring loop re-initialized.");

}

};
