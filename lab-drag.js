(() => {
  "use strict";
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const part = '[data-part], [data-slot^="r"][data-filled="true"]';
  const targets = "[data-slot], [data-bench]";
  const key = el => el?.dataset.part || el?.dataset.slot || "";
  const destination = el => el?.dataset.slot || (el?.hasAttribute("data-bench") ? "bench" : "");

  function bind(root, { inspect, commit, feedback, t }) {
    const events = new AbortController();
    const animations = new Set();
    let hold, suppress;
    const ignored = new Set();

    function animate(node, frames, duration, remove = false) {
      if (!node) return;
      if (motion.matches) {
        if (remove) node.remove();
        return;
      }
      const effect = node.animate(frames, { duration, easing: "ease-out" });
      animations.add(effect);
      effect.onfinish = effect.oncancel = () => {
        animations.delete(effect);
        if (remove) node.remove();
      };
    }

    function copy(origin) {
      const rect = origin.getBoundingClientRect();
      const ghost = origin.cloneNode(true);
      const svg = origin.querySelector(".lab-piece");
      if (svg) {
        const { width, height } = getComputedStyle(svg);
        Object.assign(ghost.querySelector(".lab-piece").style, { width, height });
      }
      ghost.removeAttribute("id");
      ghost.removeAttribute("data-slot");
      ghost.removeAttribute("data-part");
      ghost.querySelectorAll("[id]").forEach(el => el.removeAttribute("id"));
      ghost.classList.add("lab-ghost");
      ghost.inert = true;
      ghost.setAttribute("aria-hidden", "true");
      Object.assign(ghost.style, {
        position: "fixed", pointerEvents: "none", zIndex: "9999", margin: "0",
        width: rect.width + "px", height: rect.height + "px",
        left: rect.left + "px", top: rect.top + "px", transition: "none"
      });
      root.append(ghost);
      return ghost;
    }

    function travel(ghost, to) {
      if (!ghost) return;
      if (!to?.isConnected) return ghost.remove();
      const a = ghost.getBoundingClientRect(), b = to.getBoundingClientRect();
      const x = b.left - a.left + (b.width - a.width) / 2;
      const y = b.top - a.top + (b.height - a.height) / 2;
      animate(ghost, [{ translate: "0 0" }, { translate: x+"px "+y+"px", scale: ".78", opacity: 0 }], 210, true);
    }

    function pulse(slot, metric) {
      animate(slot, [{ scale: ".93" }, { scale: "1.04" }, { scale: "1" }], 260);
      if (!metric || motion.matches) return;
      const a = slot.getBoundingClientRect(), b = metric.getBoundingClientRect();
      const dot = document.createElement("i");
      dot.setAttribute("aria-hidden", "true");
      Object.assign(dot.style, {
        position: "fixed", zIndex: "9998", pointerEvents: "none",
        width: "8px", height: "8px", borderRadius: "50%", background: "#ffca70",
        boxShadow: "0 0 12px #ffbd55", left: a.left+a.width/2-4+"px", top: a.top+a.height/2-4+"px"
      });
      root.append(dot);
      animate(dot, [{ translate: "0 0" }, {
        translate: (b.left-a.left+(b.width-a.width)/2)+"px "+(b.top-a.top+(b.height-a.height)/2)+"px"
      }], 400, true);
      animate(metric, [{filter:"none"}, {filter:"brightness(1.8)"}, {filter:"none"}], 720);
    }

    function clearPreview() {
      hold?.over?.classList.remove("lab-over", "lab-invalid");
      hold?.silhouette?.remove();
      if (hold?.installed) hold.installed.style.removeProperty("display");
    }

    function clear() {
      clearPreview();
      const previous = hold;
      if (previous?.scrollFrame) cancelAnimationFrame(previous.scrollFrame);
      hold = null;
      previous?.ghost?.classList.remove("lab-dragging");
      if (previous?.id != null && previous.origin.hasPointerCapture(previous.id)) {
        suppress = previous.id;
        previous.origin.releasePointerCapture(previous.id);
      }
      root.querySelectorAll(".lab-held,.lab-compatible,.lab-over,.lab-invalid").forEach(el =>
        el.classList.remove("lab-held","lab-compatible","lab-over","lab-invalid"));
      return previous;
    }

    function cancel() {
      clear()?.ghost?.remove();
      for (const animation of animations) animation.cancel();
      root.querySelectorAll(".lab-ghost").forEach(el => el.remove());
    }

    function abort(restore) {
      if (!hold) return;
      const { origin, ghost } = clear();
      travel(ghost, origin);
      feedback(t("Operação cancelada.", "Action canceled."));
      if (restore) origin.focus();
    }

    function begin(origin, pointer) {
      const source = key(origin);
      hold = { origin, source, id: pointer?.pointerId, x: pointer?.clientX, y: pointer?.clientY };
      if (pointer) {
        hold.ghost = copy(origin);
        hold.ghost.classList.add("lab-dragging");
      }
      origin.classList.add("lab-held");
      for (const el of root.querySelectorAll(targets)) {
        el.classList.toggle("lab-compatible", inspect(source, destination(el)).ok);
      }
    }

    function preview(el) {
      if (el === hold.over) return;
      clearPreview();
      hold.over = el;
      if (hold.ghost) hold.ghost.style.opacity = el?.dataset.slot === "video" ? ".32" : el?.dataset.slot ? ".56" : ".95";
      if (!el) return feedback("");
      const result = inspect(hold.source, destination(el));
      el.classList.add(result.ok ? "lab-over" : "lab-invalid");
      const piece = hold.origin.querySelector(el.dataset.slot === "video" ? "svg" : ".lab-piece");
      if (result.ok && el.dataset.slot && piece) {
        const silhouette = piece.cloneNode(true);
        silhouette.classList.add("lab-silhouette");
        Object.assign(silhouette.style, { opacity: ".68", pointerEvents: "none", minWidth: "0" });
        hold.installed = el.querySelector(".lab-piece");
        if (hold.installed) hold.installed.style.display = "none";
        el.insertBefore(silhouette, el.querySelector("strong"));
        hold.silhouette = silhouette;
      }
      feedback(result.text, destination(el) === "video");
    }

    function select(origin) {
      begin(origin);
      const fallback = hold.source.startsWith("video") ? '[data-slot="video"]' :
        hold.source.startsWith("cpu") ? '[data-slot="cpu"]' :
        hold.source.startsWith("ram") ? '[data-slot="r0"]' : "[data-bench]";
      const target = root.querySelector('.lab-compatible[data-filled="false"]') ||
        root.querySelector(".lab-compatible") || root.querySelector(fallback);
      preview(target);
      target.focus();
    }

    function drop(el) {
      const { origin, source, ghost } = clear();
      const target = destination(el);
      const result = target && inspect(source, target);
      if (!result || !result.ok) {
        travel(ghost, origin);
        feedback(result ? result.text : t("Solte no encaixe indicado.", "Drop on the indicated slot."));
        origin.focus({ preventScroll: true });
        return;
      }
      const cpu = target === "cpu";
      const removing = target === "bench";
      const replacing = cpu || el.dataset.filled === "true";
      const slot = removing ? origin : el;
      const retiring = replacing && !motion.matches ? copy(slot) : null;
      const home = (replacing || removing) &&
        root.querySelector('[data-part="'+(cpu?"cpu":"ram")+slot.dataset.value+'"]');
      commit(source, target);
      travel(retiring, home || root.querySelector("[data-bench]"));
      travel(ghost || (target === "video" ? copy(origin) : null), removing && home ? home : el);
      pulse(slot, root.querySelector(target === "video" ? "#lab-cards" : cpu ? "#lab-cpu" : "#lab-ram"));
      slot.focus({ preventScroll: true });
    }

    function on(node, type, handler) {
      node.addEventListener(type, handler, { signal: events.signal });
    }
    function hit(e) {
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest(targets);
      return root.contains(el) ? el : null;
    }
    // Reach sockets beyond a short viewport while the finger owns pointer capture.
    function scrollEdge(gesture) {
      if (gesture !== hold) return;
      gesture.scrollFrame = null;
      const y = gesture.pointer.clientY;
      const step = y < 32 ? -6 : y > innerHeight - 32 ? 6 : 0;
      if (!step) return;
      const before = scrollY;
      window.scrollBy({ top: step, behavior: "instant" });
      if (scrollY === before) return;
      preview(hit(gesture.pointer));
      gesture.scrollFrame = requestAnimationFrame(() => scrollEdge(gesture));
    }
    on(root, "pointerdown", e => {
      if (!e.isPrimary || e.button !== 0 || hold?.id != null) {
        ignored.add(e.pointerId);
        return;
      }
      ignored.delete(e.pointerId);
      suppress = null;
      const origin = e.target.closest(part);
      if (!origin || (hold && !origin.dataset.part)) return;
      // Keep compatibility mouse events from moving focus off the suggested socket.
      if (e.pointerType === "touch") e.preventDefault();
      clear();
      origin.setPointerCapture(e.pointerId);
      begin(origin, e);
    });
    // An installed module becomes an empty socket on release. Keep the browser
    // from treating the completed drag as a fling when its touch-action changes.
    root.addEventListener("touchmove", e => {
      if (hold?.id != null && e.cancelable) e.preventDefault();
    }, { passive: false, signal: events.signal });
    on(root, "pointermove", e => {
      if (e.pointerId !== hold?.id) return;
      const dx = e.clientX-hold.x, dy = e.clientY-hold.y;
      if (!hold.moved && Math.hypot(dx,dy) < 5) return;
      hold.moved = true;
      hold.ghost.style.transform = "translate("+dx+"px,"+dy+"px)";
      preview(hit(e));
      hold.pointer = e;
      if (!hold.scrollFrame) scrollEdge(hold);
    });
    on(root, "pointerup", e => {
      if (e.pointerId !== hold?.id) return;
      suppress = e.pointerId;
      if (!hold.moved && Math.hypot(e.clientX-hold.x,e.clientY-hold.y) < 5) {
        const { origin, ghost } = clear();
        ghost.remove();
        select(origin);
      } else drop(hit(e));
    });
    for (const event of ["pointercancel", "lostpointercapture"]) {
      on(root, event, e => { if (hold?.id === e.pointerId) abort(false); });
    }
    on(root, "focusin", e => {
      if (hold && hold.id == null) preview(e.target.closest(targets));
    });
    on(root, "click", e => {
      if (hold?.id != null || ignored.has(e.pointerId) ||
          (suppress != null && e.detail && (e.pointerId == null || e.pointerId === suppress))) return;
      const origin = e.target.closest(part);
      const el = e.target.closest(targets);
      if (hold && el && !origin?.dataset.part) drop(el);
      else if (origin) {
        clear();
        select(origin);
      }
    });
    on(document, "keydown", e => {
      if (!hold) return;
      if (e.key === "Escape") {
        e.preventDefault();
        abort(true);
      } else if (hold.id == null && hold.source.startsWith("ram") &&
        ["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)) {
        const banks=[...root.querySelectorAll('[data-slot^="r"]')];
        const index=banks.indexOf(e.target);
        if(index===-1) return;
        e.preventDefault();
        const direction=["ArrowLeft","ArrowUp"].includes(e.key)?-1:1;
        banks[(index+direction+banks.length)%banks.length].focus();
      } else if (hold.id == null && e.target.matches("[data-bench]") && ["Enter"," "].includes(e.key)) {
        e.preventDefault();
        drop(e.target);
      }
    });
    on(window, "blur", () => abort(false));
    return { cancel, destroy() { events.abort(); cancel(); } };
  }

  window.labDrag = { bind };
})();
