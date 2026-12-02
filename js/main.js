(function () {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".nav-links");

  function closeNav() {
    if (!toggle || !nav) return;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });

    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(event.target) || toggle.contains(event.target)) return;
      closeNav();
    });
  }

  var tocLinks = document.querySelectorAll(".toc a");
  if (tocLinks.length && "IntersectionObserver" in window) {
    var sections = [];
    tocLinks.forEach(function (link) {
      var id = link.getAttribute("href");
      if (!id || id.charAt(0) !== "#") return;
      var section = document.querySelector(id);
      if (section) sections.push(section);
    });

    if (sections.length) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            tocLinks.forEach(function (link) {
              link.classList.toggle("is-active", link.getAttribute("href") === "#" + entry.target.id);
            });
          });
        },
        { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
      );
      sections.forEach(function (section) {
        observer.observe(section);
      });
    }
  }

  var dialog = document.querySelector("#lightbox");
  if (!dialog || typeof dialog.showModal !== "function") return;

  var dialogImg = dialog.querySelector("img");
  var dialogCaption = dialog.querySelector(".lightbox-caption");
  var closeBtn = dialog.querySelector(".lightbox-close");
  var blankPixel = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==";
  if (dialogImg && !dialogImg.getAttribute("src")) dialogImg.src = blankPixel;

  document.querySelectorAll(".zoom").forEach(function (button) {
    button.addEventListener("click", function () {
      var img = button.querySelector("img");
      if (!img || !dialogImg) return;
      dialogImg.src = img.currentSrc || img.src;
      dialogImg.alt = img.alt || "";
      if (dialogCaption) {
        var caption = button.parentElement && button.parentElement.querySelector("figcaption");
        dialogCaption.textContent = caption ? caption.textContent : "";
      }
      dialog.showModal();
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", function () {
      dialog.close();
    });
  }

  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("close", function () {
    if (dialogImg) {
      dialogImg.src = blankPixel;
      dialogImg.alt = "";
    }
    if (dialogCaption) dialogCaption.textContent = "";
  });
})();
