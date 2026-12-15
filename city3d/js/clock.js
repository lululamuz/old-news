// A small clock at the side of the city. It does not keep real time: it follows the story's time of day
// (TimeOfDay.name) and winds forward to that hour whenever the light changes. Hours per preset come from
// config.times[name].clock ("HH:MM"), with the defaults below.
const DEFAULTS = { morning: "08:10", lateMorning: "10:40", day: "13:20", afternoon: "16:10", evening: "18:40", night: "22:50" };
const LABEL = { morning: "Morning", lateMorning: "Morning", day: "Daytime", afternoon: "Afternoon", evening: "Evening", night: "Night" };
const FACE = { morning: "#f4e6d4", lateMorning: "#f8f0e4", day: "#fbfaf6", afternoon: "#f6e3c2", evening: "#f0c98f", night: "#232a3d" };

const toMin = (s) => { const [h, m] = String(s).split(":").map(Number); return h * 60 + (m || 0); };
const pad = (n) => String(n).padStart(2, "0");

export class StoryClock {
  constructor(el, tod, times) {
    Object.assign(this, { el, tod, times });
    el.innerHTML = `
      <svg viewBox="0 0 44 44" class="clock__face" aria-hidden="true">
        <circle cx="22" cy="22" r="20.5" class="clock__rim"/>
        ${Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2, r1 = i % 3 ? 17.6 : 16.2;
          return `<line x1="${22 + Math.sin(a) * r1}" y1="${22 - Math.cos(a) * r1}" x2="${22 + Math.sin(a) * 19}" y2="${22 - Math.cos(a) * 19}" class="clock__tick"/>`;
        }).join("")}
        <circle class="clock__body" r="3.4" cx="22" cy="11.5"/>
        <line x1="22" y1="22" x2="22" y2="12.5" class="clock__hour"/>
        <line x1="22" y1="22" x2="22" y2="7.5" class="clock__minute"/>
        <circle cx="22" cy="22" r="1.6" class="clock__pin"/>
      </svg>
      <span class="clock__text"><span class="clock__time"></span><span class="clock__label"></span></span>`;
    this.q = (s) => el.querySelector(s);
    this.name = null;
    this.shown = this.target(tod.name);       // minutes since the start of the story's first day
    this.paint(true);
  }
  target(name) { const t = (this.times[name] && this.times[name].clock) || DEFAULTS[name] || "12:00"; return toMin(t); }
  update(dt) {
    const name = this.tod.name;
    if (name !== this.name) {
      // always wind forwards: night → morning goes past midnight
      let goal = this.target(name);
      const day = Math.floor(this.shown / 1440) * 1440;
      goal += day; if (goal < this.shown - 1) goal += 1440;
      this.goal = goal; this.name = name;
      if ((this.tod.dur || 0) < 0.05) this.shown = goal;     // an instant change (boot, a restored chapter): no winding
      this.speed = Math.max(60, (goal - this.shown) / Math.max(1.2, this.tod.dur || 2));   // minutes per second
      this.el.dataset.time = name;
      this.el.setAttribute("aria-label", `${LABEL[name] || name}, about ${this.fmt(this.goal)}`);
      this.paint();
    }
    if (this.goal !== undefined && this.shown < this.goal) {
      this.shown = Math.min(this.goal, this.shown + this.speed * dt);
      this.paint();
    }
  }
  fmt(min) { const m = ((Math.round(min) % 1440) + 1440) % 1440; return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; }
  paint() {
    const m = ((this.shown % 1440) + 1440) % 1440, h = m / 60;
    this.q(".clock__hour").setAttribute("transform", `rotate(${(h % 12) * 30} 22 22)`);
    this.q(".clock__minute").setAttribute("transform", `rotate(${(m % 60) * 6} 22 22)`);
    // a small sun (or moon) that runs round the dial once a day: top at noon, bottom at midnight
    this.q(".clock__body").setAttribute("transform", `rotate(${(h - 12) * 15} 22 22)`);
    const dark = h < 6 || h >= 20;
    this.el.classList.toggle("is-dark", dark);
    this.q(".clock__time").textContent = this.fmt(this.shown);
    this.q(".clock__label").textContent = LABEL[this.name] || "";
    this.el.style.setProperty("--face", FACE[this.name] || FACE.day);
  }
}
