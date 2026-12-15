import * as THREE from 'three';

/**
 * Generates real matched Bump (height) and Micro-Pore Roughness PBR maps
 * directly from a loaded photographic wood or carved-checker texture.
 * Dark wood pores become recessed & matte; raised varnished fibers catch raking light!
 */
export function derivePbrMapsFromImage(
  img: HTMLImageElement,
  opts: {
    size?: number;
    repeatX?: number;
    repeatY?: number;
    cropScale?: number;
    minRough?: number;
    maxRough?: number;
    invertHeight?: boolean;
  } = {}
): { bumpMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  const size = opts.size ?? 384;
  const minRough = opts.minRough ?? 0.24;
  const maxRough = opts.maxRough ?? 0.78;

  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = size;
  srcCanvas.height = size;
  const sCtx = srcCanvas.getContext('2d', { willReadFrequently: true })!;
  sCtx.drawImage(img, 0, 0, size, size);
  const srcData = sCtx.getImageData(0, 0, size, size).data;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;
  const bImg = bCtx.createImageData(size, size);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(size, size);

  for (let i = 0; i < srcData.length; i += 4) {
    // Perceptual luminance
    const lum =
      (srcData[i] * 0.299 + srcData[i + 1] * 0.587 + srcData[i + 2] * 0.114) /
      255;

    // Stretch micro-contrast so wood pores & carved petals pop cleanly
    const contrast = Math.max(0, Math.min(1, (lum - 0.18) * 1.48));
    const hVal = opts.invertHeight ? 1 - contrast : contrast;
    const bByte = Math.round(hVal * 255);

    bImg.data[i] = bByte;
    bImg.data[i + 1] = bByte;
    bImg.data[i + 2] = bByte;
    bImg.data[i + 3] = 255;

    // Darker pores are rougher; smooth bright wood fibers have satin French-polish sheen
    const rNorm = maxRough - contrast * (maxRough - minRough);
    const rByte = Math.round(Math.max(0.05, Math.min(0.98, rNorm)) * 255);

    rImg.data[i] = rByte;
    rImg.data[i + 1] = rByte;
    rImg.data[i + 2] = rByte;
    rImg.data[i + 3] = 255;
  }

  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const configure = (c: HTMLCanvasElement) => {
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.NoColorSpace;
    if (opts.cropScale) {
      tex.center.set(0.5, 0.5);
      tex.repeat.set(opts.cropScale, opts.cropScale);
    } else if (opts.repeatX !== undefined || opts.repeatY !== undefined) {
      const rx = opts.repeatX ?? 1;
      const ry = opts.repeatY ?? 1;
      if (rx < 1 || ry < 1) {
        tex.center.set(0.5, 0.5);
      } else {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
      }
      tex.repeat.set(rx, ry);
    }
    tex.needsUpdate = true;
    return tex;
  };

  return {
    bumpMap: configure(bumpCanvas),
    roughnessMap: configure(roughCanvas),
  };
}

/**
 * Soft exponential ambient occlusion strip texture used along recessed inner cabinet walls
 * and along both sides of the central bar so the interior visibly drops into real 3D shadow.
 */
export function createWallAoStripTexture(
  peakOpacity = 0.64
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, `rgba(6, 3, 1, ${peakOpacity})`);
  grad.addColorStop(0.28, `rgba(10, 5, 2, ${peakOpacity * 0.48})`);
  grad.addColorStop(0.65, `rgba(14, 7, 3, ${peakOpacity * 0.14})`);
  grad.addColorStop(1, 'rgba(14, 7, 3, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 16, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural hammered antique Persian bronze micro-bump texture for hinges & corner wraps.
 */
export function createHammeredBronzeBumpTexture(): THREE.CanvasTexture {
  const size = 192;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Subtle brushed horizontal grain + tiny hand-hammered dimples
  for (let y = 0; y < size; y++) {
    const v = 118 + Math.round(Math.sin(y * 0.8) * 8 + (Math.random() - 0.5) * 14);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, size, 1);
  }
  for (let i = 0; i < 65; i++) {
    const cx = Math.random() * size;
    const cy = Math.random() * size;
    const r = 6 + Math.random() * 11;
    const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, r);
    g.addColorStop(0, 'rgba(70,70,70,0.38)');
    g.addColorStop(0.75, 'rgba(165,165,165,0.22)');
    g.addColorStop(1, 'rgba(128,128,128,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft feathered rounded-rectangle ambient occlusion shadow texture for grounding
 * the heavy walnut cabinet cleanly onto the handmade Persian carpet (zero hard edges).
 */
export function createSoftRoundedShadowTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.shadowColor = 'rgba(4, 2, 1, 0.92)';
  ctx.shadowBlur = 46;
  ctx.fillStyle = 'rgba(4, 2, 1, 0.86)';
  ctx.beginPath();
  ctx.roundRect(62, 54, w - 124, h - 108, 28);
  ctx.fill();
  ctx.restore();
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const DIE_PIPS_UV: Record<number, Array<[number, number]>> = {
  1: [[0.5, 0.5]],
  2: [
    [0.23, 0.23],
    [0.77, 0.77],
  ],
  3: [
    [0.22, 0.22],
    [0.5, 0.5],
    [0.78, 0.78],
  ],
  4: [
    [0.23, 0.23],
    [0.77, 0.23],
    [0.23, 0.77],
    [0.77, 0.77],
  ],
  5: [
    [0.22, 0.22],
    [0.78, 0.22],
    [0.5, 0.5],
    [0.22, 0.78],
    [0.78, 0.78],
  ],
  6: [
    [0.23, 0.2],
    [0.77, 0.2],
    [0.23, 0.5],
    [0.77, 0.5],
    [0.23, 0.8],
    [0.77, 0.8],
  ],
};

export interface LuxuryDieFaceSet {
  faceMaterials: Record<number, THREE.MeshPhysicalMaterial>;
  usedFaceMaterials: Record<number, THREE.MeshPhysicalMaterial>;
  bodyMaterial: THREE.MeshPhysicalMaterial;
  usedBodyMaterial: THREE.MeshPhysicalMaterial;
  textures: THREE.Texture[];
}

/**
 * Generates museum-grade luxury Persian aged ivory/camel-bone die face PBR sets:
 * - Warm organic marbled bone/ivory albedo (never flat white plastic!)
 * - Analytically computed Concave Spherical Bowl NormalMap for every drilled pip!
 *   (So studio light curves INTO every pip well and highlights the far concave lip!)
 * - Glossy lacquered enamel inside the pip wells (crimson-garnet + fine gold leaf ring on 1,
 *   deep ebony lacquer on 2-6) and silky French-polished bone across the face.
 */
export function createLuxuryDiePbrSet(
  maxAniso: number
): LuxuryDieFaceSet {
  const textures: THREE.Texture[] = [];

  // Shared organic warm ivory bone texture for the rounded cube body
  const bodySize = 256;
  const bodyCanvas = document.createElement('canvas');
  bodyCanvas.width = bodySize;
  bodyCanvas.height = bodySize;
  const bCtx = bodyCanvas.getContext('2d')!;
  const bodyGrad = bCtx.createRadialGradient(
    bodySize * 0.45,
    bodySize * 0.4,
    18,
    bodySize * 0.5,
    bodySize * 0.5,
    bodySize * 0.72
  );
  bodyGrad.addColorStop(0, '#F5E4C3');
  bodyGrad.addColorStop(0.62, '#E6CE9E');
  bodyGrad.addColorStop(1, '#D3B279');
  bCtx.fillStyle = bodyGrad;
  bCtx.fillRect(0, 0, bodySize, bodySize);

  // Subtle organic antique bone/catalin pearl grain
  for (let i = 0; i < 48; i++) {
    bCtx.strokeStyle =
      i % 2 === 0
        ? 'rgba(186, 148, 92, 0.16)'
        : 'rgba(255, 246, 224, 0.20)';
    bCtx.lineWidth = 1.5 + Math.random() * 4.2;
    bCtx.beginPath();
    const y0 = Math.random() * bodySize;
    bCtx.moveTo(0, y0);
    bCtx.bezierCurveTo(
      bodySize * 0.33,
      y0 + (Math.random() - 0.5) * 32,
      bodySize * 0.66,
      y0 + (Math.random() - 0.5) * 32,
      bodySize,
      y0 + (Math.random() - 0.5) * 20
    );
    bCtx.stroke();
  }
  const bodyTex = new THREE.CanvasTexture(bodyCanvas);
  bodyTex.colorSpace = THREE.SRGBColorSpace;
  bodyTex.anisotropy = maxAniso;
  textures.push(bodyTex);

  const bodyMaterial = new THREE.MeshPhysicalMaterial({
    map: bodyTex,
    color: 0xe6d0a6,
    roughness: 0.18,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    sheen: 0.26,
    sheenColor: new THREE.Color(0xffe6b3),
  });

  const usedBodyMaterial = new THREE.MeshPhysicalMaterial({
    map: bodyTex,
    color: 0x8a775d,
    roughness: 0.56,
    metalness: 0.02,
    clearcoat: 0.14,
    clearcoatRoughness: 0.45,
  });

  const faceMaterials: Record<number, THREE.MeshPhysicalMaterial> = {};
  const usedFaceMaterials: Record<number, THREE.MeshPhysicalMaterial> = {};

  const size = 320;
  for (let faceVal = 1; faceVal <= 6; faceVal++) {
    const pips = DIE_PIPS_UV[faceVal];
    const isOne = faceVal === 1;
    const pipRadiusUv = isOne ? 0.165 : 0.114;

    // 1. Albedo Canvas (warm antique camel-bone + bold concave lacquered pip bowls + seamless feathered perimeter)
    const albedoCanvas = document.createElement('canvas');
    albedoCanvas.width = size;
    albedoCanvas.height = size;
    const aCtx = albedoCanvas.getContext('2d')!;
    aCtx.drawImage(bodyCanvas, 0, 0, size, size);

    for (const [pu, pv] of pips) {
      const cx = pu * size;
      const cy = pv * size;
      const r = pipRadiusUv * size;

      // Subtle ivory rim bevel halo around drilled hole + crisp micro-highlight on lower-right inner lip
      const outerRim = aCtx.createRadialGradient(
        cx,
        cy,
        r * 0.9,
        cx,
        cy,
        r * 1.26
      );
      outerRim.addColorStop(0, 'rgba(92, 60, 26, 0.48)');
      outerRim.addColorStop(0.5, 'rgba(255, 246, 224, 0.36)');
      outerRim.addColorStop(1, 'rgba(255, 246, 224, 0)');
      aCtx.fillStyle = outerRim;
      aCtx.beginPath();
      aCtx.arc(cx, cy, r * 1.26, 0, Math.PI * 2);
      aCtx.fill();

      if (isOne) {
        // Fine Persian gold-leaf collar around the signature 1-pip
        aCtx.strokeStyle = '#C9963B';
        aCtx.lineWidth = 3.8;
        aCtx.beginPath();
        aCtx.arc(cx, cy, r * 1.06, 0, Math.PI * 2);
        aCtx.stroke();
      }

      // Concave painted enamel interior (shifted gradient simulates real recessed shadow + specular lower lip)
      const bowlGrad = aCtx.createRadialGradient(
        cx + r * 0.28,
        cy + r * 0.3,
        r * 0.1,
        cx,
        cy,
        r
      );
      if (isOne) {
        // Deep Persian garnet-crimson lacquer
        bowlGrad.addColorStop(0, '#C81E1E');
        bowlGrad.addColorStop(0.52, '#881111');
        bowlGrad.addColorStop(0.86, '#480707');
        bowlGrad.addColorStop(1, '#260303');
      } else {
        // Deep hand-painted obsidian-walnut ink with soft inner rim catchlight
        bowlGrad.addColorStop(0, '#36271F');
        bowlGrad.addColorStop(0.5, '#19110C');
        bowlGrad.addColorStop(0.85, '#090604');
        bowlGrad.addColorStop(1, '#040202');
      }
      aCtx.fillStyle = bowlGrad;
      aCtx.beginPath();
      aCtx.arc(cx, cy, r, 0, Math.PI * 2);
      aCtx.fill();

      // Tiny crisp specular catchlight crescent inside the bottom-right concave enamel bowl
      aCtx.strokeStyle = isOne
        ? 'rgba(255, 196, 178, 0.34)'
        : 'rgba(255, 238, 210, 0.22)';
      aCtx.lineWidth = 2.2;
      aCtx.beginPath();
      aCtx.arc(cx, cy, r * 0.72, Math.PI * 0.12, Math.PI * 0.56);
      aCtx.stroke();
    }

    // Smoothly feather the outer 5.5% margin to alpha=0 so the face plate melts invisibly into the curved bone cube!
    const aImg = aCtx.getImageData(0, 0, size, size);
    const fadeMargin = size * 0.055;
    for (let y = 0; y < size; y++) {
      const dyEdge = Math.min(y, size - 1 - y);
      const ay = dyEdge < fadeMargin ? dyEdge / fadeMargin : 1;
      for (let x = 0; x < size; x++) {
        const dxEdge = Math.min(x, size - 1 - x);
        const ax = dxEdge < fadeMargin ? dxEdge / fadeMargin : 1;
        const t = ax * ay;
        const smooth = t * t * (3 - 2 * t);
        aImg.data[(y * size + x) * 4 + 3] = Math.round(smooth * 255);
      }
    }
    aCtx.putImageData(aImg, 0, 0);

    // 2. Analytical Concave Hemispherical NormalMap + RoughnessMap
    const normCanvas = document.createElement('canvas');
    normCanvas.width = size;
    normCanvas.height = size;
    const nCtx = normCanvas.getContext('2d')!;
    const nImg = nCtx.createImageData(size, size);

    const roughCanvas = document.createElement('canvas');
    roughCanvas.width = size;
    roughCanvas.height = size;
    const rCtx = roughCanvas.getContext('2d')!;
    const rImg = rCtx.createImageData(size, size);

    for (let y = 0; y < size; y++) {
      const v = (y + 0.5) / size;
      for (let x = 0; x < size; x++) {
        const u = (x + 0.5) / size;
        let nx = 0;
        let ny = 0;
        let nz = 1;
        let roughVal = 0.16;

        for (const [pu, pv] of pips) {
          const dx = (u - pu) / pipRadiusUv;
          const dy = (v - pv) / pipRadiusUv;
          const d2 = dx * dx + dy * dy;

          if (d2 < 1.0) {
            // Concave spherical bowl: normal points INWARD toward center of dimple!
            const depthFactor = 0.82;
            nx = -dx * depthFactor;
            ny = dy * depthFactor; // flip Y for WebGL tangent-space normal convention
            nz = Math.sqrt(Math.max(0.08, 1 - nx * nx - ny * ny));
            roughVal = 0.08; // ultra-glossy painted enamel inside bowl
            break;
          } else if (d2 < 1.32) {
            // Soft micro-chamfer lip around hole edge (catches razor-sharp specular ring!)
            const d = Math.sqrt(d2);
            const t = (d - 1.0) / 0.15;
            const lip = Math.sin(Math.min(1, t) * Math.PI) * 0.28;
            nx = (dx / d) * lip;
            ny = -(dy / d) * lip;
            nz = Math.sqrt(Math.max(0.2, 1 - nx * nx - ny * ny));
            roughVal = 0.13;
            break;
          }
        }

        const idx = (y * size + x) * 4;
        nImg.data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
        nImg.data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
        nImg.data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
        nImg.data[idx + 3] = 255;

        const rByte = Math.round(roughVal * 255);
        rImg.data[idx] = rByte;
        rImg.data[idx + 1] = rByte;
        rImg.data[idx + 2] = rByte;
        rImg.data[idx + 3] = 255;
      }
    }
    nCtx.putImageData(nImg, 0, 0);
    rCtx.putImageData(rImg, 0, 0);

    const albedoTex = new THREE.CanvasTexture(albedoCanvas);
    albedoTex.colorSpace = THREE.SRGBColorSpace;
    albedoTex.anisotropy = maxAniso;

    const normalTex = new THREE.CanvasTexture(normCanvas);
    normalTex.colorSpace = THREE.NoColorSpace;
    normalTex.anisotropy = maxAniso;

    const roughTex = new THREE.CanvasTexture(roughCanvas);
    roughTex.colorSpace = THREE.NoColorSpace;
    roughTex.anisotropy = maxAniso;

    textures.push(albedoTex, normalTex, roughTex);

    faceMaterials[faceVal] = new THREE.MeshPhysicalMaterial({
      map: albedoTex,
      color: 0xe6d0a6,
      normalMap: normalTex,
      normalScale: new THREE.Vector2(1.65, 1.65),
      roughnessMap: roughTex,
      roughness: 1.0,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    usedFaceMaterials[faceVal] = new THREE.MeshPhysicalMaterial({
      map: albedoTex,
      normalMap: normalTex,
      normalScale: new THREE.Vector2(1.0, 1.0),
      color: 0x8a775d,
      roughness: 0.56,
      metalness: 0.02,
      clearcoat: 0.14,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
  }

  return {
    faceMaterials,
    usedFaceMaterials,
    bodyMaterial,
    usedBodyMaterial,
    textures,
  };
}
