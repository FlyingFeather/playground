import * as T from "three";
import { sound } from "./data";
import { clamp, type Stage, type SceneGame } from "./engine";
export default function race(
  {
    scene,
    camera,
    sky,
    sun,
    shape,
    group,
    tree,
    keys,
    axis,
    status,
    end,
  }: Stage,
  index: number,
): SceneGame {
  const night = index === 3;
  scene.background = new T.Color(night ? "#171137" : "#82d7ff");
  scene.fog = new T.Fog(
    night ? "#412a69" : "#e5f8ff",
    night ? 16 : 26,
    night ? 75 : 95,
  );
  if (night) {
    sky.color.set("#b1a0ff");
    sun.color.set("#fb83ea");
  }
  const random = (n: number) => Math.sin(n * 324.44) * 0.5 + 0.5;
  const lit = ["!#ff52bb", "!#5eeeff", "!#ffbb59"];
  function car(parent: T.Object3D, c: string) {
    const g = group(parent);
    shape(g, "round", c, 0, 0.48, 0, 1.86, 0.64, 3.65);
    shape(g, "round", "#191635", 0, 0.9, 0.16, 1.64, 0.68, 1.95);
    shape(g, "round", c, 0, 1.23, 0.16, 1.48, 0.12, 1.45);
    shape(g, "box", "#171828", 0, 0.35, 1.81, 1.8, 0.18, 0.15);
    shape(g, "box", "!#f4d69e", 0, 0.53, 1.83, 0.42, 0.16, 0.05);
    for (let i of [-1, 1]) {
      for (let k of [-1, 1])
        shape(
          g,
          "tube",
          "#181528",
          i * 0.87,
          0.32,
          k * 1.16,
          0.64,
          0.26,
          0.64,
        ).rotation.z = Math.PI / 2;
      shape(g, "box", "!#ff205a", i * 0.57, 0.66, 1.797, 0.52, 0.16, 0.09);
      shape(g, "box", "!#ffe8ad", i * 0.62, 0.67, -1.79, 0.46, 0.14, 0.09);
    }
    return g;
  }
  const player = group(scene);
  if (night) {
    const body = car(player, "#a359ff");
    for (let k of [-1, 1])
      shape(body, "box", "#202238", 0.62 * k, 0.86, 1.53, 0.1, 0.4, 0.14);
    shape(body, "box", "#c675ff", 0, 1.07, 1.56, 2.04, 0.1, 0.33);
  } else {
    shape(player, "round", "#e02f32", 0, 0.09, 0, 1.94, 0.13, 0.58);
    for (let s of [-1, 1]) {
      shape(
        player,
        "round",
        "#233254",
        s * 0.33,
        0.42,
        0,
        0.32,
        0.71,
        0.38,
      ).rotation.z = s * 0.25;
      shape(
        player,
        "round",
        "#ff5b26",
        s * 0.58,
        1.07,
        0,
        0.76,
        0.26,
        0.29,
      ).rotation.z = -s * 0.41;
      shape(player, "ball", "#252033", s * 0.91, 0.92, 0, 0.31, 0.32, 0.34);
    }
    shape(player, "round", "#fe5524", 0, 1, 0, 0.84, 0.85, 0.61);
    shape(player, "ball", "#192947", 0, 1.68, 0, 0.77, 0.8, 0.79);
    shape(player, "round", "#254977", 0, 1, 0.33, 0.57, 0.66, 0.29);
    shape(player, "box", "#ffb542", 0, 1.68, 0.35, 0.59, 0.12, 0.1);
  }
  // Pool spray and skid particles so the animation never allocates a mesh per frame.
  const spray = Array.from({ length: 34 }, (_, i) =>
    shape(
      scene,
      "rock",
      night ? (i % 2 ? "!#ff61fc" : "!#55e8ff") : "!#ffffff",
      0,
      0,
      0,
      0.08,
      0.08,
      0.08,
    ),
  );
  const snowflakes = night
    ? []
    : Array.from({ length: 84 }, (_, i) =>
        shape(
          scene,
          "rock",
          "!#ffffff",
          Math.sin(i * 357) * 11,
          random(i) * 9,
          0,
          0.052,
          0.052,
          0.052,
        ),
      );
  const shadow = shape(
    scene,
    "ball",
    night ? "#692e99" : "#7599c2",
    0,
    0.035,
    0,
    2,
    0.03,
    night ? 3.8 : 0.7,
  );
  shape(scene, "ball", night ? "!#ffc3fc" : "!#fff8db", -14, 18, -56, 9, 9, 9);
  if (!night)
    for (let i = -5; i <= 5; i++) {
      const h = 14 + random(i) * 21;
      shape(scene, "cone", "#a1b5d8", i * 12, 0, -65, 36, 2 * h, 40);
      shape(scene, "cone", "#fff", i * 12, h * 0.7, -65, 11, 2 * h * 0.3, 12);
    }
  const rows = Array.from({ length: 24 }, (_, i) => {
    const r = group(scene);
    shape(
      r,
      "box",
      night ? "#25243e" : "#c6e1f4",
      0,
      -0.12,
      0,
      night ? 14 : 46,
      0.24,
      4.08,
    );
    for (let k of [-1, 1]) {
      if (night) {
        shape(r, "box", "#42476c", k * 6.9, 0.35, 0, 0.44, 0.72, 4.03);
        shape(
          r,
          "box",
          lit[k === 1 ? 1 : 0],
          k * 6.9,
          0.76,
          0,
          0.22,
          0.08,
          4.03,
        );
        shape(r, "box", "!#aaacd8", k * 2.05, 0.015, 0, 0.1, 0.022, 1.68);
        shape(
          r,
          "box",
          k > 0 ? "#314365" : "#502959",
          k * 5.3,
          0.006,
          0,
          random(i) * 1.5,
          0.01,
          3.97,
        );
        const h = 6 + random(i * k + 5) * 22;
        shape(r, "box", "#171730", k * 11, h / 2, 0, 6, h, 3.92);
        shape(
          r,
          "box",
          lit[i % 3],
          k * 7.96,
          h * 0.48,
          1.2,
          0.09,
          h * 0.91,
          0.33,
        );
        for (let j = 0; j < 4; j++)
          shape(
            r,
            "box",
            lit[(i + 1) % 3],
            k * 7.95,
            2 + j * 1.45,
            0,
            0.09,
            0.28,
            1.45,
          );
      } else {
        shape(r, "ball", "#a1bfd8", k * 8, 0.014, 0, 4, 0.01, 1.36);
        tree(
          r,
          k * (7.8 + random(i * k) * 3),
          0,
          0,
          1.55 + random(i) * 2,
          true,
        );
        shape(r, "box", "#5993c3", k * 6.63, 0.34, 0, 0.08, 0.68, 0.08);
        shape(r, "box", "#ff6141", k * 6.63, 0.79, 0, 0.16, 0.23, 0.16);
      }
    }
    return r;
  });
  const obstacles = Array.from({ length: 6 }, (_, i) => {
    const obj = group(scene),
      ring = !night && i % 3 === 1,
      rock = !night && i % 3 === 2;
    if (night) car(obj, ["#f43559", "#4781fa", "#ffb33d"][i % 3]);
    else if (ring) shape(obj, "ring", "!#ffad00", 0, 1.21, 0, 2, 2, 2);
    else if (rock) shape(obj, "rock", "#626a86", 0, 0.38, 0, 2.6, 1.72, 2.25);
    else {
      tree(obj, 0, 0, 0, 2.3, true);
      shape(obj, "box", "#f44331", 0, 0.74, 0.24, 0.5, 0.33, 0.14);
    }
    if (!ring)
      shape(
        obj,
        "ball",
        night ? "#111127" : "#97b7d6",
        0,
        0.032,
        0,
        night ? 2.1 : 3,
        0.018,
        night ? 4.1 : 1.6,
      );
    return { obj, ring, rock, lane: ((i % 3) - 1) * 4, depth: 30 + i * 15 };
  });
  let x = 0,
    v = 0,
    distance = 0,
    lives = 3,
    invincible = 0,
    jump = 0,
    vy = 0,
    charge = 0,
    boost = 0,
    bonus = 0,
    elapsed = 0,
    started = false;
  const bend = (s: number) =>
    night ? Math.sin(s * 0.028) * 6 : Math.sin(s * 0.013) * 3;
  function damage() {
    if (invincible > 0) return;
    lives--;
    invincible = 1.8;
    sound(90, 0.38);
  }
  return {
    action(id) {
      started = true;
      if (!night && id === "action" && jump === 0) {
        vy = 8.5;
        sound(460);
      }
    },
    tick(dt) {
      elapsed += dt;
      if (elapsed > 3) started = true;
      const steer = axis("right", "left"),
        drift = night && keys.has("action") && !!steer;
      if (drift) charge = Math.min(1, charge + dt * 0.57);
      if (!keys.has("action") && charge > 0.16) {
        boost = charge * 2;
        charge = 0;
        sound(800);
      }
      boost = Math.max(0, boost - dt);
      const speed = started
        ? (night ? 23 : 14) + Math.min(19, distance * 0.009) + (boost ? 12 : 0)
        : 0;
      distance += speed * dt;
      invincible -= dt;
      v +=
        (steer * (night ? 13 : 10) - v) * Math.min(1, dt * (drift ? 3.7 : 9));
      x +=
        v * dt - (night ? Math.cos(distance * 0.028) * 0.135 * dt * speed : 0);
      if (Math.abs(x) > 5.92) {
        damage();
        x = Math.sign(x) * 5.85;
        v = -Math.sign(x) * 3;
      }
      jump = Math.max(0, jump + vy * dt);
      vy = jump === 0 ? 0 : vy - 20 * dt;
      for (let i = 0; i < spray.length; i++) {
        const p = spray[i],
          t = (i / spray.length + elapsed * 1.8) % 1,
          side = i % 2 ? 1 : -1;
        p.visible = started && (night ? drift || boost > 0 : jump === 0);
        if (!p.visible) continue;
        p.position.set(
          x + side * (0.69 + t * random(i) * 1.3) - v * t * 0.22,
          0.12 + Math.sin(Math.PI * t) * random(i) * 0.65,
          (night ? 1.7 : 0.13) + t * 3,
        );
        p.scale.setScalar(0.05 + 0.13 * (1 - t));
        if (night) p.scale.z = 0.55;
      }
      snowflakes.forEach((f, i) => {
        f.position.z = ((distance * 0.85 + i * 14.47) % 38) - 32;
        f.position.y = 9 - ((elapsed * 1.22 + random(i) * 9) % 9);
      });
      player.position.set(x, jump, 0);
      shadow.position.x = x;
      player.rotation.y = -v * (drift ? 0.046 : 0.018);
      player.rotation.z = -v * (night ? 0.004 : 0.026);
      player.visible = invincible <= 0 || Math.floor(elapsed * 10) % 2 === 0;
      const curve = (d: number) => bend(distance + d) - bend(distance);
      rows.forEach((r, i) => {
        const d = i * 4 - (distance % 4) - 8;
        r.position.set(curve(d), 0, -d);
        r.rotation.y = -Math.atan((curve(d + 2) - curve(d - 2)) / 4);
      });
      for (const o of obstacles) {
        o.depth -= speed * dt * (night ? 0.7 : 1);
        if (o.depth < -7) {
          o.depth += 90;
          o.lane = (Math.floor(Math.random() * 3) - 1) * 4;
        }
        o.obj.position.set(o.lane + curve(o.depth), 0, -o.depth);
        if (o.ring) o.obj.rotation.y = elapsed * 3;
        if (
          Math.abs(o.depth) < (night ? 3 : 1) &&
          Math.abs(o.obj.position.x - x) < (night ? 1.7 : 1.35)
        ) {
          if (o.ring) {
            bonus += 50;
            o.depth = -8;
            sound(920);
          } else if (!o.rock || jump < 1.07) damage();
        }
      }
      const zoom = camera.aspect < 0.85 ? 3 : 0;
      camera.position.set(x * 0.84, 4.4 + zoom * 0.45, 8.6 + zoom);
      camera.lookAt(x * 0.72 + curve(18) * 0.52, 1, -9);
      const score = Math.floor(distance) + bonus;
      status(
        score,
        "♥ " +
          lives +
          (night
            ? " · " + Math.floor(speed * 3.6) + " km/h"
            : " · 奖励 " + bonus),
        !started
          ? "左右键出发 · " + Math.ceil(3 - elapsed)
          : night
            ? boost
              ? "氮气加速！"
              : drift
                ? "漂移蓄能 " + Math.floor(charge * 100) + "%"
                : "左右转向 · 转弯时按住空格漂移，松开加速"
            : "左右转向 · 空格跳过石头 · 金环 +50 米",
      );
      if (!lives)
        end(
          score,
          night
            ? "本次行驶 " + score + " 米，试试更早入弯。"
            : "滑行 " +
                Math.floor(distance) +
                " 米，金环奖励 " +
                bonus +
                " 米。",
        );
    },
  };
}
