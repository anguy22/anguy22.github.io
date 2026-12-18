// Six notes, one per illustration. The second voice trails the first like
// the ring of a struck glass. Only an explicit click enables audio.
const notes = [293.66, 369.99, 440, 493.88, 554.37, 587.33];
let context, master;
const toggle = document.querySelector(".sound");
const Audio = window.AudioContext || window.webkitAudioContext;
toggle.hidden = !Audio;

function setEnabled(on) {
  toggle.setAttribute("aria-pressed", String(on));
  toggle.querySelector(".sound-label").textContent = on ? "Sound on" : "Sound off";
  if (master) master.gain.setTargetAtTime(on ? .24 : 0, context.currentTime, .012);
}

toggle.addEventListener("click", async () => {
  try {
    if (!context) {
      context = new Audio();
      master = context.createGain();
      master.gain.value = 0;
      master.connect(context.destination);
    }
    const enable = toggle.getAttribute("aria-pressed") !== "true";
    setEnabled(enable);
    if (enable) {
      await context.resume();
      chime(0);
    }
  } catch {
    setEnabled(false);
    toggle.hidden = true;
  }
});

function voice(hz, start, volume, decay) {
  const source = context.createOscillator();
  const envelope = context.createGain();
  source.frequency.value = hz;
  envelope.gain.setValueAtTime(0, start);
  envelope.gain.linearRampToValueAtTime(volume, start + .012);
  envelope.gain.exponentialRampToValueAtTime(.0001, start + decay);
  source.connect(envelope).connect(master);
  source.start(start);
  source.stop(start + decay + .02);
}

// A cartoon knock for a GPA drop: a falling tone. The rising version is the comeback.
export function bonk(up = false) {
  if (!context || toggle.getAttribute("aria-pressed") !== "true") return;
  const now = context.currentTime;
  const source = context.createOscillator();
  const envelope = context.createGain();
  source.type = up ? "sine" : "triangle";
  source.frequency.setValueAtTime(up ? 520 : 340, now);
  source.frequency.exponentialRampToValueAtTime(up ? 1040 : 86, now + (up ? .16 : .22));
  envelope.gain.setValueAtTime(0, now);
  envelope.gain.linearRampToValueAtTime(up ? .2 : .38, now + .008);
  envelope.gain.exponentialRampToValueAtTime(.0001, now + (up ? .3 : .28));
  source.connect(envelope).connect(master);
  source.start(now);
  source.stop(now + .34);
}

export function chime(index, short = false) {
  if (!context || toggle.getAttribute("aria-pressed") !== "true") return;
  const now = context.currentTime;
  const f = notes[index % notes.length];
  voice(f, now, short ? .21 : .32, short ? .32 : .91);
  voice(f * 2.004, now, .08, .32);
  if (!short) {
    voice(146.83, now, .23, 1.2);
    voice(f * 1.5, now + .085, .16, .74);
  }
}
