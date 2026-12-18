import { chime } from "./sound.js?v=44";
import { drawRole } from "./illustrations.js?v=44";

const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const narrow = matchMedia("(max-width:800px)");
const clip = name => "img/etude/" + name + (narrow.matches ? "-small" : "") + ".mp4";

export function initExperience(motion) {
  const rig = $(".rig");
  const track = $(".track");
  const home = $("#top .mobile-plate");
  const skills = $("#skills .mobile-plate");
  const drawing = $("#drawing");
  const plates = all("[data-film]");
  const buttons = all(".selector button");
  const links = all("#nav-links a");
  const sections = links.map(link => $(link.hash));
  const glints = $("#glints");
  const ctx = glints.getContext("2d");
  glints.width = 1050;
  glints.height = 900;

  let choice = 0, active, visible = false, showing = false;
  let frame, last = 0, time = 0;
  function animate(ms) {
    frame = requestAnimationFrame(animate);
    if (ms - last < 32) return;
    time += Math.min(50, ms - last) / 1000;
    last = ms;
    if (typeof active === "string") drawRole(drawing, active, time);
    if (!ctx) return;
    ctx.clearRect(0, 0, 1050, 900);
    for (let j = 1; j < 156; j++) {
      const a = j * 3.521 + time * .036 * (1 + j % 4);
      const r = 306 + 107 * Math.sin(j * 7.306);
      const x = 525 + r * Math.cos(a) * 1.17;
      const y = 450 + r * Math.sin(a) * .92;
      const alpha = Math.pow(.5 + .5 * Math.sin(a * 7 + j), 2) * .64;
      ctx.fillStyle = "rgba(212,218,255," + alpha + ")";
      ctx.beginPath();
      ctx.arc(x,y,.5 + j % 4 * .32,0,2*Math.PI);
      ctx.fill();
    }
  }

  // Leave each poster in place until its first frame has actually played.
  function playLoop(plate) {
    let video = plate.querySelector("video");
    if (!video) {
      video = document.createElement("video");
      video.muted = video.loop = video.playsInline = true;
      video.onplaying = () => video.classList.add("rolling");
      video.onerror = () => video.classList.remove("rolling");
      video.src = clip(plate.dataset.film);
      plate.append(video);
    }
    if (video.paused && !video.error) video.play().catch(() => video.classList.remove("rolling"));
  }
  function sync() {
    const play = visible && !motion.matches && !document.hidden && !showing;
    track.querySelector(".measure").style.animationPlayState = play ? "running" : "paused";
    for (const plate of plates) {
      const current = plates[active] === plate;
      plate.classList.toggle("current", current);
      if (current && !plate.querySelector("img")) {
        const poster = new Image();
        poster.alt = "";
        poster.src = "img/etude/" + plate.dataset.film + ".webp";
        plate.prepend(poster);
      }
      if (current && play) playLoop(plate);
      else plate.querySelector("video")?.pause();
    }
    const illustrated = typeof active === "string";
    drawing.classList.toggle("current", illustrated);
    if (illustrated) drawRole(drawing, active, motion.matches ? 1.25 : time);
    cancelAnimationFrame(frame);
    if (play) frame = requestAnimationFrame(animate);
    else ctx?.clearRect(0, 0, 1050, 900);
  }

  // One moving surface. On phones it sits inside the expanded job.
  function locate(force = false) {
    document.documentElement.classList.toggle("scrolled", scrollY > Math.min(100, innerHeight * .09));
    const center = innerHeight * .52;
    let index = sections.findLastIndex(section => section.getBoundingClientRect().top < center);
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) index = sections.length - 1;
    links.forEach((link,i) => {
      if (index === i) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });

    const job = $(".entries details[open]");
    const reading = index >= 0 && job;
    const chart = skills.getBoundingClientRect();
    const atSkills = chart.top < innerHeight && chart.bottom > 0;
    const host = atSkills ? skills : !narrow.matches ? rig : reading ? job.querySelector(".role-art") : home;
    const next = atSkills ? 2 : reading ? job.dataset.art : choice;
    rig.classList.toggle("reading", index >= 0);
    if (track.parentElement !== host) {
      host.append(track);
      force = true;
    }
    const bounds = track.getBoundingClientRect();
    const seen = bounds.top < innerHeight && bounds.bottom > 0;
    if (force || next !== active || visible !== seen) {
      if (seen && !motion.matches && next !== active && typeof next === "string" && typeof active === "string") {
        drawing.animate([{ opacity: 0, transform: "scale(.94)" }, { opacity: 1, transform: "none" }],
          { duration: 420, easing: "cubic-bezier(.2,.82,.24,1)" });
      }
      active = next;
      visible = seen;
      sync();
    }
  }
  let scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; locate(); });
  }
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("pageshow", schedule);
  document.fonts.ready.then(schedule);
  window.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" || motion.matches || narrow.matches || !visible) return;
    track.style.setProperty("--px", (e.clientX / innerWidth - .5) * 20 + "px");
    track.style.setProperty("--py", (e.clientY / innerHeight - .5) * 15 + "px");
  }, { passive: true });

  function select(i) {
    choice = i;
    buttons.forEach((button,j) => button.setAttribute("aria-pressed", i === j));
    locate();
  }
  buttons.forEach((button,i) => {
    button.onclick = () => { select(i); chime([3,1,5][i]); };
  });
  const jobs = all(".entries details");
  jobs.forEach((job,i) => {
    const summary = job.querySelector("summary");
    summary.onclick = () => {
      chime(i, true);
      requestAnimationFrame(() => {
        if (job.open) {
          for (const other of jobs) if (other !== job) other.open = false;
          const y = summary.getBoundingClientRect().top;
          if (narrow.matches || y < $("#nav").offsetHeight || y > innerHeight * .48) {
            summary.scrollIntoView({ block: "start", behavior: "instant" });
          }
        }
        locate(true);
      });
    };
    job.ontoggle = schedule;
  });

  const cover = $("#opening");
  const take = $("#take");
  let deadline, hardStop, fade;
  function finish(fast = true) {
    if (!showing) return;
    showing = false;
    clearTimeout(deadline);
    clearTimeout(hardStop);
    take.pause();
    document.body.classList.remove("playing");
    cover.classList.remove("sliding");
    if (fast || motion.matches) cover.hidden = true;
    else {
      cover.classList.add("out");
      fade = setTimeout(() => { cover.hidden = true; }, 560);
    }
    locate(true);
  }
  function openFilm(replay) {
    try { sessionStorage.setItem("etude.seen", "1"); } catch { /* storage unavailable */ }
    showing = true;
    clearTimeout(fade);
    cover.classList.remove("out", "sliding");
    cover.hidden = false;
    document.body.classList.add("playing");
    take.muted = !replay || $("#audio").getAttribute("aria-pressed") !== "true";
    take.volume = .75;
    locate(true);
    take.poster = "img/etude/prelude.webp";
    if (take.error || take.getAttribute("src") !== clip("prelude")) take.src = clip("prelude");
    take.currentTime = 0;
    deadline = setTimeout(finish, replay ? 2600 : 1050);
    hardStop = setTimeout(finish, replay ? 5450 : 3800);
    take.play().catch(() => finish());
  }
  take.onplaying = () => clearTimeout(deadline);
  take.ontimeupdate = () => { if (take.currentTime > 1.4) cover.classList.add("sliding"); };
  take.onended = () => finish(false);
  take.onerror = () => finish();
  $("#bypass").onclick = () => finish();
  $("#replay").onclick = $("#encore").onclick = () => {
    window.scrollTo({ top: 0, behavior: "instant" });
    $("#replay").focus({ preventScroll: true });
    choice = 0;
    openFilm(true);
    select(0);
  };
  for (const event of ["wheel","touchmove","hashchange","keydown","pagehide"]) {
    window.addEventListener(event, () => finish(), { passive: true });
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) finish();
    locate(true);
  });
  motion.addEventListener("change", () => {
    if (motion.matches) {
      finish();
      track.style.removeProperty("--px");
      track.style.removeProperty("--py");
    }
    sync();
  });
  let seen = false;
  try { seen = !!sessionStorage.getItem("etude.seen"); } catch { /* no session storage */ }
  if (!seen && !motion.matches && !location.hash && !scrollY && !document.hidden) openFilm(false);
  else locate(true);
}
