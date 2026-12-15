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

// the 5 password rules <li> (they get the class "is-met" when the rule is true)
const rulLength = document.getElementById("rule-length");
const rulUpper = document.getElementById("rule-upper");
const rulLower = document.getElementById("rule-lower");
const rulNumber = document.getElementById("rule-number");
const rulSymbol = document.getElementById("rule-symbol");

// the strength meter and its text label
const strengthMeter = document.getElementById("register-strength");
const strengthLabel = document.getElementById("register-strength-label");

// STRENGTH_LABELS: the text shown for 0, 1, 2, 3, 4 or 5 rules met
const STRENGTH_LABELS = ["","Very weak","Weak","Fair","Good","Strong"];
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

// getPasswordRules(password) : checks the 5 rules on a password
//   returns an object { length, upper, lower, number, symbol } : true = the rule is met
function getPasswordRules(password){
   return {
      length: password.length >=8,
      upper: /[A-Z]/.test(password),
      lower:  /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      symbol: /[^A-Za-z0-9]/.test(password)
   };
}

// updatePasswordRules() : lights up the rules met by the password typed now
//   1. rules = getPasswordRules(the text typed in the password input)
//   2. for each of the 5 <li> : toggle the class "is-met" with its rule
function updatePasswordRules() {
   const rules = getPasswordRules(passwordInput.value);
   rulLength.classList.toggle("is-met", rules.length);
   rulUpper.classList.toggle("is-met", rules.upper);
   rulLower.classList.toggle("is-met", rules.lower);
   rulNumber.classList.toggle("is-met", rules.number);
   rulSymbol.classList.toggle("is-met", rules.symbol);
}

// updateStrength() : fills the meter and writes its label, from the number of rules met
//   1. rules = getPasswordRules(the text typed in the password input)
//   2. count the rules that are true (loop on Object.values(rules))
//   3. meter value = count
//   4. label text = STRENGTH_LABELS[count]
function updateStrength(){
   const rules = getPasswordRules(passwordInput.value);
   let count = 0;
   for(const rule of Object.values(rules)){
      if(rule)
         count++;
   }
   strengthMeter.value = count;
   strengthLabel.textContent = STRENGTH_LABELS[count];
}

// validateName(input, errorEl) : checks a first name or a last name; returns true if valid
//   1. value = the text of the input, without spaces at the start and the end (trim)
//   2. if empty                        -> error "This field is required", return false
//   3. if less than 2 characters       -> error "At least 2 characters", return false
//   4. if not only letters / space / - -> error "Letters only", return false
//   5. clear the error, return true
function validateName(input, errorEl) {
   const value = input.value.trim();
   if(value === ""){
      showError(input,errorEl,"This field is required");
      return false;
   }
   if(value.length < 2){
      showError(input,errorEl,"At least 2 characters");
      return false;
   }
   if(!(/^[A-Za-z -]+$/.test(value))){
      showError(input,errorEl,"Letters only");
      return false;
   }
   clearError(input,errorEl);
   return true;
}

// validateBirthDate() : checks the date of birth (not empty, not in the future, at least 13); returns true if valid
//   1. if the input is empty                 -> error "This field is required", return false
//   2. birth = a Date made from the input's value ; today = a Date of now
//   3. if birth is after today               -> error "The date can't be in the future", return false
//   4. limit = today's date 13 years ago (copy of now, with year - 13)
//   5. if birth is after limit               -> error "You must be at least 13 years old", return false
//   6. clear the error, return true
function validateBirthDate(){
   if(birthDateInput.value === "") {
      showError(birthDateInput,birthDateInputError,"This field is required");
      return false;
   }
   const limit = new Date();
   const birth = new Date(birthDateInput.value);
   if(birth>limit){
      showError(birthDateInput,birthDateInputError,"The date can't be in the future");
      return false;
   }
   limit.setFullYear(limit.getFullYear() - 13);
   if(birth > limit) {
      showError(birthDateInput,birthDateInputError,"You must be at least 13 years old");
      return false;
   }
   clearError(birthDateInput,birthDateInputError);
   return true;
}

// the eye buttons show / hide their own password field
toggleConfirmBtn.addEventListener("click", function () {
   togglePassword(confirmInput,toggleConfirmBtn);
});

togglePasswordBtn.addEventListener("click", function () {
   togglePassword(passwordInput,togglePasswordBtn);
});


// update the rules at every change in the password
passwordInput.addEventListener("input",updatePasswordRules);

// update the strength meter at every change in the password
passwordInput.addEventListener("input",updateStrength);

// check each field when the user leaves it (blur)
firstNameInput.addEventListener("blur",function () {
   validateName(firstNameInput,firstNameInputError)
});

lastNameInput.addEventListener("blur",function () {
   validateName(lastNameInput,lastNameInputError)
});

birthDateInput.addEventListener("blur",validateBirthDate);