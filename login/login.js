
const loginForm = document.getElementById("login-form");
const loginPassword = document.getElementById("login-password");
const loginEmail = document.getElementById("login-email");
const loginPasswordError = document.getElementById("login-password-error");
const loginEmailError = document.getElementById("login-email-error");
const loginToggle = document.getElementById("login-toggle-password");
const loginRemember = document.getElementById("login-remember");
const loginFormError = document.getElementById("login-form-error");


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

loginToggle.addEventListener("click", function () {
   togglePassword(loginPassword,loginToggle);
});

// check each field when the user leaves it (blur)
loginEmail.addEventListener("blur",validateLoginEmail);

loginPassword.addEventListener("blur",validateLoginPassword);
