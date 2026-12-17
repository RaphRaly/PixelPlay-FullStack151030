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

// validateUsername() : checks the username (3-15 letters / digits / _ , not taken by another user); returns true if valid
//   1. value = the input's text, trimmed
//   2. if empty                                 -> "This field is required"
//   3. if less than 3 or more than 15 characters -> "Between 3 and 15 characters"
//   4. if not only letters / digits / _          -> "Letters, digits and _ only"
//   5. for each user of getAllUsers():
//        if his username (lower case) === value (lower case) -> "This username is already taken"
//   6. clear the error, return true
function validateUsername() {
   const value = usernameInput.value.trim();
   if(value === ""){
      showError(usernameInput,usernameInputError,"This field is required");
      return false;
   }
   if(value.length < 3 || value.length > 15 ){
      showError(usernameInput,usernameInputError,"Between 3 and 15 characters");
      return false;
   }
   if((!(/^[A-Za-z0-9_]+$/.test(value)))){
      showError(usernameInput,usernameInputError,"Letters, digits and _ only");
      return false;
   }
   for(const user of getAllUsers()){
      if(user.username.toLowerCase() === value.toLowerCase()){
         showError(usernameInput,usernameInputError,"This username is already taken");
         return false;
      }
   }
   clearError(usernameInput,usernameInputError);
   return true;
}

// validateEmail() : checks the email (valid format, not already registered); returns true if valid
//   1. value = the input's text, trimmed AND in lower case
//   2. if empty                    -> "This field is required"
//   3. if it doesn't match the email regex -> "Please enter a valid email"
//   4. if getUser(value) is not null -> "An account already exists with this email"
//   5. clear the error, return true
function validateEmail() {
   const value = emailInput.value.trim().toLowerCase();
   if(value === ""){
      showError(emailInput,emailInputError,"This field is required");
      return false;
   }
   if((!(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)))){
      showError(emailInput,emailInputError,"Please enter a valid email");
      return false;
   }
   if(getUser(value) !== null){
      showError(emailInput,emailInputError,"An account already exists with this email");
      return false;
      }
   clearError(emailInput,emailInputError);
   return true;
}

// validatePassword() : checks that the password follows the 5 rules; returns true if valid
//   1. value = the input's text (NO trim: a space is a real character in a password)
//   2. if empty                  -> "This field is required"
//   3. rules = getPasswordRules(value)
//   4. if one of the rules is false -> "The password doesn't follow all the rules"
//   5. clear the error, return true
function validatePassword() {
   if(passwordInput.value === ""){
      showError(passwordInput,passwordInputError,"This field is required");
      return false;
   }
   const rules = getPasswordRules(passwordInput.value);
   for(const rule of Object.values(rules)){
      if(!rule){
         showError(passwordInput,passwordInputError,"The password doesn't follow all the rules");
         return false;
      }
   }
   clearError(passwordInput,passwordInputError);
   return true;
}

// validateConfirm() : checks that the confirmation is the same as the password; returns true if valid
//   1. if empty                           -> "Please confirm your password"
//   2. if different from the password     -> "The passwords don't match"
//   3. clear the error, return true
function validateConfirm() {
   if(confirmInput.value === ""){
      showError(confirmInput,confirmInputError,"Please confirm your password");
      return false;
   }
   if(confirmInput.value !== passwordInput.value){
     showError(confirmInput,confirmInputError,"The passwords don't match");
     return false;
   }
   clearError(confirmInput,confirmInputError);
   return true;
}

// handleSubmit(event) : when the form is sent: checks everything, creates the account, goes to login
//   1. stop the page from reloading (preventDefault)
//   2. run the 7 checks, each one into its own const (so ALL the errors show, not only the first)
//      e.g. const firstNameOk = validateName(firstNameInput, firstNameInputError);
//   3. if one of the 7 is false -> stop here (return)
//   4. build the user object (same shape as in storage.js):
//        email       -> trimmed + lower case (exactly like in validateEmail!)
//        username    -> trimmed
//        password    -> the value as is (no trim)
//        firstName, lastName -> trimmed
//        birthDate   -> the value of the date input (the text "YYYY-MM-DD")
//        createdAt   -> Date.now()
//        lastLogin   -> null      (he never logged in yet)
//        failedAttempts -> 0
//        lockedUntil -> 0
//        scores      -> []        (empty array: no games yet)
//   5. saveUser(the object)
//   6. go to the login page: window.location.href = "../login/login.html"
function handleSubmit(event) {
   event.preventDefault();
   const firstNameOk = validateName(firstNameInput, firstNameInputError);
   const lastNameOk = validateName(lastNameInput, lastNameInputError);
   const emailOk = validateEmail();
   const passwordOk = validatePassword();
   const birthDateOk = validateBirthDate();
   const usernameOk = validateUsername();
   const confirmOk = validateConfirm();
   if(!firstNameOk || !lastNameOk || !emailOk || !passwordOk || !birthDateOk || !usernameOk || !confirmOk){
      return;
   }
   const user = {email: emailInput.value.trim().toLowerCase() ,
      username : usernameInput.value.trim() ,
      password : passwordInput.value ,
      firstName : firstNameInput.value.trim() ,
      lastName : lastNameInput.value.trim() ,
      birthDate : birthDateInput.value ,
      createdAt : Date.now() ,
      currentLogin :null ,
      lastLogin :null ,
      failedAttempts : 0 ,
      lockedUntil : 0 ,
      scores : []
   };
   saveUser(user);
   window.location.href = "../login/login.html";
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

passwordInput.addEventListener("input",function() {
   if(confirmInput.value !== ""){
      validateConfirm();
   }
});

// check each field when the user leaves it (blur)
firstNameInput.addEventListener("blur",function () {
   validateName(firstNameInput,firstNameInputError)
});

lastNameInput.addEventListener("blur",function () {
   validateName(lastNameInput,lastNameInputError)
});

birthDateInput.addEventListener("blur",validateBirthDate);

usernameInput.addEventListener("blur",validateUsername);

emailInput.addEventListener("blur",validateEmail);

passwordInput.addEventListener("blur",validatePassword);

confirmInput.addEventListener("blur",validateConfirm);

// send the form
form.addEventListener("submit",handleSubmit);