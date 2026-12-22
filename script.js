document.addEventListener("DOMContentLoaded", () => {

  document.querySelectorAll(".nav-link[data-href]").forEach((link) => {
    link.addEventListener("click", () => {
      window.location.href = link.dataset.href;
    });
  });

  const themeToggle = document.getElementById("themeToggle") || document.querySelector(".theme-toggle");
  const savedTheme = localStorage.getItem("theme");

  if (savedTheme === "dark") {
    document.body.classList.add("dark", "dark-theme");
    document.documentElement.setAttribute("data-theme", "dark");
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const isDark = document.body.classList.toggle("dark");
      document.body.classList.toggle("dark-theme", isDark);
      document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
      localStorage.setItem("theme", isDark ? "dark" : "light");
    });
  }

  
  function extractRouteNumber(cell) {
    if (!cell) return "";
    const raw = cell.innerText.split("\n")[0];
    
    const match = raw.replace(/★|☆/g, "").replace(/№/g, "").trim().match(/^[\d]+[А-Яа-яA-Za-z\/]*/);
    return match ? match[0] : "";
  }

  
  let favorites = JSON.parse(localStorage.getItem("busast_favorites") || "[]");
  const favSection = document.getElementById("favoritesSection");
  const favList = document.getElementById("favoritesList");
  const clearFavBtn = document.getElementById("clearFavoritesBtn");

  function saveFavorites() {
    localStorage.setItem("busast_favorites", JSON.stringify(favorites));
  }

  function updateAllStarButtons() {
    document.querySelectorAll(".fav-star-btn").forEach((btn) => {
      const num = extractRouteNumber(btn.closest("td"));
      const active = favorites.includes(num);
      btn.textContent = active ? "★" : "☆";
      btn.classList.toggle("active", active);
    });
  }

  function renderFavoritesBlock() {
    if (!favSection || !favList) return;
    if (favorites.length === 0) {
      favSection.style.display = "none";
      favList.innerHTML = "";
      return;
    }

    favSection.style.display = "block";
    favList.innerHTML = favorites
      .map((num) => `<button type="button" class="fav-chip" data-route="${num}">★ №${num}</button>`)
      .join("");

    favList.querySelectorAll(".fav-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const targetNum = chip.dataset.route;
        const rows = document.querySelectorAll(".routes-body tr, tbody tr");
        for (const row of rows) {
          const firstCell = row.querySelector("td");
          if (extractRouteNumber(firstCell) === targetNum) {
            row.style.display = "";
            row.scrollIntoView({ behavior: "smooth", block: "center" });
            row.classList.add("highlight-row");
            setTimeout(() => row.classList.remove("highlight-row"), 1600);
            break;
          }
        }
      });
    });
  }

  if (clearFavBtn) {
    clearFavBtn.addEventListener("click", () => {
      favorites = [];
      saveFavorites();
      updateAllStarButtons();
      renderFavoritesBlock();
    });
  }

  document.querySelectorAll(".routes-body tr, tbody tr").forEach((row) => {
    const firstCell = row.querySelector("td");
    if (!firstCell) return;

    const routeNum = extractRouteNumber(firstCell);
    if (!routeNum) return;

    const starBtn = document.createElement("button");
    starBtn.type = "button";
    starBtn.className = "fav-star-btn star-btn favorite-btn";
    starBtn.title = "Добавить в избранное";

    const isFavInitial = favorites.includes(routeNum);
    starBtn.textContent = isFavInitial ? "★" : "☆";
    starBtn.classList.toggle("active", isFavInitial);

    starBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (favorites.includes(routeNum)) {
        favorites = favorites.filter((item) => item !== routeNum);
      } else {
        favorites.push(routeNum);
      }
      saveFavorites();
      updateAllStarButtons();
      renderFavoritesBlock();
    });

    firstCell.prepend(starBtn);
  });

  renderFavoritesBlock();

  
  const searchInput = document.getElementById("routeSearch");
  const routeFilters = document.getElementById("routeFilters");
  const quickPlaces = document.getElementById("quickPlaces");

  let activeFilter = "all";

  const LANDMARK_ROUTES = {
    "дом министерств": ["10", "15/15А", "18", "19", "21", "29/29А", "30", "40", "47", "51", "54", "55А", "55Б", "56", "60А", "60Б", "61", "78", "504", "506", "507", "508"],
    "хан шатыр": ["26", "29/29А", "32", "46", "50", "53", "55А", "55Б", "56", "66", "67", "501"],
    "mega silk way": ["10", "37", "47", "51", "53", "78", "84", "302", "303", "308", "309", "314", "320", "323"],
    "аэропорт": ["10", "12", "501"],
    "нурлы жол": ["2", "3", "11", "14", "21", "32", "48", "50", "57", "60А", "66", "75", "503", "507", "508"],
    "астана-1": ["3", "7", "9", "10", "12", "14", "19", "21", "22/22А", "23", "25", "26", "31", "36", "37", "40", "48", "63", "71", "81", "83", "502"],
    "керуен-сити": ["12", "26", "32", "35", "46", "50", "53", "54", "55А", "55Б", "63", "67", "501"],
    "керуен": ["18", "30", "32", "40", "50", "51", "56", "60А", "504"],
    "астана арена": ["10", "37", "49", "51", "53", "60А", "60Б", "302", "303", "308", "309"],
    "ену": ["3", "19", "25", "28", "48", "61", "68", "78"],
    "азия парк": ["10", "29/29А", "32", "37", "40", "51", "52", "57", "302", "303", "308", "309", "504"],
    "сарыарка": ["12", "26", "32", "35", "46", "50", "53", "54", "55А", "55Б", "63", "67", "305", "312"],
    "байтерек": ["10", "12", "21", "29/29А", "35", "50", "70", "121"]
  };

    function getRowCategory(row, numText) {
    const baseNum = parseInt(numText, 10);
    if (row.querySelector(".express-tag") || (baseNum >= 500 && baseNum < 600)) {
      return "express";
    }
    if (baseNum >= 300 && baseNum < 400) return "suburb";
    return "city";
  }


  window.filterRoutes = function () {
    const query = searchInput ? searchInput.value.toLowerCase().trim() : "";
    const rows = document.querySelectorAll(".routes-body tr, tbody tr");

    const matchedLandmarkRoutes = new Set();
    if (query) {
      for (const [place, routeNums] of Object.entries(LANDMARK_ROUTES)) {
        if (place.includes(query) || query.includes(place)) {
          routeNums.forEach((n) => matchedLandmarkRoutes.add(n.toUpperCase()));
        }
      }
    }

    rows.forEach((row) => {
      const cells = row.querySelectorAll("td");
      if (cells.length === 0) return;

      const numText = extractRouteNumber(cells[0]).toUpperCase();
      const rowCat = getRowCategory(row, numText);
        function extractRouteNumber(cell) {
    if (!cell) return "";
    const raw = cell.innerText.split("\n")[0];
    const match = raw.replace(/★|☆/g, "").replace(/№/g, "").trim().match(/^[\d]+[\dА-Яа-яA-Za-z\/]*/);
    return match ? match[0] : "";
  }


      const matchesCategory = activeFilter === "all" || rowCat === activeFilter;

      let matchesSearch = true;
      if (query) {
        const fullText = row.textContent.toLowerCase();
        matchesSearch = fullText.includes(query) || matchedLandmarkRoutes.has(numText);
      }

      row.style.display = matchesCategory && matchesSearch ? "" : "none";
    });
  };

  if (routeFilters) {
    routeFilters.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;

      routeFilters.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      activeFilter = btn.dataset.filter || "all";
      window.filterRoutes();
    });
  }

  if (quickPlaces) {
    quickPlaces.addEventListener("click", (e) => {
      const chip = e.target.closest(".place-chip");
      if (!chip || !searchInput) return;

      if (chip.classList.contains("active")) {
        chip.classList.remove("active");
        searchInput.value = "";
      } else {
        quickPlaces.querySelectorAll(".place-chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        searchInput.value = chip.dataset.query;
      }
      window.filterRoutes();
    });
  }

  
  const counterEl = document.getElementById("visitCounter");
  if (counterEl) {
    let visits = parseInt(localStorage.getItem("busast_visits") || "0", 10) + 1;
    localStorage.setItem("busast_visits", visits);
    counterEl.textContent = visits;
  }

  
  const detoursList = document.getElementById("detoursList");
  const detoursBadge = document.getElementById("detoursStatusBadge");
  if (detoursList && detoursBadge) {
    const activeDetours = detoursList.querySelectorAll(".detour-item");
    if (activeDetours.length > 0) {
      detoursBadge.textContent = `Изменения: ${activeDetours.length}`;
      detoursBadge.classList.add("has-alerts");
    }
  }

  const detourModal = document.getElementById("detourModal");
  const openDetourBtn = document.getElementById("openDetourModalBtn");
  const closeDetourBtn = document.getElementById("closeDetourModalBtn");
  const cancelDetourBtn = document.getElementById("cancelDetourModalBtn");
  const detourForm = document.getElementById("detourForm");
  const detourSuccessMsg = document.getElementById("detourSuccessMsg");

  const detourReasonInput = document.getElementById("detourReasonInput");
  const skipStopFields = document.getElementById("skipStopFields");
  const detourStopInput = document.getElementById("detourStopInput");
  const detourDirectionInput = document.getElementById("detourDirectionInput");

  if (detourReasonInput && skipStopFields) {
    detourReasonInput.addEventListener("change", () => {
      const isSkipStop = detourReasonInput.value === "Не останавливается на остановке";
      skipStopFields.style.display = isSkipStop ? "flex" : "none";
      if (detourStopInput) detourStopInput.required = isSkipStop;
      if (detourDirectionInput) detourDirectionInput.required = isSkipStop;
    });
  }

  function openDetourModal() {
    if (!detourModal) return;
    detourModal.classList.add("open");
    detourModal.setAttribute("aria-hidden", "false");
  }

  function closeDetourModal() {
    if (!detourModal) return;
    detourModal.classList.remove("open");
    detourModal.setAttribute("aria-hidden", "true");
    if (detourForm && detourSuccessMsg) {
      setTimeout(() => {
        detourForm.reset();
        detourForm.style.display = "flex";
        detourSuccessMsg.style.display = "none";
        if (skipStopFields) skipStopFields.style.display = "none";
        if (detourStopInput) detourStopInput.required = false;
        if (detourDirectionInput) detourDirectionInput.required = false;
      }, 200);
    }
  }

  if (openDetourBtn) openDetourBtn.addEventListener("click", openDetourModal);
  if (closeDetourBtn) closeDetourBtn.addEventListener("click", closeDetourModal);
  if (cancelDetourBtn) cancelDetourBtn.addEventListener("click", closeDetourModal);

  if (detourModal) {
    detourModal.addEventListener("click", (e) => {
      if (e.target === detourModal) closeDetourModal();
    });
  }

  if (detourForm) {
    detourForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const formData = new FormData(detourForm);
      const isFormspree = detourForm.action && detourForm.action.includes("formspree.io");

      const fetchUrl = isFormspree ? detourForm.action : "/";
      const fetchOptions = isFormspree
        ? { method: "POST", body: formData, headers: { Accept: "application/json" } }
        : {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams(formData).toString()
          };

      fetch(fetchUrl, fetchOptions)
        .then(() => {
          detourForm.style.display = "none";
          if (detourSuccessMsg) detourSuccessMsg.style.display = "block";
          setTimeout(closeDetourModal, 2200);
        })
        .catch(() => {
          detourForm.style.display = "none";
          if (detourSuccessMsg) detourSuccessMsg.style.display = "block";
          setTimeout(closeDetourModal, 2200);
        });
    });
  }
});
