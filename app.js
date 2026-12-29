(function () {
  const CFG = window.BMW_TUNNEL_CONFIG || {};
  const MODELS = Array.isArray(window.BMW_MODELS) ? window.BMW_MODELS : [];

  const grid = document.getElementById("grid");
  const search = document.getElementById("search");
  const eraFilter = document.getElementById("era-filter");
  const resultsCount = document.getElementById("results-count");
  const waHero = document.getElementById("wa-hero");
  const waMid = document.getElementById("wa-mid");
  const waFloat = document.getElementById("wa-float");
  const brandTitle = document.getElementById("brand-title");
  const disclaimerTop = document.getElementById("disclaimer-top");
  const footerPartner = document.getElementById("footer-partner");
  const footerDisclaimer = document.getElementById("footer-disclaimer");

  function buildWaUrl(text) {
    const cleanNumber = String(CFG.whatsappNumber || "573187864254").replace(/\D/g, "");
    return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(text)}`;
  }

  if (brandTitle && CFG.brandName) {
    brandTitle.textContent = CFG.brandName;
  }
  if (disclaimerTop && CFG.disclaimer) {
    disclaimerTop.textContent = CFG.disclaimer;
  }
  if (footerDisclaimer && CFG.disclaimer) {
    footerDisclaimer.textContent = CFG.disclaimer;
  }
  if (footerPartner && CFG.partnerName) {
    footerPartner.textContent = `Gestionado para ${CFG.partnerName} · Envíos a Medellín, Bogotá, Cali, Barranquilla y todo Colombia.`;
  }

  const defaultMsg =
    CFG.defaultGreeting ||
    "Hola Impor-Repuestos, vengo de la fan page Repuestos para BMW Colombia y necesito cotizar.";

  if (waHero) waHero.href = buildWaUrl(defaultMsg);
  if (waMid) waMid.href = buildWaUrl(defaultMsg);
  if (waFloat) waFloat.href = buildWaUrl(defaultMsg);

  function render() {
    const q = (search?.value || "").trim().toLowerCase();
    const era = eraFilter?.value || "all";

    const filtered = MODELS.filter((item) => {
      const matchEra = era === "all" || item.era === era;
      const haystack = `${item.series} ${item.chassis} ${item.years} ${item.parts}`.toLowerCase();
      const matchText = !q || haystack.includes(q);
      return matchEra && matchText;
    });

    if (resultsCount) {
      resultsCount.textContent = `Mostrando ${filtered.length} de ${MODELS.length} referencias BMW (1965–2026)`;
    }

    if (!grid) return;

    if (filtered.length === 0) {
      grid.innerHTML = `
        <article class="card">
          <div>
            <span class="card-tag">Sin coincidencias exactas</span>
            <h2>¿Buscas otra referencia o VIN?</h2>
            <p>Escríbenos directamente al WhatsApp con el año, modelo o los últimos 7 dígitos del chasis y te cotizamos.</p>
          </div>
          <a href="${buildWaUrl(`${defaultMsg} Estoy buscando: "${search?.value || "referencia BMW"}".`)}" target="_blank" rel="noopener">
            Cotizar por WhatsApp
          </a>
        </article>
      `;
      return;
    }

    grid.innerHTML = filtered
      .map((item) => {
        const msg = `${defaultMsg} Vehículo: BMW ${item.series} (Chasis: ${item.chassis}, Año: ${item.years}). ¿Qué disponibilidad tienen?`;
        return `
          <article class="card">
            <div>
              <span class="card-tag">Chasis ${item.chassis} · ${item.years}</span>
              <h2>BMW ${item.series}</h2>
              <p><strong>Más pedidos:</strong> ${item.parts}</p>
            </div>
            <a href="${buildWaUrl(msg)}" target="_blank" rel="noopener">
              Cotizar por WhatsApp
            </a>
          </article>
        `;
      })
      .join("");
  }

  search?.addEventListener("input", render);
  eraFilter?.addEventListener("change", render);
  render();
})();
