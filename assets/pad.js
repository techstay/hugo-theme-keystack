import { messages } from "./messages.js";
import {
  CanvasTexture,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const host = document.querySelector(".machine");
const box = host.querySelector(".stage");
const output = host.querySelector("output");
let hint = "";
const keys = Array.from(host.querySelectorAll(".fallback button"));
const expand = host.querySelector(".explode");
const dialHint = messages.dialHint;
const light = window.keyStackLight;
let restoreLabel;
function tune(degrees) {
  light.set(degrees);
  output.textContent = messages.hue.replace("{n}", light.hue);
  clearTimeout(restoreLabel);
  restoreLabel = setTimeout(() => (output.textContent = hint), 950);
}
function wheel(e) {
  if (e.ctrlKey || e.metaKey) return;
  const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  if (!delta) return;
  e.preventDefault();
  const pixels = e.deltaMode ? delta * 32 : delta;
  tune(
    light.hue -
      Math.sign(delta) *
        Math.max(1, Math.min(18, Math.round(Math.abs(pixels) * 0.15))),
  );
}
host.querySelector(".color-reset").onclick = () => {
  clearTimeout(restoreLabel);
  output.textContent = hint;
  light.reset();
};
keys[2].addEventListener("keydown", (event) => {
  if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  tune(light.hue + (event.key === "ArrowLeft" ? 10 : -10));
});
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let spread = false;
const canvas = document.createElement("canvas");
const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
function fallback() {
  host.classList.remove("ready");
  host.classList.add("fallback-mode");
  for (const key of keys) {
    const update = () => {
      const active = keys.find((item) => item.matches(":hover:not(:disabled), :focus-visible"));
      hint = active === keys[2] ? dialHint : active?.getAttribute("aria-label") || "";
      clearTimeout(restoreLabel);
      output.textContent = hint;
    };
    for (const event of ["pointerenter", "pointerleave", "focus", "blur"])
      key.addEventListener(event, update);
  }
  const knob = keys[2];
  let start,
    suppressClick = false;
  knob.addEventListener("wheel", wheel, { passive: false });
  knob.onpointerdown = (e) => {
    if (e.button !== 0) return;
    suppressClick = false;
    knob.setPointerCapture(e.pointerId);
    start = { x: e.clientX, hue: light.hue };
  };
  knob.onpointermove = (e) => {
    if (!start) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) > 6) suppressClick = true;
    if (suppressClick) tune(start.hue - dx * 1.5);
  };
  knob.onlostpointercapture = () => (start = null);
  knob.onclick = (e) => {
    if (suppressClick && e.detail) e.stopPropagation();
    suppressClick = false;
  };
  const reset = () => {
    host.classList.toggle("spread", spread);
    expand.setAttribute("aria-pressed", String(spread));
    expand.querySelector("span").textContent = spread ? messages.assemble : messages.explode;
  };
  expand.onclick = () => {
    spread = !spread;
    reset();
  };
  host.querySelector(".reset").onclick = () => {
    spread = false;
    reset();
  };
}

if (gl) {
  try {
    build();
  } catch (error) {
    console.error(error);
    fallback();
  }
} else fallback();

function build() {
  const renderer = new WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  const scene = new Scene();
  const camera = new OrthographicCamera(-3, 3, 3, -3, 0.1, 50);
  camera.position.z = 12;
  const rig = new Group();
  scene.add(rig);
  const hemi = new HemisphereLight(0xfff9ef, 0xa1b0cd, 1.75);
  scene.add(hemi);
  function addLight(x, y, z, power, color) {
    const lamp = new DirectionalLight(color, power);
    lamp.position.set(x, y, z);
    scene.add(lamp);
  }
  addLight(-4, 6, 7, 2.15, 0xfffbf6);
  addLight(2, 5, -3, 2.6, 0xffffff);
  addLight(6, -3, 2, 0.72, 0xc2dbff);
  const material = (color, metalness = 0.08, roughness = 0.48) =>
    new MeshStandardMaterial({ color, metalness, roughness });
  const ink = material(0x252a35, 0.34);
  const steel = material(0x8a919d, 0.53);
  const rubber = material(0x10131d);
  const rim = material(0xe2ded6, 0.36);
  const ivory = material(0xf4f1e9);
  const gray = material(0xb3b9c2);
  const signal = getComputedStyle(host).getPropertyValue("--signal").trim();
  const accent = material(signal);
  const violet = material(0x7050ed);
  const copper = material(0xffab45, 0.55);
  const led = new MeshBasicMaterial({ color: signal });
  const white = new MeshBasicMaterial({ color: 0xfff8df });
  function part(parent, geometry, mat, x = 0, y = 0, z = 0) {
    const mesh = new Mesh(geometry, mat);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  function block(parent, w, h, d, r, mat, x, y, z) {
    return part(parent, new RoundedBoxGeometry(w, h, d, 3, r), mat, x, y, z);
  }
  function disk(parent, r, h, mat, x, y, z, sides = 64) {
    const g = new CylinderGeometry(r, r, h, sides);
    g.rotateX(Math.PI / 2);
    return part(parent, g, mat, x, y, z);
  }
  function layer() {
    const group = new Group();
    rig.add(group);
    return group;
  }
  const base = layer(),
    board = layer(),
    deck = layer();
  block(base, 3.71, 3.72, 0.39, 0.18, ink, 0, 0, -0.31);
  block(base, 3.68, 3.69, 0.105, 0.05, rubber, 0, 0, -0.12);
  block(board, 3.62, 3.63, 0.075, 0.035, accent, 0, 0, -0.055);
  block(board, 3.38, 3.38, 0.05, 0.02, ink, 0, 0, 0.006);
  block(deck, 3.74, 3.75, 0.35, 0.167, rim, 0, 0, 0.15);
  block(deck, 3.46, 3.4, 0.11, 0.055, steel, 0, 0.045, 0.3);
  block(deck, 3.39, 3.34, 0.11, 0.052, rubber, 0, 0.045, 0.322);
  for (const x of [-1, 1])
    for (const y of [-1, 1]) {
      disk(deck, 0.049, 0.02, ink, x * 1.705, y * 1.721, 0.325);
      block(
        deck,
        0.072,
        0.014,
        0.012,
        0.005,
        steel,
        x * 1.705,
        y * 1.721,
        0.337,
      ).rotation.z = 0.65;
      disk(board, 0.09, 0.18, copper, x * 1.53, y * 1.53, 0.08);
    }
  for (let i = 0; i < 9; i++) {
    block(
      deck,
      0.045,
      0.075,
      0.014,
      0.006,
      ink,
      -1.44 + i * 0.084,
      -1.739,
      0.33,
    ).rotation.z = -0.3;
  }
  const indicatorGlow = (() => {
    const glowCanvas = document.createElement("canvas");
    glowCanvas.width = glowCanvas.height = 64;
    const ctx = glowCanvas.getContext("2d");
    const gradient = ctx.createRadialGradient(32, 32, 4, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255, 255, 255, 0.95)");
    gradient.addColorStop(0.32, "rgba(255, 255, 255, 0.45)");
    gradient.addColorStop(0.68, "rgba(255, 255, 255, 0.12)");
    gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    const map = new CanvasTexture(glowCanvas);
    map.colorSpace = SRGBColorSpace;
    return map;
  })();
  // Indicator LEDs left-to-right: Num Lock, Caps Lock, Scroll Lock (initially off).
  const locks = ["NumLock", "CapsLock", "ScrollLock"].map((key, i) => {
    const x = 1.15 + i * 0.13;
    const lamp = disk(deck, 0.031, 0.015, ink, x, -1.74, 0.33);
    const halo = new MeshBasicMaterial({
      map: indicatorGlow,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const bloom = part(
      deck,
      new PlaneGeometry(0.155, 0.155),
      halo,
      x,
      -1.74,
      0.339,
    );
    bloom.renderOrder = 2;
    return { key, lamp, halo, on: false };
  });
  // Only the white glyph mask and its halo are rasterized. Recolor via material
  // uniforms so moving the dial never requires uploading another texture.
  const legends = [];
  function print(group, text, size, z, tone) {
    const sheet = document.createElement("canvas");
    sheet.width = sheet.height = 384;
    const ctx = sheet.getContext("2d");
    ctx.translate(64, 64);
    ctx.fillStyle = ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2.25;
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (/^[Mm]/.test(text)) {
      ctx.scale(256 / 24, 256 / 24);
      ctx.stroke(new Path2D(text));
    } else {
      ctx.font = "bold 200px Arial";
      ctx.fillText(text, 128, 136);
    }
    const glow = document.createElement("canvas");
    glow.width = glow.height = 384;
    const soft = glow.getContext("2d");
    soft.filter = "blur(19px)";
    soft.drawImage(sheet, 0, 0);
    soft.drawImage(sheet, 0, 0);
    function decal(source, order) {
      const map = new CanvasTexture(source);
      map.colorSpace = SRGBColorSpace;
      map.anisotropy = 4;
      const mat = new MeshBasicMaterial({
        map,
        transparent: true,
        depthWrite: false,
      });
      const mesh = part(
        group,
        new PlaneGeometry(size * 1.5, size * 1.5),
        mat,
        0,
        0,
        z,
      );
      mesh.renderOrder = order;
      return mat;
    }
    legends.push({ tone, halo: decal(glow, 1), glyph: decal(sheet, 2) });
  }
  // A rear-facing dial plate, machined feet and a recessed illuminated signature.
  const underside = new Group();
  underside.rotation.x = Math.PI;
  base.add(underside);
  for (const x of [-1, 1])
    for (const y of [-1, 1]) {
      disk(underside, 0.183, 0.04, steel, x * 1.49, y * 1.49, 0.52);
      disk(underside, 0.151, 0.072, rubber, x * 1.49, y * 1.49, 0.55);
      disk(underside, 0.048, 0.022, steel, x * 1.49, y * 1.12, 0.511);
      block(
        underside,
        0.071,
        0.013,
        0.008,
        0.002,
        rubber,
        x * 1.49,
        y * 1.12,
        0.524,
      ).rotation.z = x * y * 0.65;
    }
  disk(underside, 1.36, 0.035, rubber, 0, 0, 0.52, 128);
  disk(underside, 1.32, 0.03, steel, 0, 0, 0.54, 128);
  disk(underside, 1.3, 0.025, ink, 0, 0, 0.56, 128);
  disk(underside, 0.846, 0.03, led, 0, 0, 0.572, 128);
  disk(underside, 0.816, 0.03, rubber, 0, 0, 0.59, 128);
  const badge = document.createElement("canvas");
  badge.width = badge.height = 1024;
  const pen = badge.getContext("2d");
  pen.translate(512, 512);
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  pen.font = "bold 65px Arial";
  function engrave(text, direction) {
    const radius = 409;
    const tracking = 14;
    const chars = Array.from(text);
    const widths = chars.map((ch) => {
      const w = pen.measureText(ch).width;
      return ch === "." || ch === "-" ? w * 0.65 : w;
    });
    const total =
      widths.reduce((sum, w) => sum + w, 0) + tracking * (chars.length - 1);
    let cursor = -total / 2;
    chars.forEach((letter, i) => {
      const angle = (cursor + widths[i] / 2) / radius;
      cursor += widths[i] + tracking;
      pen.save();
      pen.rotate(direction * angle);
      pen.fillStyle = "#000";
      pen.fillText(letter, 0, -direction * radius - 4);
      pen.fillStyle = "#e0ded5";
      pen.fillText(letter, 0, -direction * radius);
      pen.restore();
    });
  }
  engrave("MADE WITH LOVE", 1);
  engrave("GPT-6.3-Astra", -1);
  for (const x of [-409, 409]) {
    pen.beginPath();
    pen.arc(x, 0, 14, 0, Math.PI * 2);
    pen.fill();
  }
  const engraving = new CanvasTexture(badge);
  engraving.colorSpace = SRGBColorSpace;
  engraving.anisotropy = 4;
  part(
    underside,
    new PlaneGeometry(2.66, 2.66),
    new MeshBasicMaterial({
      map: engraving,
      transparent: true,
      depthWrite: false,
    }),
    0,
    0,
    0.575,
  );
  print(
    underside,
    "M12 20.5 3.5 12A5.5 5.5 0 0 1 12 5a5.5 5.5 0 0 1 8.5 7Z",
    1.04,
    0.61,
    "dark",
  );
  const groups = [],
    faces = [];
  let dial;
  keys.forEach((button, i) => {
    const x = ((i % 3) - 1) * 1.104,
      y = (1 - Math.floor(i / 3)) * 1.084 + 0.045;
    const key = layer();
    key.position.set(x, y, 0);
    key.userData.index = i;
    groups.push(key);
    block(board, 0.65, 0.65, 0.1, 0.045, steel, x, y, 0.085);
    for (let j = -1; j <= 1; j++)
      disk(board, 0.033, 0.3, copper, x + j * 0.18, y, 0.22, 12);
    block(deck, 0.61, 0.61, 0.28, 0.06, gray, x, y, 0.474);
    block(deck, 0.38, 0.38, 0.19, 0.035, accent, x, y, 0.655);
    block(deck, 0.12, 0.29, 0.18, 0.025, ink, x, y, 0.81);
    block(deck, 0.29, 0.12, 0.18, 0.025, ink, x, y, 0.81);
    const backlight = new MeshBasicMaterial({
      color: signal,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    block(deck, 1.08, 1.065, 0.025, 0.012, backlight, x, y, 0.39);
    key.userData.backlight = backlight;
    if (i === 2) {
      disk(key, 0.505, 0.16, rubber, 0, 0, 0.524);
      disk(key, 0.489, 0.068, led, 0, 0, 0.623);
      dial = disk(key, 0.452, 0.387, ink, 0, 0, 0.84);
      for (let j = 0; j < 52; j++) {
        const angle = (j * 2 * Math.PI) / 52;
        disk(
          dial,
          0.014,
          0.32,
          steel,
          0.454 * Math.cos(angle),
          0.454 * Math.sin(angle),
          0,
          6,
        );
      }
      disk(dial, 0.413, 0.035, rubber, 0, 0, 0.197);
      disk(dial, 0.395, 0.024, ink, 0, 0, 0.222);
      block(dial, 0.045, 0.144, 0.018, 0.009, white, 0, 0.29, 0.235);
      print(
        key,
        button.querySelector("path").getAttribute("d"),
        0.36,
        1.08,
        "dark",
      );
    } else {
      const dark = [3, 7].includes(i);
      const mat =
        i === 4 ? violet : dark ? ink : [1, 6].includes(i) ? gray : ivory;
      const shape = new RoundedBoxGeometry(1.03, 1.015, 0.55, 5, 0.112);
      const attr = shape.attributes.position;
      for (let j = 0; j < attr.count; j++) {
        const k = 1 - 0.15 * (attr.getZ(j) / 0.55 + 0.5);
        attr.setXY(j, attr.getX(j) * k, attr.getY(j) * k);
      }
      shape.computeVertexNormals();
      part(key, shape, mat, 0, 0, 0.714);
      const legend =
        button.querySelector("path")?.getAttribute("d") ||
        button.textContent.trim();
      print(
        key,
        legend,
        i === 4 ? 0.61 : 0.49,
        0.994,
        i === 4 ? "center" : dark ? "dark" : "light",
      );
    }
    key.traverse((child) => {
      if (child.isMesh) {
        child.userData.slot = i;
        faces.push(child);
      }
    });
  });
  const ray = new Raycaster();
  const pointer = new Vector2();
  let rx = -0.66,
    rz = -0.45,
    mx = 0,
    my = 0,
    drag,
    hover = -1,
    focus = -1,
    down = -1,
    angle = 0;
  let open = 0,
    visible = true,
    last = 0,
    raf,
    dirty = true;
  const now = () => performance.now();
  // Draw the settled pose before revealing the stage. A navigation snapshot
  // must never capture half-seated caps or the CSS fallback.
  rig.rotation.set(rx, -0.17, rz, "YXZ");
  let firstFrame = true;
  async function reveal() {
    const transition = document.activeViewTransition;
    if (transition) await transition.finished;
    if (!gl.isContextLost()) host.classList.add("ready");
  }
  let nextRelease = 0;
  function resize() {
    const { clientWidth: w, clientHeight: h } = box;
    if (!w || !h) return;
    const span = Math.max(5.55, (6.36 * h) / w);
    camera.top = span / 2;
    camera.bottom = -span / 2;
    camera.right = (span * w) / h / 2;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    wake();
  }
  function wake() {
    dirty = true;
    if (!raf && visible && !document.hidden)
      raf = requestAnimationFrame(render);
  }
  function render(t) {
    raf = 0;
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    const damping = reduced.matches ? 1 : 1 - Math.exp(-dt * 13);
    let moving = false;
    function approach(v, target, speed = 1) {
      if (Math.abs(v - target) < 0.001) return target;
      moving = true;
      return v + (target - v) * Math.min(1, damping * speed);
    }
    if (t > nextRelease && down >= 0 && !drag) down = -1;
    open = approach(open, +spread, 0.68);
    // Fade out the desk tilt on the reverse face so the engraving reads upright.
    rig.rotation.x = approach(rig.rotation.x, rx + my);
    const front = Math.cos(rig.rotation.x);
    const faceWeight = MathUtils.smoothstep(front, -0.94, 0.62);
    rig.rotation.y = approach(rig.rotation.y, (-0.17 + mx) * faceWeight);
    rig.rotation.z = approach(rig.rotation.z, rz + 0.45 * (1 - faceWeight));
    rig.position.y = -0.18 * faceWeight + open * 0.05;
    const edgeOn = Math.abs(Math.sin(rig.rotation.x));
    const clearance = MathUtils.smoothstep(edgeOn, 0.7, 1);
    rig.scale.setScalar(1 - open * 0.19 - clearance * (0.07 + open * 0.09));
    base.position.z = -open * 1.45;
    board.position.z = -open * 0.45;
    deck.position.z = open * 0.39;
    groups.forEach((key, i) => {
      const backlight = key.userData.backlight;
      backlight.opacity = approach(
        backlight.opacity,
        i === down ? 1 : i === hover || i === focus ? 0.76 : 0,
      );
      const lift = i === down ? -0.117 : i === hover || i === focus ? 0.16 : 0;
      key.position.z = approach(
        key.position.z,
        open * (1.65 + 0.1 * (i % 3)) + lift,
        1.4,
      );
    });
    for (const item of locks) {
      item.halo.opacity = approach(item.halo.opacity, item.on ? 0.85 : 0, 1.8);
    }
    dial.rotation.z = approach(dial.rotation.z, angle);
    if (dirty || moving) {
      renderer.render(scene, camera);
      if (firstFrame) {
        firstFrame = false;
        requestAnimationFrame(reveal);
      }
    }
    dirty = false;
    if ((moving || down >= 0) && visible && !document.hidden)
      raf = requestAnimationFrame(render);
  }
  function hit(e) {
    if (Math.cos(rig.rotation.x) < 0.08) return -1;
    const bounds = canvas.getBoundingClientRect();
    pointer.set(
      ((e.clientX - bounds.left) / bounds.width) * 2 - 1,
      1 - ((e.clientY - bounds.top) / bounds.height) * 2,
    );
    ray.setFromCamera(pointer, camera);
    return ray.intersectObjects(faces, false)[0]?.object.userData.slot ?? -1;
  }
  const defaultHue = 252;
  const turn = Math.PI / 180;
  const wrap = (degrees) => ((degrees % 360) + 360) % 360;
  angle = wrap(light.hue - defaultHue) * turn;
  dial.rotation.z = angle;
  function illuminate(color) {
    led.color.set(color);
    accent.color.set(color);
    groups.forEach((key) => key.userData.backlight.color.set(color));
    for (const { halo } of locks) halo.color.set(color).multiplyScalar(1.45);
    for (const { tone, glyph, halo } of legends) {
      halo.color.set(color).multiplyScalar(1.65);
      glyph.color.set(color);
      if (tone === "light") {
        glyph.color.multiplyScalar(0.55);
        halo.opacity = 0.52;
      } else {
        glyph.color
          .multiplyScalar(1.8)
          .lerp(white.color, tone === "center" ? 0.65 : 0.25);
        halo.opacity = 1;
      }
    }
    wake();
  }
  document.addEventListener("keystack:light", ({ detail }) => {
    const delta = wrap(detail.hue - defaultHue - angle / turn + 180) - 180;
    angle += delta * turn;
    illuminate(detail.color);
  });
  illuminate(signal);
  function label(i) {
    clearTimeout(restoreLabel);
    hint = keys[i]?.disabled ? "" : i === 2 ? dialHint : keys[i]?.getAttribute("aria-label") || "";
    output.textContent = hint;
  }
  canvas.addEventListener(
    "wheel",
    (e) => {
      if (!drag && hit(e) === 2) wheel(e);
    },
    { passive: false },
  );
  canvas.onpointermove = (e) => {
    if (drag) {
      if (e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) > 6 && !drag.mode) {
        drag.mode =
          drag.slot === 2 && Math.abs(dx) > Math.abs(dy) ? "hue" : "orbit";
        down = hover = -1;
      }
      if (drag.mode === "hue") {
        canvas.style.cursor = "ew-resize";
        tune(drag.hue - dx * 1.5);
      } else if (drag.mode === "orbit") {
        canvas.style.cursor = "grabbing";
        rz = drag.z + dx * 0.009;
        rx = drag.rx + dy * 0.014;
        label(-1);
      }
    } else {
      hover = hit(e);
      label(hover);
      canvas.style.cursor =
        hover === 2 ? "ew-resize" : hover < 0 ? "grab" : "pointer";
      if (!reduced.matches) {
        mx = pointer.x * 0.14;
        my = -pointer.y * 0.09;
      }
    }
    wake();
  };
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 || drag) return;
    canvas.setPointerCapture(e.pointerId);
    down = hit(e);
    drag = {
      id: e.pointerId,
      slot: down,
      x: e.clientX,
      y: e.clientY,
      z: rz,
      rx,
      hue: light.hue,
    };
    wake();
  };
  canvas.onpointerup = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.mode && drag.slot >= 0) keys[drag.slot].click();
    drag = null;
    nextRelease = now() + 115;
    wake();
  };
  canvas.onlostpointercapture = () => {
    if (drag) {
      drag = null;
      down = -1;
      wake();
    }
  };
  canvas.onpointercancel = () => {
    drag = null;
    down = -1;
    wake();
  };
  canvas.onpointerleave = () => {
    hover = -1;
    mx = my = 0;
    label(focus);
    wake();
  };
  keys.forEach((key, i) => {
    key.onfocus = () => {
      focus = i;
      label(i);
      wake();
    };
    key.onblur = () => {
      focus = -1;
      label(hover);
      wake();
    };
  });
  document.addEventListener("keystack:press", (e) => {
    const slot = keys.findIndex((k) => k.dataset.action === e.detail);
    if (slot < 0) return;
    down = slot;
    nextRelease = now() + 160;
    wake();
  });
  function setSpread(value) {
    spread = value;
    expand.setAttribute("aria-pressed", String(spread));
    expand.querySelector("span").textContent = spread ? messages.assemble : messages.explode;
    wake();
  }
  expand.onclick = () => setSpread(!spread);
  host.querySelector(".reset").onclick = () => {
    rx = -0.66;
    rz = -0.45;
    mx = my = 0;
    setSpread(false);
  };
  box.append(canvas);
  new ResizeObserver(resize).observe(box);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  }).observe(box);
  function syncLocks(e) {
    if (typeof e.getModifierState !== "function") return;
    let changed = false;
    for (const item of locks) {
      const on =
        e.getModifierState(item.key) ||
        (item.key === "ScrollLock" && e.getModifierState("Scroll"));
      if (item.on === on) continue;
      item.on = on;
      item.lamp.material = on ? led : ink;
      changed = true;
    }
    if (changed) wake();
  }
  for (const event of ["keydown", "keyup", "pointermove", "pointerdown"]) {
    window.addEventListener(event, syncLocks, { passive: true });
  }
  document.addEventListener("visibilitychange", wake);
  addEventListener("pagehide", () => {
    drag = null;
    down = -1;
    hover = -1;
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  });
  addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    drag = null;
    down = -1;
    hover = -1;
    last = now();
    wake();
  });
  canvas.addEventListener("webglcontextlost", () => {
    host.classList.remove("ready");
    host.classList.add("fallback-mode");
  });
  canvas.addEventListener("webglcontextrestored", () => {
    host.classList.remove("fallback-mode");
    firstFrame = true;
    wake();
  });
  resize();
}
