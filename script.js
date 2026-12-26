```javascript
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  sendPasswordResetEmail,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

/* ==================================
   1. FIREBASE CONFIGURATION
================================== */

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.firebasestorage.app",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});

/* ==================================
   2. PAGE CONFIGURATION
================================== */

// Replace with your actual Google Sites landing page.
const LANDING_URL = "YOUR_LANDING_PAGE_URL";

/* ==================================
   3. ELEMENTS
================================== */

const form = document.getElementById("authForm");
const nameField = document.getElementById("nameField");
const confirmField = document.getElementById("confirmField");
const loginOptions = document.getElementById("loginOptions");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmInput = document.getElementById("confirmPassword");

const submitBtn = document.getElementById("submitBtn");
const googleBtn = document.getElementById("googleBtn");
const message = document.getElementById("message");

const signupTab = document.getElementById("signupTab");
const loginTab = document.getElementById("loginTab");

const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");
const switchText = document.getElementById("switchText");
const switchBtn = document.getElementById("switchBtn");

const forgotPassword = document.getElementById("forgotPassword");
const remember = document.getElementById("remember");

let isSignup = true;
let busy = false;

/* ==================================
   4. FIREBASE PERSISTENCE
================================== */

await setPersistence(auth, browserLocalPersistence);

/* ==================================
   5. MESSAGE HANDLER
================================== */

function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = "message " + type;
}

/* ==================================
   6. REDIRECT AFTER AUTHENTICATION
================================== */

function redirectToLanding() {
  window.location.replace(LANDING_URL);
}

/* ==================================
   7. LOADING STATE
================================== */

function setLoading(loading, text = "") {
  busy = loading;
  submitBtn.disabled = loading;
  googleBtn.disabled = loading;

  submitBtn.textContent = loading
    ? text
    : isSignup ? "CREATE ACCOUNT →" : "SIGN IN →";
}

/* ==================================
   8. SWITCH SIGNUP / SIGNIN
================================== */

function setMode(signup) {
  isSignup = signup;

  signupTab.classList.toggle("active", signup);
  loginTab.classList.toggle("active", !signup);

  nameField.style.display = signup ? "block" : "none";
  confirmField.style.display = signup ? "block" : "none";
  loginOptions.style.display = signup ? "none" : "flex";

  nameInput.required = signup;
  confirmInput.required = signup;

  formTitle.innerHTML = signup
    ? 'Create your <em>account.</em>'
    : 'Welcome <em>back.</em>';

  formSubtitle.textContent = signup
    ? "Enter your details and become part of our story."
    : "Sign in to continue your fragrance journey.";

  switchText.innerHTML = signup
    ? 'Already have an account? <button type="button" id="switchBtn">Sign in</button>'
    : 'New to SCENT LIKE HER? <button type="button" id="switchBtn">Create account</button>';

  document.getElementById("switchBtn").addEventListener("click", () => {
    setMode(!isSignup);
  });

  showMessage("");
  form.reset();
  setLoading(false);
}

signupTab.addEventListener("click", () => setMode(true));
loginTab.addEventListener("click", () => setMode(false));

switchBtn.addEventListener("click", () => setMode(false));

/* ==================================
   9. PASSWORD VISIBILITY
================================== */

document.querySelectorAll(".show-password").forEach(button => {
  button.addEventListener("click", () => {
    const target = document.getElementById(button.dataset.target);

    const showing = target.type === "text";
    target.type = showing ? "password" : "text";

    button.textContent = showing ? "SHOW" : "HIDE";
  });
});

/* ==================================
   10. ERROR HANDLING
================================== */

function firebaseError(error) {
  const errors = {
    "auth/email-already-in-use":
      "An account already exists with this email. Please sign in.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Your password must be at least 6 characters.",

    "auth/invalid-credential":
      "Incorrect email or password. Please try again.",

    "auth/user-not-found":
      "No account found with this email address.",

    "auth/wrong-password":
      "Incorrect password. Please try again.",

    "auth/popup-closed-by-user":
      "Google sign-in was cancelled.",

    "auth/popup-blocked":
      "Your browser blocked the Google sign-in window.",

    "auth/unauthorized-domain":
      "This website domain is not authorized in Firebase.",

    "auth/network-request-failed":
      "Network error. Please check your internet connection.",

    "auth/account-exists-with-different-credential":
      "An account already exists with another sign-in method."
  };

  return errors[error.code] ||
    "Something went wrong. Please try again.";
}

/* ==================================
   11. EMAIL SIGNUP / SIGNIN
================================== */

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (busy) return;

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  try {
    if (!email || !password) {
      showMessage("Please complete all required fields.");
      return;
    }

    if (isSignup) {
      const name = nameInput.value.trim();
      const confirmPassword = confirmInput.value;

      if (!name) {
        showMessage("Please enter your full name.");
        return;
      }

      if (password.length < 6) {
        showMessage("Password must contain at least 6 characters.");
        return;
      }

      if (password !== confirmPassword) {
        showMessage("Your passwords do not match.");
        return;
      }

      setLoading(true, "CREATING ACCOUNT...");

      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await updateProfile(result.user, {
        displayName: name
      });

      showMessage("Your account has been created successfully!", "success");

    } else {
      setLoading(true, "SIGNING IN...");

      await setPersistence(
        auth,
        remember.checked
          ? browserLocalPersistence
          : browserSessionPersistence
      );

      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      showMessage("Welcome back!", "success");
    }

    setTimeout(redirectToLanding, 1200);

  } catch (error) {
    console.error("Authentication error:", error);
    showMessage(firebaseError(error));
    setLoading(false);
  }
});

/* ==================================
   12. GOOGLE AUTHENTICATION
================================== */

googleBtn.addEventListener("click", async () => {
  if (busy) return;

  try {
    setLoading(true, "CONNECTING TO GOOGLE...");

    const result = await signInWithPopup(
      auth,
      googleProvider
    );

    if (result.user) {
      showMessage("Google authentication successful!", "success");
      setTimeout(redirectToLanding, 1000);
    }

  } catch (error) {
    console.error("Google authentication error:", error);
    showMessage(firebaseError(error));
    setLoading(false);
  }
});

/* ==================================
   13. FORGOT PASSWORD
================================== */

forgotPassword.addEventListener("click", async (event) => {
  event.preventDefault();

  const email = emailInput.value.trim();

  if (!email) {
    showMessage("Enter your email address first.");
    emailInput.focus();
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);

    showMessage(
      "If an account exists for this email, a password reset link has been sent.",
      "success"
    );

  } catch (error) {
    console.error(error);
    showMessage(firebaseError(error));
  }
});

/* ==================================
   14. INITIAL MODE
================================== */

setMode(true);

```
