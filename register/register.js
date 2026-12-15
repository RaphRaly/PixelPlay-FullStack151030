/* ==========================================================
   register.js — the sign up form
   ========================================================== */

// the form
const form = document.getElementById("register-form");
// the inputs (7)
const firstNameInput = document.getElementById("register-firstname");
const lastNameInput = document.getElementById("register-lastname");
const birthDateInput = document.getElementById("register-birthdate");
const usernameInput = document.getElementById("register-username");
const emailInput = document.getElementById("register-email");
const passwordInput = document.getElementById("register-password");
const confirmInput = document.getElementById("register-confirm");

// the error <p> under each input (7)
const firstNameInputError = document.getElementById("register-firstname-error");
const lastNameInputError = document.getElementById("register-lastname-error");
const birthDateInputError = document.getElementById("register-birthdate-error");
const usernameInputError = document.getElementById("register-username-error");
const emailInputError = document.getElementById("register-email-error");
const passwordInputError = document.getElementById("register-password-error");
const confirmInputError = document.getElementById("register-confirm-error");

// the 2 "eye" buttons (show / hide the password)
const toggleConfirmBtn = document.getElementById("register-toggle-confirm");
const togglePasswordBtn = document.getElementById("register-toggle-password");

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

// the eye buttons show / hide their own password field
toggleConfirmBtn.addEventListener("click", function () {
   togglePassword(confirmInput,toggleConfirmBtn);
});

togglePasswordBtn.addEventListener("click", function () {
   togglePassword(passwordInput,togglePasswordBtn);
});