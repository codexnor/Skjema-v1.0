// ui-stillinger.js
// UI-håndtering for stillingssiden: registrering, redigering, sletting, detaljer.

const StillingerUI = (function () {
    let currentEditingId = null;      // hvilken stilling som er valgt i hovedskjema
    let currentDetailId = null;       // hvilken stilling som er åpen i detaljpanelet
  
    function setupForm() {
      const form = document.getElementById("stilling-form");
      if (!form) return;
  
      const idInput = document.getElementById("stilling-id");
      const tittelInput = document.getElementById("stilling-tittel");
      const radsukeInput = document.getElementById("stilling-radsuke");
      const helpText = document.getElementById("stilling-form-help");
  
      form.addEventListener("submit", (event) => {
        event.preventDefault(); // ikke last siden på nytt!
  
        const stillingId = idInput.value.trim();
        const tittel = tittelInput.value.trim();
        const radsuke = radsukeInput.value ? Number(radsukeInput.value) : null;
  
        if (!stillingId) {
          alert("Du må skrive inn en StillingID.");
          return;
        }
  
        if (radsuke !== null && (radsuke < 1 || radsuke > 53)) {
          alert("Rådsuke må være mellom 1 og 53.");
          return;
        }
  
        const existing = Models.findStillingById(stillingId);
  
        Models.upsertStilling({
          stillingId,
          tittel,
          radsuke,
          // behold evt. eksisterende rådsstatus / returUke
          radStatus: existing ? existing.radStatus : "TIL_RAD",
          returUke: existing ? existing.returUke : null
        });
  
        currentEditingId = stillingId;
  
        if (helpText) {
          helpText.textContent = `Redigerer stilling ${stillingId}. Klikk på en rad for å redigere, eller bruk 'Lagre stilling' for å oppdatere. Dobbeltklikk for detaljer.`;
        }
  
        renderList();
      });
    }
  
    function clearForm() {
      const idInput = document.getElementById("stilling-id");
      const tittelInput = document.getElementById("stilling-tittel");
      const radsukeInput = document.getElementById("stilling-radsuke");
      const helpText = document.getElementById("stilling-form-help");
      const tbody = document.getElementById("stilling-table-body");
  
      if (idInput) idInput.value = "";
      if (tittelInput) tittelInput.value = "";
      if (radsukeInput) radsukeInput.value = "";
      if (helpText) {
        helpText.textContent = "Ny stilling. Klikk på en rad i tabellen under for å redigere eller slette. Dobbeltklikk for detaljer.";
      }
      currentEditingId = null;
  
      if (tbody) {
        tbody.querySelectorAll("tr").forEach(r => r.classList.remove("selected"));
      }
    }
  
    // ---------- RÅDSSTATUS-TIL-TEKST ----------
  
    function formatRadStatus(st) {
      const status = st.radStatus || "TIL_RAD";
      const uke = st.returUke;
  
      switch (status) {
        case "TIL_RAD":
          return "Til råd";
        case "BEHANDLET_OK":
          return "Behandlet OK";
        case "BEHANDLET_RETUR":
          return uke ? `Behandlet retur (uke ${uke})` : "Behandlet retur";
        case "BEHANDLET_RETUR_OK":
          return uke ? `Behandlet retur OK (uke ${uke})` : "Behandlet retur OK";
        default:
          return status;
      }
    }
  
    // ----- Detaljpanel -----
  
    function openDetail(st) {
      const panel = document.getElementById("stilling-detail");
      const header = document.getElementById("stilling-detail-header");
      const form = document.getElementById("stilling-detail-form");
      if (!panel || !header || !form) return;
  
      currentDetailId = st.stillingId;
  
      header.textContent = `Stilling ${st.stillingId} – ${st.tittel || "(uten tittel)"}`;
  
      // Fyll inn felter fra modellen
      document.getElementById("detail-antall").value = st.antallStillinger ?? "";
      document.getElementById("detail-kunngjort").value = st.kunngjort || "";
      document.getElementById("detail-frist").value = st.soknadsfrist || "";
      document.getElementById("detail-dif").value = st.dif || "";
      document.getElementById("detail-bra").value = st.bra || "";
      document.getElementById("detail-ols").value = st.ols || "";
  
      const kravMaText = (st.kravMa && st.kravMa.length)
        ? st.kravMa.join("\n")
        : "";
      const kravBorText = (st.kravBor && st.kravBor.length)
        ? st.kravBor.join("\n")
        : "";
  
      document.getElementById("detail-krav-ma").value = kravMaText;
      document.getElementById("detail-krav-bor").value = kravBorText;
      document.getElementById("detail-hensyn").value = (st.hensynTyper && st.hensynTyper.length)
        ? st.hensynTyper.join("\n")
        : "";
  
      // Rådsstatus + returuke
      document.getElementById("detail-radstatus").value = st.radStatus || "TIL_RAD";
      document.getElementById("detail-returuke").value = st.returUke != null ? st.returUke : "";
  
      panel.classList.remove("hidden");
    }
  
    function closeDetail() {
      const panel = document.getElementById("stilling-detail");
      if (panel) {
        panel.classList.add("hidden");
      }
      currentDetailId = null;
    }
  
    function setupDetailForm() {
      const form = document.getElementById("stilling-detail-form");
      const closeBtn = document.getElementById("detail-close-btn");
      if (!form) return;
  
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!currentDetailId) return;
  
        const st = Models.findStillingById(currentDetailId);
        if (!st) return;
  
        const antall = document.getElementById("detail-antall").value;
        const kunngjort = document.getElementById("detail-kunngjort").value;
        const frist = document.getElementById("detail-frist").value;
        const dif = document.getElementById("detail-dif").value;
        const bra = document.getElementById("detail-bra").value;
        const ols = document.getElementById("detail-ols").value;
        const kravMaText = document.getElementById("detail-krav-ma").value;
        const kravBorText = document.getElementById("detail-krav-bor").value;
        const hensynText = document.getElementById("detail-hensyn").value;
  
        const radStatus = document.getElementById("detail-radstatus").value;
        const returukeInput = document.getElementById("detail-returuke").value;
        const returUkeNum = returukeInput ? Number(returukeInput) : null;
  
        // Konverter tekst (en linje per krav) til arrays
        const kravMa = kravMaText
          .split("\n")
          .map(s => s.trim())
          .filter(s => s.length > 0);
  
        const kravBor = kravBorText
          .split("\n")
          .map(s => s.trim())
          .filter(s => s.length > 0);
  
        const hensynTyper = hensynText
          .split("\n")
          .map(s => s.trim())
          .filter(s => s.length > 0);
  
        // Håndtering av returUke:
        // - Hvis status = BEHANDLET_RETUR: vi kan endre returUke fritt (korrigere / sette).
        // - Hvis status = BEHANDLET_RETUR_OK: vi beholder eksisterende returUke hvis den finnes.
        // - Ellers: vi gjør ingenting med returUke (beholder det som historikk hvis satt tidligere).
        let nyReturUke = st.returUke ?? null;
  
        if (radStatus === "BEHANDLET_RETUR") {
          // tillat endring / korrigering
          if (returUkeNum !== null) {
            if (returUkeNum < 1 || returUkeNum > 53) {
              alert("Retur-uke må være mellom 1 og 53.");
              return;
            }
            nyReturUke = returUkeNum;
          } else {
            nyReturUke = null;
          }
        } else if (radStatus === "BEHANDLET_RETUR_OK") {
          // ikke endre hvis vi allerede har en returuke
          if (nyReturUke == null && returUkeNum !== null) {
            if (returUkeNum < 1 || returUkeNum > 53) {
              alert("Retur-uke må være mellom 1 og 53.");
              return;
            }
            nyReturUke = returUkeNum;
          }
          // hvis nyReturUke allerede satt, lar vi det stå uendret
        }
  
        Models.upsertStilling({
          stillingId: st.stillingId,
          tittel: st.tittel,
          radsuke: st.radsuke,
          antallStillinger: antall ? Number(antall) : st.antallStillinger,
          kunngjort,
          soknadsfrist: frist,
          dif,
          bra,
          ols,
          kravMa,
          kravBor,
          hensynTyper,
          status: st.status,
          radStatus,
          returUke: nyReturUke
        });
  
        alert("Detaljer for stillingen er lagret.");
        renderList();
      });
  
      if (closeBtn) {
        closeBtn.addEventListener("click", () => {
          closeDetail();
        });
      }
    }
  
    // ----- Tabell / liste -----
  
    function renderList() {
      const tbody = document.getElementById("stilling-table-body");
      if (!tbody) return;
  
      const alle = Models.getAlleStillinger();
      tbody.innerHTML = "";
  
      alle.forEach(st => {
        const tr = document.createElement("tr");
  
        const tdId = document.createElement("td");
        tdId.textContent = st.stillingId;
  
        const tdTittel = document.createElement("td");
        tdTittel.textContent = st.tittel || "";
  
        const tdRadsuke = document.createElement("td");
        tdRadsuke.textContent = st.radsuke != null ? st.radsuke : "";
  
        const tdStatus = document.createElement("td");
        tdStatus.textContent = formatRadStatus(st);
  
        // Handlinger: slett-knapp
        const tdActions = document.createElement("td");
        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.textContent = "Slett";
        deleteBtn.className = "btn-delete-stilling";
  
        deleteBtn.addEventListener("click", (e) => {
          e.stopPropagation(); // ikke trigge rad-klikk / dblklikk
          const ok = confirm(`Er du sikker på at du vil slette stilling ${st.stillingId}?`);
          if (!ok) return;
  
          Models.removeStilling(st.stillingId);
          if (currentEditingId === st.stillingId) {
            clearForm();
          }
          if (currentDetailId === st.stillingId) {
            closeDetail();
          }
          renderList();
        });
  
        tdActions.appendChild(deleteBtn);
  
        tr.appendChild(tdId);
        tr.appendChild(tdTittel);
        tr.appendChild(tdRadsuke);
        tr.appendChild(tdStatus);
        tr.appendChild(tdActions);
  
        // Klikk: velg for enkel redigering i hovedskjema
        tr.addEventListener("click", () => {
          tbody.querySelectorAll("tr").forEach(r => r.classList.remove("selected"));
          tr.classList.add("selected");
  
          const idInput = document.getElementById("stilling-id");
          const tittelInput = document.getElementById("stilling-tittel");
          const radsukeInput = document.getElementById("stilling-radsuke");
          const helpText = document.getElementById("stilling-form-help");
  
          if (idInput) idInput.value = st.stillingId;
          if (tittelInput) tittelInput.value = st.tittel || "";
          if (radsukeInput) radsukeInput.value = st.radsuke != null ? st.radsuke : "";
  
          currentEditingId = st.stillingId;
          if (helpText) {
            helpText.textContent = `Redigerer stilling ${st.stillingId}. Klikk 'Lagre stilling' for å oppdatere. Dobbeltklikk for detaljer.`;
          }
        });
  
        // Dobbeltklikk: åpne detaljpanel
        tr.addEventListener("dblclick", () => {
          openDetail(st);
        });
  
        // hvis dette er den vi redigerer, marker den
        if (currentEditingId && currentEditingId === st.stillingId) {
          tr.classList.add("selected");
        }
  
        tbody.appendChild(tr);
      });
    }
  
    function init() {
      setupForm();
      setupDetailForm();
      renderList();
    }
  
    return {
      init,
      renderList,
      clearForm
    };
  })();
  