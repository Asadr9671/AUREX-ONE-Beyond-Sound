// Node 22.14+ with --experimental-strip-types. Export the same assembly used on screen.
import { mkdir, writeFile } from "node:fs/promises";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { makeHeadphones } from "../src/model.ts";
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend?.();
  }
};
const { root } = makeHeadphones();
const result = await new GLTFExporter().parseAsync(root, { binary: true });
const target = new URL("../public/models/", import.meta.url);
await mkdir(target, { recursive: true });
await writeFile(new URL("aurex-one.glb", target), new Uint8Array(result));
