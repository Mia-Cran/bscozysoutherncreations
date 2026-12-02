(() => {
  const get = (object, path) =>
    path.split(".").reduce((value, key) => value?.[key], object);

  const publicImage = (path) => {
    if (!path) return "assets/products/blanket.jpg";
    return path;
  };

  const applyContent = (content) => {
    document.title = content.meta?.title || document.title;
    const description = document.querySelector('meta[name="description"]');
    if (description && content.meta?.description) {
      description.setAttribute("content", content.meta.description);
    }

    document.querySelectorAll("[data-text]").forEach((node) => {
      const value = get(content, node.dataset.text);
      if (typeof value === "string") node.textContent = value;
    });

    document.querySelectorAll("[data-src]").forEach((node) => {
      const value = get(content, node.dataset.src);
      if (typeof value === "string") node.setAttribute("src", publicImage(value));
    });

    document.querySelectorAll("[data-alt]").forEach((node) => {
      const value = get(content, node.dataset.alt);
      if (typeof value === "string") node.setAttribute("alt", value);
    });

    const thanks = document.querySelector("[data-form-note]");
    if (thanks && content.contact?.thanks) thanks.textContent = content.contact.thanks;

    const message = document.querySelector('textarea[name="message"]');
    if (message && content.contact?.placeholder) {
      message.setAttribute("placeholder", content.contact.placeholder);
    }

    const escapeHtml = (value) =>
      String(value || "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");

    const applyBuy = (id, buyUrl, label) => {
      const button = document.querySelector(`[data-buy="${id}"]`);
      if (!button) return;
      if (buyUrl) {
        button.href = buyUrl;
        const isExternal = /^https?:/i.test(buyUrl);
        if (isExternal) {
          button.target = "_blank";
          button.rel = "noopener noreferrer";
          button.textContent = label || "Buy";
        } else {
          button.removeAttribute("target");
          button.removeAttribute("rel");
          button.textContent = label || "See these pieces";
        }
      } else if (id === "resin") {
        button.href = "resin/";
        button.removeAttribute("target");
        button.textContent = label || "See what we pour";
      } else {
        button.href = "#contact";
        button.removeAttribute("target");
        button.textContent = label || "Request this piece";
      }
    };

    const productCopy = {
      blankets: ["home.blanketsTitle", "home.blanketsText"],
      scarves: ["home.scarvesTitle", "home.scarvesText"],
      hats: ["home.hatsTitle", "home.hatsText"],
      sets: ["home.setsTitle", "home.setsText"],
      resin: ["home.resinTitle", "home.resinText"],
      "fall-wreath": ["home.fallWreathTitle", "home.fallWreathText"],
      "halloween-wreath": ["home.halloweenWreathTitle", "home.halloweenWreathText"],
      pumpkins: ["home.pumpkinsTitle", "home.pumpkinsText"],
      "fall-bouquet": ["home.fallBouquetTitle", "home.fallBouquetText"],
      "christmas-wreath": ["home.christmasWreathTitle", "home.christmasWreathText"],
      "blanket-stripes": ["home.blanketStripesTitle", "home.blanketStripesText"],
      "blanket-panel": ["home.blanketPanelTitle", "home.blanketPanelText"],
      "blanket-bands": ["home.blanketBandsTitle", "home.blanketBandsText"],
      "blanket-taupe": ["home.blanketTaupeTitle", "home.blanketTaupeText"],
      "scarf-terracotta": ["home.scarfTerracottaTitle", "home.scarfTerracottaText"],
      "scarf-mustard": ["home.scarfMustardTitle", "home.scarfMustardText"],
    };

    const applyPrice = (id, price) => {
      const node = document.querySelector(`[data-price="${id}"]`);
      if (!node) return;
      const value = String(price || "").trim();
      node.hidden = !value;
      node.textContent = value;
    };

    const applySize = (id, size) => {
      const node = document.querySelector(`[data-size="${id}"]`);
      if (!node) return;
      const value = String(size || "").trim();
      node.hidden = !value;
      node.textContent = value;
    };

    const products = Array.isArray(content.products) ? [...content.products] : [];
    if (!products.some((product) => product.id === "resin")) {
      products.push({
        id: "resin",
        title: "Resin",
        text: "Gold flake, charms, and keepsakes sealed in a forever glossy pour.",
        image: "assets/resin/pour-surface.png",
        alt: "Gold flake and pastel resin pour",
      });
    }

    const productMarkup = (product) => {
      const price = String(product.price || "").trim();
      const size = String(product.size || "").trim();
      const image = product.image || "assets/products/blanket.jpg";
      const copyKeys = productCopy[product.id] || [];
      const titleAttr = copyKeys[0] ? ` data-i18n="${copyKeys[0]}"` : "";
      const textAttr = copyKeys[1] ? ` data-i18n="${copyKeys[1]}"` : "";
      const isResin = product.id === "resin";
      const buyHref = product.buyUrl || (isResin ? "resin/" : "#contact");
      const buyLabel = product.cta || (isResin ? "See what we pour" : "Request this piece");
      const isExternal = /^https?:/i.test(buyHref);
      const buyI18n = product.cta
        ? ""
        : isResin
          ? ` data-i18n="ui.seePour"`
          : ` data-i18n="ui.requestPiece"`;
      return `
            <figure class="product is-in" id="product-${escapeHtml(product.id)}">
              <img src="${escapeHtml(image)}" alt="${escapeHtml(product.alt || product.title)}" width="800" height="800" loading="lazy" />
              <figcaption>
                <h3${titleAttr}>${escapeHtml(product.title)}</h3>
                <p${textAttr}>${escapeHtml(product.text)}</p>
                <p class="price"${price ? "" : " hidden"}>${escapeHtml(price)}</p>
                <p class="size"${size ? "" : " hidden"}>${escapeHtml(size)}</p>
                ${isResin ? `<p class="coming-soon-tag" data-i18n="ui.comingSoon">Coming soon</p>` : ""}
                <div class="product-actions">
                  <a class="btn btn-primary" data-buy="${escapeHtml(product.id)}" href="${escapeHtml(buyHref)}"${isExternal ? ` target="_blank" rel="noopener noreferrer"` : ""}${buyI18n}>${escapeHtml(buyLabel)}</a>
                </div>
              </figcaption>
            </figure>
          `;
    };

    const grid = document.querySelector("[data-product-grid]");
    if (grid) {
      grid.innerHTML = products.map(productMarkup).join("");
    }

    const readyGrid = document.querySelector("[data-ready-grid]");
    const readyNow = Array.isArray(content.readyNow) ? content.readyNow : [];
    if (readyGrid && readyNow.length) {
      readyGrid.innerHTML = readyNow.map(productMarkup).join("");
    }

    applyBuy("featured", content.featured?.buyUrl, content.featured?.cta);
    applyPrice("featured", content.featured?.price);
    applySize("featured", content.featured?.size);
    [...products, ...readyNow].forEach((product) => {
      applyBuy(product.id, product.buyUrl, product.cta);
      applyPrice(product.id, product.price);
      applySize(product.id, product.size);
    });

    window.BscI18n?.apply();
  };

  const loadJson = (url) =>
    fetch(url, { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .catch(() => null);

  let lastContent = null;

  Promise.all([
    loadJson(
      `https://raw.githubusercontent.com/Mia-Cran/bssoutherncreations/main/content.json?t=${Date.now()}`
    ),
    loadJson("content.json"),
  ]).then(([remote, local]) => {
    const content =
      remote?.featured && Array.isArray(remote.products) ? remote : local;
    if (content && Array.isArray(local?.readyNow) && local.readyNow.length) {
      content.readyNow = local.readyNow;
    }
    if (content?.featured && local?.featured?.size) {
      content.featured.size = local.featured.size;
    }
    if (Array.isArray(content?.products) && Array.isArray(local?.products)) {
      content.products = content.products.map((product) => {
        const localProduct = local.products.find((item) => item.id === product.id);
        return localProduct?.size ? { ...product, size: localProduct.size } : product;
      });
    }
    if (content) {
      lastContent = content;
      applyContent(content);
    }
  });

  window.__bscRefreshCopy = () => {
    if (lastContent) applyContent(lastContent);
    else window.BscI18n?.apply();
  };

  const page = document.body.dataset.page || "home";
  const oneUpPages = ["resin", "order", "feedback", "blankets", "scarves", "hats", "sets", "decor"];
  const assetRoot = page === "home" ? "" : oneUpPages.includes(page) ? "../" : "../../";
  let inboxEmail = "";
  loadJson(`${assetRoot}content.json`).then((local) => {
    inboxEmail = String(local?.contact?.email || lastContent?.contact?.email || "").trim();
  });

  const sendRequest = (payload) => {
    const inbox = inboxEmail || String(lastContent?.contact?.email || "").trim();
    if (!inbox) return Promise.resolve(false);
    return fetch(`https://formsubmit.co/ajax/${encodeURIComponent(inbox)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        _template: "box",
        _captcha: "false",
        ...payload,
      }),
    })
      .then((response) => response.ok)
      .catch(() => false);
  };

  const form = document.querySelector(".contact-form");
  const note = document.querySelector("[data-form-note]");

  if (form && note) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const button = form.querySelector('[type="submit"]');
      if (button) button.disabled = true;
      sendRequest({
        _subject: form.dataset.subject || "New request from B's Cozy Southern Creations",
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        message: form.elements.message.value.trim(),
        page: location.href,
      }).then((ok) => {
        note.hidden = false;
        if (!ok) {
          note.textContent =
            document.documentElement.lang === "es"
              ? "No se pudo enviar. Inténtalo de nuevo o escribe directo al correo de la tienda."
              : "That didn’t send. Please try again, or email the shop directly.";
        }
        form.reset();
        if (button) button.disabled = false;
      });
    });
  }

  // Mobile menu: a toggle button + Admin link are added to every page's header
  const siteHeader = document.querySelector(".site-header");
  const headerEnd = siteHeader && siteHeader.querySelector(".header-end");
  if (siteHeader && headerEnd && !siteHeader.querySelector(".nav-toggle, .menu-toggle")) {
    if (!headerEnd.id) headerEnd.id = "site-menu";
    const menuBtn = document.createElement("button");
    menuBtn.type = "button";
    menuBtn.className = "nav-toggle";
    menuBtn.setAttribute("aria-controls", headerEnd.id);
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Menu");
    menuBtn.innerHTML = '<span class="nav-toggle-bars" aria-hidden="true"><span></span><span></span><span></span></span>';
    siteHeader.appendChild(menuBtn);

    const adminLink = siteHeader.querySelector(".admin-entry");
    if (adminLink) {
      const mobileAdmin = document.createElement("a");
      mobileAdmin.className = "nav-admin";
      mobileAdmin.href = adminLink.getAttribute("href");
      mobileAdmin.textContent = adminLink.textContent.trim() || "Admin";
      headerEnd.appendChild(mobileAdmin);
    }

    const setMenu = (open) => {
      siteHeader.classList.toggle("menu-open", open);
      document.body.classList.toggle("nav-menu-open", open);
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    };
    menuBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      setMenu(!siteHeader.classList.contains("menu-open"));
    });
    headerEnd.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });
    document.addEventListener("click", (event) => {
      if (!siteHeader.contains(event.target)) setMenu(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setMenu(false);
    });
    window.matchMedia("(min-width: 761px)").addEventListener("change", (mq) => {
      if (mq.matches) setMenu(false);
    });
  }

  const dropdowns = [...document.querySelectorAll(".nav-dropdown")];
  const menuToggle = document.querySelector(".menu-toggle");
  const primaryNav = document.getElementById("primary-nav");

  const closeDropdown = (dropdown) => {
    const toggle = dropdown.querySelector(".nav-dropdown-toggle");
    const menu = dropdown.querySelector(".nav-dropdown-menu");
    if (!toggle || !menu) return;
    toggle.setAttribute("aria-expanded", "false");
    menu.hidden = true;
  };

  const closeAllDropdowns = () => dropdowns.forEach(closeDropdown);

  const menuLabel = () =>
    document.documentElement.lang === "es" ? "Menú" : "Menu";
  const closeMenuLabel = () =>
    document.documentElement.lang === "es" ? "Cerrar menú" : "Close menu";

  const setNavOpen = (open) => {
    if (!siteHeader || !menuToggle) return;
    siteHeader.classList.toggle("is-nav-open", open);
    menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
    menuToggle.setAttribute("aria-label", open ? closeMenuLabel() : menuLabel());
    if (!open) closeAllDropdowns();
  };

  if (menuToggle && siteHeader) {
    menuToggle.addEventListener("click", (event) => {
      event.stopPropagation();
      const open = !siteHeader.classList.contains("is-nav-open");
      setNavOpen(open);
    });

    primaryNav?.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setNavOpen(false));
    });
  }

  dropdowns.forEach((dropdown) => {
    const toggle = dropdown.querySelector(".nav-dropdown-toggle");
    const menu = dropdown.querySelector(".nav-dropdown-menu");
    if (!toggle || !menu) return;

    toggle.addEventListener("click", (event) => {
      event.stopPropagation();
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      closeAllDropdowns();
      if (!isOpen) {
        toggle.setAttribute("aria-expanded", "true");
        menu.hidden = false;
      }
    });

    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        closeAllDropdowns();
        setNavOpen(false);
      });
    });
  });

  if (dropdowns.length || menuToggle) {
    document.addEventListener("click", (event) => {
      const inHeader = siteHeader?.contains(event.target);
      if (!inHeader) {
        closeAllDropdowns();
        setNavOpen(false);
        return;
      }
      if (
        dropdowns.length &&
        !dropdowns.some((dropdown) => dropdown.contains(event.target))
      ) {
        closeAllDropdowns();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeAllDropdowns();
        setNavOpen(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.matchMedia("(min-width: 761px)").matches) {
        setNavOpen(false);
      }
    });
  }

  const items = document.querySelectorAll(".creation-list li, .product");
  if (!items.length || !("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-in"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.15 }
  );

  items.forEach((item, index) => {
    item.style.transitionDelay = `${(index % 4) * 90}ms`;
    observer.observe(item);
  });
})();
