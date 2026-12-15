import * as C from "cannon-es";
import * as T from "three";
import { sound } from "./data";
import { type Stage, type SceneGame, clamp } from "./engine";

const levels = [
  { name: "橙湾公寓", target: 65 },
  { name: "双子中心", target: 75 },
  { name: "空中连廊", target: 80 },
];
const radius = 0.74;
const step = 1 / 100;
const duration = 2.85;
const READY = 0,
  SWING = 1,
  PASSED = 2,
  FINISHED = 3,
  EXTRA = 4,
  LAST_EXTRA = 5;

export default function demolition({
  scene,
  shape,
  group,
  camera,
  axis,
  shadows,
  sun,
  sky,
  status,
  end,
}: Stage): SceneGame {
  const box = (
    p: T.Object3D,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) => shape(p, "box", c, x, y, z, w, h, d);
  const pi = Math.PI;
  scene.background = new T.Color("#ffc39d");
  scene.fog = new T.Fog("#ffc7a8", 23, 50);
  shadows();
  sun.position.set(6, 12, 4);
  sun.color.set("#ffe5a1");
  sky.color.set("#e8f2ff");
  const base = group(scene);
  box(base, "#445873", 0, -0.5, 0, 130, 0.54, 130);
  shape(base, "round", "#546074", 0, -0.2, 0, 15, 0.26, 13);
  box(base, "#758399", 0, -0.09, 0, 13.8, 0.18, 11.8);
  for (const k of [-1, 1]) {
    for (let j = -6; j <= 6; j++) {
      box(base, "#adb5be", 0, 0.004, j * 0.94, 13.7, 0.006, 0.02);
      box(base, "#adb5be", j, 0.004, 0, 0.02, 0.006, 11.7);
      for (let a = 0; a < 2; a++) {
        box(
          base,
          a ? "#222638" : "#ffbe24",
          j + 0.47 * a,
          0.014,
          5.57 * k,
          0.46,
          0.019,
          0.29,
        ).rotation.y = 0.24;
      }
    }
    for (let i = -1; i <= 1; i++) {
      const x = k * 5.5,
        z = i * 3.93;
      box(base, "#283546", x, 0.06, z, 0.54, 0.11, 0.54);
      shape(base, "cone", "#fc641c", x, 0.49, z, 0.49, 0.86, 0.49);
      shape(base, "tube", "#fffae9", x, 0.39, z, 0.33, 0.11, 0.33);
    }
  }
  const skyline = group(scene);
  for (let i = 0; i < 42; i++) {
    const angle = (2 * pi * i) / 42,
      r = 23 + Math.sin(4 * i) * 3.3,
      h = 3.4 + (Math.sin(i * 8.16) + 1) * 4;
    const g = group(skyline, r * Math.sin(angle), -1, r * Math.cos(angle));
    g.rotation.y = angle;
    box(g, ["#526682", "#6683a1", "#6c7289"][i % 3], 0, h / 2, 0, 3.3, h, 3.6);
    box(g, "#516583", 0.3, h + 0.5, 0, 1.3, 1.01, 1.7);
    for (let j = 2; j < h; j += 1.75)
      box(g, "#b3c2cb", 0, j, -1.82, 2.26, 0.48, 0.02);
  }
  const crane = group(scene, 9, 0, -8);
  for (let i = 0; i < 10; i++) {
    box(crane, "#f99720", 0, i + 0.47, 0, 0.74, 0.91, 0.73);
    box(crane, "#864e33", 0, i + 0.45, 0.379, 0.48, 0.61, 0.024);
    box(crane, "#ffc31d", 0, i + 0.44, 0.408, 0.09, 0.93, 0.061).rotation.z =
      i % 2 ? 0.56 : -0.56;
  }
  box(crane, "#fb8b21", -2.1, 10, 0, 10.2, 0.62, 0.81);
  box(crane, "#476482", 2, 9.3, 0, 1.54, 0.98, 1.05);
  box(crane, "#ffe8a0", -0.7, 10.65, 0, 1.2, 0.9, 0.99);
  box(crane, "#3c627b", -0.7, 10.71, 0.51, 1, 0.69, 0.05);
  shape(crane, "tube", "#41435b", -5, 8.5, 0, 0.057, 2.96, 0.057);
  box(crane, "#f59819", -5, 7.06, 0, 0.45, 0.41, 0.52);
  shape(scene, "ball", "!#fff7be", -15, 10, -24, 5.7, 5.7, 5.7);
  const world = new C.World({
    gravity: new C.Vec3(0, -17, 0),
    allowSleep: true,
  });
  world.broadphase = new C.SAPBroadphase(world);
  world.defaultContactMaterial.friction = 0.46;
  (world.solver as C.GSSolver).iterations = 13;
  const floor = new C.Body({ shape: new C.Plane() });
  floor.quaternion.setFromEuler(-pi / 2, 0, 0);
  world.addBody(floor);
  const ball = new C.Body({
    type: C.Body.KINEMATIC,
    shape: new C.Sphere(radius),
  });
  const weight = group(scene);
  weight.scale.setScalar(radius / 1.02);
  shape(weight, "ball", "#232942", 0, 0, 0, 2.04, 2.04, 2.04);
  shape(weight, "tube", "#ffc420", 0, 0, 0, 2.07, 0.32, 2.07);
  for (let j = 0; j < 13; j++) {
    const a = (j * 2 * pi) / 13;
    const b = group(weight, Math.sin(a) * 1.044, 0, Math.cos(a) * 1.044);
    b.rotation.y = a;
    box(b, "#302f41", 0, 0, 0, 0.225, 0.33, 0.018).rotation.z = 0.35;
  }
  shape(weight, "ring", "#212534", 0, 1.05, 0, 0.64, 0.65, 1.6);
  const chain = shape(scene, "tube", "#303343", 0, 6, 0, 0.096, 12, 0.096);
  const chunks: { body: C.Body; g: T.Group; origin: C.Vec3; hit: boolean }[] =
    [];
  const tower = group(scene);
  const dust = Array.from({ length: 30 }, (_, i) => {
    const m = shape(
      scene,
      "rock",
      i % 3 ? "#ffcd96" : "#e98237",
      0,
      0,
      0,
      0.2,
      0.2,
      0.2,
    );
    m.castShadow = false;
    m.visible = false;
    return m;
  });
  const outline = shape(scene, "box", "!#fff07c", 0, 0, 0, 1.13, 1.03, 1.13);
  outline.material.transparent = true;
  outline.material.opacity = 0.35;
  outline.visible = false;
  outline.castShadow = false;
  let level = 0,
    shots = 3,
    bank = 0,
    rate = 0,
    phase = 0,
    yaw = 0.46,
    pitch = 0.29,
    elapsed = 0,
    t = 0,
    hitTime = -1,
    stepBudget = 0;
  let hitPoint = new T.Vector3(),
    anchor = new T.Vector3(),
    toward = new T.Vector3(),
    hovered = -1;
  const rest = new T.Vector3();
  function brick(
    x: number,
    y: number,
    z: number,
    glass: boolean,
    roof: boolean,
  ) {
    const g = group(tower, x, y + 0.5, z);
    const origin = new C.Vec3(x, y + 0.5, z);
    const body = new C.Body({
      mass: 1,
      position: origin,
      shape: new C.Box(new C.Vec3(0.495, 0.5, 0.495)),
      linearDamping: 0.54,
      angularDamping: 0.61,
      sleepSpeedLimit: 0.24,
      sleepTimeLimit: 0.4,
    });
    world.addBody(body);
    body.sleep();
    const color = glass
      ? "#2578a6"
      : roof
        ? "#ffebba"
        : y % 2
          ? "#ec6627"
          : "#fa8730";
    shape(g, "round", color, 0, 0, 0, 0.994, 0.984, 0.994);
    if (!roof) {
      for (let a of [-1, 1]) {
        const c = glass ? "#72d5df" : "#235782";
        box(g, c, 0, 0.01, a * 0.491, 0.65, 0.63, 0.04);
        box(g, c, a * 0.491, 0.01, 0, 0.04, 0.63, 0.65);
      }
      box(g, "#ffd89b", 0, 0.417, 0, 1, 0.125, 1);
    }
    for (const child of g.children) child.userData.id = chunks.length;
    chunks.push({ body, origin, g, hit: false });
  }
  function load() {
    if (ball.world) world.removeBody(ball);
    for (const b of chunks) world.removeBody(b.body);
    chunks.length = 0;
    tower.clear();
    t = stepBudget = rate = phase = 0;
    shots = 3;
    hovered = -1;
    hitTime = -1;
    outline.visible = false;
    yaw = 0.46;
    pitch = 0.29;
    for (const z of [-0.5, 0.5]) {
      if (level === 0) {
        for (let i = -1; i <= 1; i++)
          for (let y = 0; y < 6; y++) brick(i, y, z, i === 0, y === 5);
      } else if (level === 1) {
        for (const k of [-1, 1])
          for (const x of [1, 2])
            for (let y = 0; y < (k < 0 ? 5 : 7); y++)
              brick(k * x, y, z, x === 1, y === (k < 0 ? 4 : 6));
      } else {
        for (let i = -2; i <= 2; i++)
          for (let y = 0; y < 7; y++) {
            if ((Math.abs(i) !== 2 && y < 3) || (Math.abs(i) === 2 && y > 4))
              continue;
            brick(
              i,
              y,
              z,
              i === 0 || y === 3,
              y === 6 || (Math.abs(i) === 2 && y === 4),
            );
          }
      }
    }
    // The bridge spans a gap, so its central deck needs a physical joint.
    if (level === 2) {
      for (const b of chunks.filter((b) => b.origin.y === 3.5)) {
        const other = chunks.find(
          (c) =>
            c.origin.z === b.origin.z &&
            c.origin.y === 3.5 &&
            c.origin.x === b.origin.x + 1,
        );
        if (other)
          world.addConstraint(
            new C.LockConstraint(b.body, other.body, { maxForce: 70 }),
          );
      }
    }
  }
  function restart() {
    for (const c of world.constraints.slice()) world.removeConstraint(c);
    load();
  }
  load();
  const ray = new T.Raycaster();
  function pick(x: number, y: number) {
    ray.setFromCamera(new T.Vector2(x, y), camera);
    return (
      ray.intersectObjects(tower.children, true)[0]?.object.userData.id ?? -1
    );
  }
  function mark(i: number) {
    hovered = i;
    outline.visible = i >= 0;
    if (i >= 0) {
      outline.position.copy(chunks[i].g.position);
      outline.quaternion.copy(chunks[i].g.quaternion);
    }
  }
  function swing(i: number) {
    if ((phase !== READY && phase < EXTRA) || shots < 1) return;
    const target =
      chunks[i] ??
      chunks
        .filter((b) => !b.hit)
        .sort(
          (a, b) => Math.abs(a.origin.y - 4.5) - Math.abs(b.origin.y - 4.5),
        )[0];
    if (!target) return;
    anchor = target.g.position.clone();
    anchor.y = Math.max(radius + 0.04, anchor.y);
    toward.set(Math.sin(yaw), 0, Math.cos(yaw));
    rest.copy(weight.position);
    mark(-1);
    phase = SWING;
    shots--;
    t = 0;
    hitTime = -1;
    stepBudget = 0;
    sound(200, 0.17);
  }
  // The cable constrains the kinematic weight to a circular arc. Its velocity
  // drives contact impulses on independent dynamic blocks at fixed time steps.
  function arc(time: number) {
    const a = 0.685 * Math.cos(pi * clamp((time - 0.24) / 1.36, 0, 1));
    return anchor
      .clone()
      .addScaledVector(toward, 7.7 * Math.sin(a))
      .add(new T.Vector3(0, 7.7 * (1 - Math.cos(a)), 0));
  }
  ball.addEventListener("collide", () => {
    if (hitTime < 0) {
      hitTime = t;
      hitPoint.copy(ball.position);
      sound(73, 0.36);
    }
  });
  function simulate() {
    t += step;
    if (t >= 0.24 && t < 1.58) {
      const p = arc(t),
        next = arc(t + step);
      ball.position.set(p.x, p.y, p.z);
      const velocity = next.sub(p).multiplyScalar(1 / step);
      ball.velocity.set(velocity.x, velocity.y, velocity.z);
      ball.aabbNeedsUpdate = true;
      if (!ball.world) {
        world.addBody(ball);
        for (const c of chunks) c.body.wakeUp();
      }
    } else if (ball.world) world.removeBody(ball);
    world.step(step);
    for (const b of chunks) {
      const v = b.body;
      b.g.position.copy(v.position);
      b.g.quaternion.copy(v.quaternion);
      if (
        v.position.distanceTo(b.origin) > 1.23 ||
        Math.abs(v.quaternion.w) < 0.82
      )
        b.hit = true;
    }
    rate = Math.round(
      (chunks.filter((b) => b.hit).length / chunks.length) * 100,
    );
    if (t >= duration) {
      const passed = rate >= levels[level].target,
        final = level === levels.length - 1;
      if (rate === 100 || shots === 0)
        phase = passed && !final ? PASSED : FINISHED;
      else if (passed) phase = final ? LAST_EXTRA : EXTRA;
      else phase = READY;
    }
  }
  return {
    hover(x, y) {
      if (phase === READY || phase >= EXTRA) mark(pick(x, y));
    },
    tap(x, y) {
      if (phase === READY || phase >= EXTRA) {
        const i = pick(x, y);
        if (i >= 0) swing(i);
      }
    },
    drag(x, y) {
      mark(-1);
      yaw -= x * 0.009;
      pitch = clamp(pitch + y * 0.006, 0.02, 0.92);
    },
    action(id) {
      if (id === "retry" && phase >= 2) restart();
      if (id === "next" && phase >= 2) {
        if (phase === PASSED || phase === EXTRA) {
          bank += rate;
          level++;
          restart();
        } else
          end(
            bank + rate,
            rate >= levels[level].target
              ? "三关全部通过！最终拆除率 " + rate + "%。"
              : "第 " +
                  (level + 1) +
                  " 关拆除率 " +
                  rate +
                  "%，目标 " +
                  levels[level].target +
                  "%。",
          );
      }
      if (id === "action") swing(hovered);
      if (id === "rotate-left" || id === "rotate-right") {
        mark(-1);
        yaw += id === "rotate-left" ? -0.48 : 0.48;
      }
    },
    tick(dt) {
      elapsed += dt;
      yaw += axis("right", "left") * dt * 1.45;
      pitch = clamp(pitch + axis("up", "down") * dt, 0.02, 0.92);
      if (phase === SWING) {
        stepBudget += dt;
        while (stepBudget >= step && phase === SWING) {
          simulate();
          stepBudget -= step;
        }
      }
      const elapsedHit = t - hitTime;
      const shake = hitTime < 0 ? 0 : Math.max(0, 0.14 - elapsedHit * 0.42);
      const d = Math.max(14.5, 10.1 / camera.aspect);
      camera.position.set(
        d * Math.sin(yaw) * Math.cos(pitch),
        3 + d * Math.sin(pitch),
        d * Math.cos(yaw) * Math.cos(pitch),
      );
      camera.lookAt(
        shake * Math.sin(elapsed * 105),
        3 + shake * Math.cos(elapsed * 92),
        0,
      );
      const offset = Math.min(6.1, 4 * camera.aspect + 1);
      const home = new T.Vector3(
        -Math.cos(yaw) * offset + Math.sin(yaw) * 0.8,
        4.5 + Math.cos(elapsed * 1.6) * 0.16,
        Math.sin(yaw) * offset + Math.cos(yaw) * 0.8,
      );
      const pivot = home.clone().add(new T.Vector3(0, 9, 0));
      if (phase === SWING && t < 1.98) {
        const lerp = clamp(Math.min(t / 0.24, (1.98 - t) / 0.4), 0, 1);
        weight.position.copy(t < 0.24 ? rest : home).lerp(arc(t), lerp);
        pivot.lerp(anchor.clone().add(new T.Vector3(0, 7.7, 0)), lerp);
      } else weight.position.copy(home);
      if (phase === SWING && t > 1.58 && t < 1.98) {
        const lift = 3.4 * Math.sin((pi * (t - 1.58)) / 0.4);
        weight.position.y += lift;
        pivot.y += lift;
      }
      const cord = pivot.sub(weight.position);
      chain.position.copy(weight.position).addScaledVector(cord, 0.5);
      chain.scale.y = cord.length();
      chain.quaternion.setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        cord.normalize(),
      );
      dust.forEach((o, i) => {
        const v = elapsedHit;
        o.visible = phase === SWING && hitTime >= 0 && v < 0.68;
        if (!o.visible) return;
        const a = i * 2.4,
          r = (2 + (i % 7)) * v;
        o.position.set(
          hitPoint.x + Math.sin(a) * r,
          hitPoint.y + v * (3 + (i % 5) - 8 * v),
          hitPoint.z + Math.cos(a) * r,
        );
        o.scale.setScalar((0.7 - v) * (0.2 + (i % 4) * 0.11));
      });
      const goal = levels[level].target;
      const hint =
        phase === READY
          ? shots === 3
            ? "点楼块挥锤 · 拖动旋转"
            : "已拆 " + rate + "% · 换个位置再试"
          : phase === SWING
            ? "已拆 " + rate + "%"
            : phase >= EXTRA
              ? "已拆 " + rate + "% · 可继续冲分"
              : rate >= goal
                ? (level === 2 ? "全部通过！" : "通过！") +
                  " 已拆 " +
                  rate +
                  "%"
                : "已拆 " + rate + "% · 可重试本关";
      status(
        bank + rate,
        "第 " + (level + 1) + " 关 · " + shots + " 锤",
        levels[level].name + " · 目标 " + goal + "% · " + hint,
        phase,
      );
    },
  };
}
