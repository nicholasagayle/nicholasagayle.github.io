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

  var fxWidget = document.querySelector("[data-fx-widget]");
  if (fxWidget) {
    var fxFormulas = [
      {
        cell: "B3",
        formula: '=COUNTIFS(\'1ST SHIFT DATA\'!C:C, B3, \'1ST SHIFT DATA\'!J:J, ">=1/1/2025", \'1ST SHIFT DATA\'!J:J, "<=3/31/2025")',
        explain: "Counts Shift 1 hires by department inside each quarterly window so trend charts update automatically."
      },
      {
        cell: "D2",
        formula: '=IFERROR(DATEDIF(J2, K2, "D"), "")',
        explain: "Calculates days from hire to exit for separated associates while keeping active associates cleanly blank."
      },
      {
        cell: "$AF$30",
        formula: "=VLOOKUP($AF$30, 'PROCESS RANKINGS'!J54:K97, 2, FALSE)",
        explain: "Connects the dashboard's interactive process dropdown to the rankings table so KPIs switch live."
      },
      {
        cell: "M12",
        formula: "='QTR DATA'!M12/'QTR DATA'!C12",
        explain: "Computes live quarterly shift attrition directly from the department headcount and exit rollups."
      }
    ];
    var fxReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var fxIndex = 0;
    var fxPos = fxFormulas[0].formula.length;
    var fxMode = "hold";
    var fxTimer = null;
    var fxPaused = false;
    var fxText = document.getElementById("fx-text");
    var fxExplain = document.getElementById("fx-explain");
    var fxCell = document.getElementById("fx-cell");
    var fxTabs = fxWidget.querySelectorAll(".fx-tab");

    function fxRender() {
      if (fxText) fxText.textContent = fxFormulas[fxIndex].formula.slice(0, fxPos);
      if (fxExplain) fxExplain.textContent = fxFormulas[fxIndex].explain;
      if (fxCell) fxCell.textContent = fxFormulas[fxIndex].cell;
      fxTabs.forEach(function (tab, i) {
        var on = i === fxIndex;
        tab.classList.toggle("is-active", on);
        tab.setAttribute("aria-selected", on ? "true" : "false");
      });
    }

    function fxSchedule(ms) {
      clearTimeout(fxTimer);
      if (fxReduced || fxPaused) return;
      fxTimer = setTimeout(fxTick, ms);
    }

    function fxTick() {
      var formula = fxFormulas[fxIndex].formula;
      if (fxMode === "type") {
        fxPos += 1;
        if (fxPos >= formula.length) {
          fxPos = formula.length;
          fxMode = "hold";
          fxRender();
          fxSchedule(3500);
          return;
        }
        fxRender();
        fxSchedule(26);
        return;
      }
      if (fxMode === "hold") {
        fxMode = "delete";
        fxSchedule(18);
        return;
      }
      fxPos -= 1;
      if (fxPos <= 0) {
        fxPos = 0;
        fxIndex = (fxIndex + 1) % fxFormulas.length;
        fxMode = "type";
        fxRender();
        fxSchedule(320);
        return;
      }
      fxRender();
      fxSchedule(12);
    }

    function fxShow(i) {
      fxIndex = i;
      clearTimeout(fxTimer);
      if (fxReduced) {
        fxPos = fxFormulas[i].formula.length;
        fxMode = "hold";
        fxRender();
        return;
      }
      fxPos = fxFormulas[i].formula.length;
      fxMode = "hold";
      fxRender();
      fxSchedule(3500);
    }

    fxTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        fxShow(Number(tab.getAttribute("data-fx")));
      });
    });

    fxWidget.addEventListener("mouseenter", function () {
      fxPaused = true;
      clearTimeout(fxTimer);
    });
    fxWidget.addEventListener("mouseleave", function () {
      fxPaused = false;
      if (!fxReduced) fxSchedule(fxMode === "hold" ? 3500 : 26);
    });
    fxWidget.addEventListener("focusin", function () {
      fxPaused = true;
      clearTimeout(fxTimer);
    });
    fxWidget.addEventListener("focusout", function (event) {
      if (fxWidget.contains(event.relatedTarget)) return;
      fxPaused = false;
      if (!fxReduced) fxSchedule(fxMode === "hold" ? 3500 : 26);
    });

    fxRender();
    if (!fxReduced) {
      fxMode = "hold";
      fxSchedule(3500);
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
