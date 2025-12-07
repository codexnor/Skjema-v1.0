// models.js
// Datastruktur for stillinger, kandidater og søknader.

const Models = (function () {
  // Interne "tabeller"
  const stillinger = [];   // alle stillinger
  const kandidater = [];   // alle kandidater (personer)
  const soknader = [];     // kobling kandidat + stilling

  // ---------- Hjelpefunksjoner for ID-søk ----------

  function findStillingById(stillingId) {
    return stillinger.find(s => s.stillingId === stillingId) || null;
  }

  function findKandidatById(kandidatId) {
    return kandidater.find(k => k.kandidatId === kandidatId) || null;
  }

  // ---------- Opprette / oppdatere objekter ----------

  function upsertStilling(data) {
    if (!data || !data.stillingId) {
      console.warn("upsertStilling: mangler stillingId", data);
      return null;
    }

    const existing = findStillingById(data.stillingId);
    if (existing) {
      Object.assign(existing, data);
      return existing;
    }

    const ny = {
      stillingId: data.stillingId,
      tittel: data.tittel || "",
      radsuke: data.radsuke || null,
      antallStillinger: data.antallStillinger || 1,
      soknadsfrist: data.soknadsfrist || null,
      kunngjort: data.kunngjort || null,
      dif: data.dif || "",
      bra: data.bra || "",
      ols: data.ols || "",
      kravMa: data.kravMa || [],
      kravBor: data.kravBor || [],
      hensynTyper: data.hensynTyper || [],
      status: data.status || "AKTIV",     // teknisk status (aktiv/arkiv) – kan brukes senere
      radStatus: data.radStatus || "TIL_RAD", // rådsstatus
      returUke: data.returUke ?? null
    };

    stillinger.push(ny);
    return ny;
  }

  function upsertKandidat(data) {
    if (!data || !data.kandidatId) {
      console.warn("upsertKandidat: mangler kandidatId", data);
      return null;
    }

    const existing = findKandidatById(data.kandidatId);
    if (existing) {
      Object.assign(existing, data);
      return existing;
    }

    const ny = {
      kandidatId: data.kandidatId,
      navn: data.navn || "",
      alder: data.alder || null,
      kjonn: data.kjonn || "",
      innvandrer: !!data.innvandrer,
      nedsattFunksjon: !!data.nedsattFunksjon,
      internSoker: !!data.internSoker,
      generellKommentar: data.generellKommentar || ""
    };

    kandidater.push(ny);
    return ny;
  }

  function upsertSoknad(data) {
    if (!data || !data.stillingId || !data.kandidatId) {
      console.warn("upsertSoknad: mangler stillingId eller kandidatId", data);
      return null;
    }

    let existing = soknader.find(
      s => s.stillingId === data.stillingId && s.kandidatId === data.kandidatId
    );

    if (!existing) {
      existing = {
        stillingId: data.stillingId,
        kandidatId: data.kandidatId,
        statusKategori: data.statusKategori || "IKKE_VURDERT",
        statusTekst: data.statusTekst || "",
        dokumentasjonStatus: data.dokumentasjonStatus || "",
        hensyn: data.hensyn || "",
        notatGenerelt: data.notatGenerelt || "",
        notatRad: data.notatRad || "",
        tidsbrukBehandlingMin: data.tidsbrukBehandlingMin || null
      };
      soknader.push(existing);
    } else {
      Object.assign(existing, data);
    }

    return existing;
  }

  // ---------- Sletting ----------

  function removeStilling(stillingId) {
    const index = stillinger.findIndex(s => s.stillingId === stillingId);
    if (index === -1) return false;

    stillinger.splice(index, 1);

    // Slett alle søknader tilknyttet denne stillingen
    for (let i = soknader.length - 1; i >= 0; i--) {
      if (soknader[i].stillingId === stillingId) {
        soknader.splice(i, 1);
      }
    }

    return true;
  }

  // ---------- Henteloggikk ----------

  function getAlleStillinger() {
    return stillinger;
  }

  function getAlleKandidater() {
    return kandidater;
  }

  function getAlleSoknader() {
    return soknader;
  }

  function getSoknaderForStilling(stillingId) {
    return soknader.filter(s => s.stillingId === stillingId);
  }

  function getSoknaderForKandidat(kandidatId) {
    return soknader.filter(s => s.kandidatId === kandidatId);
  }

  // ---------- Eksponert API ----------

  return {
    // lister
    getAlleStillinger,
    getAlleKandidater,
    getAlleSoknader,

    // søk
    findStillingById,
    findKandidatById,
    getSoknaderForStilling,
    getSoknaderForKandidat,

    // opprette / oppdatere / slette
    upsertStilling,
    upsertKandidat,
    upsertSoknad,
    removeStilling
  };
})();
