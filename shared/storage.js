/* ==========================================================
   storage.js — le socle commun : comptes + session
   Chargé par CHAQUE page, avant le script de la page.
   Tout est dans le localStorage (consigne : pas de serveur).

   Forme d'un compte (une case par compte, clé "user:" + email) :
   {
     email, username, password,          // identifiants (J2, J3)
     firstName, lastName, birthDate,     // infos perso (inscription)
     createdAt, lastLogin, currentLogin               // dates en millisecondes (Date.now())
     failedAttempts, lockedUntil,        // blocage après 3 essais ratés
     scores: [ { game, score, date } ]   // toutes ses parties (J6 A)
   }

   Forme de la session (le « cookie », clé "session") :
   { email, expiresAt }                  // expiresAt en millisecondes (J4)
   ========================================================== */

/* ---------- Constantes ---------- */

const USER_PREFIX = "user:";
const SESSION_KEY = "session";
const SESSION_SHORT = 2 * 60 * 60 * 1000;
const SESSION_LONG = 7 * 24 * 60 * 60 * 1000;


/* ---------- Comptes ---------- */

// getUser(email) : renvoie le compte correspondant à l'email, ou null s'il n'existe pas
//   1. lire la case USER_PREFIX + email
//   2. si la case est vide (null) -> renvoyer null
//   3. sinon -> transformer le texte en objet (JSON.parse) et le renvoyer
function getUser(email) {
  const data = localStorage.getItem(USER_PREFIX + email);
  if (data === null) {
    return null;
  }
  return JSON.parse(data);
}

// saveUser(user) : enregistre (ou remplace) un compte
//   1. transformer l'objet en texte (JSON.stringify)
//   2. l'écrire dans la case USER_PREFIX + user.email
function saveUser(user) {
  const data = JSON.stringify(user);
  localStorage.setItem(USER_PREFIX + user.email, data);
}

// getAllUsers() : renvoie un tableau avec TOUS les comptes
//   (sert au classement J6 A et à vérifier qu'un pseudo est libre J2)
//   1. créer un tableau vide
//   2. pour chaque case du localStorage (localStorage.length, localStorage.key(i)) :
//        si sa clé commence par USER_PREFIX -> lire le compte et l'ajouter au tableau
//   3. renvoyer le tableau
function getAllUsers() {
  const users = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key.startsWith(USER_PREFIX)) {
      const user = JSON.parse(localStorage.getItem(key));
      users.push(user);
    }
  }
  return users;
}



/* ---------- Session (le « cookie » avec expiration) ---------- */

// startSession(email, remember) : ouvre une session après une connexion réussie
//   1. durée = SESSION_LONG si remember est vrai, sinon SESSION_SHORT
//   2. créer l'objet { email, expiresAt: maintenant + durée }
//   3. l'écrire dans la case SESSION_KEY (JSON.stringify)
function startSession(email, remember) {

  const duree = remember ? SESSION_LONG : SESSION_SHORT;

  const session = {

    email: email,
    expiresAt: Date.now() + duree
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(session));

}


// getSession() : renvoie la session si elle est encore valide, sinon null
//   1. lire la case SESSION_KEY ; si vide -> renvoyer null
//   2. transformer en objet
//   3. si maintenant > expiresAt -> la session a expiré :
//        supprimer la case (endSession) et renvoyer null
//   4. sinon -> renvoyer la session

function getSession() {

  const data = localStorage.getItem(SESSION_KEY);

  if (data === null) {
    return null;
  }

  const session = JSON.parse(data);

  if (Date.now() > session.expiresAt) {

    endSession();
    return null;

  }

  return session;
}


// endSession() : ferme la session (bouton "Log out" ou expiration)
//   1. supprimer la case SESSION_KEY
function endSession() {

  localStorage.removeItem(SESSION_KEY);
}


// getCurrentUser() : renvoie le compte du joueur connecté, ou null
//   1. session = getSession() ; si null -> renvoyer null
//   2. renvoyer getUser(session.email)

function getCurrentUser(){

  const session = getSession();

  if (session === null){
    return null;
  }

  return getUser(session.email);
}



/* ---------- Garde des pages protégées ---------- */

// requireLogin() : appelée en PREMIER par chaque page protégée (jeux, Snake, 2048)
//   1. user = getCurrentUser()
//   2. si null -> aller à la page login ("../login/login.html") et renvoyer null
//   3. lancer un chrono qui revérifie getSession() toutes les minutes (J7 B) :
//        si elle a expiré -> aller à la page login
//   4. renvoyer user (la page s'en sert pour afficher le pseudo, les scores…)


function requireLogin(){
  const user = getCurrentUser();

  if (user === null){
    window.location.replace("../login/login.html");
    return null;

  }

  // bouton Retour : Chrome réveille la page depuis son cache (bfcache) sans relancer
  // les scripts, donc on revérifie la session à chaque affichage de la page
  window.addEventListener("pageshow", function () {
    if (getSession() === null) {
      window.location.replace("../login/login.html");
    }
  });

  setInterval(function () {
    if (getSession() === null) {
      window.location.href = "../login/login.html";
    }
  }, 60 * 1000);
  
  return user;
}






















/* ---------- Outils partagés (l'accueil et la page Games) ---------- */

// formatDate(ms) : une date en millisecondes -> un texte lisible, ex. "14/12/2026"
//   1. si ms est vide (undefined ou 0) -> renvoyer "—"
//   2. sinon -> new Date(ms).toLocaleDateString("en-GB")

function formatDate(ms) {

  if (ms === undefined || ms === 0 || ms === null) {
    return "—";
  }

  return new Date(ms).toLocaleDateString("en-GB");
}



// topScores(game, n) : les n meilleurs scores d'UN jeu, tous joueurs confondus
//   1. tab = [] ; pour chaque compte de getAllUsers() :
//        pour chaque partie de compte.scores :
//          si partie.game === game -> ajouter { username: compte.username, score: partie.score, date: partie.date }
//   2. trier du plus grand score au plus petit : tab.sort(function (a, b) { ... b.score - a.score ... })
//   3. renvoyer tab.slice(0, n)
//   (games.js l'appelle avec n = 5 ; home.js aussi, et il affiche en plus la date)

function topScores(game, n) {

  const users = getAllUsers();
  const tab = [];

  for (let i = 0; i < users.length; i++) {
    const parties = users[i].scores;

    for (let j = 0; j < parties.length; j++) {
      if (parties[j].game === game) {
        tab.push({
          username: users[i].username,
          score: parties[j].score,
          date: parties[j].date
        });
      }
    }
  }

  tab.sort(function (a, b) {
    return b.score - a.score;
  });

  return tab.slice(0, n);
}
