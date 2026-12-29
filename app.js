(function () {
  const CFG = window.BMW_TUNNEL_CONFIG || {};
  const MODELS = Array.isArray(window.BMW_MODELS) ? window.BMW_MODELS : [];

  const CITIES = [
    "Leticia", "Medellín", "Arauca", "Barranquilla", "Bogotá D.C.", "Cartagena",
    "Tunja", "Manizales", "Florencia", "Yopal", "Popayán", "Valledupar",
    "Quibdó", "Montería", "Inírida", "San José del Guaviare", "Neiva", "Riohacha",
    "Santa Marta", "Villavicencio", "Pasto", "Cúcuta", "Mocoa", "Armenia",
    "Pereira", "San Andrés", "Bucaramanga", "Sincelejo", "Ibagué", "Cali",
    "Mitú", "Puerto Carreño"
  ];

  const seriesList = document.getElementById("series-list");
  const search = document.getElementById("search");
  const eraFilter = document.getElementById("era-filter");
  const resultsCount = document.getElementById("results-count");
  const waTunnel = document.getElementById("wa-tunnel");
  const waFloatBtn = document.getElementById("wa-float-btn");
  const brandTitle = document.getElementById("brand-title");
  const disclaimerTop = document.getElementById("disclaimer-top");
  const footerPartner = document.getElementById("footer-partner");
  const footerDisclaimer = document.getElementById("footer-disclaimer");

  const cleanNumber = String(CFG.whatsappNumber || "573187864254").replace(/\D/g, "");
  const defaultMsg =
    CFG.defaultGreeting ||
    "Hola, vengo de Repuestos para BMW Colombia y necesito cotizar.";

  let activeIndex = 0;
  let selectedCity = "";

  function buildWaUrl(text) {
    return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(text)}`;
  }

  function openTunnel(extraText) {
    const msg = extraText ? `${defaultMsg} ${extraText}` : defaultMsg;
    window.open(buildWaUrl(msg), "_blank", "noopener");
  }

  if (brandTitle && CFG.brandName) brandTitle.textContent = CFG.brandName;
  if (disclaimerTop && CFG.disclaimer) disclaimerTop.textContent = CFG.disclaimer;
  if (footerDisclaimer && CFG.disclaimer) footerDisclaimer.textContent = CFG.disclaimer;
  if (footerPartner) {
    const partner = String(CFG.partnerName || "").trim();
    const safePartner =
      partner && !/impor[\s-]?repuestos/i.test(partner)
        ? partner
        : "Repuestos para BMW Colombia";
    footerPartner.textContent = `${safePartner} · Despachos a las 32 capitales de Colombia.`;
  }

  if (waTunnel) waTunnel.href = buildWaUrl(defaultMsg);

  waFloatBtn?.addEventListener("click", () => {
    const cityPart = selectedCity ? `Destino: ${selectedCity}.` : "";
    openTunnel(cityPart);
  });

  document.querySelector('[data-tunnel-action="vin"]')?.addEventListener("click", () => {
    openTunnel("Consulta por año, chasis o VIN.");
  });

  function renderSeries() {
    const q = (search?.value || "").trim().toLowerCase();
    const era = eraFilter?.value || "all";

    const filtered = MODELS.filter((item) => {
      const matchEra = era === "all" || item.era === era;
      const haystack = `${item.series} ${item.chassis} ${item.years} ${item.parts}`.toLowerCase();
      return matchEra && (!q || haystack.includes(q));
    });

    if (resultsCount) {
      resultsCount.textContent = `${filtered.length} de ${MODELS.length} series BMW disponibles (1965–2026)`;
    }

    if (!seriesList) return;

    if (filtered.length === 0) {
      seriesList.innerHTML = `
        <div class="series-empty">
          <p>No encontramos esa serie en el filtro. Abre el túnel con tu chasis o VIN.</p>
          <button type="button" class="wa-inline-btn" id="empty-tunnel-btn">Abrir cotización</button>
        </div>
      `;
      document.getElementById("empty-tunnel-btn")?.addEventListener("click", () => {
        openTunnel(`Busco referencia: "${search?.value || "BMW"}".`);
      });
      return;
    }

    if (activeIndex >= filtered.length) activeIndex = 0;

    seriesList.innerHTML = filtered
      .map((item, idx) => {
        const isOpen = idx === activeIndex;
        return `
          <div class="series-item ${isOpen ? "is-open" : ""}">
            <button type="button" class="series-trigger" data-idx="${idx}" aria-expanded="${isOpen}">
              <span class="series-name">BMW ${item.series}</span>
              <span class="series-meta">${item.chassis} · ${item.years}</span>
            </button>
            <div class="series-panel">
              <p class="series-parts"><strong>Repuestos frecuentes:</strong> ${item.parts}</p>
              <button type="button" class="wa-inline-btn" data-model-idx="${idx}">
                Cotizar BMW ${item.series}
              </button>
            </div>
          </div>
        `;
      })
      .join("");

    seriesList.querySelectorAll(".series-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-idx"));
        activeIndex = activeIndex === idx ? -1 : idx;
        renderSeries();
      });
    });

    seriesList.querySelectorAll("[data-model-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = filtered[Number(btn.getAttribute("data-model-idx"))];
        if (!item) return;
        const cityPart = selectedCity ? ` Envío a ${selectedCity}.` : "";
        openTunnel(`Vehículo: BMW ${item.series} (${item.chassis}, ${item.years}).${cityPart}`);
      });
    });
  }

  const citiesTrigger = document.getElementById("cities-trigger");
  const citiesItem = citiesTrigger?.closest(".series-item");
  const citiesChips = document.getElementById("cities-chips");

  if (citiesChips) {
    citiesChips.innerHTML = CITIES
      .map((city) => `<button type="button" class="city-chip" data-city="${city}">${city}</button>`)
      .join("");

    citiesChips.querySelectorAll(".city-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        selectedCity = chip.getAttribute("data-city") || "";
        citiesChips.querySelectorAll(".city-chip").forEach((el) => el.classList.remove("is-selected"));
        chip.classList.add("is-selected");
        openTunnel(`Envío a ${selectedCity}, Colombia.`);
      });
    });
  }

  citiesTrigger?.addEventListener("click", () => {
    if (!citiesItem) return;
    const isOpen = citiesItem.classList.toggle("is-open");
    citiesTrigger.setAttribute("aria-expanded", String(isOpen));
  });

  search?.addEventListener("input", () => {
    activeIndex = 0;
    renderSeries();
  });
  eraFilter?.addEventListener("change", () => {
    activeIndex = 0;
    renderSeries();
  });

  renderSeries();
})();
