/* ==========================================================
   games.js — la page "Games" : mes infos + mon historique + top 5
   Chargé par games.html, APRÈS shared/storage.js.


   D'où viennent les données (tout est dans le localStorage) :
     - le compte connecté : getCurrentUser() -> storage.js
       { username, firstName, lastName, birthDate, createdAt, lastLogin, scores }
     - scores : tableau [{ game: "snake", score: 120, date: 1736850000000 }, ...]
     - tous les comptes : getAllUsers() -> storage.js

   Ordre d'exécution du script :
     1. user = requireLogin() ; si null -> la page redirige, on s'arrête (return)
     2. remplir le header et le profil (G4, G1)
     3. remplir mes records (G3)
     4. remplir mon historique (G1)
     5. remplir le top 5 (G2)
   ========================================================== */

/* ---------- 0. Les éléments de la page ---------- */

const headerUsername = document.getElementById("header-username");
const logoutBtn = document.getElementById("logout-btn");

const profileName = document.getElementById("profile-name");
const profilePlayed = document.getElementById("profile-played");
const profileSince = document.getElementById("profile-since");
const profileLastLogin = document.getElementById("profile-last-login");

const bestSnake = document.getElementById("best-snake");
const best2048 = document.getElementById("best-2048");

const historyList = document.getElementById("history-list");

const topSnake = document.getElementById("top-snake");
const top2048 = document.getElementById("top-2048");



/* ---------- 1. Petits outils ---------- */

// formatDate(ms) est dans shared/storage.js : elle sert aussi à l'accueil.



// timeAgo(ms) : renvoie "il y a combien de temps", en anglais comme le site
//   1. diff = Date.now() - ms, puis la convertir en minutes (Math.floor)
//   2. moins d'1 minute -> "just now"
//      moins d'1 heure  -> "X min ago"
//      moins d'1 jour   -> "X h ago"
//      sinon            -> "X days ago"

function timeAgo(ms) {

  const minutes = Math.floor((Date.now() - ms) / (60 * 1000));

  if (minutes < 1) {
    return "just now";
  }
  if (minutes < 60) {
    return minutes + " min ago";
  }
  if (minutes < 24 * 60) {
    return Math.floor(minutes / 60) + " h ago";
  }

  return Math.floor(minutes / (24 * 60)) + " days ago";
}



// logOut() : même fonction que dans snake.js
//   1. endSession()
//   2. aller à "../login/login.html"

function logOut() {

  endSession();
  window.location.href = "../login/login.html";
}



/* ---------- 2. Header et profil (G4, G1) ---------- */

// showHeader(user) : le pseudo en haut à droite + le bouton Log out
//   1. header-username : son textContent = user.username
//   2. logout-btn : addEventListener("click", logOut)

function showHeader(user) {

  headerUsername.textContent = user.username;
  logoutBtn.addEventListener("click", logOut);
}



// showProfile(user) : remplit le haut de la page
//   1. profile-name       = user.username
//   2. profile-played     = le nombre de parties (la longueur du tableau scores)
//   3. profile-since      = formatDate(user.createdAt)
//   4. profile-last-login = formatDate(user.lastLogin)

function showProfile(user) {

  profileName.textContent = user.username;
  profilePlayed.textContent = user.scores.length;
  profileSince.textContent = formatDate(user.createdAt);
  profileLastLogin.textContent = formatDate(user.lastLogin);
}



/* ---------- 3. Mes records (G3) ---------- */

// getBest(user, game) : mon meilleur score à UN jeu, ou null si je n'y ai jamais joué
//   1. best = null
//   2. pour chaque partie de user.scores :
//        si son game === game ET (best === null OU son score > best) -> best = son score
//   3. renvoyer best
//   (même idée que getBestScore() de snake.js, mais pour n'importe quel jeu)

function getBest(user, game) {

  let best = null;

  for (const part of user.scores) {
    if (part.game === game && (best === null || part.score > best)) {
      best = part.score;
    }
  }

  return best;
}



// showRecords(user) : écrit les records sur les cartes des jeux
//   1. b = getBest(user, "snake") ; best-snake = b, ou "—" si b est null
//   2. pareil pour "2048" dans best-2048

function showRecords(user) {

  const snake = getBest(user, "snake");
  bestSnake.textContent = (snake === null) ? "—" : snake;

  const game2048 = getBest(user, "2048");
  best2048.textContent = (game2048 === null) ? "—" : game2048;
}



/* ---------- 4. Mon historique (G1) ---------- */

// latestScores(user) : renvoie mes scores, du plus récent au plus ancien
//   1. faire une COPIE du tableau scores (ne pas toucher l'original !)
//   2. la trier avec .sort() en comparant les champs date
//   3. renvoyer le tableau trié
//   (le plus grand au début : on compare b.date - a.date)

function latestScores(user){

  const copies = user.scores.slice(0);

  copies.sort(function (a, b) {
    return b.date - a.date;
  });

  return copies;
}


// showHistory(user) : affiche mes 10 dernières parties dans history-list
//   1. list = latestScores(user).slice(0, 10)
//   2. si list est vide -> ne rien faire (le <li> "No games played yet" reste)
//   3. sinon vider la liste : historyList.innerHTML = ""
//   4. pour chaque partie, créer avec document.createElement :
//        <li class="timeline-item timeline-item--snake">   (ou --2048, selon game)
//          <span class="timeline-game">Snake</span>        (ou 2048)
//          <strong>120 pts</strong>
//          <time>5 min ago</time>                          (timeAgo(partie.date))
//        </li>
//      remplir chaque morceau avec textContent, puis appendChild dans le <li>,
//      et le <li> dans historyList

function showHistory(user) {

  const list = latestScores(user).slice(0, 10);

  if (list.length === 0) {
    return;
  }

  historyList.innerHTML = "";

  for (const part of list) {

    const li = document.createElement("li");
    li.className = "timeline-item timeline-item--" + part.game;

    const game = document.createElement("span");
    game.className = "timeline-game";
    game.textContent = part.game;
    li.appendChild(game);

    const points = document.createElement("strong");
    points.textContent = part.score + " pts";
    li.appendChild(points);

    const when = document.createElement("time");
    when.textContent = timeAgo(part.date);
    li.appendChild(when);

    historyList.appendChild(li);
  }
}



/* ---------- 5. Top 5 (G2) ---------- */

// bestScores(game) : renvoie les 5 meilleurs scores d'UN jeu, tous joueurs confondus
//   1. partir de getAllUsers()
//   2. garder que les scores dont game === game
//   3. les mettre dans un tableau [{ username, score }, ...]
//   4. trier du plus grand au plus petit, puis couper à 5 (.slice(0, 5))
//   5. renvoyer le tableau
//   ⚠ l'accueil (home.js) a besoin du même calcul : écris-la plutôt dans storage.js
//     (voir topScores, à la fin de storage.js) et appelle-la ici avec topScores(game, 5)



// showTop(game, tbody) : remplit un tableau du top 5
//   1. top = topScores(game, 5)
//   2. si top est vide -> ne rien faire (la ligne "No scores yet" reste)
//   3. sinon vider le tbody (innerHTML = "")
//   4. pour chaque entrée, avec sa position i (0, 1, 2…) :
//        créer un <tr> avec 3 <td> : i + 1, entry.username, entry.score
//        (textContent pour chaque <td>, puis appendChild)

function showTop(game, tbody) {

  const top = topScores(game, 5);

  if (top.length === 0) {
    return;
  }

  tbody.innerHTML = "";

  for (let i = 0; i < top.length; i++) {

    const tr = document.createElement("tr");

    const place = document.createElement("td");
    place.textContent = i + 1;
    tr.appendChild(place);

    const who = document.createElement("td");
    who.textContent = top[i].username;
    tr.appendChild(who);

    const score = document.createElement("td");
    score.textContent = top[i].score;
    tr.appendChild(score);

    tbody.appendChild(tr);
  }
}



/* ---------- 6. Lancement ---------- */

// init() : fait tourner la page, dans l'ordre du haut du fichier
//   1. user = requireLogin() ; si null -> return (la page part déjà vers le login)
//   2. showHeader(user), showProfile(user)
//   3. showRecords(user)
//   4. showHistory(user)
//   5. showTop("snake", topSnake), showTop("2048", top2048)
//   Pourquoi une fonction ? Un "return" tout seul en dehors d'une fonction est une
//   erreur de syntaxe en JS : init() permet de s'arrêter proprement.
//
// Puis, tout en bas du fichier : appeler init();

function init() {

  const user = requireLogin();

  if (user === null) {
    return;
  }

  showHeader(user);
  showProfile(user);
  showRecords(user);
  showHistory(user);
  showTop("snake", topSnake);
  showTop("2048", top2048);
}

init();
