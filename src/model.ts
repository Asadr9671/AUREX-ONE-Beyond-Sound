import * as T from "three";

export const finishes = [
  "Obsidian Black",
  "Titanium Silver",
  "Champagne Gold",
] as const;
export const metals = ["#37383a", "#c4c2be", "#bf9d75"];
export function makeHeadphones() {
  const root = new T.Group();
  root.name = "AUREX_ONE";
  const metal = new T.MeshStandardMaterial({
    color: metals[1],
    metalness: 0.92,
    roughness: 0.26,
  });
  const steel = new T.MeshStandardMaterial({
    color: 0x888986,
    metalness: 0.95,
    roughness: 0.22,
  });
  const dark = new T.MeshStandardMaterial({
    color: 0x202022,
    metalness: 0.12,
    roughness: 0.56,
  });
  const rubber = new T.MeshStandardMaterial({
    color: 0x111214,
    roughness: 0.76,
  });
  const copper = new T.MeshStandardMaterial({
    color: 0xac7849,
    metalness: 0.75,
    roughness: 0.38,
  });
  const mesh = (
    p: T.Object3D,
    name: string,
    g: T.BufferGeometry,
    m: T.Material,
  ) => {
    const obj = new T.Mesh(g, m);
    obj.name = name;
    p.add(obj);
    return obj;
  };
  function tube(
    p: T.Object3D,
    name: string,
    pts: T.Vector3[],
    radius: number,
    mat: T.Material,
  ) {
    return mesh(
      p,
      name,
      new T.TubeGeometry(new T.CatmullRomCurve3(pts), 48, radius, 9, false),
      mat,
    );
  }
  // Sweep a rounded rectangular leather strap along the crown.
  function band(
    name: string,
    rx: number,
    ry: number,
    w: number,
    thick: number,
    mat: T.Material,
  ) {
    const vertices: number[] = [],
      indices: number[] = [];
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI;
      for (let j = 0; j <= 16; j++) {
        const b = (j / 16) * Math.PI * 2,
          profile = (x: number) => Math.sign(x) * Math.pow(Math.abs(x), 0.48);
        const d = thick * profile(Math.cos(b));
        vertices.push(
          (rx + d) * Math.cos(a),
          0.04 + (ry + d) * Math.sin(a),
          w * profile(Math.sin(b)),
        );
        if (i && j) {
          const k = i * 17 + j;
          indices.push(k - 18, k - 17, k, k - 18, k, k - 1);
        }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    mat.side = T.DoubleSide;
    mesh(root, name, g, mat);
  }
  band("Crown", 1.12, 1.65, 0.245, 0.073, metal);
  band("Headband padding", 1.055, 1.55, 0.238, 0.067, dark);
  const moving: { obj: T.Group; side: number; offset: number }[] = [];
  for (const dir of [-1, 1]) {
    const side = new T.Group();
    root.add(side);
    side.name = dir === 1 ? "Right" : "Left";
    side.position.set(dir * 1.02, -0.43, 0);
    side.rotation.z = dir * 0.11;
    const layer = (name: string, offset: number) => {
      const obj = new T.Group();
      obj.name = name;
      side.add(obj);
      moving.push({ obj, side: dir, offset });
      return obj;
    };
    function oval(
      p: T.Group,
      name: string,
      x: number,
      rx: number,
      ry: number,
      rz: number,
      m: T.Material,
    ) {
      const o = mesh(p, name, new T.SphereGeometry(1, 52, 32), m);
      o.position.x = dir * x;
      o.scale.set(rx, ry, rz);
      return o;
    }
    function ring(
      p: T.Group,
      name: string,
      x: number,
      r: number,
      h: number,
      d: number,
      m: T.Material,
    ) {
      const pts = Array.from(
        { length: 49 },
        (_, i) =>
          new T.Vector3(
            dir * x,
            h * Math.cos((i / 48) * 2 * Math.PI),
            d * Math.sin((i / 48) * 2 * Math.PI),
          ),
      );
      return tube(p, name, pts, r, m);
    }
    const shell = layer("Brushed titanium enclosure", 0.65),
      driver = layer("Driver assembly", 0.07),
      pad = layer("Memory foam cushion", -0.67);
    oval(shell, "Outer cup", 0.11, 0.22, 0.76, 0.558, metal);
    ring(shell, "Chamfer", 0.085, 0.016, 0.748, 0.548, steel);
    oval(driver, "Baffle", -0.025, 0.11, 0.716, 0.516, rubber);
    oval(driver, "Diaphragm", -0.113, 0.04, 0.46, 0.36, steel);
    for (let i = 1; i <= 6; i++)
      ring(
        driver,
        "Voice coil " + i,
        -0.148,
        0.009,
        0.05 * i,
        0.042 * i,
        copper,
      );
    ring(pad, "Leather earpad", -0.176, 0.143, 0.558, 0.386, dark);
    ring(pad, "Pad stitching", -0.232, 0.007, 0.679, 0.5, rubber);
    for (const z of [-1, 1]) {
      tube(
        side,
        "Yoke",
        [
          new T.Vector3(dir * 0.045, 0.7, 0),
          new T.Vector3(dir * 0.125, 0.66, 0.22 * z),
          new T.Vector3(dir * 0.13, 0.37, 0.47 * z),
          new T.Vector3(dir * 0.135, 0.08, 0.54 * z),
        ],
        0.034,
        steel,
      );
    }
    const rocker = mesh(
      shell,
      "Volume rocker",
      new T.CapsuleGeometry(0.034, 0.17, 4, 10),
      dark,
    );
    rocker.position.set(dir * 0.13, -0.22, 0.516);
    for (let i = 0; i < 6; i++)
      oval(shell, "Vent " + i, 0.16, 0.012, 0.018, 0.012, rubber).position.set(
        dir * 0.16,
        -0.62 + i * 0.032,
        0.27 + i * 0.016,
      );
  }
  root.position.y = -0.32;
  return { root, metal, moving };
}
