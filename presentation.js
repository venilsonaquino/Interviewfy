(() => {
  "use strict";

  const section = document.getElementById("presentation");
  const title = document.getElementById("presentation-title");
  const stage = document.getElementById("presentation-stage");
  const caption = document.getElementById("presentation-caption");
  const chapters = document.getElementById("presentation-chapters");
  const back = document.getElementById("presentation-back");
  const next = document.getElementById("presentation-next");
  const { icon } = window.scene.parts;
  const demoNumber = "1234 5678 9012 3456";
  const encrypted = "9xF#k82@zP7wQ!";

  function card() {
    return `<div class="p-card"><span>DEMO CARD</span><i aria-hidden="true"></i><strong>${demoNumber}</strong><small>Example only</small></div>`;
  }

  function checkout() {
    return `<div class="p-browser"><div class="p-browser-bar"><i></i><i></i><i></i><span>Online shop</span></div>
      <div class="p-checkout"><div><small>Your order</small><b>Headphones</b><strong>€49.00</strong></div>${card()}
      <div class="p-pay">Pay now ${icon("arrow")}</div></div></div>`;
  }

  function payment() {
    return `<div class="p-device"><div class="p-server" aria-hidden="true"><i></i><i></i><i></i></div><b>Payment server</b></div>`;
  }

  function transfer(secure) {
    const data = secure ? encrypted : demoNumber;
    return `<div class="p-transfer ${secure ? "p-secure" : "p-unsafe"}">
      <div class="p-device">${card()}<b>Your device</b></div>
      <div class="p-route"><span>${secure ? "Encrypted connection" : "Unprotected connection"}</span>
        <div class="p-wire"><i></i><div class="p-packet">${secure ? icon("lock") : "1234"}</div>${icon("arrow")}</div>
        <code>${data}</code>
      </div>
      ${payment()}
      <div class="p-capture"><div class="p-hacker" aria-hidden="true">${icon("find")}</div>
        <div><b>Hacker intercepts the data</b><code>${data}</code><strong>${secure ? "Cannot easily read it" : "Can read it!"}</strong></div></div>
      ${secure ? `<div class="p-received">${icon("check")} <div><b>Data decrypted</b><code>${demoNumber}</code></div></div>` : ""}
    </div>`;
  }

  function box() {
    return `<div class="p-analogy">
      <div><div class="p-letter"><span></span><span></span><span></span></div><b>Your private message</b></div>
      ${icon("arrow", "p-arrow")}
      <div><div class="p-box">${icon("lock")}</div><b>Locked box</b></div>
      ${icon("arrow", "p-arrow")}
      <div><div class="p-key">${icon("key")}</div><b>The recipient's key</b></div>
    </div>`;
  }

  const shoppingSlides = [
    {
      name: "Online shopping",
      title: "Have you ever bought something online?",
      visual: checkout,
      caption: "When we buy something online, we enter our credit card details. How are these details protected from hackers?"
    },
    {
      name: "The risk",
      title: "What if someone intercepts our data?",
      visual: () => transfer(false),
      caption: "Imagine sending your card details without protection. Someone who intercepts the information could read it."
    },
    {
      name: "Locked box",
      title: "Imagine sending a message in a locked box.",
      visual: box,
      caption: "Only the person with the correct key can open the box. Encryption works in a similar way."
    },
    {
      name: "Encryption",
      title: "Encryption protects our information.",
      visual: () => transfer(true),
      caption: "Before the card details are sent, they are encrypted. The payment server can read them again, but a hacker cannot easily read them."
    },
    {
      name: "HTTPS",
      title: "Look for a secure connection.",
      visual: () => `<div class="p-https"><div class="p-browser"><div class="p-browser-bar"><i></i><i></i><i></i></div>
        <div class="p-address">${icon("lock")} <strong>https://</strong>shop.example</div>
        <div class="p-https-check">${icon("check")}<b>Secure connection</b><span>Your information is encrypted in transit.</span></div></div>
        <div class="p-warning"><b>Be careful</b><span>A secure connection does not guarantee that a website is trustworthy.</span></div></div>`,
      caption: "HTTPS uses encryption to protect information on its way to a website. Always check that you trust the website, too."
    },
    {
      name: "Takeaway",
      title: "How safe is online shopping?",
      visual: () => `<div class="p-takeaway"><div>${icon("lock")}<b>Encryption</b><span>Makes our data hard to read.</span></div>
        <div>${icon("check")}<b>HTTPS</b><span>Protects our connection.</span></div>
        <div>${icon("find")}<b>Trusted websites</b><span>Help us shop more safely.</span></div></div>`,
      caption: "Encryption helps protect our personal information, but no system is 100% secure. Thank you!"
    }
  ];

  let slides = shoppingSlides;
  let current = 0;

  function render(index, focusTitle = true) {
    current = index;
    const slide = slides[current];
    title.textContent = slide.title;
    stage.innerHTML = slide.visual();
    slide.activate?.(stage);
    caption.textContent = slide.caption;
    document.getElementById("presentation-count").textContent = `${current + 1} / ${slides.length}`;
    for (const button of chapters.children) {
      if (Number(button.dataset.slide) === current) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    }
    back.disabled = current === 0;
    next.innerHTML = current === slides.length - 1 ? `Finish ${icon("check")}` : `Next ${icon("arrow")}`;
    if (focusTitle) title.focus({ preventScroll: true });
  }

  function start(topic = "shopping") {
    const phishing = topic === "phishing";
    slides = phishing ? window.phishingSlides : shoppingSlides;
    section.dataset.topic = topic;
    chapters.innerHTML = slides.map((slide, index) => `<button aria-label="Slide ${index + 1}: ${slide.name}" title="${slide.name}" data-slide="${index}"><span>${index + 1}</span></button>`).join("");
    section.hidden = false;
    document.title = phishing ? "Interviewfy — Phishing simulation" : "Interviewfy — Class presentation";
    render(0);
    window.scrollTo(0, 0);
  }

  function stop() {
    section.hidden = true;
    stage.replaceChildren();
  }

  function previous() {
    if (current > 0) render(current - 1);
  }

  function advance() {
    if (current === slides.length - 1) window.app.menu();
    else render(current + 1);
  }

  back.addEventListener("click", previous);
  next.addEventListener("click", advance);
  document.getElementById("presentation-replay").addEventListener("click", () => render(current, false));
  chapters.addEventListener("click", event => {
    const button = event.target.closest("[data-slide]");
    if (button) render(Number(button.dataset.slide));
  });
  document.addEventListener("keydown", event => {
    if (section.hidden || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      if (current < slides.length - 1) advance();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      previous();
    }
  });

  window.presentation = { start, stop };
})();
