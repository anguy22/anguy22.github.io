import { openIntro, finishOpening, showing } from "./opening.js?v=49";
import { chime } from "./sound.js?v=47";
import { drawRole } from "./illustrations.js?v=47";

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

  let choice = 0, active, visible = false;
  let frame, last = 0, time = 0;
  let pointerX = 0, pointerY = 0, viewX = 0, viewY = 0;

  function reflection() {
    // Match the six-second loop's projected beam contact, including the wafer tilt.
    const video = plates[0].querySelector(".rolling");
    const phase = (video?.currentTime || 0) * Math.PI / 3;
    const u = Math.sin(phase), v = Math.cos(phase);
    const roll = .265 + .048 * u;
    const scale = glints.width * (.434 + .009 * v);
    const x = -.09 + .235 * u;
    const z = .065 * v * Math.sin(.425 + .043 * v);
    const sx = 525 + scale * (x * Math.cos(roll) + z * Math.sin(roll));
    const sy = 544.5 - scale * (x * Math.sin(roll) - z * Math.cos(roll));
    viewX += (pointerX - viewX) * .09;
    viewY += (pointerY - viewY) * .09;
    const dx = 608 + viewX * 140 - sx;
    const dy = 450 + viewY * 90 - sy;
    const intensity = .12 + .88 * Math.exp(-Math.pow((phase - 2.7 - viewX) * 2.2, 2));

    function glow(cx, cy, width, height, color) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(width, height);
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, "transparent");
      ctx.fillStyle = gradient;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = intensity;
    ctx.globalCompositeOperation = "lighter";
    glow(sx, sy, 285, 4, "#fff5dc");
    glow(sx, sy, 265, 21, "#acbfff99");
    glow(sx, sy, 180, 180, "#d0c7ffaf");
    // Internal reflections sit along the line from the light to the viewer.
    glow(sx + dx * 1.5, sy + dy * 1.5, 17, 17, "#ffe6ab93");
    glow(sx + dx * 2.2, sy + dy * 2.2, 42, 42, "#97c7ff85");
    glow(sx + dx * 3.1, sy + dy * 3.1, 98, 98, "#ac88ff69");
    ctx.restore();
  }

  function animate(ms) {
    frame = requestAnimationFrame(animate);
    if (ms - last < 32) return;
    time += Math.min(50, ms - last) / 1000;
    last = ms;
    if (typeof active === "string") drawRole(drawing, active, time);
    if (!ctx) return;
    ctx.clearRect(0, 0, 1050, 900);
    if (active === 0) reflection();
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
    const slot = skills.getBoundingClientRect();
    const atSkills = slot.top < innerHeight && slot.bottom > 0;
    const host = atSkills ? skills : !narrow.matches ? rig : reading ? job.querySelector(".role-art") : home;
    const next = atSkills ? 2 : reading ? job.dataset.art : choice;
    rig.classList.toggle("reading", index >= 0);
    // Move the centered machine into the right column as Experience arrives.
    if (!narrow.matches) {
      const progress = motion.matches ? Number(index >= 0) : Math.min(1, Math.max(0, scrollY / center));
      rig.style.setProperty("--shift", progress);
    }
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
    pointerX = e.clientX / innerWidth - .5;
    pointerY = e.clientY / innerHeight - .5;
    track.style.setProperty("--px", pointerX * 20 + "px");
    track.style.setProperty("--py", pointerY * 15 + "px");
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
          const navHeight = $("#nav").offsetHeight;
          if (narrow.matches || y < navHeight || y > innerHeight * .48) {
            summary.scrollIntoView({ block: "start", behavior: "instant" });
          }
          // Collapsing a longer entry can pull the sticky illustration above the viewport.
          if (!narrow.matches) {
            const gap = innerHeight - $("#experience").getBoundingClientRect().bottom;
            if (gap > 0) window.scrollBy({ top: -gap, behavior: "instant" });
          }
        }
        locate(true);
      });
    };
    job.ontoggle = schedule;
  });

  $("#opening").addEventListener("openingchange", () => locate(true));
  document.addEventListener("visibilitychange", () => locate(true));
  $("#replay").onclick = $("#encore").onclick = () => {
    window.scrollTo({ top: 0, behavior: "instant" });
    $("#replay").focus({ preventScroll: true });
    openIntro();
    select(0);
  };
  motion.addEventListener("change", () => {
    if (motion.matches) {
      finishOpening();
      track.style.removeProperty("--px");
      track.style.removeProperty("--py");
    }
    locate(true);
  });
  locate(true);
}
