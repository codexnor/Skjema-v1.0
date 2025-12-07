// Enkel "fake" autentisering – alt godtas så lenge brukernavn ikke er tomt.
const Auth = {
    login(username, password) {
      const trimmed = (username || "").trim();
      if (!trimmed) {
        return { success: false, message: "Brukernavn kan ikke være tomt." };
      }
  
      // Her kunne vi validert passord, men det gjør vi ikke nå.
      AppState.currentUser = trimmed;
  
      // Valgfritt: husk brukernavn i localStorage
      try {
        localStorage.setItem("raadsark_current_user", trimmed);
      } catch (e) {
        console.warn("Kunne ikke lagre brukernavn:", e);
      }
  
      return { success: true };
    },
  
    loadSavedUser() {
      try {
        const saved = localStorage.getItem("raadsark_current_user");
        return saved || null;
      } catch (e) {
        console.warn("Kunne ikke lese lagret brukernavn:", e);
        return null;
      }
    }
  };
  