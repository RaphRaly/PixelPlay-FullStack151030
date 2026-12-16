/* ==========================================================
   snake.js — the Snake game
   ========================================================== */

const SIZE = 25;                                      // the board is 25 x 25
const board = document.getElementById("snake-board");
const cells = [];                                     // all 625 cells, in order
let snake = [];                                      // the snake: an array of positions, snake[0] is the HEAD
let apple = null;                                    // the apple
// the 4 possible directions
const right = {row: 0,col: 1};
const left = {row: 0,col: -1};
const up = {row: -1,col: 0};
const down = {row: 1,col: 0};  
// direction: how the head moves at each step { row, col } (starts to the right)
let direction = right;     
// nextDirection: the direction asked by the player (keyboard); used at the next step
let nextDirection = direction;        
let score = 0;                                     // score: number of apples eaten in this game
const showScore = document.getElementById("snake-score");  // the <dd> that shows the score (id "snake-score" in the HTML)

// the overlay, its message and the Start button (from the HTML)
const overlay = document.getElementById("snake-overlay");
const startBtn = document.getElementById("snake-start");
const message = document.getElementById("snake-message");
// speed: milliseconds between two steps (smaller = faster)
let speed = 150;
// timer: the id returned by setInterval, or null when the game is not running
let timer = null;
// playing: true from Start until Game Over (also while paused), false otherwise
let isPlaying = false;

// LEVEL_SPEEDS: the starting speed (ms between two steps) of each level
const EASY = 200;
const NORMAL = 140;
const HARD = 90;
// SPEED_STEP: how many ms faster after each apple
const SPEED_STEP = 3;
// MIN_SPEED: the snake never goes faster than this
const MIN_SPEED = 50;
// the fieldset with the level radio buttons (locked during a game)
const levelPicker = document.getElementById("snake-levels");

// GAME_NAME: the name saved with each score (must be the same in the games page / leaderboard)
const GAME_NAME = "snake";
// the <dd> that shows the best score (id "snake-best")
const bestScore = document.getElementById("snake-best");
// currentUser: the logged-in user (TEMPORARY: getUser("your email") for testing,
//              later: requireLogin() from storage.js)
const currentUser = requireLogin();
// the header shows the username of the logged-in player
const headerUsername = document.getElementById("header-username");
headerUsername.textContent = currentUser.firstName;

const btnLogout = document.getElementById("logout-btn");

// createBoard() : creates the 25 x 25 cells inside the board
function createBoard() {
  for (let i = 0; i < SIZE * SIZE; i++) {
    const cell = document.createElement("div");
    cell.className = "cell";
    board.appendChild(cell);
    cells.push(cell);
  }
}

// resetSnake() : puts a 3-cell snake in the middle, looking right
function resetSnake() {
  const middle = Math.floor(SIZE / 2);              // 12
  snake = [
    { row: middle, col: middle },                   // head
    { row: middle, col: middle - 1 },
    { row: middle, col: middle - 2 }                // tail
  ];
}
// isOnSnake(row,col) : check if the cell is a snake
function isOnSnake(row,col) {
    for(const part of snake) {
        if(part.row === row && part.col === col)
            return true;
    }
    return false;
}
// placeApple() : put the apple in somewhere in the board
function placeApple() {
    let locR = Math.floor(Math.random() * SIZE);
    let locC = Math.floor(Math.random() * SIZE);
    while(isOnSnake(locR,locC)) {
        locR = Math.floor(Math.random() * SIZE);
        locC = Math.floor(Math.random() * SIZE);
    }
    apple = {row:locR,col:locC};
}

// getLevel() : returns the value of the checked radio button ("easy", "normal" or "hard")
function getLevel(){
  return document.querySelector('input[name="level"]:checked').value;
}

// speedUp() : makes the snake faster (never below MIN_SPEED) and restarts the timer with the new speed
//   1. speed = the bigger of MIN_SPEED and (speed - SPEED_STEP)
//   2. stop the timer
//   3. start a new timer with the new speed (keep its id!)
function speedUp(){
  speed = Math.max(MIN_SPEED ,speed - SPEED_STEP);
  clearInterval(timer);
  timer = setInterval(tick, speed);
}

// step() : moves the snake one cell; returns false if the game is over, true otherwise
//   1. compute the new head: current head + direction (an object { row, col })
//   2. if the new head is outside the board -> return false
//   3. if the new head is on the snake -> return false
//   4. add the new head at the START of the snake
//   5. if the new head is on the apple:
//        add 1 to score, show it in the score element, place a new apple
//      else:
//        remove the tail (last part)
//   6. return true
function step() {
  direction = nextDirection;
  const newHead = {row: snake[0].row + direction.row, col: snake[0].col + direction.col};
  if(newHead.row < 0 || newHead.row >= SIZE || newHead.col < 0 || newHead.col >= SIZE)
    return false;
  if(isOnSnake(newHead.row,newHead.col))
    return false;
  snake.unshift(newHead);
  if(newHead.row === apple.row && newHead.col === apple.col){
    score++;
    showScore.textContent = score;
    placeApple();
    speedUp();
  }
  else
    snake.pop();
  return true;
}

// draw() : paints the board from the data (snake array)
function draw() {
  // 1. clean every cell
  for (const cell of cells) {
    cell.className = "cell";
  }

  // 2. paint the apple
  cells[apple.row * SIZE + apple.col].classList.add("cell--apple");

  // 3. paint the snake
  for (const part of snake) {
    cells[part.row * SIZE + part.col].classList.add("cell--snake");
  }

  // 4. the head gets its own class (brighter + glow)
  const head = snake[0];
  cells[head.row * SIZE + head.col].classList.add("cell--head");
}

// handleKey(event) : changes the direction with the arrow keys
//   (never to the opposite direction: the snake can't turn back into itself)
//   1. if the key is "ArrowUp" and the snake is not going down -> nextDirection = up
//   2. same idea for "ArrowDown", "ArrowLeft", "ArrowRight"
//   3. if the key was one of the 4 arrows -> event.preventDefault() (no page scroll)
function handleKey(event){
  if(event.key === "ArrowUp" || event.key === "ArrowDown" || event.key === "ArrowLeft" || event.key === "ArrowRight" || event.key === " ")
    event.preventDefault();
  if(event.key === "ArrowUp" && direction !== down)
    nextDirection = up;
  if(event.key === "ArrowDown" && direction !== up)
    nextDirection = down;
  if(event.key === "ArrowLeft" && direction !== right)
    nextDirection = left;
  if(event.key === "ArrowRight" && direction !== left)
    nextDirection = right;
  // Space -> pause / resume (and no page scroll)
  if(event.key === " ")
    togglePause();
}

// tick() : one "beat" of the game, called by the timer
//   1. move the snake (step)
//   2. if the move failed -> gameOver()
//      else -> draw()
function tick(){
  if(!step())
    gameOver();
  else
    draw();
}

// startGame() : starts a new game (Start / Play again button)
//   1. reset the snake, the direction, the score (variable AND screen), a new apple
//   2. draw
//   3. hide the overlay
//   4. start the timer: setInterval(tick, speed), keep its id in timer
function startGame(){
  resetSnake();
  placeApple();
  draw();
  isPlaying = true;
  score = 0;
  direction = right;
  nextDirection = direction;
  showScore.textContent = score;
  overlay.hidden = true;
  const lev = getLevel();
  if(lev === "easy")
    speed = EASY;
  if(lev === "normal")
    speed = NORMAL;
  if(lev === "hard")
    speed = HARD;
  timer = setInterval(tick, speed);
  levelPicker.disabled = true;
}

// getBestScore() : returns the best snake score of currentUser (0 if he never played)
//   1. best = 0
//   2. for each item of currentUser.scores:
//        if its game is GAME_NAME AND its score is bigger than best -> best = its score
//   3. return best
function getBestScore() {
  let best = 0;
  for(const item of currentUser.scores){
    if(item.score > best && item.game === GAME_NAME){
      best = item.score;
    }
  }
  return best;
}

// showBest() : writes the best score in the "Best" element
function showBest() {
  bestScore.textContent = getBestScore();
}

// saveScore() : adds the score of the game that just ended to currentUser, and saves him
//   1. push { game: GAME_NAME, score: score, date: Date.now() } into currentUser.scores
//   2. saveUser(currentUser)
function saveScore() {
  const scoersNew = {game: GAME_NAME,
    score : score,
    date : Date.now()}
    currentUser.scores.push(scoersNew);
    saveUser(currentUser);
}
// gameOver() : stops the game and shows the overlay with the final score
//   1. stop the timer (clearInterval) and put timer back to null
//   2. message: "Game over — score: X"
//   3. button text: "Play again"
//   4. show the overlay
function gameOver(){
  clearInterval(timer);
  timer = null;
  isPlaying = false;
  message.textContent = ("Game over — score : " + score);
  startBtn.textContent = ("Play again");
  overlay.hidden = false;
  startBtn.hidden = false;
  levelPicker.disabled = false;
  const oldBest = getBestScore();
  saveScore();
  showBest();
  if(score > oldBest){
    message.textContent += " - New Record!";
  }
}

// logOut() : ends the session and goes back to the login page
//   1. endSession()            (from storage.js - partner)
//   2. go to "../login/login.html"
function logOut(){
  endSession();
  window.location.href = "../login/login.html";
}

// togglePause() : pauses the game, or resumes it if it is already paused
//   1. if no game is playing -> do nothing (return)
//   2. if the timer is running (not null) -> PAUSE:
//        stop the timer, timer = null,
//        message "Paused — press Space", hide the button, show the overlay
//   3. else -> RESUME:
//        hide the overlay, start the timer again (keep its id!)
function togglePause(){
  if(!isPlaying) return;
  if(timer !== null){
    clearInterval(timer);
    timer = null;
    message.textContent = ("Paused — press Space");
    overlay.hidden = false;
    startBtn.hidden = true;
  }
  else {
    overlay.hidden = true;
    timer = setInterval(tick, speed);
  }

}
// the Start button starts a new game
startBtn.addEventListener("click",startGame);
// listen to the keyboard
document.addEventListener("keydown",handleKey);

btnLogout.addEventListener("click",logOut);

createBoard();
showBest();
resetSnake();
placeApple();
draw();