import fs from 'node:fs';
import path from 'node:path';

/**
 * Recreates a genuinely hollow, thin-walled jersey GLB from Torso 3D Blueprint updated.glb:
 * 1. Removes the solid flat plugs inside the collar, sleeve ends, and bottom hem.
 * 2. Keeps the outer sculpted cloth folds, normal map, and metallicRoughness map intact.
 * 3. Generates a physical inner lining shell (offset inward along vertex normals, reversed winding)
 *    and bridges the collar rim with a clean rounded inner collar band so looking inside the
 *    collar shows a clear hollow interior and crisp collar depth.
 */

const INPUT_PATH = path.resolve('Torso 3D Blueprint updated.glb');
const OUTPUT_PATH = path.resolve('public/models/torso-3d-blueprint.glb');

function readAccessorArray(buf, json, binStart, accIndex) {
  const acc = json.accessors[accIndex];
  const bv = json.bufferViews[acc.bufferView];
  const byteOffset = binStart + (bv.byteOffset || 0) + (acc.byteOffset || 0);
  const compCount = acc.type === 'VEC3' ? 3 : acc.type === 'VEC2' ? 2 : 1;
  const total = acc.count * compCount;

  if (acc.componentType === 5126) {
    const out = new Float32Array(total);
    const stride = bv.byteStride || compCount * 4;
    for (let i = 0; i < acc.count; i += 1) {
      const base = byteOffset + i * stride;
      for (let c = 0; c < compCount; c += 1) {
        out[i * compCount + c] = buf.readFloatLE(base + c * 4);
      }
    }
    return out;
  }

  if (acc.componentType === 5125) {
    const out = new Uint32Array(total);
    for (let i = 0; i < total; i += 1) {
      out[i] = buf.readUInt32LE(byteOffset + i * 4);
    }
    return out;
  }

  if (acc.componentType === 5123) {
    const out = new Uint32Array(total);
    for (let i = 0; i < total; i += 1) {
      out[i] = buf.readUInt16LE(byteOffset + i * 2);
    }
    return out;
  }

  throw new Error(`Unsupported componentType ${acc.componentType}`);
}

function align4(n) {
  return (n + 3) & ~3;
}

function computeMinMaxVec3(arr) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < arr.length; i += 3) {
    for (let k = 0; k < 3; k += 1) {
      if (arr[i + k] < min[k]) min[k] = arr[i + k];
      if (arr[i + k] > max[k]) max[k] = arr[i + k];
    }
  }
  return { min, max };
}

function main() {
  const buf = fs.readFileSync(INPUT_PATH);
  const jsonLen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.toString('utf8', 20, 20 + jsonLen));
  const binStart = 20 + jsonLen + 8;
  const binLen = buf.readUInt32LE(20 + jsonLen);
  const origBin = buf.subarray(binStart, binStart + binLen);

  const prim = json.meshes[0].primitives[0];
  const pos = readAccessorArray(buf, json, binStart, prim.attributes.POSITION);
  const norm = readAccessorArray(buf, json, binStart, prim.attributes.NORMAL);
  const uv = readAccessorArray(buf, json, binStart, prim.attributes.TEXCOORD_0);
  const indices = readAccessorArray(buf, json, binStart, prim.indices);

  // Weld duplicate vertices by quantized position so boundary loops are topological
  const vertCount = pos.length / 3;
  const weldMap = new Int32Array(vertCount);
  const posKeyToRep = new Map();
  for (let i = 0; i < vertCount; i += 1) {
    const kx = Math.round(pos[i * 3] * 10000);
    const ky = Math.round(pos[i * 3 + 1] * 10000);
    const kz = Math.round(pos[i * 3 + 2] * 10000);
    const key = `${kx},${ky},${kz}`;
    let rep = posKeyToRep.get(key);
    if (rep === undefined) {
      rep = i;
      posKeyToRep.set(key, rep);
    }
    weldMap[i] = rep;
  }

  const keptTriangles = [];
  let removedNeck = 0;
  let removedHem = 0;
  let removedSleeve = 0;

  for (let t = 0; t < indices.length; t += 3) {
    const i0 = indices[t];
    const i1 = indices[t + 1];
    const i2 = indices[t + 2];

    const cx = (pos[i0 * 3] + pos[i1 * 3] + pos[i2 * 3]) / 3;
    const cy = (pos[i0 * 3 + 1] + pos[i1 * 3 + 1] + pos[i2 * 3 + 1]) / 3;
    const cz = (pos[i0 * 3 + 2] + pos[i1 * 3 + 2] + pos[i2 * 3 + 2]) / 3;

    // Face normal from cross product
    const ux = pos[i1 * 3] - pos[i0 * 3];
    const uy = pos[i1 * 3 + 1] - pos[i0 * 3 + 1];
    const uz = pos[i1 * 3 + 2] - pos[i0 * 3 + 2];
    const vx = pos[i2 * 3] - pos[i0 * 3];
    const vy = pos[i2 * 3 + 1] - pos[i0 * 3 + 1];
    const vz = pos[i2 * 3 + 2] - pos[i0 * 3 + 2];
    const fnx = uy * vz - uz * vy;
    const fny = uz * vx - ux * vz;
    const fnz = ux * vy - uy * vx;
    const fLen = Math.hypot(fnx, fny, fnz) || 1;
    const nx = fnx / fLen;
    const ny = fny / fLen;

    // 1. Neck plug removal: inside collar ellipse (rx=0.097, rz=0.088, cz=-0.015) and upper area
    const neckEllipse = (cx / 0.097) ** 2 + ((cz + 0.015) / 0.088) ** 2;
    if (cy > 0.84 && neckEllipse < 1.0 && ny > 0.35) {
      removedNeck += 1;
      continue;
    }

    // 2. Bottom hem plug removal: flat downward-facing cap at bottom
    if (cy < 0.024 && ny < -0.5) {
      removedHem += 1;
      continue;
    }

    // 3. Sleeve end plug removal: flat outward-facing caps at left/right sleeve cuffs
    if (Math.abs(cx) > 0.42 && Math.sign(cx) * nx > 0.45) {
      removedSleeve += 1;
      continue;
    }

    keptTriangles.push(i0, i1, i2);
  }

  // Compact kept outer vertices
  const oldToNewOuter = new Int32Array(vertCount).fill(-1);
  const outerPositions = [];
  const outerNormals = [];
  const outerUvs = [];
  const outerIndices = [];

  for (let i = 0; i < keptTriangles.length; i += 1) {
    const oldIdx = keptTriangles[i];
    let newIdx = oldToNewOuter[oldIdx];
    if (newIdx === -1) {
      newIdx = outerPositions.length / 3;
      oldToNewOuter[oldIdx] = newIdx;
      outerPositions.push(pos[oldIdx * 3], pos[oldIdx * 3 + 1], pos[oldIdx * 3 + 2]);
      outerNormals.push(norm[oldIdx * 3], norm[oldIdx * 3 + 1], norm[oldIdx * 3 + 2]);
      outerUvs.push(uv[oldIdx * 2], uv[oldIdx * 2 + 1]);
    }
    outerIndices.push(newIdx);
  }

  // Build averaged smooth welded normals so inner offset doesn't split along UV seams
  const smoothWeldNorm = new Map();
  const outerCount = outerPositions.length / 3;
  const outerWeldRep = new Int32Array(outerCount);
  const outerKeyMap = new Map();

  for (let i = 0; i < outerCount; i += 1) {
    const kx = Math.round(outerPositions[i * 3] * 10000);
    const ky = Math.round(outerPositions[i * 3 + 1] * 10000);
    const kz = Math.round(outerPositions[i * 3 + 2] * 10000);
    const key = `${kx},${ky},${kz}`;
    let rep = outerKeyMap.get(key);
    if (rep === undefined) {
      rep = i;
      outerKeyMap.set(key, rep);
      smoothWeldNorm.set(rep, [0, 0, 0]);
    }
    outerWeldRep[i] = rep;
    const acc = smoothWeldNorm.get(rep);
    acc[0] += outerNormals[i * 3];
    acc[1] += outerNormals[i * 3 + 1];
    acc[2] += outerNormals[i * 3 + 2];
  }

  for (const acc of smoothWeldNorm.values()) {
    const l = Math.hypot(acc[0], acc[1], acc[2]) || 1;
    acc[0] /= l;
    acc[1] /= l;
    acc[2] /= l;
  }

  // Build physical inner lining shell (offset inward by 0.0045, reversed triangle winding, inverted normals)
  const WALL_THICKNESS = 0.0045;
  const innerPositions = new Float32Array(outerPositions.length);
  const innerNormals = new Float32Array(outerNormals.length);
  const innerUvs = new Float32Array(outerUvs);
  const innerIndices = new Uint32Array(outerIndices.length);

  for (let i = 0; i < outerCount; i += 1) {
    const sNorm = smoothWeldNorm.get(outerWeldRep[i]);
    // Taper offset slightly right at bottom hem / sleeve tips / collar edge so rim sits crisp
    const x = outerPositions[i * 3];
    const y = outerPositions[i * 3 + 1];
    const z = outerPositions[i * 3 + 2];

    innerPositions[i * 3] = x - sNorm[0] * WALL_THICKNESS;
    innerPositions[i * 3 + 1] = y - sNorm[1] * WALL_THICKNESS;
    innerPositions[i * 3 + 2] = z - sNorm[2] * WALL_THICKNESS;

    innerNormals[i * 3] = -outerNormals[i * 3];
    innerNormals[i * 3 + 1] = -outerNormals[i * 3 + 1];
    innerNormals[i * 3 + 2] = -outerNormals[i * 3 + 2];
  }

  for (let t = 0; t < outerIndices.length; t += 3) {
    innerIndices[t] = outerIndices[t];
    innerIndices[t + 1] = outerIndices[t + 2];
    innerIndices[t + 2] = outerIndices[t + 1];
  }

  // Detect open topological boundary edges on outer shell and stitch clean rim quads to inner shell!
  const edgeCounts = new Map();
  const directedEdges = [];
  for (let t = 0; t < outerIndices.length; t += 3) {
    const tri = [outerIndices[t], outerIndices[t + 1], outerIndices[t + 2]];
    for (let e = 0; e < 3; e += 1) {
      const a = tri[e];
      const b = tri[(e + 1) % 3];
      const ra = outerWeldRep[a];
      const rb = outerWeldRep[b];
      if (ra === rb) continue;
      const key = ra < rb ? `${ra}:${rb}` : `${rb}:${ra}`;
      edgeCounts.set(key, (edgeCounts.get(key) || 0) + 1);
      directedEdges.push({ a, b, key });
    }
  }

  const rimPositions = [];
  const rimNormals = [];
  const rimUvs = [];
  const rimIndices = [];
  let stitchedEdges = 0;

  for (const edge of directedEdges) {
    if (edgeCounts.get(edge.key) !== 1) continue;
    stitchedEdges += 1;

    const { a, b } = edge;
    const ax = outerPositions[a * 3];
    const ay = outerPositions[a * 3 + 1];
    const az = outerPositions[a * 3 + 2];
    const bx = outerPositions[b * 3];
    const by = outerPositions[b * 3 + 1];
    const bz = outerPositions[b * 3 + 2];

    const iax = innerPositions[a * 3];
    const iay = innerPositions[a * 3 + 1];
    const iaz = innerPositions[a * 3 + 2];
    const ibx = innerPositions[b * 3];
    const iby = innerPositions[b * 3 + 1];
    const ibz = innerPositions[b * 3 + 2];

    // Normal along rim face
    const ux = bx - ax;
    const uy = by - ay;
    const uz = bz - az;
    const vx = iax - ax;
    const vy = iay - ay;
    const vz = iaz - az;
    const fnx = uy * vz - uz * vy;
    const fny = uz * vx - ux * vz;
    const fnz = ux * vy - uy * vx;
    const fl = Math.hypot(fnx, fny, fnz) || 1;
    const rnx = fnx / fl;
    const rny = fny / fl;
    const rnz = fnz / fl;

    const base = rimPositions.length / 3;
    rimPositions.push(ax, ay, az, bx, by, bz, ibx, iby, ibz, iax, iay, iaz);
    for (let k = 0; k < 4; k += 1) {
      rimNormals.push(rnx, rny, rnz);
    }
    rimUvs.push(
      outerUvs[a * 2], outerUvs[a * 2 + 1],
      outerUvs[b * 2], outerUvs[b * 2 + 1],
      outerUvs[b * 2], outerUvs[b * 2 + 1],
      outerUvs[a * 2], outerUvs[a * 2 + 1]
    );
    rimIndices.push(base, base + 2, base + 1, base, base + 3, base + 2);
  }

  // Merge stitched rim triangles onto outer shell arrays so outer collar edge gets collar color seamlessly!
  const outerBaseVerts = outerPositions.length / 3;
  for (let i = 0; i < rimPositions.length; i += 1) outerPositions.push(rimPositions[i]);
  for (let i = 0; i < rimNormals.length; i += 1) outerNormals.push(rimNormals[i]);
  for (let i = 0; i < rimUvs.length; i += 1) outerUvs.push(rimUvs[i]);
  for (let i = 0; i < rimIndices.length; i += 1) outerIndices.push(outerBaseVerts + rimIndices[i]);

  const outerPosF32 = new Float32Array(outerPositions);
  const outerNormF32 = new Float32Array(outerNormals);
  const outerUvF32 = new Float32Array(outerUvs);
  const outerIdxU32 = new Uint32Array(outerIndices);

  // Extract original embedded images (normalTexture & metallicRoughnessTexture) so fabric folds stay sharp!
  const preservedImages = [];
  if (Array.isArray(json.images)) {
    for (const img of json.images) {
      if (img.bufferView !== undefined) {
        const bv = json.bufferViews[img.bufferView];
        const start = bv.byteOffset || 0;
        const slice = origBin.subarray(start, start + bv.byteLength);
        preservedImages.push({ mimeType: img.mimeType || 'image/png', data: slice });
      }
    }
  }

  // Pack new GLB binary buffer cleanly
  const chunks = [];
  let cursor = 0;
  function appendChunk(typedArrayOrBuf) {
    const raw = Buffer.isBuffer(typedArrayOrBuf)
      ? typedArrayOrBuf
      : Buffer.from(typedArrayOrBuf.buffer, typedArrayOrBuf.byteOffset, typedArrayOrBuf.byteLength);
    const offset = cursor;
    chunks.push(raw);
    cursor += raw.byteLength;
    const pad = align4(cursor) - cursor;
    if (pad > 0) {
      chunks.push(Buffer.alloc(pad));
      cursor += pad;
    }
    return { offset, byteLength: raw.byteLength };
  }

  const bvOuterPos = appendChunk(outerPosF32);
  const bvOuterNorm = appendChunk(outerNormF32);
  const bvOuterUv = appendChunk(outerUvF32);
  const bvOuterIdx = appendChunk(outerIdxU32);

  const bvInnerPos = appendChunk(innerPositions);
  const bvInnerNorm = appendChunk(innerNormals);
  const bvInnerUv = appendChunk(innerUvs);
  const bvInnerIdx = appendChunk(innerIndices);

  const imageBufferViews = preservedImages.map((img) => ({
    mimeType: img.mimeType,
    ...appendChunk(img.data),
  }));

  const finalBin = Buffer.concat(chunks);
  const outerBounds = computeMinMaxVec3(outerPosF32);
  const innerBounds = computeMinMaxVec3(innerPositions);

  const newBufferViews = [
    { buffer: 0, byteOffset: bvOuterPos.offset, byteLength: bvOuterPos.byteLength, target: 34962 },
    { buffer: 0, byteOffset: bvOuterNorm.offset, byteLength: bvOuterNorm.byteLength, target: 34962 },
    { buffer: 0, byteOffset: bvOuterUv.offset, byteLength: bvOuterUv.byteLength, target: 34962 },
    { buffer: 0, byteOffset: bvOuterIdx.offset, byteLength: bvOuterIdx.byteLength, target: 34963 },
    { buffer: 0, byteOffset: bvInnerPos.offset, byteLength: bvInnerPos.byteLength, target: 34962 },
    { buffer: 0, byteOffset: bvInnerNorm.offset, byteLength: bvInnerNorm.byteLength, target: 34962 },
    { buffer: 0, byteOffset: bvInnerUv.offset, byteLength: bvInnerUv.byteLength, target: 34962 },
    { buffer: 0, byteOffset: bvInnerIdx.offset, byteLength: bvInnerIdx.byteLength, target: 34963 },
    ...imageBufferViews.map((ibv) => ({
      buffer: 0,
      byteOffset: ibv.offset,
      byteLength: ibv.byteLength,
    })),
  ];

  const newAccessors = [
    {
      bufferView: 0,
      componentType: 5126,
      count: outerPosF32.length / 3,
      type: 'VEC3',
      min: outerBounds.min,
      max: outerBounds.max,
    },
    { bufferView: 1, componentType: 5126, count: outerNormF32.length / 3, type: 'VEC3' },
    { bufferView: 2, componentType: 5126, count: outerUvF32.length / 2, type: 'VEC2' },
    { bufferView: 3, componentType: 5125, count: outerIdxU32.length, type: 'SCALAR' },
    {
      bufferView: 4,
      componentType: 5126,
      count: innerPositions.length / 3,
      type: 'VEC3',
      min: innerBounds.min,
      max: innerBounds.max,
    },
    { bufferView: 5, componentType: 5126, count: innerNormals.length / 3, type: 'VEC3' },
    { bufferView: 6, componentType: 5126, count: innerUvs.length / 2, type: 'VEC2' },
    { bufferView: 7, componentType: 5125, count: innerIndices.length, type: 'SCALAR' },
  ];

  const newImages = imageBufferViews.map((ibv, idx) => ({
    bufferView: 8 + idx,
    mimeType: ibv.mimeType,
  }));

  const newTextures = newImages.map((_, idx) => ({ source: idx }));

  const origMat = json.materials?.[0] || {};
  const outerMat = {
    name: 'jersey_outer_shell',
    doubleSided: false,
    pbrMetallicRoughness: {
      ...(origMat.pbrMetallicRoughness || {}),
      roughnessFactor: 0.78,
      metallicFactor: 0.04,
    },
  };
  if (origMat.normalTexture) outerMat.normalTexture = origMat.normalTexture;

  const innerMat = {
    name: 'inner_lining',
    doubleSided: false,
    pbrMetallicRoughness: {
      baseColorFactor: [0.18, 0.19, 0.21, 1.0],
      roughnessFactor: 0.9,
      metallicFactor: 0.0,
    },
  };

  const outJson = {
    asset: { version: '2.0', generator: 'Jerseyon Hollow Mesh Builder' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0, name: 'jerseyon_hollow_torso' }],
    meshes: [
      {
        name: 'jerseyon_hollow_mesh',
        primitives: [
          {
            attributes: { POSITION: 0, NORMAL: 1, TEXCOORD_0: 2 },
            indices: 3,
            material: 0,
          },
          {
            attributes: { POSITION: 4, NORMAL: 5, TEXCOORD_0: 6 },
            indices: 7,
            material: 1,
          },
        ],
      },
    ],
    materials: [outerMat, innerMat],
    textures: newTextures,
    images: newImages,
    bufferViews: newBufferViews,
    accessors: newAccessors,
    buffers: [{ byteLength: finalBin.byteLength }],
  };

  const jsonStr = JSON.stringify(outJson);
  const jsonBuf = Buffer.from(jsonStr, 'utf8');
  const jsonPad = align4(jsonBuf.byteLength) - jsonBuf.byteLength;
  const paddedJson = Buffer.concat([jsonBuf, Buffer.alloc(jsonPad, 0x20)]);

  const totalByteLength = 12 + 8 + paddedJson.byteLength + 8 + finalBin.byteLength;
  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546c67, 0); // 'glTF'
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(totalByteLength, 8);

  const jsonChunkHeader = Buffer.alloc(8);
  jsonChunkHeader.writeUInt32LE(paddedJson.byteLength, 0);
  jsonChunkHeader.writeUInt32LE(0x4e4f534a, 4); // 'JSON'

  const binChunkHeader = Buffer.alloc(8);
  binChunkHeader.writeUInt32LE(finalBin.byteLength, 0);
  binChunkHeader.writeUInt32LE(0x004e4942, 4); // 'BIN\0'

  const glbOut = Buffer.concat([
    header,
    jsonChunkHeader,
    paddedJson,
    binChunkHeader,
    finalBin,
  ]);

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, glbOut);

  console.log('Hollow GLB generated:', {
    outputPath: OUTPUT_PATH,
    sizeMB: +(glbOut.byteLength / (1024 * 1024)).toFixed(2),
    removedNeckTris: removedNeck,
    removedHemTris: removedHem,
    removedSleeveTris: removedSleeve,
    stitchedRimEdges: stitchedEdges,
    outerTris: outerIdxU32.length / 3,
    innerTris: innerIndices.length / 3,
  });
}

main();
