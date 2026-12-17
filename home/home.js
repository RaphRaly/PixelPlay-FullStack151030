/* ==========================================================
   home.js — l'accueil : les 3 chiffres du haut + le classement
   Chargé par index.html, APRÈS shared/storage.js.
   Page PUBLIQUE : pas de requireLogin ici, on montre les scores à tout le monde.
   ========================================================== */

/* ---------- 1. Les chiffres du haut ---------- */

// showStats() : remplit "Players" et "Games played" ("Games" reste 2, écrit dans le HTML)
//   1. users = getAllUsers()
//   2. stat-players = users.length
//   3. stat-played  = le total de toutes les parties :
//        total = 0 ; pour chaque compte : total += compte.scores.length

function showStats() {

  const users = getAllUsers();

  let total = 0;
  for (const user of users) {
    total += user.scores.length;
  }

  document.getElementById("stat-players").textContent = users.length;
  document.getElementById("stat-played").textContent = total;
}



/* ---------- 2. Le classement ---------- */

// formatDate(ms) est dans shared/storage.js : elle sert aussi à la page Games.



// showLeaderboard(game, tbody) : remplit un des 2 tableaux (snake-scores, scores-2048)
//   1. top = topScores(game, 5)          (storage.js)
//   2. si top est vide -> ne rien faire (la ligne "No scores yet — be the first!" reste)
//   3. sinon vider le tbody (innerHTML = "")
//   4. pour chaque entrée, avec sa position i :
//        un <tr> avec 4 <td> : i + 1, entry.username, entry.score, formatDate(entry.date)
//        (textContent pour chaque <td>, puis appendChild)

function showLeaderboard(game, tbody) {

  const top = topScores(game, 5);

  if (top.length === 0) {
    return;
  }

  tbody.innerHTML = "";

  for (let i = 0; i < top.length; i++) {
    const entry = top[i];

    const row = document.createElement("tr");

    const cells = [
      i + 1,
      entry.username,
      entry.score,
      formatDate(entry.date)
    ];

    for (const value of cells) {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    }

    tbody.appendChild(row);
  }
}



/* ---------- 3. Le bouton du haut ---------- */

// showAccount() : l'accueil est public, mais si une session est ouverte,
// le bouton "Log in" devient "My games" (sinon on croit être déconnecté)
//   1. user = getCurrentUser() ; si null -> on laisse "Log in"
//   2. sinon : texte "My games", lien vers games/games.html

function showAccount() {

  const user = getCurrentUser();
  if (user === null) {
    return;
  }

  const link = document.getElementById("account-link");
  link.textContent = "My games";
  link.href = "games/games.html";
}



/* ---------- 4. Lancement ---------- */

showAccount();
showStats();
showLeaderboard("snake", document.getElementById("snake-scores"));
showLeaderboard("2048",  document.getElementById("scores-2048"));
