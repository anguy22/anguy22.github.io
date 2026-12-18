import { chime } from "./sound.js?v=40";

const motion = matchMedia("(prefers-reduced-motion: no-preference)");
const mobile = matchMedia("(max-width: 760px)");
const ease = "cubic-bezier(.16, 1, .3, 1)";
const pad = n => String(n).padStart(2, "0");

export function initExperience() {
  const root = document.querySelector(".folio");
  const find = selector => root.querySelector(selector);
  const stage = find(".stage"), grid = find(".folio-grid");
  const intro = find(".intro"), foot = find(".index-foot");
  const row = find(".posters"), landing = find(".landing"), details = find(".details");
  const roles = [...root.querySelectorAll(".role")];
  const total = roles.length;
  const markers = find(".markers");
  const [previous, next] = root.querySelectorAll(".detail-foot > button");
  const scale = find(".scale");
  const nav = document.getElementById("nav");
  const anchor = find("#experience");
  const ruler = Array.from({ length: total * 20 + 1 }, () => scale.appendChild(document.createElement("i")));
  const label = i => roles[i].dataset.label;
  const wrap = i => (i + total) % total;
  // travel is the whole pinned run: the zoom, then one equal stretch (hold) per role.
  let active = 0, visible = 0, pinned = false, progress = 0, travel = 1, zoom = 1, hold = 1;
  let flight, origin, destination, startHeight;
  let tick = 0, focusAfter = null, steering = null;
  root.style.setProperty("--roles", total);
  let lastPaint = -1, lastTime = 0, outgoing, incoming;
  let flightIndex = -1;

  function animate(el, frames, duration, delay = 0) {
    if (motion.matches) return el.animate(frames, { duration, delay, easing: ease, fill: "backwards" });
  }

  // The articles are the source for both the artwork index and the reader.
  const cards = roles.map((role, i) => {
    const li = document.createElement("li");
    const link = document.createElement("a");
    link.href = "#experience";
    link.className = "poster";
    const name = document.createElement("span");
    name.className = "plate-name";
    name.append(label(i), foot.querySelector("svg").cloneNode(true));
    const print = document.createElement("span");
    print.className = "print";
    const img = role.querySelector("img").cloneNode();
    img.alt = "";
    img.sizes = "(max-width: 760px) 70vw, (max-width: 1644px) 18vw, 281px";
    img.loading = mobile.matches && i > 1 ? "lazy" : "eager";
    print.append(img);
    const float = document.createElement("span");
    float.className = "card-face";
    float.append(name, print);
    link.append(float);
    li.append(link);
    row.append(li);
    link.addEventListener("pointerenter", e => {
      if (e.pointerType !== "touch" && !progress) li.classList.add("lit");
    });
    link.addEventListener("pointerleave", () => li.classList.remove("lit"));
    link.addEventListener("focus", () => {
      if (link.matches(":focus-visible")) {
        li.classList.add("lit");
        wave((i + .5) / total);
      }
    });
    link.addEventListener("blur", () => li.classList.remove("lit"));
    link.addEventListener("click", e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      open(i);
    });
    const marker = document.createElement("button");
    marker.type = "button";
    marker.setAttribute("aria-label", label(i));
    marker.addEventListener("click", () => go(i));
    markers.append(marker);
    return { li, link, float, name, print, img, marker };
  });
  root.classList.add("enhanced");
  const count = find(".index-count");
  function updateCount() {
    count.textContent = mobile.matches ? `( ${pad(visible + 1)} / ${pad(total)} )` : `( 01 – ${pad(total)} )`;
  }

  function change(i, play = true, back) {
    const old = active;
    active = wrap(i);
    outgoing?.cancel();
    incoming?.cancel();
    roles[old].querySelector(".art img").getAnimations().forEach(a => a.cancel());
    roles.forEach((role, n) => {
      role.classList.remove("leaving");
      role.classList.toggle("current", n === active);
      const marker = cards[n].marker;
      if (n === active) marker.setAttribute("aria-current", "true");
      else marker.removeAttribute("aria-current");
    });
    previous.querySelector("span").textContent = label(wrap(active - 1));
    next.querySelector("span").textContent = label(wrap(active + 1));
    find(".position").textContent = `( ${pad(active + 1)} / ${pad(total)} )`;
    if (old === active || !play) return;
    if (mobile.matches) browse(active, true);
    if (!motion.matches) return;
    chime(active);
    const direction = (back ?? active === wrap(old - 1)) ? -1 : 1;
    // Keep the old print underneath until the replacement has faded in.
    const prior = roles[old];
    prior.classList.add("leaving");
    outgoing = animate(prior.querySelector(".art"), [
      { opacity: 1 }, { opacity: 0 }
    ], 340, 90);
    outgoing.onfinish = () => prior.classList.remove("leaving");
    incoming = animate(find(".current .art"), [{ opacity: 0 }, { opacity: 1 }], 300);
    animate(find(".current .art img"), [{ transform: "scale(1.045)" }, { transform: "none" }], 470);
    const text = find(".current .role-text");
    text.getAnimations().forEach(a => a.cancel());
    animate(text, [{ opacity: .15, transform: `translateY(${direction * 8}px)` },
      { opacity: 1, transform: "none" }], 280);
  }
  change(0, false);
  // Buttons, markers, keys and swipes also move the page to that role's stretch of the run,
  // so scrolling carries on from the role being read. The reader looks the same anywhere
  // along the run, so the jump is invisible.
  function go(i) {
    if (pinned && (steering || scrollY < zoom * .925)) return open(wrap(i));
    change(i);
    if (!pinned) {
      // On short screens the footer can be a full screen below the new title.
      anchor.scrollIntoView({ behavior: motion.matches ? "smooth" : "instant" });
      return;
    }
    if (scrollY > travel + 1) return;
    const top = spot(active);
    if (Math.abs(scrollY - top) > 1) scrollTo({ top, behavior: "instant" });
  }
  previous.onclick = () => go(active - 1);
  next.onclick = () => go(active + 1);
  document.addEventListener("keydown", e => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!details.contains(e.target)) {
      if (e.target !== document.body || details.inert) return;
      const box = details.getBoundingClientRect();
      if (box.top > innerHeight / 2 || box.bottom < innerHeight / 2) return;
    }
    if (e.key === "Escape") return close();
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    if (e.target.closest(".topic-list")) return;
    e.preventDefault();
    go(active + (e.key === "ArrowLeft" ? -1 : 1));
    cards[active].marker.focus({ preventScroll: true });
  });
  let touch;
  details.addEventListener("touchstart", e => { touch = e.touches[0]; }, { passive: true });
  details.addEventListener("touchend", e => {
    if (!touch || e.target.closest("button,a")) return;
    const end = e.changedTouches[0], dx = end.clientX - touch.clientX;
    if (Math.abs(dx) > 60 && Math.abs(dx) > 1.7 * Math.abs(end.clientY - touch.clientY)) go(active - Math.sign(dx));
    touch = null;
  }, { passive: true });

  // Keep each project's controls and optional art changes local to its role.
  const resetTopics = roles.map(role => {
    const topics = [...role.querySelectorAll(".topic-list button")];
    if (!topics.length) return;
    const notes = [...role.querySelectorAll(".subjects p")];
    const box = role.querySelector(".art");
    const original = box.querySelector("img");
    let selected = 0;
    notes[0].classList.add("shown");

    function select(i, play = true) {
      if (i === selected) return;
      topics[selected].setAttribute("aria-pressed", "false");
      notes[selected].classList.remove("shown");
      selected = i;
      topics[i].setAttribute("aria-pressed", "true");
      notes[i].classList.add("shown");

      const { image, alt } = topics[i].dataset;
      const img = image ? original.cloneNode() : original;
      if (image) {
        img.alt = alt;
        img.srcset = [320,640,960].map(w => `img/${image}-${w}.webp ${w}w`).join(", ");
        img.src = `img/${image}-640.webp`;
      }
      if (img !== box.firstElementChild) {
        box.replaceChildren(img);
        if (play) animate(img, [{ clipPath: "inset(100% 0 0 0)", transform: "scale(1.08)" },
          { clipPath: "inset(0 0 0 0)", transform: "none" }], 480);
      }
      if (!play) return;
      chime(active + i, true);
      animate(notes[i], [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], 360);
    }
    topics.forEach((button, i) => {
      button.onclick = () => select(i);
      button.onkeydown = e => {
        if (e.altKey || e.metaKey || e.ctrlKey || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
        e.preventDefault();
        const target = (i + (e.key === "ArrowRight" ? 1 : -1) + topics.length) % topics.length;
        topics[target].focus({ preventScroll: true });
        select(target);
      };
    });
    return () => select(0, false);
  });

  // A ripple travels across the instrument scale underneath the prints.
  let lastWave = 0;
  function wave(at) {
    if (!motion.matches) return;
    ruler.forEach((bar, i) => {
      const d = Math.abs(i / (ruler.length - 1) - at);
      if (d > .24) return;
      bar.getAnimations().forEach(a => a.cancel());
      bar.animate([{ transform: "scaleY(1)" }, { transform: `scaleY(${1 + (1 - d / .24) * 2})`, offset: .28 },
        { transform: "scaleY(1)" }], { delay: d * 700, duration: 520, easing: "ease-out" });
    });
  }
  landing.addEventListener("pointermove", e => {
    if (e.pointerType === "touch" || progress > 0 || e.timeStamp - lastWave < 95) return;
    lastWave = e.timeStamp;
    wave((e.clientX - grid.offsetLeft) / grid.clientWidth);
  });

  // On small screens the filmstrip has its own horizontal scroll and snap.
  function browse(i, instant = false) {
    visible = wrap(i);
    const left = cards[visible].li.offsetLeft - cards[0].li.offsetLeft;
    row.scrollTo({ left, behavior: instant || !motion.matches ? "instant" : "smooth" });
    updateCount();
  }
  root.querySelectorAll(".stepper button").forEach((button, i) => {
    button.onclick = () => { browse(visible + (i ? 1 : -1)); chime(visible, true); };
  });
  row.addEventListener("scroll", () => {
    if (!mobile.matches || progress) return;
    const stride = cards[1].li.offsetLeft - cards[0].li.offsetLeft;
    visible = Math.max(0, Math.min(total - 1, Math.round(row.scrollLeft / stride)));
    updateCount();
  }, { passive: true });

  // Cache both boxes on layout changes. The moving image keeps its aspect
  // ratio even when it lands in a wide, cropped mobile frame.
  function cardTop(card) {
    const drift = card.float.getBoundingClientRect().top - card.link.getBoundingClientRect().top;
    return card.li.getBoundingClientRect().top - grid.getBoundingClientRect().top + card.name.offsetHeight + drift;
  }
  function prepareFlight() {
    flight?.remove();
    flight = null;
    flightIndex = active;
    if (!pinned) return;
    const card = cards[active];
    const base = grid.getBoundingClientRect();
    const source = card.li.getBoundingClientRect();
    const art = roles[active].querySelector(".art");
    const target = art.getBoundingClientRect();
    // Match the mobile image crop throughout the transition.
    startHeight = card.print.offsetHeight;
    origin = { x: source.left - base.left, y: cardTop(card), w: source.width, radius: parseFloat(getComputedStyle(card.print).borderRadius) };
    destination = { x: target.left - base.left, y: target.top - base.top, w: target.width, h: target.height, radius: parseFloat(getComputedStyle(art).borderRadius) };
    flight = card.img.cloneNode();
    flight.className = "flying-print";
    flight.loading = "eager";
    flight.sizes = roles[active].querySelector("img").sizes;
    flight.style.width = origin.w + "px";
    flight.style.height = startHeight + "px";
    flight.hidden = true;
    grid.append(flight);
  }

  function measure() {
    root.classList.toggle("pinned", motion.matches);
    pinned = motion.matches && stage.offsetHeight + nav.offsetHeight <= innerHeight + 2;
    root.classList.toggle("pinned", pinned);
    root.style.setProperty("--lead", landing.offsetHeight + "px");
    travel = root.offsetHeight - stage.offsetHeight;
    // The zoom ends where #experience begins. The rest of the run is split evenly between the roles.
    zoom = pinned ? anchor.offsetTop : 1;
    hold = pinned ? (travel - zoom) / total : 1;
    updateCount();
    prepareFlight();
    lastPaint = -1;
    paint();
  }

  const limit = x => Math.max(0, Math.min(1, x));
  // The scroll position that shows role i: the middle of its stretch, so a nudge either way stays put.
  const spot = i => zoom + (i + .5) * hold;
  // Finish a trip started by open() or close(). After the zoom, skip straight to the chosen role.
  function arrive() {
    if (!steering || Math.abs(scrollY - steering.via) > 2) return false;
    const { top } = steering;
    steering = null;
    if (Math.abs(scrollY - top) > 1) scrollTo({ top, behavior: "instant" });
    return true;
  }
  function paint(now = performance.now()) {
    tick = 0;
    arrive();
    const y = scrollY;
    const old = progress;
    const target = pinned ? limit(y / zoom) : 0;
    // Ease the artwork only. Never move the document to finish a wheel gesture.
    const elapsed = Math.min(34, Math.max(1, now - lastTime));
    lastTime = now;
    if (lastPaint < 0 || steering || y > zoom + hold || Math.abs(target - old) < .001) {
      progress = target;
    } else {
      progress += (target - old) * (1 - Math.exp(-elapsed / 42));
      tick = requestAnimationFrame(paint);
    }
    if ((progress > 0) !== (old > 0)) row.classList.toggle("travelling", progress > 0);
    if (progress > 0 && old === 0) {
      cards.forEach(card => card.li.classList.remove("lit"));
      // A plain scroll always starts the run at the first role and works left to right.
      if (!steering) {
        if (active) change(0, false);
        if (mobile.matches && visible) browse(0, true);
      }
      // Capture the floating card at its paused height for a seamless zoom.
      if (mobile.matches || flightIndex !== active) prepareFlight();
      else origin.y = cardTop(cards[active]);
    }
    // Past the zoom, each stretch of the run belongs to the next role, with the same
    // transition as the arrows.
    if (pinned && !steering && y > 0 && (y >= zoom || old === 1)) {
      const step = Math.min(total - 1, Math.max(0, Math.floor((y - zoom) / hold)));
      const boundary = zoom + Math.max(active, step) * hold;
      if (step !== active && (Math.abs(step - active) > 1 || Math.abs(y - boundary) > 12)) {
        change(step, Math.abs(step - active) === 1 && y <= travel && progress > .92, step < active);
      }
    }
    const p = limit((progress - .035) / .89);
    if (lastPaint === p && !focusAfter) return;
    lastPaint = p;
    if (p > 0 && p < 1 && flightIndex !== active) prepareFlight();
    const t = p * p * (3 - 2 * p);
    landing.inert = pinned && p >= .35;
    details.inert = pinned && p < .35;
    root.classList.toggle("zooming", pinned && p < 1);
    const fade = limit(p * 2.4);
    intro.style.opacity = foot.style.opacity = 1 - fade;
    intro.style.transform = `translateY(${-38 * fade}px)`;
    cards.forEach(({ link }, i) => {
      const peel = limit(p * 2.5 - .075 * Math.abs(active - i));
      link.style.opacity = i === active && p > 0 ? 0 : 1 - peel;
      link.style.transform = p ? `translateY(${(i % 2 ? 85 : -85) * peel}px)` : "";
    });
    const enter = pinned ? limit((p - .32) / .58) : 1;
    details.style.opacity = enter;
    if (flight) {
      flight.hidden = !p || p >= 1;
      const scale = 1 + (destination.w / origin.w - 1) * t;
      const crop = Math.max(0, startHeight - destination.h / scale) * t;
      const cut = crop / 2;
      const x = origin.x + (destination.x - origin.x) * t;
      const y = origin.y + (destination.y - origin.y) * t - cut * scale;
      flight.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
      const radius = (origin.radius * (1 - t) + destination.radius * t) / scale;
      flight.style.clipPath = `inset(${cut}px 0 ${crop - cut}px round ${radius}px)`;
    }
    nav.style.setProperty("--spin", (t * 135) + "deg");
    if (focusAfter && (!pinned || (focusAfter === "detail" ? p === 1 : !p))) {
      const target = focusAfter === "detail" ? find(".current h2") : cards[active].link;
      target.focus({ preventScroll: true });
      focusAfter = null;
    }
  }
  function schedule() {
    if (!tick && (pinned || focusAfter)) tick = requestAnimationFrame(paint);
  }
  function open(i) {
    if (mobile.matches) browse(i, true);
    const reading = pinned && scrollY >= zoom * .925 && scrollY <= travel + 1;
    change(i, reading);
    resetTopics[i]?.();
    if (!reading) chime(i);
    focusAfter = "detail";
    if (location.hash !== "#experience") history.pushState(null, "", "#experience");
    if (!pinned) {
      anchor.scrollIntoView({ behavior: motion.matches ? "smooth" : "instant" });
      return schedule();
    }
    // From the index, zoom at the usual pace, then skip ahead to the role's own stretch.
    const top = spot(active), via = scrollY < zoom * .925 ? zoom : top;
    steering = Math.abs(scrollY - via) > 2 ? { via, top } : null;
    if (steering) scrollTo({ top: via, behavior: "smooth" });
    else if (Math.abs(scrollY - top) > 1) scrollTo({ top, behavior: "instant" });
    schedule();
  }
  function close() {
    chime(0, true);
    if (mobile.matches) browse(active, true);
    focusAfter = "index";
    if (location.hash !== "#top") history.pushState(null, "", "#top");
    if (pinned) {
      // Keep the open role while scrolling back so it returns to its own print, and start
      // the zoom from its usual place.
      steering = { via: 0, top: 0 };
      if (scrollY > zoom && scrollY <= travel + 1) scrollTo({ top: zoom, behavior: "instant" });
    }
    scrollTo({ top: 0, behavior: motion.matches ? "smooth" : "instant" });
    schedule();
  }
  find(".index-foot a").onclick = e => { e.preventDefault(); open(mobile.matches ? visible : 0); };
  find(".detail-head a").onclick = e => { e.preventDefault(); close(); };
  nav.querySelector('[href="#experience"]').onclick = e => { e.preventDefault(); open(active); };
  // Only explicit navigation owns a destination. Release it on user input.
  function interrupt() {
    if (!steering) return;
    steering = null;
    focusAfter = null;
    schedule();
  }
  addEventListener("wheel", interrupt, { passive: true });
  addEventListener("pointerdown", interrupt, { passive: true });
  addEventListener("keydown", interrupt, true);
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", measure);
  motion.addEventListener("change", measure);
  measure();
  document.fonts.ready.then(measure);
  if (location.hash === "#experience") find("#experience").scrollIntoView({ behavior: "instant" });

  if (!motion.matches || scrollY > 0 || location.hash && location.hash !== "#top") return;
  const entrance = [];
  function show(el, frames, duration, delay) {
    entrance.push(animate(el, frames, duration, delay));
  }
  const rise = [{ opacity: 0, transform: "translateY(15px)" }, { opacity: 1, transform: "none" }];
  show(intro, rise, 640, 20);
  cards.forEach(({ name, print, img }, i) => {
    const delay = 220 + 105 * i;
    show(print, [{ clipPath: "inset(100% 0 0 0)", transform: "translateY(30px)" },
      { clipPath: "inset(0 0 0 0)", transform: "none" }], 600, delay);
    show(img, [{ transform: "scale(1.2)" }, { transform: "scale(1)" }], 960, delay);
    show(name, rise, 420, delay + 360);
  });
  show(foot, [{ opacity: 0 }, { opacity: 1 }], 520, 680);
  ruler.forEach((bar, i) => show(bar, [{ transform: "scaleY(0)" }, { transform: "scaleY(2.2)", offset: .56 }, { transform: "scaleY(1)" }], 470, 680 + i * 7));
  const finish = () => { entrance.forEach(a => a.cancel()); entrance.length = 0; };
  for (const type of ["pointerdown", "focusin", "scroll"]) window.addEventListener(type, finish, { once: true });
  motion.addEventListener("change", finish, { once: true });
}
