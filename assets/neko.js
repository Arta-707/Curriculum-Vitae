// Cat that follows the cursor. Sprites: crgimenes/neko (BSD-2-Clause).
// Movement adapted from adryd325/oneko.js (MIT). Licences: assets/neko-credits.txt

(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // [column, row] on the 8 x 4 sprite sheet
  const FRAMES = {
    idle: [[3, 3]],  alert: [[7, 3]],  tired: [[3, 2]],
    sleeping: [[2, 0], [2, 1]],
    scratchSelf: [[5, 0], [6, 0], [7, 0]],
    N:  [[1, 2], [1, 3]],  NE: [[0, 2], [0, 3]],  E: [[3, 0], [3, 1]],  SE: [[5, 1], [5, 2]],
    S:  [[6, 3], [7, 2]],  SW: [[5, 3], [6, 1]],  W: [[4, 2], [4, 3]],  NW: [[1, 0], [1, 1]],
  };
  const SPEED = 10;   // px per step
  const STEP = 100;   // ms per step

  // On/off switch in the footer
  let on = true;
  try { on = localStorage.neko !== "off"; } catch (e) {}

  const toggle = document.createElement("button");
  toggle.className = "tag";
  toggle.type = "button";
  document.querySelector(".site-footer .wrap")?.append(" · ", toggle);

  const cat = document.createElement("div");
  cat.setAttribute("aria-hidden", "true");
  Object.assign(cat.style, {
    position: "fixed", width: "32px", height: "32px", zIndex: 999,
    pointerEvents: "none", imageRendering: "pixelated",
    backgroundImage: "url(assets/neko.png)",
  });

  let x = 32, y = 32;
  let targetX = x, targetY = y;
  let tick = 0, restTime = 0, sleepFrame = 0, last = 0;

  function show(name, frame) {
    const list = FRAMES[name];
    const [col, row] = list[frame % list.length];
    cat.style.backgroundPosition = `${-col * 32}px ${-row * 32}px`;
  }

  function rest() {
    restTime++;
    if (restTime > 100) {
      sleepFrame++;
      if (sleepFrame < 8) show("tired", 0);
      else show("sleeping", Math.floor(sleepFrame / 4));
    } else if (restTime > 30 && restTime % 40 < 6) {
      show("scratchSelf", restTime);
    } else {
      show("idle", 0);
    }
  }

  function step() {
    tick++;
    const dx = targetX - x, dy = targetY - y;
    const distance = Math.hypot(dx, dy);

    if (distance < 48) return rest();

    if (restTime > 1) {
      show("alert", 0);
      restTime = Math.min(restTime, 7) - 1;
      sleepFrame = 0;
      return;
    }

    let dir = "";
    if (dy / distance < -0.5) dir += "N";
    if (dy / distance >  0.5) dir += "S";
    if (dx / distance >  0.5) dir += "E";
    if (dx / distance < -0.5) dir += "W";
    show(dir, tick);

    x = Math.min(Math.max(16, x + (dx / distance) * SPEED), innerWidth - 16);
    y = Math.min(Math.max(16, y + (dy / distance) * SPEED), innerHeight - 16);
    cat.style.left = `${x - 16}px`;
    cat.style.top = `${y - 16}px`;
  }

  function loop(time) {
    if (!on) return;
    if (time - last > STEP) { last = time; step(); }
    requestAnimationFrame(loop);
  }

  function setOn(value) {
    on = value;
    toggle.textContent = on ? "Hide the cat" : "Bring back the cat";
    try { localStorage.neko = on ? "on" : "off"; } catch (e) {}
    if (on) { document.body.append(cat); step(); requestAnimationFrame(loop); }
    else cat.remove();
  }

  document.addEventListener("pointermove", e => { targetX = e.clientX; targetY = e.clientY; });
  document.addEventListener("pointerdown", e => { targetX = e.clientX; targetY = e.clientY; });
  toggle.addEventListener("click", () => setOn(!on));
  setOn(on);
})();
