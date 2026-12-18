export function launchToy(dialog, name, messages) {
  const canvas = dialog.querySelector("canvas");
  const status = dialog.querySelector(".toy-status");
  const ctx = canvas.getContext("2d");
  const cleanups = [];
  let raf = 0;

  function resize() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.floor(innerWidth * dpr);
    canvas.height = Math.floor(innerHeight * dpr);
    canvas.style.width = innerWidth + "px";
    canvas.style.height = innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  const onResize = () => resize();
  addEventListener("resize", onResize);
  cleanups.push(() => removeEventListener("resize", onResize));

  dialog.showModal();

  const runners = {
    matrix() {
      const colW = 18;
      let drops = Array.from(
        { length: Math.ceil(innerWidth / colW) },
        () => Math.random() * innerHeight,
      );
      let last = 0;
      const chars = "01+λΣπ∇{}<>=$#";
      ctx.fillStyle = "#0d0f15";
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      return (now) => {
        if (now - last < 58) return;
        last = now;
        const cols = Math.ceil(innerWidth / colW);
        if (drops.length !== cols)
          drops = Array.from({ length: cols }, (_, i) => drops[i] ?? Math.random() * innerHeight);
        ctx.fillStyle = "rgba(13,15,21,0.16)";
        ctx.fillRect(0, 0, innerWidth, innerHeight);
        ctx.font = "16px var(--mono), monospace";
        for (let i = 0; i < drops.length; i++) {
          const y = drops[i];
          ctx.fillStyle = i % 3 ? "#ff8659" : "#fff0da";
          ctx.fillText(chars[(Math.random() * chars.length) | 0], i * colW, y);
          drops[i] = y > innerHeight && Math.random() < 0.08 ? 0 : y + 19;
        }
      };
    },

    pipes() {
      const cell = 24;
      const half = cell / 2;
      const bg = "#0c0e14";
      const palette = ["#7050ed", "#38bdf8", "#34d399", "#fbbf24", "#fb7185", "#a78bfa", "#22d3ee"];
      const dirs = [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1],
      ];
      const cols = () => Math.max(10, Math.floor(innerWidth / cell));
      const rows = () => Math.max(10, Math.floor(innerHeight / cell));
      const pickColor = (prev) => {
        const next = palette[(Math.random() * palette.length) | 0];
        return next === prev ? palette[(palette.indexOf(next) + 1) % palette.length] : next;
      };
      const spawn = (i) => ({
        x: (Math.random() * cols()) | 0,
        y: (Math.random() * rows()) | 0,
        dir: (Math.random() * 4) | 0,
        color: palette[i % palette.length],
      });
      const snakes = Array.from({ length: 3 }, (_, i) => spawn(i));
      let drawn = 0;
      let last = 0;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, innerWidth, innerHeight);

      return (now) => {
        if (now - last < 28) return;
        last = now;
        const cMax = cols();
        const rMax = rows();
        const limit = Math.min(2000, Math.max(450, Math.floor(cMax * rMax * 0.65)));
        if (drawn >= limit) {
          drawn = 0;
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, innerWidth, innerHeight);
        }
        ctx.lineWidth = 4.5;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        for (const s of snakes) {
          // Match pipes.sh default -s 13 (~1/13 turn probability)
          let nextDir = s.dir;
          if (Math.random() < 1 / 13) {
            nextDir = (s.dir + (Math.random() < 0.5 ? 1 : 3)) % 4;
          }
          const x0 = s.x * cell;
          const y0 = s.y * cell;
          const cx = x0 + half;
          const cy = y0 + half;
          const inX = cx - dirs[s.dir][0] * half;
          const inY = cy - dirs[s.dir][1] * half;
          const outX = cx + dirs[nextDir][0] * half;
          const outY = cy + dirs[nextDir][1] * half;

          // Clear current cell like a real terminal cell overwrite
          ctx.fillStyle = bg;
          ctx.fillRect(x0, y0, cell, cell);

          ctx.strokeStyle = s.color;
          ctx.beginPath();
          ctx.moveTo(inX, inY);
          if (nextDir === s.dir) {
            ctx.lineTo(outX, outY);
          } else {
            ctx.quadraticCurveTo(cx, cy, outX, outY);
          }
          ctx.stroke();

          s.dir = nextDir;
          const nx = s.x + dirs[s.dir][0];
          const ny = s.y + dirs[s.dir][1];
          if (nx < 0 || nx >= cMax || ny < 0 || ny >= rMax) {
            s.color = pickColor(s.color);
          }
          s.x = (nx + cMax) % cMax;
          s.y = (ny + rMax) % rMax;
          drawn++;
        }
      };
    },
  };

  const labels = {
    matrix: "/matrix · " + messages.digitalRain,
    pipes: "/pipes · " + messages.neonPipes,
  };
  if (status) status.textContent = labels[name] || "/" + name;

  const step = (runners[name] || runners.matrix)();
  function loop(now) {
    step(now);
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);

  const onPageHide = () => {
    if (dialog.open) dialog.close();
  };
  addEventListener("pagehide", onPageHide);
  cleanups.push(() => removeEventListener("pagehide", onPageHide));

  dialog.onclose = () => {
    cancelAnimationFrame(raf);
    while (cleanups.length) cleanups.pop()();
  };
}
