// Six notes for the site controls. The second voice trails the first like
// the ring of a struck glass. Create the context on the first interaction.
const notes = [293.66, 369.99, 440, 493.88, 554.37, 587.33];
let context, master;
const toggle = document.querySelector(".sound");
const Audio = window.AudioContext || window.webkitAudioContext;

function setEnabled(on) {
  toggle.setAttribute("aria-pressed", String(on));
  toggle.querySelector(".sound-label").textContent = on ? "Sound on" : "Sound off";
  if (master) master.gain.setTargetAtTime(on ? .24 : 0, context.currentTime, .012);
}

toggle.addEventListener("click", () => {
  const enable = toggle.getAttribute("aria-pressed") !== "true";
  setEnabled(enable);
  if (enable) chime(3);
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

export async function chime(index, short = false) {
  if (!Audio || toggle.getAttribute("aria-pressed") !== "true") return;
  try {
    if (!context) {
      context = new Audio();
      master = context.createGain();
      master.gain.value = .24;
      master.connect(context.destination);
    }
    if (context.state === "suspended") await context.resume();
  } catch {
    return;
  }
  if (toggle.getAttribute("aria-pressed") !== "true") return;
  const now = context.currentTime;
  const f = notes[index % notes.length];
  voice(f, now, short ? .21 : .32, short ? .32 : .91);
  voice(f * 2.004, now, .08, .32);
  if (!short) {
    voice(146.83, now, .23, 1.2);
    voice(f * 1.5, now + .085, .16, .74);
  }
}
