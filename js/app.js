// Global app-tilstand (kan utvides senere)
const AppState = {
    currentUser: null
  };
  
  // Viser hoved-appen og skjuler login
  function showApp() {
    const loginScreen = document.getElementById("login-screen");
    const appRoot = document.getElementById("app-root");
    const userLabel = document.getElementById("current-user-label");
  
    if (AppState.currentUser) {
      userLabel.textContent = AppState.currentUser;
    } else {
      userLabel.textContent = "(ukjent)";
    }
  
    if (loginScreen) loginScreen.style.display = "none";
    if (appRoot) appRoot.style.display = "block";
  }
  
  // Setter opp login-formen
  function setupLoginForm() {
    const form = document.getElementById("login-form");
    const usernameInput = document.getElementById("username");
    const passwordInput = document.getElementById("password");
    const errorBox = document.getElementById("login-error");
  
    if (!form) return;
  
    form.addEventListener("submit", (event) => {
      event.preventDefault();
  
      const username = usernameInput ? usernameInput.value : "";
      const password = passwordInput ? passwordInput.value : "";
  
      const result = Auth.login(username, password);
      if (!result.success) {
        if (errorBox) {
          errorBox.textContent = result.message || "Kunne ikke logge inn.";
          errorBox.style.display = "block";
        }
        return;
      }
  
      if (errorBox) {
        errorBox.style.display = "none";
      }
      showApp();
    });
  
    // Fyll inn lagret brukernavn hvis vi har
    const savedUser = Auth.loadSavedUser();
    if (savedUser && usernameInput) {
      usernameInput.value = savedUser;
    }
  }
  
  // Init når siden er lastet
  document.addEventListener("DOMContentLoaded", () => {
    setupLoginForm();
    setupNavigation(); // fra navigation.js
    StillingerUI.init(); // sett opp stillingssiden
  });
  