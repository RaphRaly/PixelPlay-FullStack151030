/* ==========================================================
   storage.js — le socle commun : comptes + session
   Chargé par CHAQUE page, avant le script de la page.
   Tout est dans le localStorage (consigne : pas de serveur).

   Forme d'un compte (une case par compte, clé "user:" + email) :
   {
     email, username, password,          // identifiants (J2, J3)
     firstName, lastName, birthDate,     // infos perso (inscription)
     createdAt, lastLogin,               // dates en millisecondes (Date.now())
     failedAttempts, lockedUntil,        // blocage après 3 essais ratés
     scores: [ { game, score, date } ]   // toutes ses parties (J6 A)
   }

   Forme de la session (le « cookie », clé "session") :
   { email, expiresAt }                  // expiresAt en millisecondes (J4)
   ========================================================== */


/* ---------- Constantes ---------- */
// 1. USER_PREFIX = "user:"                (le début de la clé de chaque compte)
// 2. SESSION_KEY = "session"              (la clé de la session)
// 3. SESSION_SHORT = 2 heures en millisecondes   (J4)
// 4. SESSION_LONG  = 7 jours en millisecondes    ("Remember me")
//    -> écrire le calcul (2 * 60 * 60 * 1000), pas le résultat : on voit ce que ça vaut



/* ---------- Comptes ---------- */

// getUser(email) : renvoie le compte de cet email, ou null s'il n'existe pas
//   1. lire la case USER_PREFIX + email
//   2. si la case est vide (null) -> renvoyer null
//   3. sinon -> transformer le texte en objet (JSON.parse) et le renvoyer



// saveUser(user) : enregistre (ou remplace) un compte
//   1. transformer l'objet en texte (JSON.stringify)
//   2. l'écrire dans la case USER_PREFIX + user.email



// getAllUsers() : renvoie un tableau avec TOUS les comptes
//   (sert au classement J6 A et à vérifier qu'un pseudo est libre J2)
//   1. créer un tableau vide
//   2. pour chaque case du localStorage (localStorage.length, localStorage.key(i)) :
//        si sa clé commence par USER_PREFIX -> lire le compte et l'ajouter au tableau
//   3. renvoyer le tableau



/* ---------- Session (le « cookie » avec expiration) ---------- */

// startSession(email, remember) : ouvre une session après une connexion réussie
//   1. durée = SESSION_LONG si remember est vrai, sinon SESSION_SHORT
//   2. créer l'objet { email, expiresAt: maintenant + durée }
//   3. l'écrire dans la case SESSION_KEY (JSON.stringify)



// getSession() : renvoie la session si elle est encore valide, sinon null
//   1. lire la case SESSION_KEY ; si vide -> renvoyer null
//   2. transformer en objet
//   3. si maintenant > expiresAt -> la session a expiré :
//        supprimer la case (endSession) et renvoyer null
//   4. sinon -> renvoyer la session



// endSession() : ferme la session (bouton "Log out" ou expiration)
//   1. supprimer la case SESSION_KEY



// getCurrentUser() : renvoie le compte du joueur connecté, ou null
//   1. session = getSession() ; si null -> renvoyer null
//   2. renvoyer getUser(session.email)



/* ---------- Garde des pages protégées ---------- */

// requireLogin() : appelée en PREMIER par chaque page protégée (jeux, Snake, 2048)
//   1. user = getCurrentUser()
//   2. si null -> aller à la page login ("../login/login.html") et renvoyer null
//   3. lancer un chrono qui revérifie getSession() toutes les minutes (J7 B) :
//        si elle a expiré -> aller à la page login
//   4. renvoyer user (la page s'en sert pour afficher le pseudo, les scores…)
