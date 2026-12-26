
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  updateProfile,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyDqg2Gilk9kDiXMoxTKfl_CY3AjhOeYvbA",
  authDomain: "rochelle-d94ba.firebaseapp.com",
  projectId: "rochelle-d94ba",
  storageBucket: "rochelle-d94ba.firebasestorage.app",
  messagingSenderId: "1054612100252",
  appId: "1:1054612100252:web:23cbe2181f454df131c959",
  measurementId: "G-D767H7DJXK"
};

// YOUR GOOGLE SITES LANDING PAGE
const LANDING_URL = "https://sites.google.com/view/rochellemacasocol/home";

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});

// HTML ELEMENTS
const authForm = document.getElementById("authForm");
const fullName = document.getElementById("fullName");
const email = document.getElementById("email");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");

const submitBtn = document.getElementById("submitBtn");
const googleBtn = document.getElementById("googleBtn");
const message = document.getElementById("message");

const rememberMe = document.getElementById("rememberMe");
const forgotPassword = document.getElementById("forgotPassword");
const passwordToggle = document.getElementById("passwordToggle");

const nameGroup = document.getElementById("nameGroup");
const confirmGroup = document.getElementById("confirmGroup");
const rememberRow = document.getElementById("rememberRow");

const signInTab = document.getElementById("signInTab");
const signUpTab = document.getElementById("signUpTab");
const switchText = document.getElementById("switchText");

const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");

let mode = "signup";
let busy = false;

// DISPLAY MESSAGE
function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = `message show ${type}`;
}

function clearMessage() {
  message.textContent = "";
  message.className = "message";
}

// BUTTON LOADING
function setBusy(value) {
  busy = value;
  submitBtn.disabled = value;
  googleBtn.disabled = value;

  submitBtn.textContent = value
    ? "PLEASE WAIT..."
    : mode === "signup"
      ? "CREATE ACCOUNT"
      : "SIGN IN";
}

// AUTH MODE
function setMode(newMode) {
  mode = newMode;
  clearMessage();

  const isSignup = mode === "signup";

  nameGroup.classList.toggle("hidden", !isSignup);
  confirmGroup.classList.toggle("hidden", !isSignup);
  rememberRow.classList.toggle("hidden", isSignup);
  forgotPassword.classList.toggle("hidden", isSignup);

  fullName.required = isSignup;
  confirmPassword.required = isSignup;

  password.autocomplete = isSignup ? "new-password" : "current-password";

  signUpTab.classList.toggle("active", isSignup);
  signInTab.classList.toggle("active", !isSignup);

  formTitle.textContent = isSignup ? "Create Account" : "Welcome Back";
  formSubtitle.textContent = isSignup
    ? "Begin your fragrance journey with us."
    : "Sign in to continue your journey.";

  submitBtn.textContent = isSignup ? "CREATE ACCOUNT" : "SIGN IN";

  switchText.innerHTML = isSignup
    ? 'Already have an account? <button type="button" id="switchBtn">Sign in</button>'
    : 'New to SCENT LIKE HER? <button type="button" id="switchBtn">Create account</button>';
}

// SWITCH BUTTON - EVENT DELEGATION
switchText.addEventListener("click", (event) => {
  if (event.target.id === "switchBtn") {
    setMode(mode === "signup" ? "signin" : "signup");
  }
});

signUpTab.addEventListener("click", () => setMode("signup"));
signInTab.addEventListener("click", () => setMode("signin"));

// PASSWORD VISIBILITY
passwordToggle.addEventListener("click", () => {
  const isHidden = password.type === "password";
  password.type = isHidden ? "text" : "password";
  passwordToggle.textContent = isHidden ? "HIDE" : "SHOW";
});

// FRIENDLY FIREBASE ERRORS
function friendlyError(error) {
  const errors = {
    "auth/email-already-in-use":
      "An account already exists with this email. Please sign in instead.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Your password must be at least 6 characters.",

    "auth/user-not-found":
      "No account was found with this email.",

    "auth/wrong-password":
      "Incorrect password. Please try again.",

    "auth/invalid-credential":
      "The email or password is incorrect.",

    "auth/popup-closed-by-user":
      "Google sign-in was cancelled.",

    "auth/popup-blocked":
      "Your browser blocked the Google sign-in popup. Please allow popups and try again.",

    "auth/account-exists-with-different-credential":
      "An account already exists using another sign-in method.",

    "auth/unauthorized-domain":
      "This website is not authorized in Firebase. Add your Vercel domain to Firebase Authorized Domains.",

    "auth/network-request-failed":
      "Network error. Check your internet connection.",

    "auth/too-many-requests":
      "Too many attempts. Please wait and try again."
  };

  return errors[error.code] || error.message || "Something went wrong. Please try again.";
}

// EMAIL SIGN UP / SIGN IN
authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (busy) return;

  clearMessage();

  const userEmail = email.value.trim();
  const userPassword = password.value;

  try {
    setBusy(true);

    if (mode === "signup") {
      const name = fullName.value.trim();

      if (!name) {
        throw new Error("Please enter your full name.");
      }

      if (userPassword.length < 6) {
        throw new Error("Your password must be at least 6 characters.");
      }

      if (userPassword !== confirmPassword.value) {
        throw new Error("Your passwords do not match.");
      }

      const credential = await createUserWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

      await updateProfile(credential.user, {
        displayName: name
      });

      showMessage("Account created successfully. Redirecting...", "success");

    } else {
      await setPersistence(
        auth,
        rememberMe.checked
          ? browserLocalPersistence
          : browserSessionPersistence
      );

      await signInWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

      showMessage("Welcome back. Redirecting...", "success");
    }

    setTimeout(() => {
      window.location.replace(LANDING_URL);
    }, 900);

  } catch (error) {
    showMessage(friendlyError(error));
  } finally {
    setBusy(false);
  }
});

// GOOGLE SIGN IN
googleBtn.addEventListener("click", async () => {
  if (busy) return;

  clearMessage();

  try {
    setBusy(true);

    await signInWithPopup(auth, googleProvider);

    showMessage("Google sign-in successful. Redirecting...", "success");

    setTimeout(() => {
      window.location.replace(LANDING_URL);
    }, 900);

  } catch (error) {
    showMessage(friendlyError(error));
  } finally {
    setBusy(false);
  }
});

// FORGOT PASSWORD
forgotPassword.addEventListener("click", async () => {
  clearMessage();

  const userEmail = email.value.trim();

  if (!userEmail) {
    showMessage("Enter your email address first.");
    email.focus();
    return;
  }

  try {
    await sendPasswordResetEmail(auth, userEmail);

    showMessage(
      "Password reset instructions have been sent to your email.",
      "success"
    );

  } catch (error) {
    showMessage(friendlyError(error));
  }
});

// INITIAL STATE
setMode("signup");
