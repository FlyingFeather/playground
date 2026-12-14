import * as T from "three";
import * as C from "cannon-es";
import { sound } from "./data";
import { clamp, type Stage, type SceneGame } from "./engine";

export default function cat({
  scene,
  camera,
  shadows,
  shape,
  group,
  axis,
  status,
  end,
}: Stage): SceneGame {
  scene.background = new T.Color("#89b2b8");
  shadows();
  const world = new C.World({
    gravity: new C.Vec3(0, -18, 0),
    allowSleep: true,
  });
  world.defaultMaterial.friction = 0.62;
  function block(
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    c: number,
    mass = 0,
  ) {
    const body = new C.Body({
      material: world.defaultMaterial,
      mass,
      shape: new C.Box(new C.Vec3(a / 2, b / 2, c / 2)),
      position: new C.Vec3(x, y, z),
    });
    world.addBody(body);
    return body;
  }
  const box = (
    c: string,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    d: number,
  ) => shape(scene, "box", c, x, y, z, a, b, d);
  block(0, -0.3, 0, 14, 0.6, 10);
  for (let i = 0; i < 20; i++)
    box(
      ["#df9b65", "#ebb27d", "#e8a771"][i % 3],
      0,
      -0.1,
      i * 0.5 - 4.75,
      14,
      0.2,
      0.495,
    );
  for (const k of [-1, 1]) {
    block(7.1 * k, 2, 0, 0.2, 4, 10);
    block(0, 2, 5.1 * k, 14, 4, 0.2);
    box("#8dbec0", 7.1 * k, 0.48, 0, 0.2, 0.96, 10);
    box("#ffe2b6", 7.1 * k, 1, 0, 0.24, 0.1, 10);
  }
  box("#69a9af", 0, 2.5, -5.1, 14.4, 5, 0.2);
  box("#fff4d7", 0, 0.18, -4.95, 14, 0.36, 0.14);
  for (let x of [-4, 4]) {
    box("#fff3d5", x, 2.9, -4.96, 3.3, 2.7, 0.16);
    for (let a of [-1, 1])
      for (let b of [-1, 1])
        box("!#c0f2ff", x + a * 0.75, 2.9 + b * 0.6, -4.86, 1.4, 1.1, 0.05);
    for (let a of [-1, 1])
      shape(
        scene,
        "round",
        "#ffbb55",
        x + a * 1.55,
        2.9,
        -4.7,
        0.52,
        3.2,
        0.38,
      );
  }
  box("#fbe2a4", 0, 2.95, -4.92, 2, 1.6, 0.16);
  box("#ec945f", 0, 2.95, -4.82, 1.8, 1.4, 0.06);
  shape(scene, "tube", "#ffe17e", 0, 3, -4.77, 0.93, 0.04, 0.93).rotation.x =
    Math.PI / 2;
  for (let i = 0; i < 3; i++)
    shape(
      scene,
      "tube",
      ["#228992", "#ffefcb", "#e98564"][i],
      0,
      0.01 + i * 0.008,
      0.5,
      6.7 - i * 0.55,
      0.02,
      5 - i * 0.55,
    );
  shape(scene, "round", "#127e89", 0, 0.45, -3.81, 4.3, 0.9, 1.6);
  block(0, 0.45, -3.81, 4.3, 0.9, 1.6);
  shape(scene, "round", "#198b95", 0, 1.21, -4.47, 4.3, 1.5, 0.54);
  for (const k of [-1, 1]) {
    shape(scene, "round", "#1a9297", k * 2, 0.88, -3.8, 0.5, 0.74, 1.7);
    shape(
      scene,
      "round",
      "#ffbc47",
      k * 1.25,
      1.23,
      -3.93,
      0.95,
      0.84,
      0.35,
    ).rotation.z = 0.19 * k;
  }
  const props: { body: C.Body; obj: T.Group; cost: number; scored: boolean }[] =
    [];
  function place(x: number, y: number, z: number, i: number) {
    const g = group(scene);
    const c = ["#fc6c4e", "#4baed0", "#ffe08a", "#fff9ed"][i % 4];
    if (i % 3 === 0) {
      shape(g, "tube", "#fb7852", 0, 0, 0, 0.53, 0.52, 0.53);
      for (let j = -1; j < 2; j++)
        shape(
          g,
          "ball",
          "#4faa53",
          j * 0.18,
          0.39,
          0,
          0.27,
          0.51,
          0.33,
        ).rotation.z = -j * 0.7;
    } else if (i % 3 === 1) {
      shape(g, "tube", c, 0, 0, 0, 0.47, 0.52, 0.47);
      shape(g, "tube", "#603821", 0, 0.26, 0, 0.37, 0.01, 0.37);
      shape(g, "ring", c, 0.25, 0, 0, 0.35, 0.35, 0.88);
    } else {
      shape(g, "ball", c, 0, 0, 0, 0.6, 0.55, 0.6);
      shape(g, "tube", c, 0, 0.24, 0, 0.29, 0.28, 0.29);
    }
    const body = block(x, y + 0.28, z, 0.47, 0.52, 0.47, 0.32);
    props.push({ body, obj: g, cost: [680, 360, 1290][i % 3], scored: false });
  }
  for (const [x, z, w, d, h] of [
    [0, 0.25, 3.8, 1.85, 0.77],
    [-5, -2.75, 2.65, 1.2, 1],
    [5, -2.75, 2.65, 1.2, 1],
    [-5, 2, 1.8, 2.2, 0.7],
    [5, 2, 1.8, 2.2, 0.7],
  ]) {
    block(x, h / 2, z, w, h, d);
    shape(scene, "round", "#ffe4b6", x, h - 0.1, z, w, 0.2, d);
    for (let k of [-1, 1])
      for (let j of [-1, 1])
        box(
          "#955631",
          x + k * w * 0.39,
          h / 2 - 0.09,
          z + j * d * 0.35,
          0.14,
          h - 0.18,
          0.14,
        );
    for (let a = -1; a <= 1; a++)
      place(x + a * w * 0.32, h, z + (a === 0 ? 0.19 : -0.14), props.length);
  }
  const player = new C.Body({
    material: new C.Material({ friction: 0 }),
    mass: 2,
    shape: new C.Sphere(0.41),
    position: new C.Vec3(0, 0.43, 3),
    fixedRotation: true,
    allowSleep: false,
  });
  world.addBody(player);
  const kitty = group(scene),
    orange = "#ff912a",
    cream = "#fff2d9";
  shape(kitty, "ball", orange, 0, 0.47, -0.12, 0.82, 0.85, 1.16);
  const head = group(kitty, 0, 0.93, 0.32);
  shape(head, "ball", orange, 0, 0, 0, 1.16, 1, 0.95);
  for (let s of [-1, 1]) {
    shape(head, "cone", orange, 0.4 * s, 0.46, 0, 0.46, 0.52, 0.38).rotation.z =
      -s * 0.3;
    shape(
      head,
      "cone",
      "#ffbac1",
      0.4 * s,
      0.46,
      0.068,
      0.29,
      0.34,
      0.3,
    ).rotation.z = -s * 0.3;
    shape(head, "ball", "#301823", s * 0.236, 0.04, 0.426, 0.16, 0.23, 0.12);
    shape(
      head,
      "ball",
      "!#fff",
      s * 0.236 - 0.025,
      0.08,
      0.48,
      0.06,
      0.07,
      0.05,
    );
    shape(head, "ball", cream, s * 0.108, -0.135, 0.435, 0.32, 0.26, 0.18);
    for (let j of [-1, 1])
      shape(kitty, "ball", cream, 0.26 * s, 0.165, j * 0.29, 0.29, 0.32, 0.38);
  }
  shape(head, "ball", "#de5953", 0, -0.088, 0.542, 0.12, 0.09, 0.07);
  const tail = group(kitty, 0, 0.45, -0.59);
  for (let i = 0; i < 6; i++)
    shape(
      tail,
      "ball",
      i === 5 ? cream : i % 2 ? orange : "#eb6c19",
      0,
      0.12 * i,
      -0.09 * i,
      0.24,
      0.29,
      0.23,
    );
  let elapsed = 0,
    score = 0,
    count = 0,
    dash = 0,
    angle = Math.PI * 0.15,
    grounded = false,
    msg = "",
    until = 0;
  return {
    action(id) {
      if (id === "action" && grounded) {
        player.velocity.y = 6.6;
        grounded = false;
        sound(330);
      }
      if (id === "dash" && dash <= 0) {
        dash = 0.56;
        sound(245);
      }
    },
    tick(dt) {
      elapsed += dt;
      dash -= dt;
      const dx = axis("right", "left"),
        dz = axis("down", "up");
      if (dx || dz) angle = Math.atan2(dx, dz);
      const speed = dash > 0.36 ? 12 : dx || dz ? 5.5 : 0;
      player.velocity.x = Math.sin(angle) * speed;
      player.velocity.z = Math.cos(angle) * speed;
      world.step(1 / 90, dt, 7);
      grounded = world.contacts.some(
        (c) =>
          (c.bi === player && c.ni.y < -0.55) ||
          (c.bj === player && c.ni.y > 0.55),
      );
      const { x, y, z } = player.position;
      kitty.position.set(x, y - 0.4, z);
      kitty.rotation.y = angle;
      tail.rotation.z = Math.sin(elapsed * 5) * 0.47;
      head.rotation.z = Math.sin(elapsed * (speed ? 15 : 3)) * 0.08;
      for (const p of props) {
        const { body, obj } = p;
        obj.position.copy(body.position);
        obj.quaternion.copy(body.quaternion);
        if (!p.scored && body.position.y < 0.43) {
          p.scored = true;
          score += p.cost;
          count++;
          msg = "物品落地  +" + p.cost + " 元";
          until = elapsed + 1.2;
          sound(380 + count * 30, 0.2);
        }
      }
      const follow = clamp(1.45 - camera.aspect, 0, 1);
      camera.position.set(
        x * follow,
        10 - follow * 2,
        11 + z * follow - follow * 4,
      );
      camera.lookAt(x * follow, 0, z * follow - 0.35);
      status(
        score,
        Math.ceil(120 - elapsed) + " 秒 · " + count + "/15",
        until > elapsed
          ? msg
          : "方向键移动 · 空格跳跃 · Shift 扑击 · 撞落桌上物品",
      );
      if (elapsed >= 120 || count === props.length)
        end(
          score,
          (count === 15 ? "客厅清空！" : "主人回来了！") +
            " 共打翻 " +
            count +
            " 件物品。",
        );
    },
  };
}
