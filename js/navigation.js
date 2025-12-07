// Setter opp fanene (Dashboard / Stillinger / Kandidater / Arkiv)
function setupNavigation() {
    const buttons = document.querySelectorAll(".nav-btn");
    const pages = document.querySelectorAll(".app-page");
  
    buttons.forEach(btn => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-target");
  
        // Deaktiver alle faner og sider
        buttons.forEach(b => b.classList.remove("active"));
        pages.forEach(p => p.classList.remove("active"));
  
        // Aktiver valgt
        btn.classList.add("active");
        const page = document.getElementById(target);
        if (page) {
          page.classList.add("active");
        }
      });
    });
  }
  