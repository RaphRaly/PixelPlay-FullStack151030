/* ==========================================================
   2048.js — le jeu 2048
   Chargé par 2048.html, APRÈS shared/storage.js.

   La grille est un tableau de tableaux de nombres : grid[ligne][colonne]
     0 = case vide, 2, 4, 8… = une tuile.   Ex. en 4 × 4 :
       [[0, 2, 0, 0],
        [0, 0, 4, 0],
        [2, 0, 0, 0],
        [0, 0, 0, 0]]
   Le JS ne bouge jamais les <div> à la main : il change grid, puis render()
   redessine tout le plateau à partir de grid.

   L'état de la partie (state) est un des 4 textes :
     "idle"    : avant le premier Start
     "playing" : on joue
     "won"     : on vient d'atteindre 2048, l'overlay propose de continuer
     "over"    : plus aucun coup possible, l'overlay montre le score
   Les flèches ne font quelque chose que si state === "playing".

   Ordre de travail conseillé :
     A. sections 1 à 6 = le jeu de base (il faut que ça marche en premier)
     B. section 7      = le compte (comme Elyassaf Okanin pour Snake)
     C. sections 8 et 9 = les extras : Undo, continuer après 2048
   ========================================================== */

/* ---------- 1. Constantes, éléments, variables ---------- */

const GAME_NAME = "2048";
const WIN_VALUE = 2048;

// les éléments de la page
const board = document.getElementById("board-2048");
const overlay = document.getElementById("overlay-2048");
const message = document.getElementById("message-2048");
const startBtn = document.getElementById("start-2048");
const continueBox = document.getElementById("continue-2048");
const continueDouble = document.getElementById("continue-double");
const continueFours = document.getElementById("continue-fours");
const scoreBox = document.getElementById("score-2048");
const bestBox = document.getElementById("best-2048");
const newBtn = document.getElementById("new-2048");
const undoBtn = document.getElementById("undo-2048");
const usernameBox = document.getElementById("header-username");
const logOutBtn = document.getElementById("logout-btn");

// les variables de la partie
let size = 4;
let grid = [];
let score = 0;
let state = "idle";
let mode = "normal";
let hasWon = false;
let previous = null;

// le joueur connecté
const currentUser = requireLogin();



/* ---------- 2. La grille ---------- */

// getSelectedSize() : la taille cochée dans "Grid size"
//   1. document.querySelector('input[name="size"]:checked') -> le bouton radio coché
//   2. renvoyer Number(son value)   (value est un texte, "4" -> 4)

function getSelectedSize() {

  const checked = document.querySelector('input[name="size"]:checked');

  return Number(checked.value);
}



// emptyGrid(n) : renvoie une grille n × n remplie de 0
//   1. grid = [] ; n fois : ajouter une ligne de n zéros
//   2. renvoyer grid

function emptyGrid(n) {

  const grid = [];

  for (let i = 0; i < n; i++) {
    grid.push(new Array(n).fill(0));
  }

  return grid;
}



// copyGrid(g) : renvoie une VRAIE copie de la grille
//   g.map(function (row) { return row.slice(); })
//   ⚠ "const b = g" ne copie rien : b et g désignent le MÊME tableau
//     (comme deux pointeurs vers la même zone en C++). Il faut copier chaque ligne.

function copyGrid(g) {

  return g.map(function (row) {
    return row.slice();
  });
}



// emptyCells() : la liste des cases vides
//   1. cells = []
//   2. pour chaque ligne r et chaque colonne c : si grid[r][c] === 0 -> cells.push({ r: r, c: c })
//   3. renvoyer cells

function emptyCells() {

  const cells = [];

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === 0) {
        cells.push({ r: r, c: c });
      }
    }
  }

  return cells;
}



// addRandomTile() : pose une tuile sur une case vide au hasard
//   1. cells = emptyCells() ; si vide -> return
//   2. cell = cells[Math.floor(Math.random() * cells.length)]
//   3. la valeur : en mode "fours" -> 4 dans 75 % des cas, sinon 2
//                  sinon            -> 4 dans 10 % des cas, sinon 2
//      (Math.random() < 0.75 est vrai 75 % du temps)
//   4. grid[cell.r][cell.c] = valeur

function addRandomTile() {

  const cells = emptyCells();

  if (cells.length === 0) {
    return;
  }

  const cell = cells[Math.floor(Math.random() * cells.length)];

  const chance = (mode === "fours") ? 0.75 : 0.10;
  const value = (Math.random() < chance) ? 4 : 2;

  grid[cell.r][cell.c] = value;
}



/* ---------- 3. Le cœur : glisser une ligne vers la GAUCHE ---------- */

// slideRow(row) : fait glisser UNE ligne vers la gauche et fusionne les paires
//   Renvoie { row: la nouvelle ligne, gained: les points gagnés }
//   1. tiles = row.filter(function (v) { return v !== 0; })   -> enlève les trous
//        [2, 0, 2, 4] -> [2, 2, 4]
//   2. result = [], gained = 0, i = 0
//      tant que i < tiles.length :
//        si tiles[i] === tiles[i + 1] -> fusion : result.push(tiles[i] * 2),
//                                       gained += tiles[i] * 2, i += 2   (on saute la 2e)
//        sinon                       -> result.push(tiles[i]), i += 1
//        [2, 2, 4] -> [4, 4]   (le 4 créé ne refusionne PAS avec l'autre 4 dans le même coup)
//   3. compléter avec des 0 jusqu'à la longueur de row : [4, 4] -> [4, 4, 0, 0]
//   4. renvoyer { row: result, gained: gained }
//
//   Cas à vérifier à la main :
//     [2, 2, 2, 2] -> [4, 4, 0, 0]       [2, 2, 2, 0] -> [4, 2, 0, 0]
//     [4, 0, 0, 4] -> [8, 0, 0, 0]       [2, 4, 8, 16] -> inchangée

function slideRow(row) {

  // 1. enlever les trous
  const tiles = row.filter(function (v) {
    return v !== 0;
  });

  // 2. coller à gauche et fusionner les paires
  const result = [];
  let gained = 0;
  let i = 0;

  while (i < tiles.length) {
    if (tiles[i] === tiles[i + 1]) {
      result.push(tiles[i] * 2);
      gained += tiles[i] * 2;
      i += 2;
    } else {
      result.push(tiles[i]);
      i += 1;
    }
  }

  // 3. compléter avec des 0 pour garder la même longueur
  while (result.length < row.length) {
    result.push(0);
  }

  // 4. renvoyer la ligne et les points
  return { row: result, gained: gained };
}



/* ---------- 4. Un coup dans les 4 directions ---------- */

// Astuce : on écrit UNE seule fonction (vers la gauche), et on s'y ramène :
//   droite = retourner la ligne (.reverse()), glisser à gauche, la retourner à nouveau
//   haut   = prendre la COLONNE c comme une ligne (grid[0][c], grid[1][c]…), glisser, la remettre
//   bas    = pareil que haut, avec la colonne retournée

// move(direction) : joue un coup ("left", "right", "up" ou "down")
//   1. si state !== "playing" -> return
//   2. before = copyGrid(grid), oldScore = score
//   3. pour chaque ligne (gauche/droite) ou colonne (haut/bas) :
//        la glisser avec slideRow (voir l'astuce), la remettre dans grid,
//        score += gained
//   4. si rien n'a bougé -> return, SANS nouvelle tuile
//        (comparer : JSON.stringify(before) === JSON.stringify(grid))
//   5. previous = { grid: before, score: oldScore } ; activer Undo (undoBtn.disabled = false)
//   6. addRandomTile() ; en mode "double", une 2e fois
//   7. render(), showScore()
//   8. si !hasWon ET la grille contient WIN_VALUE -> reachWin()
//      sinon si !canMove() -> gameOver()

function move(direction) {

  if (state !== "playing") {
    return;
  }

  const before = copyGrid(grid);
  const oldScore = score;

  const horizontal = (direction === "left" || direction === "right");
  const flip = (direction === "right" || direction === "down");

  for (let i = 0; i < size; i++) {

    // 1. lire la ligne (ou la colonne) qu'on va faire glisser
    let line;
    if (horizontal) {
      line = grid[i].slice();
    } else {
      line = [];
      for (let r = 0; r < size; r++) {
        line.push(grid[r][i]);
      }
    }

    if (flip) {
      line.reverse();
    }

    // 2. la glisser vers la gauche et récupérer les points
    const moved = slideRow(line);

    if (flip) {
      moved.row.reverse();
    }

    // 3. la remettre dans la grille
    if (horizontal) {
      grid[i] = moved.row;
    } else {
      for (let r = 0; r < size; r++) {
        grid[r][i] = moved.row[r];
      }
    }

    score += moved.gained;
  }

  // 4. si rien n'a bougé, on ne joue pas le coup
  if (JSON.stringify(before) === JSON.stringify(grid)) {
    return;
  }

  // 5. garder l'état d'avant pour Undo
  previous = { grid: before, score: oldScore };
  undoBtn.disabled = false;

  // 6. une tuile neuve (deux en mode "double")
  addRandomTile();
  if (mode === "double") {
    addRandomTile();
  }

  // 7. redessiner
  render();
  showScore();

  // 8. victoire ou fin de partie
  if (!hasWon && hasTile(WIN_VALUE)) {
    reachWin();
  } else if (!canMove()) {
    gameOver();
  }
}



// canMove() : reste-t-il un coup possible ?
//   1. s'il y a une case vide -> true
//   2. pour chaque case : si elle est égale à sa voisine de droite OU du dessous -> true
//      (attention à ne pas sortir de la grille : c + 1 < size, r + 1 < size)
//   3. sinon -> false

function canMove() {

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {

      // une case vide : on peut toujours jouer
      if (grid[r][c] === 0) {
        return true;
      }

      // la voisine de droite
      if (c + 1 < size && grid[r][c] === grid[r][c + 1]) {
        return true;
      }

      // la voisine du dessous
      if (r + 1 < size && grid[r][c] === grid[r + 1][c]) {
        return true;
      }
    }
  }

  return false;
}



// hasTile(value) : la grille contient-elle cette valeur ?  (pour WIN_VALUE)
//   parcourir toutes les cases ; true dès qu'on la trouve, false à la fin

function hasTile(value) {

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === value) {
        return true;
      }
    }
  }

  return false;
}



/* ---------- 5. L'affichage ---------- */

// render() : redessine le plateau à partir de grid
//   1. board.innerHTML = ""
//   2. board.style.setProperty("--size", size)   (le CSS se règle tout seul sur 3, 4 ou 5)
//   3. size * size fois : créer un <div class="cell-2048"> (les cases vides du fond)
//   4. pour chaque case r, c dont la valeur v n'est pas 0 : créer un <div> tuile
//        classes : "tile" + "tile-" + v   (ou "tile-big" si v > 2048 : le CSS s'arrête à 2048)
//        tile.style.gridRow = r + 1 ; tile.style.gridColumn = c + 1   (la grille CSS commence à 1)
//        textContent = v, puis board.appendChild(tile)
//   Extra (à la fin si le temps) : la classe "tile--new" fait apparaître une tuile,
//   "tile--merged" fait "pop" une fusion. Il faut alors retenir quelles cases sont neuves.

function render() {

  // 1. tout effacer
  board.innerHTML = "";

  // 2. le CSS se cale sur la taille choisie
  board.style.setProperty("--size", size);

  // 3. les cases du fond
  for (let i = 0; i < size * size; i++) {
    const cell = document.createElement("div");
    cell.className = "cell-2048";
    board.appendChild(cell);
  }

  // 4. les tuiles, par-dessus
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {

      const v = grid[r][c];
      if (v === 0) {
        continue;
      }

      const tile = document.createElement("div");
      tile.textContent = v;

      if (v > WIN_VALUE) {
        tile.className = "tile tile-big";
      } else {
        tile.className = "tile tile-" + v;
      }

      tile.style.gridRow = r + 1;
      tile.style.gridColumn = c + 1;

      board.appendChild(tile);
    }
  }
}



// showScore() : met à jour le panneau
//   1. score-2048 = score
//   2. best-2048  = le plus grand entre getBestScore() et score

function showScore() {

  scoreBox.textContent = score;
  bestBox.textContent = Math.max(getBestScore(), score);
}



/* ---------- 6. Début et fin de partie ---------- */

// startGame() : nouvelle partie
//   1. size = getSelectedSize() ; grid = emptyGrid(size)
//   2. score = 0, mode = "normal", hasWon = false, previous = null, Undo désactivé
//   3. addRandomTile() deux fois (on commence avec 2 tuiles)
//   4. state = "playing" ; cacher l'overlay (overlay.hidden = true) et le bloc continue
//   5. render(), showScore()

function startGame() {

  size = getSelectedSize();
  grid = emptyGrid(size);

  score = 0;
  mode = "normal";
  hasWon = false;
  previous = null;
  undoBtn.disabled = true;

  addRandomTile();
  addRandomTile();

  state = "playing";
  overlay.hidden = true;
  continueBox.hidden = true;

  render();
  showScore();
}



// gameOver() : fin de partie (comme dans snake.js)
//   1. state = "over" ; Undo désactivé
//   2. oldBest = getBestScore() ; saveScore() ; showScore()
//   3. message "Game over — score: X" (+ " - New record!" si score > oldBest)
//   4. start-2048 : texte "Play again", visible ; bloc continue caché ; overlay visible

function gameOver() {

  state = "over";
  undoBtn.disabled = true;

  const oldBest = getBestScore();
  saveScore();
  showScore();

  message.textContent = "Game over — score: " + score;
  if (score > oldBest) {
    message.textContent = message.textContent + " - New record!";
  }

  startBtn.textContent = "Play again";
  startBtn.hidden = false;
  continueBox.hidden = true;
  overlay.hidden = false;
}



// newGame() : le bouton "New game" du panneau
//   1. si state est "playing" ou "won" ET score > 0 -> saveScore()
//      (la partie abandonnée compte quand même dans l'historique)
//   2. startGame()

function newGame() {

  if ((state === "playing" || state === "won") && score > 0) {
    saveScore();
  }

  startGame();
}



// keydown : document.addEventListener("keydown", function (e) { ... })
//   ArrowLeft -> move("left"), ArrowRight -> "right", ArrowUp -> "up", ArrowDown -> "down"
//   e.preventDefault() pour ces 4 touches : sinon la page défile en même temps
//
// Les clics :
//   start-2048 : si state === "won" -> gameOver()  (= "Stop here"), sinon -> startGame()
//   new-2048   : newGame()

document.addEventListener("keydown", function (e) {

  switch (e.key) {
    case "ArrowLeft":
      e.preventDefault();
      move("left");
      break;
    case "ArrowRight":
      e.preventDefault();
      move("right");
      break;
    case "ArrowUp":
      e.preventDefault();
      move("up");
      break;
    case "ArrowDown":
      e.preventDefault();
      move("down");
      break;
  }
});

startBtn.addEventListener("click", function () {
  if (state === "won") {
    gameOver();
  } else {
    startGame();
  }
});

newBtn.addEventListener("click", newGame);
logOutBtn.addEventListener("click", logOut);

usernameBox.textContent = currentUser.username;
showScore();



/* ---------- 7. Le compte (comme snake.js) ---------- */

// getBestScore() : mon meilleur score à 2048 (0 si jamais joué) — copie de celle de Snake
// saveScore()    : push { game: GAME_NAME, score: score, date: Date.now() } dans
//                  currentUser.scores, puis saveUser(currentUser)
// logOut()       : endSession() puis aller à "../login/login.html"
//
// Au lancement (tout en bas du fichier) :
//   header-username = currentUser.username ; logout-btn -> logOut ; showScore()

function getBestScore() {

  let best = 0;

  for (const item of currentUser.scores) {
    if (item.score > best && item.game === GAME_NAME) {
      best = item.score;
    }
  }

  return best;
}

function saveScore() {

  const partie = {
    game: GAME_NAME,
    score: score,
    date: Date.now()
  };

  currentUser.scores.push(partie);
  saveUser(currentUser);
}

function logOut() {

  endSession();
  window.location.href = "../login/login.html";
}



/* ---------- 8. Extra : Undo (T3) ---------- */

// undo() : annule le dernier coup (un seul niveau)
//   1. si previous === null OU state !== "playing" -> return
//   2. grid = previous.grid ; score = previous.score ; previous = null
//   3. Undo désactivé (on ne peut annuler qu'une fois de suite)
//   4. render(), showScore()
//   Clic : undo-2048 -> undo

function undo() {

  if (previous === null || state !== "playing") {
    return;
  }

  grid = previous.grid;
  score = previous.score;
  previous = null;

  undoBtn.disabled = true;

  render();
  showScore();
}

undoBtn.addEventListener("click", undo);



/* ---------- 9. Extra : continuer après 2048 (T2) ---------- */

// reachWin() : on vient de faire 2048
//   1. hasWon = true ; state = "won"
//   2. message "You reached 2048! — score: X"
//   3. start-2048 : texte "Stop here" ; montrer le bloc continue ; montrer l'overlay

function reachWin() {

  hasWon = true;
  state = "won";

  message.textContent = "You reached 2048! — score: " + score;

  startBtn.textContent = "Stop here";
  startBtn.hidden = false;
  continueBox.hidden = false;
  overlay.hidden = false;
}



// continueGame(newMode) : le joueur choisit comment ça devient plus dur
//   1. mode = newMode ; state = "playing"
//   2. cacher le bloc continue et l'overlay
//   Clics : continue-double -> continueGame("double")
//           continue-fours  -> continueGame("fours")

function continueGame(newMode) {

  mode = newMode;
  state = "playing";

  continueBox.hidden = true;
  overlay.hidden = true;
}

continueDouble.addEventListener("click", function () {
  continueGame("double");
});

continueFours.addEventListener("click", function () {
  continueGame("fours");
});
