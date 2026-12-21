/* Subirats, endavant! — comportament mínim, sense dependències */
(function () {
  "use strict";

  /* Any del peu */
  var any = document.getElementById("any");
  if (any) any.textContent = new Date().getFullYear();

  /* ------------------------------------------- SUBSCRIPCIÓ (Brevo) --- */
  var BREVO = "https://30385a9b.sibforms.com/serve/MUIFAEVDAUOgVV3ba9c8hQhjW4dNiH_wTjUoQngdjCd1Rv_iG4fIFh4IzszPSlhBRrnkN5UdYpkxE7D-KBlqVx3j0zPjpCGFZo-9q_Yn-yHs5H__sCNccIirNdUJ4qyoSeyHwc_NB49mHJSTuxufT_9UtTaxKeY-o-W690jLCPbzVVB4xZBX8RDUgbcOU4voSR9ay8U17UnvRPW4sg==";

  function subscriuBrevo(correu) {
    var dades = "EMAIL=" + encodeURIComponent(correu) +
                "&email_address_check=" +
                "&locale=es";
    return fetch(BREVO, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: dades
    });
  }

  /* ---------------------------------------------------------- FORMULARI --- */
  var form = document.getElementById("subscriu");
  var nota = document.getElementById("nota");
  var input = document.getElementById("email");

  function avisa(text) {
    if (!nota) return;
    nota.textContent = text;
    nota.style.background = "rgba(0,0,0,.18)";
    nota.style.padding = "10px 14px";
    nota.style.borderRadius = "3px";
    nota.style.maxWidth = "none";
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault(); /* mai no deixem que el navegador enviï pel seu compte */
      var valor = (input && input.value || "").trim();

      if (!valor || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor)) {
        avisa("Revisa el correu: sembla que falta alguna cosa.");
        if (input) input.focus();
        return;
      }

      avisa("Enviant…");

      subscriuBrevo(valor).then(function () {
        form.reset();
        avisa("Gràcies! Revisa el teu correu i confirma la subscripció. Si no el veus, mira a la brossa.");
      }).catch(function () {
        form.submit(); // si el navegador no ho permet, enviament clàssic
      });
    });
  }

  /* --------------------------------------------------- APARICIÓ SUAU --- */
  var reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var bloc = document.querySelector(".manifest__cos, .videoresum__cos");

  if (bloc && !reduit && "IntersectionObserver" in window) {
    bloc.style.opacity = "0";
    bloc.style.transform = "translateY(18px)";
    bloc.style.transition = "opacity .7s ease, transform .7s cubic-bezier(.22,.7,.3,1)";

    var io = new IntersectionObserver(function (entrades) {
      entrades.forEach(function (ent) {
        if (ent.isIntersecting) {
          bloc.style.opacity = "1";
          bloc.style.transform = "none";
          io.disconnect();
        }
      });
    }, { threshold: 0.12 });

    io.observe(bloc);
  }

  /* -------------------------------------------------------- CONTACTE ----- */
  /* MODE DE PROVA: valida i mostra el missatge d'èxit, però no envia res.
     Quan hi hagi endpoint, posar-lo a l'action del formulari, treure el
     preventDefault i deixar que el navegador faci el POST. */
  var contacte = document.getElementById("contacte");
  var notaContacte = document.getElementById("contacte-nota");

  if (contacte) {
    contacte.addEventListener("submit", function (e) {
      e.preventDefault();

      var nom = document.getElementById("nom");
      var correu = document.getElementById("correu");
      var missatge = document.getElementById("missatge");
      var nucli = document.getElementById("nucli");
      var assumpte = document.getElementById("assumpte");
      var rgpd = document.getElementById("rgpd");
      var trampa = document.getElementById("web");

      function diu(text, ok) {
        if (!notaContacte) return;
        notaContacte.textContent = text;
        notaContacte.className = "formulari__nota" + (ok ? " formulari__nota--ok" : "");
      }

      function marcaError(camp) {
        if (!camp) return;
        camp.classList.add("camp--error");
        camp.setAttribute("aria-invalid", "true");
      }

      function netejaErrors() {
        contacte.querySelectorAll(".camp--error").forEach(function (c) {
          c.classList.remove("camp--error");
          c.removeAttribute("aria-invalid");
        });
      }

      if (trampa && trampa.value) { return; } /* bot: no diem res */

      netejaErrors();

      if (!nom || !nom.value.trim()) { diu("Falta el nom.", false); marcaError(nom && nom.closest(".camp")); nom.focus(); return; }
      if (!correu || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correu.value.trim())) {
        diu("Revisa el correu.", false); marcaError(correu && correu.closest(".camp")); correu.focus(); return;
      }
      if (nucli && !nucli.value) { diu("Digues de quin poble o nucli ets.", false); marcaError(nucli.closest(".camp")); nucli.focus(); return; }
      if (!assumpte || !assumpte.value.trim()) { diu("Falta l’assumpte.", false); marcaError(assumpte && assumpte.closest(".camp")); assumpte.focus(); return; }
      if (!missatge || !missatge.value.trim()) { diu("Escriu-nos el missatge.", false); marcaError(missatge && missatge.closest(".camp")); missatge.focus(); return; }
      if (rgpd && !rgpd.checked) { diu("Cal acceptar el tractament de les dades.", false); rgpd.focus(); return; }

      var butlleti = document.getElementById("newsletter");
      var volButlleti = !!(butlleti && butlleti.checked);
      var nomCurt = nom.value.trim().split(" ")[0];

      diu("Enviant…", false);

      fetch("/api/contacte", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nom: nom.value.trim(),
          correu: correu.value.trim(),
          nucli: (nucli && nucli.value) || "",
          assumpte: assumpte.value.trim(),
          missatge: missatge.value.trim(),
          rgpd: rgpd ? rgpd.checked : true,
          web: trampa ? trampa.value : ""
        })
      }).then(function (r) {
        if (!r.ok) { throw new Error("HTTP " + r.status); }
        return r.json();
      }).then(function (res) {
        if (!res || !res.ok) { throw new Error("resposta"); }
        if (volButlleti) { subscriuBrevo(correu.value.trim()); }
        diu("Gràcies, " + nomCurt + ". T'hem llegit i et respondrem aviat." +
            (volButlleti ? " També rebràs un correu per confirmar el butlletí." : ""), true);
        contacte.reset();
      }).catch(function () {
        diu("No hem pogut enviar el missatge. Escriu-nos directament a info@subiratsendavant.cat.", false);
      });
    });
  }


  /* ------------------------------------------------------ MENÚ MÒBIL ---- */
  var cap = document.querySelector(".site-cap");
  var botoMenu = document.querySelector(".menu-boto");
  var navMenu = document.getElementById("menu-principal");

  if (cap && botoMenu && navMenu) {
    function tancaMenu() {
      cap.classList.remove("site-cap--obert");
      botoMenu.setAttribute("aria-expanded", "false");
      botoMenu.setAttribute("aria-label", "Obre el menú");
    }

    botoMenu.addEventListener("click", function () {
      var obert = cap.classList.toggle("site-cap--obert");
      botoMenu.setAttribute("aria-expanded", obert ? "true" : "false");
      botoMenu.setAttribute("aria-label", obert ? "Tanca el menú" : "Obre el menú");
    });

    navMenu.addEventListener("click", function (e) {
      if (e.target.closest("a")) tancaMenu();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") tancaMenu();
    });

    document.addEventListener("click", function (e) {
      if (!cap.contains(e.target)) tancaMenu();
    });
  }

  /* ------------------------------------------------------------ VÍDEO --- */
  var videos = document.querySelectorAll(".video-nota");

  videos.forEach(function (marc) {
    var video = marc.querySelector("video");
    var boto = marc.querySelector(".video-nota__play");
    if (!video || !boto) return;

    boto.addEventListener("click", function () {
      video.play();
    });

    video.addEventListener("play", function () {
      marc.classList.add("video-nota--reproduint");
    });

    video.addEventListener("pause", function () {
      marc.classList.remove("video-nota--reproduint");
    });

    video.addEventListener("ended", function () {
      marc.classList.remove("video-nota--reproduint");
    });
  });


  /* ---------------------------------------------------- CARRUSSEL FOTOS --- */
  document.querySelectorAll(".carrussel-acte").forEach(function (c) {
    var pista = c.querySelector(".carrussel-acte__pista");
    if (!pista) return;
    var diapos = c.querySelectorAll(".carrussel-acte__diapo");
    var punts = c.querySelectorAll(".carrussel-acte__punt");
    var comptador = c.querySelector(".carrussel-acte__comptador");
    var progres = c.querySelector(".carrussel-acte__progres-omplert");
    if (!diapos.length) return;

    function index() {
      var w = pista.clientWidth || 1;
      return Math.max(0, Math.min(diapos.length - 1, Math.round(pista.scrollLeft / w)));
    }

    function pinta() {
      var i = index();
      punts.forEach(function (p, j) {
        if (j === i) { p.setAttribute("aria-current", "true"); }
        else { p.removeAttribute("aria-current"); }
      });
      if (comptador) comptador.textContent = (i + 1) + " / " + diapos.length;
      if (progres) progres.style.width = ((i + 1) / diapos.length * 100) + "%";
    }

    function vesA(i) {
      i = Math.max(0, Math.min(diapos.length - 1, i));
      pista.scrollTo({ left: i * pista.clientWidth, behavior: reduit ? "auto" : "smooth" });
    }

    c.querySelectorAll(".carrussel-acte__boto").forEach(function (b) {
      b.addEventListener("click", function () {
        vesA(index() + (parseInt(b.dataset.direccio, 10) || 1));
      });
    });

    punts.forEach(function (p, j) {
      p.addEventListener("click", function () { vesA(j); });
    });

    pista.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); vesA(index() - 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); vesA(index() + 1); }
    });

    var temporitzador;
    pista.addEventListener("scroll", function () {
      window.clearTimeout(temporitzador);
      temporitzador = window.setTimeout(pinta, 70);
    });

    window.addEventListener("resize", pinta);
    pinta();
  });

})();
