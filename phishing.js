(() => {
  "use strict";

  const { icon } = window.scene.parts;
  // Both addresses are reserved examples. All messages and login displays are illustrations.
  const official = "bluefinch.example";
  const imitation = "account-check.example";

  function message() {
    return `<div class="ph-message">
      <div class="ph-message-top"><span class="ph-envelope" aria-hidden="true">✉</span><div><b>Blue Finch Bank</b><small>alerts@${imitation}</small></div><span class="ph-time">Now</span></div>
      <div class="ph-message-body"><strong>Account warning</strong><p>We noticed a problem with your account. Verify your account now to keep it open.</p>
        <div class="ph-message-link">Verify account ${icon("arrow")}</div><small>https://${imitation}</small>
      </div>
      <div class="ph-example">Fictional bank · Example message</div>
    </div>`;
  }

  function loginPage(letter, domain) {
    return `<div class="ph-site" data-site="${letter}">
      <div class="ph-site-label">Website ${letter}<span class="ph-verdict"></span></div>
      <div class="p-browser">
        <div class="p-browser-bar"><i></i><i></i><i></i><span>Blue Finch Bank</span></div>
        <div class="ph-address">${icon("lock")}<span>https://<b>${domain}</b></span></div>
        <div class="ph-login" aria-hidden="true">
          <div class="ph-bank"><span>BF</span><b>Blue Finch Bank</b></div>
          <strong>Sign in</strong>
          <div class="ph-fake-field">Email address</div><div class="ph-fake-field">Password</div>
          <div class="ph-fake-submit">Sign in</div>
        </div>
      </div>
      <button class="player-button ph-choose" data-choice="${letter}" aria-pressed="false">Choose ${letter}</button>
    </div>`;
  }

  function quiz(stage, responses, correct) {
    const feedback = stage.querySelector(".ph-feedback");
    const buttons = [...stage.querySelectorAll("[data-choice]")];
    for (const button of buttons) {
      button.addEventListener("click", () => {
        const answer = button.dataset.choice;
        for (const option of buttons) {
          option.setAttribute("aria-pressed", String(option === button));
          option.dataset.result = option === button ? (answer === correct ? "correct" : "wrong") : "";
        }
        feedback.dataset.result = answer === correct ? "correct" : "wrong";
        feedback.textContent = responses[answer];
      });
    }
  }

  const slides = [
    {
      name: "The message",
      title: "How do hackers steal passwords?",
      visual: () => `<div class="ph-intro">${message()}<div class="ph-question"><span>?</span><b>Would you click?</b></div></div>`,
      caption: "Imagine you receive a message from your bank. It says there is a problem with your account. Would you trust it?"
    },
    {
      name: "Warning signs",
      title: "What is phishing?",
      visual: () => `<div class="ph-clues">${message()}<div class="ph-clue-panel">
        <button class="primary ph-action" id="ph-reveal" aria-expanded="false" aria-controls="ph-clue-list">Reveal warning signs ${icon("find")}</button>
        <ul id="ph-clue-list" class="ph-clue-list" hidden>
          <li><b>Unexpected sender</b><span>The address is different from the bank's.</span></li>
          <li><b>Urgent language</b><span>The message puts pressure on you.</span></li>
          <li><b>Suspicious link</b><span>The link goes to an unfamiliar address.</span></li>
        </ul></div></div>`,
      activate: stage => {
        const button = stage.querySelector("#ph-reveal");
        const list = stage.querySelector("#ph-clue-list");
        button.addEventListener("click", () => {
          list.hidden = !list.hidden;
          button.setAttribute("aria-expanded", String(!list.hidden));
          button.innerHTML = `${list.hidden ? "Reveal" : "Hide"} warning signs ${icon("find")}`;
          stage.querySelector(".ph-message").classList.toggle("ph-marked", !list.hidden);
        });
      },
      caption: "Phishing is when someone pretends to be a person or company you trust, to trick you into sharing private information."
    },
    {
      name: "Spot the fake",
      title: "Which website is the real one?",
      visual: () => `<div class="ph-compare"><p class="ph-known">The bank's official address is <strong>${official}</strong>.</p>
        <div class="ph-sites" role="group" aria-label="Choose the real website">${loginPage("A", imitation)}${loginPage("B", official)}</div>
        <p class="ph-feedback" role="status">Look at both website addresses before choosing.</p></div>`,
      activate: stage => {
        quiz(stage, {
          A: "Website A is fake. Its address is different, even though it also uses HTTPS. Website B has the official address.",
          B: "Correct! Website B has the official address. Website A looks similar, but it belongs to a different website."
        }, "B");
        stage.querySelectorAll(".ph-choose").forEach(button => button.addEventListener("click", () => {
          for (const site of stage.querySelectorAll(".ph-site")) {
            const real = site.dataset.site === "B";
            site.dataset.verdict = real ? "real" : "fake";
            site.querySelector(".ph-verdict").textContent = real ? "Official" : "Fake";
          }
        }));
      },
      caption: "The two pages look the same, and both use HTTPS. Can you spot the difference?"
    },
    {
      name: "The stolen password",
      title: "What happens on the fake website?",
      visual: () => `<div class="ph-demo">
        <div class="ph-demo-path"><div class="ph-demo-device"><div class="p-browser"><div class="p-browser-bar"><i></i><i></i><i></i><span>Fake login</span></div><div class="ph-demo-data"><small>Demo password</small><code>•••••••••</code></div></div><b>Your device</b></div>
          <div class="ph-demo-route"><span>Internet</span><div class="ph-demo-wire">${icon("arrow")}<span class="ph-demo-packet" aria-hidden="true">${icon("key")}</span></div></div>
          <div class="ph-demo-device"><div class="ph-attacker"><span aria-hidden="true">${icon("find")}</span><b>Fake website</b><div class="ph-stolen" hidden><small>Demo password exposed</small><code>DEMO-ONLY</code></div><div class="ph-waiting">Waiting for data</div></div><b>Scammer</b></div></div>
        <button class="primary ph-action" id="ph-run">Show what happens ${icon("play")}</button>
        <p class="ph-demo-status" role="status">Simulated password only.</p></div>`,
      activate: stage => {
        const demo = stage.querySelector(".ph-demo");
        const button = stage.querySelector("#ph-run");
        button.addEventListener("click", () => {
          demo.classList.add("ph-running");
          stage.querySelector(".ph-waiting").hidden = true;
          stage.querySelector(".ph-stolen").hidden = false;
          stage.querySelector(".ph-demo-status").textContent = "The scammer can see the password and may try to enter the real account.";
          button.disabled = true;
        });
      },
      caption: "If you give your password to a fake website, the scammer gets it and may try to access your real account."
    },
    {
      name: "Your decision",
      title: "What would you do?",
      visual: () => `<div class="ph-decision">
        <p class="ph-decision-question">You receive an unexpected message asking you to sign in to your bank.</p>
        <div class="ph-decisions" role="group" aria-label="Choose a response">
          <button class="ph-choice" data-choice="link" aria-pressed="false">${icon("arrow")}<b>Open the link in the message</b></button>
          <button class="ph-choice" data-choice="app" aria-pressed="false">${icon("lock")}<b>Open your usual bank app</b></button>
        </div><p class="ph-feedback" role="status">Which choice is safer?</p></div>`,
      activate: stage => quiz(stage, {
        link: "The link might lead to a fake website. Open your usual bank app to check your account instead.",
        app: "Good choice! You can check your account directly using an app or website you already trust."
      }, "app"),
      caption: "Take your time. You can check if the message is real by opening the official app or website yourself."
    },
    {
      name: "Stay safe",
      title: "Think before you click.",
      visual: () => `<div class="p-takeaway ph-takeaway"><div>${icon("find")}<b>Check the address</b><span>Make sure it matches the website you trust.</span></div>
        <div>${icon("arrow")}<b>Open the official app</b><span>Avoid links in unexpected messages.</span></div>
        <div>${icon("lock")}<b>Two-step login</b><span>Add another layer of security to your account.</span></div></div>`,
      caption: "Phishing can happen to anyone. Stop, check the message, and protect your password. Thank you!"
    }
  ];

  window.phishingSlides = slides;
})();
