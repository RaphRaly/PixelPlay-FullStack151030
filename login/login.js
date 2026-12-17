
const loginForm = document.getElementById("login-form");
const loginPassword = document.getElementById("login-password");
const loginEmail = document.getElementById("login-email");
const loginPasswordError = document.getElementById("login-password-error");
const loginEmailError = document.getElementById("login-email-error");
const loginToggle = document.getElementById("login-toggle-password");
const loginRemember = document.getElementById("login-remember");
const loginFormError = document.getElementById("login-form-error");

// MAX_ATTEMPTS: how many wrong passwords before the account is locked
const MAX_ATTEMPTS = 3;
// LOCK_TIME: how long the account stays locked (in milliseconds, like Date.now())
const LOCK_TIME = 5 * 60 * 1000;

// showError(input, errorEl, text) : marks the input in red and writes the text under it
//   1. add the class "is-invalid" to the input
//   2. write the text in errorEl
function showError(input, errorEl, text){
   input.classList.add("is-invalid");
   errorEl.textContent = text;
}

// clearError(input, errorEl) : removes the red mark and the text under the input
//   1. remove the class "is-invalid" from the input
//   2. empty errorEl
function clearError(input, errorEl) {
   input.classList.remove("is-invalid");
   errorEl.textContent = "";
}

// togglePassword(input, button) : shows or hides the password typed in this input
//   1. if the input's type is "password":
//        type -> "text", button's aria-label -> "Hide password"
//      else:
//        type -> "password", button's aria-label -> "Show password"
function togglePassword(input, button){
   if(input.type === "password"){
      input.type = "text";
      button.setAttribute("aria-label","Hide password");
   }
   else{
      input.type = "password";
      button.setAttribute("aria-label","Show password");
   }
}

// validateLoginEmail() : checks the email field (not empty, valid format); returns true if valid
//   1. value = the input's text, trimmed AND in lower case
//   2. if empty                            -> "This field is required"
//   3. if it doesn't match the email regex  -> "Please enter a valid email"
//   4. clear the error, return true
//   (NO check if the account exists here: that's in the submit, step L3)
function validateLoginEmail() {
   const value = loginEmail.value.trim().toLowerCase();
   if(value === ""){
      showError(loginEmail,loginEmailError,"This field is required");
      return false;
   }
   if((!(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)))){
      showError(loginEmail,loginEmailError,"Please enter a valid email");
      return false;
   }
   clearError(loginEmail,loginEmailError);
   return true;
}

// validateLoginPassword() : checks that the password field is not empty; returns true if valid
//   1. if empty (NO trim)   -> "This field is required"
//   2. clear the error, return true
function validateLoginPassword() {
    if(loginPassword.value === ""){
      showError(loginPassword,loginPasswordError,"This field is required");
      return false;
    }
    clearError(loginPassword,loginPasswordError);
    return true;
}

// showFormError(text) : shows a message for the whole form (wrong login, locked account)
//   1. write the text in loginFormError
//   2. show it (it has "hidden" in the HTML)
function showFormError(text) {
    loginFormError.textContent = text;
    loginFormError.hidden = false;
}

// handleLogin(event) : when the form is sent: checks the account and logs the user in
//   1. stop the page from reloading
//   2. hide loginFormError (a message from the previous try must disappear)
//   3. run the 2 field checks, each into its own const; if one is false -> return
//   4. email = the email's text, trimmed + lower case
//      user  = getUser(email)
//   5. if user is null -> showFormError("Wrong email or password"), return
//   6. if user.lockedUntil is still in the future:
//        minutes = how many minutes are left (round UP: Math.ceil)
//        showFormError("Account locked. Try again in " + minutes + " minute(s)"), return
//   7. if the password typed is different from user.password:
//        a. add 1 to user.failedAttempts
//        b. if failedAttempts reached MAX_ATTEMPTS:
//              user.lockedUntil = now + LOCK_TIME
//              user.failedAttempts = 0          (a new chance after the lock)
//              showFormError("Too many attempts. Account locked for ... minutes")
//           else:
//              showFormError("Wrong email or password")
//        c. saveUser(user)   (don't forget! otherwise the count is lost)
//        d. return
//   8. SUCCESS:
//        failedAttempts -> 0, lockedUntil -> 0, lastLogin -> Date.now()
//        saveUser(user)
//        startSession(user.email, is the "remember me" box checked?)
//        go to "../games/games.html"
function handleLogin(event){
    event.preventDefault(); 
    loginFormError.hidden = true;
    const emailOk = validateLoginEmail();
    const passwordOk = validateLoginPassword();
    if(!emailOk || !passwordOk)
        return;
    const email = loginEmail.value.trim().toLowerCase();
    const user = getUser(email);
    if(user === null){
        showFormError("Wrong email or password");
        return;
    }
    if(user.lockedUntil - Date.now() > 0){
        const minutes = Math.ceil((user.lockedUntil - Date.now()) / (1000*60));
        showFormError("Account locked. Try again in " + minutes + " minute(s)");
        return;
    }
    if(loginPassword.value !== user.password){
        user.failedAttempts ++;
        if(user.failedAttempts === MAX_ATTEMPTS){
            user.lockedUntil = Date.now() + LOCK_TIME;
            user.failedAttempts = 0;
            showFormError("Too many attempts. Account locked for " + (LOCK_TIME/1000/60) + " minutes")
        }
        else {
            showFormError("Wrong email or password");
        }
        saveUser(user);
        return;
    }
    user.failedAttempts = 0;
    user.lockedUntil = 0;
    user.lastLogin = user.currentLogin;
    user.currentLogin = Date.now();
    saveUser(user);
    startSession(user.email,loginRemember.checked);
    window.location.href = "../games/games.html";
}

loginToggle.addEventListener("click", function () {
   togglePassword(loginPassword,loginToggle);
});

// check each field when the user leaves it (blur)
loginEmail.addEventListener("blur",validateLoginEmail);

loginPassword.addEventListener("blur",validateLoginPassword);

loginForm.addEventListener("submit",handleLogin);