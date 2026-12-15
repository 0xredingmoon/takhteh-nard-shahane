import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  barIndexOf,
  offIndexOf,
  type TargetMoveChain,
} from '../game/backgammon';
import { formatNum, type Lang, type TranslationDict } from '../game/i18n';
import {
  createHammeredBronzeBumpTexture,
  createLuxuryDiePbrSet,
  createSoftRoundedShadowTexture,
  createWallAoStripTexture,
  derivePbrMapsFromImage,
  type LuxuryDieFaceSet,
} from '../game/pbrMaterials';
import { soundEngine } from '../game/sound';
import {
  CHECKER_EBONY_IMG,
  CHECKER_IVORY_IMG,
  IRANIAN_WALNUT_BURL_IMG,
  PERSIAN_SILK_CARPET_IMG,
  VENEER_MAHOGANY_IMG,
  VENEER_MAPLE_IMG,
  WALNUT_INLAY_FLOOR_IMG,
} from '../game/stickers';
import type { BoardTheme, MatchState, MoveStep, PlayerColor } from '../game/types';

export type CameraPreset = '3d' | 'top';

interface BackgammonBoard3DProps {
  match: MatchState;
  perspective: PlayerColor;
  theme: BoardTheme;
  cameraPreset: CameraPreset;
  lang: Lang;
  t: TranslationDict;
  canInteract: boolean;
  legalMoves: MoveStep[];
  combinedTargets: Map<number, TargetMoveChain>;
  selectedFrom: number | null;
  rollTriggerKey: number;
  onSelectPoint: (pointIndex: number) => void;
  onSelectBar: (color: PlayerColor) => void;
  onSelectBearOff: (color: PlayerColor) => void;
  onRollClick: () => void;
  diceRolling?: boolean;
}

// Reusable scratch math objects (zero GC inside animation loop)
const _v3A = new THREE.Vector3();
const _qA = new THREE.Quaternion();
const _qB = new THREE.Quaternion();
const _yAxis = new THREE.Vector3(0, 1, 0);
const _pointer = new THREE.Vector2();

// Physical Board World Dimensions
const COL_W = 1.08;
const QUAD_W = COL_W * 6; // 6.48
const BAR_W = 1.36;
const HALF_INNER_Z = 5.15; // Playfield Z: -5.15 to +5.15 (total 10.30)
const LEFT_START_X = -(BAR_W / 2 + QUAD_W); // -7.16
const RIGHT_START_X = BAR_W / 2; // +0.68
const TRAY_WALL_X = RIGHT_START_X + QUAD_W + 0.24; // +7.40
const TRAY_CENTER_X = TRAY_WALL_X + 0.84; // +8.24
const BOARD_CENTER_X = 0.85; // Visual center including right tray
const WALL_H = 0.84;
const WALL_THICK = 0.68;
const CHECKER_R = 0.455;
const CHECKER_H = 0.195;
const DIE_SIZE = 0.84;
const DIE_HALF = DIE_SIZE / 2;

/** Quaternion that places the given die value facing straight UP (+Y) */
function quaternionForDieFace(val: number, yaw: number): THREE.Quaternion {
  const qFace = new THREE.Quaternion();
  if (val < 1 || val > 6) {
    // Blank ready die: keep it upright with no numeric face on top.
    const qYaw = new THREE.Quaternion().setFromAxisAngle(_yAxis, yaw);
    return qYaw.multiply(qFace);
  }
  switch (val) {
    case 1:
      qFace.identity(); // +Y is 1
      break;
    case 6:
      qFace.setFromEuler(new THREE.Euler(Math.PI, 0, 0)); // -Y is 6
      break;
    case 2:
      qFace.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)); // +Z is 2
      break;
    case 5:
      qFace.setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)); // -Z is 5
      break;
    case 3:
      qFace.setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)); // +X is 3
      break;
    case 4:
      qFace.setFromEuler(new THREE.Euler(0, 0, -Math.PI / 2)); // -X is 4
      break;
    default:
      qFace.identity();
  }
  const qYaw = new THREE.Quaternion().setFromAxisAngle(_yAxis, yaw);
  return qYaw.multiply(qFace);
}

/**
 * Build museum-grade luxury rounded Persian camel-bone/ivory 3D die.
 * Uses a high-resolution silky RoundedBox body + 6 precision-fitted flat face plates
 * carrying analytically computed Concave Spherical Dimple NormalMaps + glossy enamel interiors.
 */
function createLuxuryDie3D(
  bodyGeo: THREE.BufferGeometry,
  faceGeo: THREE.BufferGeometry,
  pbr: LuxuryDieFaceSet
): THREE.Group {
  const group = new THREE.Group();

  const body = new THREE.Mesh(bodyGeo, pbr.bodyMaterial);
  body.name = 'dieBody';
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const d = DIE_HALF + 0.0018;
  // Opposite faces sum to 7: +Y=1, -Y=6, +Z=2, -Z=5, +X=3, -X=4
  const faceSpecs: Array<{
    val: number;
    pos: [number, number, number];
    rot: [number, number, number];
  }> = [
    { val: 1, pos: [0, d, 0], rot: [-Math.PI / 2, 0, 0] },
    { val: 6, pos: [0, -d, 0], rot: [Math.PI / 2, 0, 0] },
    { val: 2, pos: [0, 0, d], rot: [0, 0, 0] },
    { val: 5, pos: [0, 0, -d], rot: [0, Math.PI, 0] },
    { val: 3, pos: [d, 0, 0], rot: [0, Math.PI / 2, 0] },
    { val: 4, pos: [-d, 0, 0], rot: [0, -Math.PI / 2, 0] },
  ];

  for (const spec of faceSpecs) {
    const face = new THREE.Mesh(faceGeo, pbr.faceMaterials[spec.val]);
    face.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    face.rotation.set(spec.rot[0], spec.rot[1], spec.rot[2]);
    face.userData.dieFaceVal = spec.val;
    face.receiveShadow = true;
    group.add(face);
  }

  return group;
}

const BLANK_READY_FACE = new THREE.MeshBasicMaterial({
  transparent: true,
  opacity: 0,
  depthWrite: false,
  side: THREE.DoubleSide,
});

function setLuxuryDieUsedState(
  dieGroup: THREE.Group,
  used: boolean,
  pbr: LuxuryDieFaceSet,
  blank = false
): void {
  for (const child of dieGroup.children) {
    if (!(child instanceof THREE.Mesh)) continue;
    if (child.name === 'dieBody') {
      child.material = used ? pbr.usedBodyMaterial : pbr.bodyMaterial;
    } else if (typeof child.userData.dieFaceVal === 'number') {
      if (blank) {
        child.material = BLANK_READY_FACE;
        continue;
      }
      const val = child.userData.dieFaceVal as number;
      child.material = used
        ? pbr.usedFaceMaterials[val]
        : pbr.faceMaterials[val];
    }
  }
}

/** Build a deeply sculpted turned-wood LatheGeometry checker with concave finger dish */
function createCheckerLatheGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(CHECKER_R - 0.032, 0),
    new THREE.Vector2(CHECKER_R, 0.028),
    new THREE.Vector2(CHECKER_R, CHECKER_H - 0.034),
    new THREE.Vector2(CHECKER_R - 0.032, CHECKER_H),
    new THREE.Vector2(CHECKER_R - 0.088, CHECKER_H),
    new THREE.Vector2(CHECKER_R - 0.128, CHECKER_H - 0.028),
    new THREE.Vector2(0.001, CHECKER_H - 0.030),
  ];
  const geo = new THREE.LatheGeometry(pts, 36);
  geo.computeVertexNormals();
  return geo;
}

/** Quaternion placing the given doubling-cube face (64, 2, 4, 8, 16, 32) straight UP (+Y) */
function quaternionForCubeValue(val: number): THREE.Quaternion {
  const q = new THREE.Quaternion();
  switch (val) {
    case 2:
      q.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)); // +Z
      break;
    case 4:
      q.setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)); // +X
      break;
    case 8:
      q.setFromEuler(new THREE.Euler(0, 0, -Math.PI / 2)); // -X
      break;
    case 16:
      q.setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)); // -Z
      break;
    case 32:
      q.setFromEuler(new THREE.Euler(Math.PI, 0, 0)); // -Y
      break;
    default:
      q.identity(); // +Y is 64 (initial 1x)
      break;
  }
  return q;
}

/** Create crisp high-DPI CanvasTexture for brass doubling cube faces & point numbers */
function createBadgeTexture(
  text: string,
  bg: string,
  fg: string,
  border?: string,
  size = 128
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  if (bg !== 'transparent') {
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(6, 6, size - 12, size - 12, size * 0.22);
    ctx.fill();
  }
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = Math.max(4, size * 0.055);
    ctx.beginPath();
    ctx.roundRect(8, 8, size - 16, size - 16, size * 0.2);
    ctx.stroke();
  }

  ctx.fillStyle = fg;
  ctx.font = `900 ${Math.round(size * 0.48)}px Vazirmatn, system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, size / 2, size / 2 + size * 0.03);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

interface CheckerAnimState {
  mesh: THREE.Group;
  color: PlayerColor;
  startPos: THREE.Vector3;
  targetPos: THREE.Vector3;
  currentPos: THREE.Vector3;
  animT: number; // 0..1
  inTray: boolean;
  targetRotX: number;
  lifted: boolean;
  movableGlow: boolean;
  sourceIdx: number;
}

interface DiePhysicsState {
  group: THREE.Group;
  shadow: THREE.Mesh;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  angVel: THREE.Vector3;
  targetQuat: THREE.Quaternion;
  finalX: number;
  finalZ: number;
  rolling: boolean;
  elapsed: number;
  duration: number;
  bounces: number;
  visible: boolean;
  used: boolean;
  // Value currently shown by this physical die. Updated only by scene sync,
  // so a pointer tap can never roll stale dice from the previous turn.
  value: number;
  settledTurnId: number;
}

interface SparkParticle {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
}

export function BackgammonBoard3D(props: BackgammonBoard3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  // Store imperative sync handle so React prop updates never rebuild WebGL
  const syncSceneRef = useRef<((triggerRoll?: boolean) => void) | null>(null);
  const prevRollTriggerRef = useRef<number>(props.rollTriggerKey);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Software-WebGL guard (exact Three.js skill pattern)
    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const isCompactMobile =
      Math.min(window.innerWidth, window.innerHeight) < 700 ||
      (navigator.maxTouchPoints > 0 && window.innerWidth < 1024);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isCompactMobile ? 1.5 : 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x160d08);
    scene.fog = new THREE.FogExp2(0x160d08, 0.004);

    // 2. Mandatory Studio RoomEnvironment for brushed brass & lacquer speculars
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.5, 100);
    const camPosCurrent = new THREE.Vector3(BOARD_CENTER_X, 18.2, 8.6);
    const camTargetCurrent = new THREE.Vector3(BOARD_CENTER_X, -0.1, 0.25);
    camera.position.copy(camPosCurrent);
    camera.lookAt(camTargetCurrent);

    // 3. Dramatic Warm Persian Parlor Raking Studio Lighting Rig
    renderer.toneMappingExposure = 1.1;
    const hemiLight = new THREE.HemisphereLight(0xffe6bf, 0x1a0d06, 0.48);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffebc7, 2.95);
    keyLight.position.set(-7.5, 14.5, 9.5);
    keyLight.castShadow = !isSoftwareGl;
    const shadowRes = isCompactMobile ? 1024 : 2048;
    keyLight.shadow.mapSize.width = shadowRes;
    keyLight.shadow.mapSize.height = shadowRes;
    keyLight.shadow.camera.near = 4;
    keyLight.shadow.camera.far = 40;
    keyLight.shadow.camera.left = -13;
    keyLight.shadow.camera.right = 14;
    keyLight.shadow.camera.top = 10;
    keyLight.shadow.camera.bottom = -10;
    keyLight.shadow.bias = -0.00035;
    keyLight.shadow.normalBias = 0.025;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xa8ccf2, 0.72);
    rimLight.position.set(11.5, 9.5, -10.5);
    scene.add(rimLight);

    const lanternWarmPoint = new THREE.PointLight(0xffac4d, 2.05, 28, 1.4);
    lanternWarmPoint.position.set(-9.5, 5.8, -4.5);
    scene.add(lanternWarmPoint);

    // 4. Load Real Photographic Textures & Auto-Derive Matched PBR Bump + Roughness Maps!
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const texLoader = new THREE.TextureLoader();
    const loadedTextures: THREE.Texture[] = [];
    let sceneReadyForTexRedraw = false;

    const loadTex = (
      url: string,
      opts?: {
        repeatX?: number;
        repeatY?: number;
        cropScale?: number;
        onImageReady?: (img: HTMLImageElement) => void;
      }
    ) => {
      const tex = texLoader.load(url, (loaded) => {
        loaded.needsUpdate = true;
        if (opts?.onImageReady && loaded.image instanceof HTMLImageElement) {
          opts.onImageReady(loaded.image);
        }
        if (sceneReadyForTexRedraw && !disposed) {
          wakeLoop();
        }
      });
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      if (opts?.cropScale) {
        tex.center.set(0.5, 0.5);
        tex.repeat.set(opts.cropScale, opts.cropScale);
      } else if (opts?.repeatX !== undefined || opts?.repeatY !== undefined) {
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
      loadedTextures.push(tex);
      return tex;
    };

    const attachDerivedPbr = (
      mat: THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial,
      img: HTMLImageElement,
      pbrOpts: {
        repeatX?: number;
        repeatY?: number;
        cropScale?: number;
        minRough?: number;
        maxRough?: number;
        bumpScale?: number;
        invertHeight?: boolean;
      }
    ) => {
      const { bumpMap, roughnessMap } = derivePbrMapsFromImage(img, {
        size: isCompactMobile || isSoftwareGl ? 224 : 384,
        repeatX: pbrOpts.repeatX,
        repeatY: pbrOpts.repeatY,
        cropScale: pbrOpts.cropScale,
        minRough: pbrOpts.minRough,
        maxRough: pbrOpts.maxRough,
        invertHeight: pbrOpts.invertHeight,
      });
      bumpMap.anisotropy = maxAniso;
      roughnessMap.anisotropy = maxAniso;
      loadedTextures.push(bumpMap, roughnessMap);
      mat.bumpMap = bumpMap;
      mat.bumpScale = pbrOpts.bumpScale ?? 0.04;
      mat.roughnessMap = roughnessMap;
      mat.roughness = 1.0;
      mat.needsUpdate = true;
    };

    // Core Materials declared first so texture onLoad callbacks bind matched Bump + Roughness maps!
    const carpetMat = new THREE.MeshPhysicalMaterial({
      color: 0xc8b9a5,
      roughness: 0.94,
      metalness: 0.0,
      sheen: 0.36,
      sheenRoughness: 0.72,
      sheenColor: new THREE.Color(0xffe1be),
    });

    const walnutWallMat = new THREE.MeshPhysicalMaterial({
      color: 0x9e714a,
      roughness: 0.38,
      metalness: 0.04,
      clearcoat: 0.52,
      clearcoatRoughness: 0.2,
    });

    const floorMat = new THREE.MeshPhysicalMaterial({
      color: 0xb78b5f,
      roughness: 0.36,
      metalness: 0.04,
      clearcoat: 0.44,
      clearcoatRoughness: 0.24,
    });

    const trayFloorMat = new THREE.MeshPhysicalMaterial({
      color: 0x52311b,
      roughness: 0.5,
      metalness: 0.04,
      clearcoat: 0.22,
    });

    const darkPointMat = new THREE.MeshPhysicalMaterial({
      color: 0x8d3523,
      roughness: 0.34,
      metalness: 0.04,
      clearcoat: 0.36,
      clearcoatRoughness: 0.24,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const lightPointMat = new THREE.MeshPhysicalMaterial({
      color: 0xc9a36f,
      roughness: 0.34,
      metalness: 0.03,
      clearcoat: 0.36,
      clearcoatRoughness: 0.24,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const ivoryTopMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4e8d2,
      roughness: 0.26,
      metalness: 0.04,
      clearcoat: 0.58,
      clearcoatRoughness: 0.16,
    });

    const ebonyTopMat = new THREE.MeshPhysicalMaterial({
      color: 0xd0b394,
      roughness: 0.3,
      metalness: 0.14,
      clearcoat: 0.52,
      clearcoatRoughness: 0.18,
    });

    const bronzeBumpTex = createHammeredBronzeBumpTexture();
    loadedTextures.push(bronzeBumpTex);

    const brassMat = new THREE.MeshPhysicalMaterial({
      color: 0xb88b43,
      metalness: 0.88,
      roughness: 0.31,
      bumpMap: bronzeBumpTex,
      bumpScale: 0.018,
      clearcoat: 0.24,
      clearcoatRoughness: 0.3,
    });

    const darkBrassMat = new THREE.MeshStandardMaterial({
      color: 0x4b3110,
      metalness: 0.82,
      roughness: 0.44,
    });

    // Load genuine photographic textures and derive matched Bump + Roughness PBR maps!
    const carpetTex = loadTex(PERSIAN_SILK_CARPET_IMG, {
      onImageReady: (img) =>
        attachDerivedPbr(carpetMat, img, {
          minRough: 0.82,
          maxRough: 0.98,
          bumpScale: 0.065,
        }),
    });
    carpetMat.map = carpetTex;

    const walnutTex = loadTex(IRANIAN_WALNUT_BURL_IMG, {
      repeatX: 2,
      repeatY: 1,
      onImageReady: (img) => {
        attachDerivedPbr(walnutWallMat, img, {
          repeatX: 2,
          repeatY: 1,
          minRough: 0.22,
          maxRough: 0.72,
          bumpScale: 0.052,
        });
        attachDerivedPbr(trayFloorMat, img, {
          repeatX: 1,
          repeatY: 2,
          minRough: 0.32,
          maxRough: 0.78,
          bumpScale: 0.04,
        });
      },
    });
    walnutWallMat.map = walnutTex;
    trayFloorMat.map = walnutTex;

    // Aspect-corrected 0.63x1.0 centered mapping keeps Persepolis lotus 100% circular on each 6.48x10.30 half!
    const walnutInlayTex = loadTex(WALNUT_INLAY_FLOOR_IMG, {
      repeatX: 0.63,
      repeatY: 1.0,
      onImageReady: (img) =>
        attachDerivedPbr(floorMat, img, {
          repeatX: 0.63,
          repeatY: 1.0,
          minRough: 0.24,
          maxRough: 0.74,
          bumpScale: 0.046,
        }),
    });
    floorMat.map = walnutInlayTex;

    const mahoganyTex = loadTex(VENEER_MAHOGANY_IMG, {
      repeatX: 1,
      repeatY: 1,
      onImageReady: (img) =>
        attachDerivedPbr(darkPointMat, img, {
          repeatX: 1,
          repeatY: 1,
          minRough: 0.24,
          maxRough: 0.68,
          bumpScale: 0.04,
        }),
    });
    darkPointMat.map = mahoganyTex;

    const mapleTex = loadTex(VENEER_MAPLE_IMG, {
      repeatX: 1,
      repeatY: 1,
      onImageReady: (img) =>
        attachDerivedPbr(lightPointMat, img, {
          repeatX: 1,
          repeatY: 1,
          minRough: 0.2,
          maxRough: 0.72,
          bumpScale: 0.048,
        }),
    });
    lightPointMat.map = mapleTex;

    const ivoryCheckerTex = loadTex(CHECKER_IVORY_IMG, {
      cropScale: 0.85,
      onImageReady: (img) =>
        attachDerivedPbr(ivoryTopMat, img, {
          cropScale: 0.85,
          minRough: 0.18,
          maxRough: 0.56,
          bumpScale: 0.048,
        }),
    });
    ivoryTopMat.map = ivoryCheckerTex;

    const ebonyCheckerTex = loadTex(CHECKER_EBONY_IMG, {
      cropScale: 0.82,
      onImageReady: (img) =>
        attachDerivedPbr(ebonyTopMat, img, {
          cropScale: 0.82,
          minRough: 0.2,
          maxRough: 0.6,
          bumpScale: 0.052,
        }),
    });
    ebonyTopMat.map = ebonyCheckerTex;

    // 5. Genuine Handmade Persian Tabriz Carpet Floor (+ Warm Oiled Parlor Wood Beneath)
    const oakSubFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(78, 78),
      new THREE.MeshStandardMaterial({
        map: walnutTex,
        color: 0x52321d,
        roughness: 0.72,
        metalness: 0.02,
      })
    );
    oakSubFloor.rotation.x = -Math.PI / 2;
    oakSubFloor.position.set(BOARD_CENTER_X, -0.52, 0);
    scene.add(oakSubFloor);

    // Authentic handmade Iranian Tabriz carpet framing the walnut backgammon box!
    const carpetPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(44, 38),
      carpetMat
    );
    carpetPlane.rotation.x = -Math.PI / 2;
    carpetPlane.position.set(BOARD_CENTER_X, -0.47, 0);
    carpetPlane.receiveShadow = true;
    scene.add(carpetPlane);

    // Soft Radial Shadow Texture (shared by checkers & dice contact shadows)
    const cabinetShadowCanvas = document.createElement('canvas');
    cabinetShadowCanvas.width = 256;
    cabinetShadowCanvas.height = 256;
    const csCtx = cabinetShadowCanvas.getContext('2d')!;
    const csGrad = csCtx.createRadialGradient(128, 128, 42, 128, 128, 126);
    csGrad.addColorStop(0, 'rgba(0,0,0,0.88)');
    csGrad.addColorStop(0.65, 'rgba(0,0,0,0.52)');
    csGrad.addColorStop(1, 'rgba(0,0,0,0)');
    csCtx.fillStyle = csGrad;
    csCtx.fillRect(0, 0, 256, 256);
    const cabinetShadowTex = new THREE.CanvasTexture(cabinetShadowCanvas);
    loadedTextures.push(cabinetShadowTex);

    // Feathered Soft Rounded-Rect Contact Shadow beneath Heavy Walnut Cabinet (zero hard edges!)
    const softCabinetShadowTex = createSoftRoundedShadowTexture();
    loadedTextures.push(softCabinetShadowTex);

    const cabinetShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(21.4, 15.2),
      new THREE.MeshBasicMaterial({
        map: softCabinetShadowTex,
        transparent: true,
        opacity: 0.84,
        depthWrite: false,
      })
    );
    cabinetShadow.rotation.x = -Math.PI / 2;
    cabinetShadow.position.set(BOARD_CENTER_X + 0.34, -0.452, 0.38);
    scene.add(cabinetShadow);

    // 6. MULTI-PART 3D HAND-RUBBED IRANIAN WALNUT BURL CABINET
    const boardGroup = new THREE.Group();
    scene.add(boardGroup);

    // Under-base solid wooden slab
    const outerLeftX = LEFT_START_X - WALL_THICK; // -7.84
    const outerRightX = TRAY_CENTER_X + 0.72 + WALL_THICK; // +9.64
    const totalW = outerRightX - outerLeftX; // 17.48
    const totalCenterX = (outerLeftX + outerRightX) / 2; // +0.90
    const totalD = (HALF_INNER_Z + WALL_THICK) * 2; // 11.66

    const baseSlab = new THREE.Mesh(
      new RoundedBoxGeometry(totalW, 0.46, totalD, 4, 0.08),
      walnutWallMat
    );
    baseSlab.position.set(totalCenterX, -0.24, 0);
    baseSlab.castShadow = true;
    baseSlab.receiveShadow = true;
    boardGroup.add(baseSlab);

    // TWO Book-Matched Recessed Walnut & Persepolis Lotus Cavity Floors (Left Half & Right Half!)
    const leftFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(QUAD_W + 0.08, HALF_INNER_Z * 2),
      floorMat
    );
    leftFloor.rotation.x = -Math.PI / 2;
    leftFloor.position.set(LEFT_START_X + QUAD_W / 2, 0.0, 0);
    leftFloor.receiveShadow = true;
    boardGroup.add(leftFloor);

    const rightFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(QUAD_W + 0.08, HALF_INNER_Z * 2),
      floorMat
    );
    rightFloor.rotation.x = -Math.PI / 2;
    rightFloor.position.set(RIGHT_START_X + QUAD_W / 2, 0.0, 0);
    rightFloor.receiveShadow = true;
    boardGroup.add(rightFloor);

    // Recessed Bear-Off Trough Floor (deeper oiled dark walnut cavity)
    const trayFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(1.48, HALF_INNER_Z * 2),
      trayFloorMat
    );
    trayFloor.rotation.x = -Math.PI / 2;
    trayFloor.position.set(TRAY_CENTER_X, -0.025, 0);
    trayFloor.receiveShadow = true;
    boardGroup.add(trayFloor);

    // BAKED RECESSED INNER-WALL AMBIENT OCCLUSION STRIPS (gives unmistakable 3D deep wooden box depth!)
    const wallAoTex = createWallAoStripTexture(0.68);
    loadedTextures.push(wallAoTex);
    const wallAoMat = new THREE.MeshBasicMaterial({
      map: wallAoTex,
      transparent: true,
      depthWrite: false,
    });
    const addInnerAoStrip = (
      len: number,
      depth: number,
      x: number,
      z: number,
      rotY: number
    ) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(len, depth), wallAoMat);
      m.rotation.order = 'YXZ';
      m.rotation.x = -Math.PI / 2;
      m.rotation.y = rotY;
      m.position.set(x, 0.008, z);
      boardGroup.add(m);
    };
    const aoW = 0.68;
    // Left half inner wall shadows (top, bottom, outer-left, bar-left)
    const leftCenterX = LEFT_START_X + QUAD_W / 2;
    addInnerAoStrip(QUAD_W, aoW, leftCenterX, -HALF_INNER_Z + aoW / 2, 0);
    addInnerAoStrip(QUAD_W, aoW, leftCenterX, HALF_INNER_Z - aoW / 2, Math.PI);
    addInnerAoStrip(HALF_INNER_Z * 2, aoW, LEFT_START_X + aoW / 2, 0, Math.PI / 2);
    addInnerAoStrip(HALF_INNER_Z * 2, aoW, -BAR_W / 2 - aoW / 2, 0, -Math.PI / 2);
    // Right half inner wall shadows (top, bottom, bar-right, tray-divider-left)
    const rightCenterX = RIGHT_START_X + QUAD_W / 2;
    addInnerAoStrip(QUAD_W, aoW, rightCenterX, -HALF_INNER_Z + aoW / 2, 0);
    addInnerAoStrip(QUAD_W, aoW, rightCenterX, HALF_INNER_Z - aoW / 2, Math.PI);
    addInnerAoStrip(HALF_INNER_Z * 2, aoW, BAR_W / 2 + aoW / 2, 0, Math.PI / 2);
    addInnerAoStrip(HALF_INNER_Z * 2, aoW, RIGHT_START_X + QUAD_W - aoW / 2, 0, -Math.PI / 2);

    // 4 Thick Double-Stepped 3D Beveled Walnut Outer Cabinet Walls
    const wallY = WALL_H / 2 - 0.06;
    const addWall = (
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      radius = 0.09
    ) => {
      const mesh = new THREE.Mesh(
        new RoundedBoxGeometry(w, h, d, 4, radius),
        walnutWallMat
      );
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      boardGroup.add(mesh);
    };

    // Top, Bottom, Left, Right Outer Solid Walnut Walls
    addWall(totalW, WALL_H, WALL_THICK, totalCenterX, wallY, -(HALF_INNER_Z + WALL_THICK / 2));
    addWall(totalW, WALL_H, WALL_THICK, totalCenterX, wallY, HALF_INNER_Z + WALL_THICK / 2);
    addWall(WALL_THICK, WALL_H, totalD, outerLeftX + WALL_THICK / 2, wallY, 0);
    addWall(WALL_THICK, WALL_H, totalD, outerRightX - WALL_THICK / 2, wallY, 0);

    // Stepped Inner Walnut Molding Ledge along all 4 interior faces (authentic handmade cabinet profile!)
    const playfieldW = QUAD_W * 2 + BAR_W;
    const lipH = 0.24;
    const lipThick = 0.14;
    addWall(playfieldW + 0.16, lipH, lipThick, 0, WALL_H - 0.19, -(HALF_INNER_Z + 0.02), 0.03);
    addWall(playfieldW + 0.16, lipH, lipThick, 0, WALL_H - 0.19, HALF_INNER_Z + 0.02, 0.03);

    // Inner Divider Wall between Home Board & Bear-Off Tray
    addWall(0.46, WALL_H - 0.06, HALF_INNER_Z * 2 + 0.1, TRAY_WALL_X, wallY - 0.03, 0, 0.07);

    // Center Bear-off Tray Divider Shelf (for Doubling Cube pedestal)
    addWall(1.48, 0.34, 1.56, TRAY_CENTER_X, 0.14, 0, 0.05);

    // Raised 3D Central Walnut Bar with Subtle Center Folding Seam Groove!
    addWall(BAR_W, WALL_H - 0.04, HALF_INNER_Z * 2 + 0.08, 0, wallY - 0.02, 0, 0.08);
    const foldSeam = new THREE.Mesh(
      new THREE.BoxGeometry(0.035, 0.03, HALF_INNER_Z * 2 + 0.02),
      darkBrassMat
    );
    foldSeam.position.set(0, WALL_H - 0.068, 0);
    boardGroup.add(foldSeam);

    // Subtle Hairline Inlaid Antique-Bronze Khatam Bead on Walnut Rim (refined, NOT garish yellow!)
    const trimY = WALL_H - 0.068;
    const addTrim = (w: number, d: number, x: number, z: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.024, d), brassMat);
      m.position.set(x, trimY, z);
      boardGroup.add(m);
    };
    addTrim(totalW - 0.44, 0.028, totalCenterX, -(HALF_INNER_Z + 0.14));
    addTrim(totalW - 0.44, 0.028, totalCenterX, HALF_INNER_Z + 0.14);
    addTrim(0.028, totalD - 0.44, LEFT_START_X - 0.14, 0);
    addTrim(0.028, totalD - 0.44, outerRightX - WALL_THICK + 0.14, 0);

    // 4 Slim Hammered Antique-Bronze L-Bracket Corner Wraps (flush & authentic — no blocky yellow cubes!)
    const cornerSpecs: Array<{ x: number; z: number; sx: number; sz: number }> = [
      { x: outerLeftX + 0.02, z: -(HALF_INNER_Z + WALL_THICK) + 0.02, sx: 1, sz: 1 },
      { x: outerRightX - 0.02, z: -(HALF_INNER_Z + WALL_THICK) + 0.02, sx: -1, sz: 1 },
      { x: outerLeftX + 0.02, z: HALF_INNER_Z + WALL_THICK - 0.02, sx: 1, sz: -1 },
      { x: outerRightX - 0.02, z: HALF_INNER_Z + WALL_THICK - 0.02, sx: -1, sz: -1 },
    ];
    for (const c of cornerSpecs) {
      const wrap = new THREE.Group();
      const armA = new THREE.Mesh(
        new RoundedBoxGeometry(0.68, 0.06, 0.16, 2, 0.015),
        brassMat
      );
      armA.position.set(c.x + c.sx * 0.34, WALL_H - 0.06, c.z + c.sz * 0.08);
      wrap.add(armA);

      const armB = new THREE.Mesh(
        new RoundedBoxGeometry(0.16, 0.06, 0.68, 2, 0.015),
        brassMat
      );
      armB.position.set(c.x + c.sx * 0.08, WALL_H - 0.06, c.z + c.sz * 0.34);
      wrap.add(armB);

      // Side vertical wrap trim
      const sideVert = new THREE.Mesh(
        new RoundedBoxGeometry(0.07, WALL_H * 0.72, 0.07, 2, 0.015),
        brassMat
      );
      sideVert.position.set(c.x, wallY + 0.05, c.z);
      wrap.add(sideVert);

      boardGroup.add(wrap);
    }

    // 2 Multi-Part 3D Hammered Antique-Bronze Hinges on Central Walnut Bar
    for (const hz of [-3.65, 3.65]) {
      const hingeGroup = new THREE.Group();
      hingeGroup.position.set(0, WALL_H - 0.068, hz);

      const plate = new THREE.Mesh(
        new RoundedBoxGeometry(0.58, 0.055, 1.14, 2, 0.014),
        brassMat
      );
      plate.castShadow = true;
      hingeGroup.add(plate);

      const barrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.068, 0.068, 1.2, 16),
        brassMat
      );
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.042, 0);
      hingeGroup.add(barrel);

      for (const sx of [-0.18, 0.18]) {
        for (const sz of [-0.35, 0.35]) {
          const screw = new THREE.Mesh(
            new THREE.CylinderGeometry(0.032, 0.032, 0.028, 12),
            darkBrassMat
          );
          screw.position.set(sx, 0.032, sz);
          hingeGroup.add(screw);
        }
      }
      boardGroup.add(hingeGroup);
    }

    // Twin Handcrafted Antique-Bronze Cabinet Clasp Latches on Front Walnut Wall
    for (const cx of [LEFT_START_X + QUAD_W * 0.5, RIGHT_START_X + QUAD_W * 0.5]) {
      const claspGroup = new THREE.Group();
      claspGroup.position.set(cx, wallY + 0.04, HALF_INNER_Z + WALL_THICK + 0.015);
      const backPlate = new THREE.Mesh(
        new RoundedBoxGeometry(0.92, 0.34, 0.05, 2, 0.015),
        brassMat
      );
      claspGroup.add(backPlate);
      const latchHook = new THREE.Mesh(
        new RoundedBoxGeometry(0.46, 0.14, 0.09, 2, 0.025),
        brassMat
      );
      latchHook.position.set(0, 0.02, 0.04);
      claspGroup.add(latchHook);
      const pin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.036, 0.036, 0.12, 12),
        darkBrassMat
      );
      pin.rotation.x = Math.PI / 2;
      pin.position.set(0, 0.02, 0.05);
      claspGroup.add(pin);
      boardGroup.add(claspGroup);
    }

    // 7. 24 TRUE 3D WOOD-GRAIN MARQUETRY TRIANGLES (Normalized UVs + Real Grain Bump/Roughness!)
    const triW = COL_W * 0.94;
    const triLen = 4.35;
    const triShape = new THREE.Shape();
    triShape.moveTo(-triW / 2, 0);
    triShape.lineTo(triW / 2, 0);
    triShape.lineTo(0, triLen);
    triShape.closePath();

    const triGeo = new THREE.ExtrudeGeometry(triShape, {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.007,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
    // Normalize UVs cleanly onto [0..0.38] x [0..0.95] so real wood veneer fibers run naturally lengthwise!
    const posAttr = triGeo.attributes.position;
    const uvAttr = triGeo.attributes.uv;
    for (let i = 0; i < uvAttr.count; i++) {
      const px = posAttr.getX(i);
      const py = posAttr.getY(i);
      const u = ((px + triW / 2) / triW) * 0.36 + 0.32;
      const v = Math.max(0, Math.min(1, py / triLen));
      uvAttr.setXY(i, u, v);
    }
    uvAttr.needsUpdate = true;
    triGeo.rotateX(Math.PI / 2);

    const triBorderPointsTop = [
      new THREE.Vector3(-triW / 2, 0.025, 0),
      new THREE.Vector3(0, 0.025, triLen),
      new THREE.Vector3(triW / 2, 0.025, 0),
    ];
    const triBorderGeo = new THREE.BufferGeometry().setFromPoints(
      triBorderPointsTop
    );
    const triGoldLineMat = new THREE.LineBasicMaterial({
      color: 0x9c7238,
      transparent: true,
      opacity: 0.55,
    });

    // Helper: compute world X & Z for any visual slot (top/bottom, 0..11 left-to-right)
    const getColumnX = (colIndex0to11: number) => {
      if (colIndex0to11 < 6) {
        return LEFT_START_X + COL_W * (colIndex0to11 + 0.5);
      }
      return RIGHT_START_X + COL_W * (colIndex0to11 - 6 + 0.5);
    };

    for (let col = 0; col < 12; col++) {
      const x = getColumnX(col);
      // Top row triangle (pointing +Z from -HALF_INNER_Z)
      const isDarkTop = col % 2 === 1;
      const topTri = new THREE.Mesh(
        triGeo,
        isDarkTop ? darkPointMat : lightPointMat
      );
      topTri.position.set(x, 0.015, -HALF_INNER_Z);
      topTri.receiveShadow = true;
      boardGroup.add(topTri);

      const topLine = new THREE.Line(triBorderGeo, triGoldLineMat);
      topLine.position.set(x, 0.004, -HALF_INNER_Z);
      boardGroup.add(topLine);

      // Bottom row triangle (pointing -Z from +HALF_INNER_Z)
      const isDarkBot = col % 2 === 0;
      const botTri = new THREE.Mesh(
        triGeo,
        isDarkBot ? darkPointMat : lightPointMat
      );
      botTri.rotation.y = Math.PI;
      botTri.position.set(x, 0.015, HALF_INNER_Z);
      botTri.receiveShadow = true;
      boardGroup.add(botTri);

      const botLine = new THREE.Line(triBorderGeo, triGoldLineMat);
      botLine.rotation.y = Math.PI;
      botLine.position.set(x, 0.004, HALF_INNER_Z);
      boardGroup.add(botLine);
    }

    // 8. Point Number Labels Etched on Top & Bottom Walnut Rails
    const numberLabelsGroup = new THREE.Group();
    boardGroup.add(numberLabelsGroup);
    let lastNumberKey = '';

    const rebuildPointNumbers = (perspective: PlayerColor, lang: Lang) => {
      const key = `${perspective}-${lang}`;
      if (key === lastNumberKey) return;
      lastNumberKey = key;
      while (numberLabelsGroup.children.length > 0) {
        const ch = numberLabelsGroup.children.pop() as THREE.Mesh;
        (ch.material as THREE.MeshBasicMaterial).map?.dispose();
        (ch.material as THREE.MeshBasicMaterial).dispose();
        ch.geometry.dispose();
      }
      const topNums =
        perspective === 'white'
          ? [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24]
          : [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
      const botNums =
        perspective === 'white'
          ? [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]
          : [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24];

      const planeGeo = new THREE.PlaneGeometry(0.68, 0.44);
      const yNum = WALL_H - 0.052;
      for (let i = 0; i < 12; i++) {
        const x = getColumnX(i);
        const topTex = createBadgeTexture(
          formatNum(topNums[i], lang),
          'transparent',
          '#EDD29F',
          undefined,
          96
        );
        topTex.anisotropy = maxAniso;
        const topMesh = new THREE.Mesh(
          planeGeo.clone(),
          new THREE.MeshBasicMaterial({ map: topTex, transparent: true })
        );
        topMesh.rotation.x = -Math.PI / 2;
        topMesh.position.set(x, yNum, -(HALF_INNER_Z + WALL_THICK * 0.56));
        numberLabelsGroup.add(topMesh);

        const botTex = createBadgeTexture(
          formatNum(botNums[i], lang),
          'transparent',
          '#EDD29F',
          undefined,
          96
        );
        botTex.anisotropy = maxAniso;
        const botMesh = new THREE.Mesh(
          planeGeo.clone(),
          new THREE.MeshBasicMaterial({ map: botTex, transparent: true })
        );
        botMesh.rotation.x = -Math.PI / 2;
        botMesh.position.set(x, yNum, HALF_INNER_Z + WALL_THICK * 0.56);
        numberLabelsGroup.add(botMesh);
      }
    };

    // 9. 6-FACE ENGRAVED 3D ANTIQUE-BRONZE DOUBLING CUBE (Physically rotates onto active stake!)
    const cubeGroup = new THREE.Group();
    const cubeBody = new THREE.Mesh(
      new RoundedBoxGeometry(0.86, 0.86, 0.86, 6, 0.14),
      brassMat
    );
    cubeBody.castShadow = true;
    cubeBody.receiveShadow = true;
    cubeGroup.add(cubeBody);

    const cubeFaceSpecs: Array<{
      val: number;
      pos: [number, number, number];
      rot: [number, number, number];
    }> = [
      { val: 64, pos: [0, 0.435, 0], rot: [-Math.PI / 2, 0, 0] },
      { val: 32, pos: [0, -0.435, 0], rot: [Math.PI / 2, 0, 0] },
      { val: 2, pos: [0, 0, 0.435], rot: [0, 0, 0] },
      { val: 16, pos: [0, 0, -0.435], rot: [0, Math.PI, 0] },
      { val: 4, pos: [0.435, 0, 0], rot: [0, Math.PI / 2, 0] },
      { val: 8, pos: [-0.435, 0, 0], rot: [0, -Math.PI / 2, 0] },
    ];
    const cubeFaceGeo = new THREE.PlaneGeometry(0.62, 0.62);
    const cubeFaceMats: Record<number, THREE.MeshBasicMaterial> = {};
    for (const f of cubeFaceSpecs) {
      const mat = new THREE.MeshBasicMaterial();
      cubeFaceMats[f.val] = mat;
      const plate = new THREE.Mesh(cubeFaceGeo, mat);
      plate.position.set(f.pos[0], f.pos[1], f.pos[2]);
      plate.rotation.set(f.rot[0], f.rot[1], f.rot[2]);
      cubeGroup.add(plate);
    }
    const cubeTargetQuat = new THREE.Quaternion();
    cubeGroup.position.set(TRAY_CENTER_X, 0.74, 0);
    boardGroup.add(cubeGroup);
    let lastCubeLabelKey = '';

    // 10. 30 TRUE 3D LATHE-TURNED CHECKERS WITH SCULPTED CONCAVE DISH & GOLD FILLET RIM
    const checkerLatheGeo = createCheckerLatheGeometry();
    const checkerTopGeo = new THREE.CircleGeometry(CHECKER_R - 0.082, 36);
    checkerTopGeo.rotateX(-Math.PI / 2);
    const checkerFilletGeo = new THREE.RingGeometry(
      CHECKER_R - 0.086,
      CHECKER_R - 0.066,
      36
    );
    checkerFilletGeo.rotateX(-Math.PI / 2);

    const ivoryRimMat = new THREE.MeshPhysicalMaterial({
      color: 0xe3cca6,
      roughness: 0.24,
      metalness: 0.04,
      clearcoat: 0.58,
      clearcoatRoughness: 0.16,
    });
    const ebonyRimMat = new THREE.MeshPhysicalMaterial({
      color: 0x3b2213,
      roughness: 0.28,
      metalness: 0.12,
      clearcoat: 0.52,
      clearcoatRoughness: 0.2,
    });

    const checkerShadowGeo = new THREE.CircleGeometry(CHECKER_R * 1.15, 24);
    checkerShadowGeo.rotateX(-Math.PI / 2);
    const checkerShadowMat = new THREE.MeshBasicMaterial({
      map: cabinetShadowTex,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
    });

    const haloRingGeo = new THREE.RingGeometry(CHECKER_R * 1.02, CHECKER_R * 1.17, 32);
    haloRingGeo.rotateX(-Math.PI / 2);

    const checkersByColor: Record<PlayerColor, CheckerAnimState[]> = {
      white: [],
      black: [],
    };

    for (const color of ['white', 'black'] as PlayerColor[]) {
      for (let i = 0; i < 15; i++) {
        const g = new THREE.Group();
        const body = new THREE.Mesh(
          checkerLatheGeo,
          color === 'white' ? ivoryRimMat : ebonyRimMat
        );
        body.castShadow = true;
        body.receiveShadow = true;
        g.add(body);

        const top = new THREE.Mesh(
          checkerTopGeo,
          color === 'white' ? ivoryTopMat : ebonyTopMat
        );
        top.position.y = CHECKER_H - 0.020;
        top.rotation.y = (i * 1.17 + (color === 'black' ? 0.62 : 0)) % (Math.PI * 2);
        top.receiveShadow = true;
        g.add(top);

        const fillet = new THREE.Mesh(checkerFilletGeo, brassMat);
        fillet.position.y = CHECKER_H + 0.0012;
        g.add(fillet);

        const sh = new THREE.Mesh(checkerShadowGeo, checkerShadowMat);
        sh.position.set(0.06, 0.004, 0.07);
        g.add(sh);

        const halo = new THREE.Mesh(
          haloRingGeo,
          new THREE.MeshBasicMaterial({
            color: 0xfbbf24,
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        halo.position.y = CHECKER_H + 0.014;
        halo.name = 'halo';
        g.add(halo);

        boardGroup.add(g);
        checkersByColor[color].push({
          mesh: g,
          color,
          startPos: new THREE.Vector3(0, 0.02, 0),
          targetPos: new THREE.Vector3(0, 0.02, 0),
          currentPos: new THREE.Vector3(0, 0.02, 0),
          animT: 1,
          inTray: false,
          targetRotX: 0,
          lifted: false,
          movableGlow: false,
          sourceIdx: -1,
        });
      }
    }

    // 11. 3D DESTINATION TARGET BEACONS (Glowing 3D Rings + Floating Pip Badges)
    const beaconsGroup = new THREE.Group();
    boardGroup.add(beaconsGroup);
    const beaconRingGeo = new THREE.TorusGeometry(0.42, 0.055, 12, 32);
    beaconRingGeo.rotateX(Math.PI / 2);

    // 12. MUSEUM-GRADE LUXURY ROUNDED PERSIAN IVORY/BONE 3D DICE (Concave NormalMap Pips!)
    const dieBodyGeo = new RoundedBoxGeometry(
      DIE_SIZE,
      DIE_SIZE,
      DIE_SIZE,
      8,
      DIE_SIZE * 0.13
    );
    const dieFaceGeo = new THREE.PlaneGeometry(DIE_SIZE * 0.74, DIE_SIZE * 0.74);
    const luxuryDiePbr = createLuxuryDiePbrSet(maxAniso);
    loadedTextures.push(...luxuryDiePbr.textures);

    const dieShadowGeo = new THREE.PlaneGeometry(DIE_SIZE * 1.62, DIE_SIZE * 1.62);
    dieShadowGeo.rotateX(-Math.PI / 2);

    const dicePool: DiePhysicsState[] = [];
    for (let i = 0; i < 4; i++) {
      const group = createLuxuryDie3D(dieBodyGeo, dieFaceGeo, luxuryDiePbr);
      group.visible = false;
      boardGroup.add(group);

      const shadow = new THREE.Mesh(
        dieShadowGeo,
        new THREE.MeshBasicMaterial({
          map: cabinetShadowTex,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
        })
      );
      shadow.visible = false;
      shadow.position.y = 0.022;
      boardGroup.add(shadow);

      dicePool.push({
        group,
        shadow,
        pos: new THREE.Vector3(3.5 + i * 0.9, DIE_HALF + 0.02, 0),
        vel: new THREE.Vector3(),
        angVel: new THREE.Vector3(),
        targetQuat: new THREE.Quaternion(),
        finalX: 3.5 + i * 0.9,
        finalZ: 0,
        rolling: false,
        elapsed: 0,
        duration: 0.92,
        bounces: 0,
        visible: false,
        used: false,
        value: 0,
        settledTurnId: -1,
      });
    }

    // Golden Dust / Impact Sparkles emitted when 3D dice bounce on the walnut wood!
    const MAX_SPARKS = 80;
    const sparkPositions = new Float32Array(MAX_SPARKS * 3);
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(sparkPositions, 3)
    );
    const sparkMat = new THREE.PointsMaterial({
      color: 0xfcd34d,
      size: 0.16,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
    sparkPoints.frustumCulled = false;
    boardGroup.add(sparkPoints);
    const sparks: SparkParticle[] = [];

    const emitBounceSparks = (x: number, y: number, z: number, count: number) => {
      for (let i = 0; i < count; i++) {
        if (sparks.length >= MAX_SPARKS) sparks.shift();
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.9 + Math.random() * 2.4;
        sparks.push({
          pos: new THREE.Vector3(x, y + 0.08, z),
          vel: new THREE.Vector3(
            Math.cos(angle) * speed,
            1.4 + Math.random() * 2.2,
            Math.sin(angle) * speed
          ),
          life: 0,
          maxLife: 0.36 + Math.random() * 0.25,
        });
      }
    };

    // 13. INVISIBLE LAYER-1 RAYCAST HITBOXES (24 points, 2 bars, 2 bear-off trays, roll zone)
    const hitboxes: THREE.Object3D[] = [];
    const hitboxMat = new THREE.MeshBasicMaterial({ visible: false });
    const pointHitboxes: Array<{
      mesh: THREE.Mesh;
      col: number;
      isTop: boolean;
    }> = [];

    for (let col = 0; col < 12; col++) {
      const x = getColumnX(col);
      for (const isTop of [true, false]) {
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(COL_W * 0.98, 0.9, HALF_INNER_Z * 0.96),
          hitboxMat
        );
        box.position.set(x, 0.35, isTop ? -HALF_INNER_Z * 0.5 : HALF_INNER_Z * 0.5);
        box.layers.set(1);
        box.userData = { hitType: 'point', col, isTop };
        boardGroup.add(box);
        hitboxes.push(box);
        pointHitboxes.push({ mesh: box, col, isTop });
      }
    }

    // Bar hitboxes (top & bottom)
    for (const isTop of [true, false]) {
      const barBox = new THREE.Mesh(
        new THREE.BoxGeometry(BAR_W * 1.15, 1.2, HALF_INNER_Z * 0.9),
        hitboxMat
      );
      barBox.position.set(0, 0.65, isTop ? -HALF_INNER_Z * 0.45 : HALF_INNER_Z * 0.45);
      barBox.layers.set(1);
      barBox.userData = { hitType: 'bar', isTop };
      boardGroup.add(barBox);
      hitboxes.push(barBox);
    }

    // Bear-off Tray hitboxes (top & bottom)
    for (const isTop of [true, false]) {
      const trayBox = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 1.1, HALF_INNER_Z * 0.88),
        hitboxMat
      );
      trayBox.position.set(
        TRAY_CENTER_X,
        0.5,
        isTop ? -HALF_INNER_Z * 0.56 : HALF_INNER_Z * 0.56
      );
      trayBox.layers.set(1);
      trayBox.userData = { hitType: 'bearoff', isTop };
      boardGroup.add(trayBox);
      hitboxes.push(trayBox);
    }

    // Roll-ready dice zone hitbox (active ONLY when phase === 'rolling')
    const rollZoneBox = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 1.4, 2.2),
      hitboxMat
    );
    rollZoneBox.position.set(3.9, 0.65, 0);
    rollZoneBox.layers.set(1);
    rollZoneBox.userData = { hitType: 'roll' };
    boardGroup.add(rollZoneBox);
    hitboxes.push(rollZoneBox);

    // Helper mapping point index (1..24) <-> visual slot
    const getPointWorldAnchor = (
      pointIdx: number,
      perspective: PlayerColor
    ): { x: number; isTop: boolean } => {
      const topArr =
        perspective === 'white'
          ? [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24]
          : [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
      const botArr =
        perspective === 'white'
          ? [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]
          : [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24];

      const topIdx = topArr.indexOf(pointIdx);
      if (topIdx !== -1) return { x: getColumnX(topIdx), isTop: true };
      const botIdx = botArr.indexOf(pointIdx);
      return { x: getColumnX(Math.max(0, botIdx)), isTop: false };
    };

    const visualSlotToPoint = (
      col: number,
      isTop: boolean,
      perspective: PlayerColor
    ): number => {
      const topArr =
        perspective === 'white'
          ? [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24]
          : [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
      const botArr =
        perspective === 'white'
          ? [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]
          : [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24];
      return isTop ? topArr[col] : botArr[col];
    };

    // 14. SYNCHRONIZE 3D SCENE FROM REACT MATCH STATE
    let firstSync = true;
    let lastLaunchedTurnId = -1;
    const syncScene = (launchDiceRoll = false) => {
      const p = propsRef.current;
      const {
        match,
        perspective,
        theme,
        lang,
        canInteract,
        legalMoves,
        combinedTargets,
        selectedFrom,
      } = p;

      // Update theme materials cleanly
      if (theme === 'emerald') {
        floorMat.map = null;
        floorMat.color.setHex(0x0f4d37);
        floorMat.needsUpdate = true;
      } else if (theme === 'marble') {
        floorMat.map = null;
        floorMat.color.setHex(0x232b36);
        floorMat.needsUpdate = true;
      } else {
        floorMat.map = walnutInlayTex;
        floorMat.color.setHex(0xb78b5f);
        floorMat.needsUpdate = true;
      }

      rebuildPointNumbers(perspective, lang);

      const topColor: PlayerColor = perspective === 'white' ? 'black' : 'white';
      const bottomColor: PlayerColor = perspective;

      // Update 6-Face Engraved Doubling Cube textures, physical rotation & shelf position
      const activeCubeVal = match.cubeValue === 1 ? 64 : match.cubeValue;
      const cubeKey = `${lang}-${match.cubeOwner ? 'owned' : 'center'}`;
      if (cubeKey !== lastCubeLabelKey) {
        lastCubeLabelKey = cubeKey;
        for (const f of cubeFaceSpecs) {
          const newTex = createBadgeTexture(
            formatNum(f.val, lang),
            match.cubeOwner ? '#D99126' : '#241409',
            match.cubeOwner ? '#1A0D04' : '#FDE68A',
            '#F3D283',
            128
          );
          newTex.anisotropy = maxAniso;
          cubeFaceMats[f.val].map?.dispose();
          cubeFaceMats[f.val].map = newTex;
          cubeFaceMats[f.val].needsUpdate = true;
        }
      }
      cubeTargetQuat.copy(quaternionForCubeValue(activeCubeVal));
      if (firstSync) {
        cubeGroup.quaternion.copy(cubeTargetQuat);
      }
      cubeGroup.position.z =
        match.cubeOwner === topColor
          ? -0.24
          : match.cubeOwner === bottomColor
            ? 0.24
            : 0;

      // Movable sources set
      const movableFromSet = new Set<number>();
      if (canInteract && match.phase === 'moving') {
        for (const m of legalMoves) movableFromSet.add(m.from);
      }

      // Compute exact 3D target positions for all 15 white & 15 black checkers
      const assignColor = (color: PlayerColor) => {
        const pool = checkersByColor[color];
        const slots: Array<{
          x: number;
          y: number;
          z: number;
          inTray: boolean;
          lifted: boolean;
          movable: boolean;
          sourceIdx: number;
        }> = [];

        // 1. Points 1..24
        for (let pt = 1; pt <= 24; pt++) {
          const val = match.points[pt];
          const count = color === 'white' ? (val > 0 ? val : 0) : val < 0 ? -val : 0;
          if (count === 0) continue;

          const { x, isTop } = getPointWorldAnchor(pt, perspective);
          const dir = isTop ? 1 : -1;
          const baseZ = isTop ? -(HALF_INNER_Z - CHECKER_R - 0.14) : HALF_INNER_Z - CHECKER_R - 0.14;
          const stepZ = 0.87;

          for (let idx = 0; idx < count; idx++) {
            const tier = Math.floor(idx / 5);
            const posInTier = idx % 5;
            const z = baseZ + dir * (posInTier * stepZ + tier * 0.18);
            const y = 0.025 + tier * (CHECKER_H * 0.98);
            const isTopmost = idx === count - 1;
            slots.push({
              x,
              y,
              z,
              inTray: false,
              lifted: isTopmost && selectedFrom === pt,
              movable: isTopmost && movableFromSet.has(pt),
              sourceIdx: isTopmost ? pt : -1,
            });
          }
        }

        // 2. Bar checkers (sitting proudly atop the raised walnut bar!)
        const barCount = match.bar[color];
        const isTopSide = color === topColor;
        const barIdx = barIndexOf(color);
        for (let idx = 0; idx < barCount; idx++) {
          const z = (isTopSide ? -1.4 : 1.4) + (isTopSide ? -idx * 0.72 : idx * 0.72);
          const y = WALL_H - 0.04 + Math.floor(idx / 3) * CHECKER_H;
          const isTopmost = idx === barCount - 1;
          slots.push({
            x: 0,
            y,
            z,
            inTray: false,
            lifted: isTopmost && selectedFrom === barIdx,
            movable: isTopmost && movableFromSet.has(barIdx),
            sourceIdx: isTopmost ? barIdx : -1,
          });
        }

        // 3. Borne-off checkers stacked neatly on edge inside right wooden trough!
        const offCount = match.borneOff[color];
        for (let idx = 0; idx < offCount; idx++) {
          const dir = isTopSide ? 1 : -1;
          const startZ = isTopSide ? -(HALF_INNER_Z - 0.25) : HALF_INNER_Z - 0.25;
          slots.push({
            x: TRAY_CENTER_X,
            y: CHECKER_R - 0.02,
            z: startZ + dir * idx * (CHECKER_H * 1.08),
            inTray: true,
            lifted: false,
            movable: false,
            sourceIdx: -1,
          });
        }

        // Match slots cleanly to pool items (minimizing visual jumps)
        for (let i = 0; i < 15; i++) {
          const ch = pool[i];
          const sl = slots[i];
          if (!sl) {
            ch.mesh.visible = false;
            ch.sourceIdx = -1;
            continue;
          }
          ch.mesh.visible = true;
          ch.lifted = sl.lifted;
          ch.movableGlow = sl.movable;
          ch.inTray = sl.inTray;
          ch.sourceIdx = sl.sourceIdx;
          ch.targetRotX = sl.inTray ? Math.PI / 2 : 0;

          const liftExtra = sl.lifted ? 0.34 : 0;
          const nextY = sl.y + liftExtra;

          if (firstSync) {
            ch.startPos.set(sl.x, nextY, sl.z);
            ch.targetPos.set(sl.x, nextY, sl.z);
            ch.currentPos.set(sl.x, nextY, sl.z);
            ch.animT = 1;
            ch.mesh.position.copy(ch.currentPos);
            ch.mesh.rotation.x = ch.targetRotX;
          } else {
            const dist = Math.hypot(
              ch.targetPos.x - sl.x,
              ch.targetPos.z - sl.z
            );
            if (dist > 0.08) {
              ch.startPos.copy(ch.currentPos);
              ch.targetPos.set(sl.x, nextY, sl.z);
              ch.animT = 0;
            } else {
              ch.targetPos.set(sl.x, nextY, sl.z);
            }
          }
        }
      };

      assignColor('white');
      assignColor('black');

      // Rebuild 3D Destination Target Beacons
      while (beaconsGroup.children.length > 0) {
        const obj = beaconsGroup.children.pop()!;
        obj.traverse((child) => {
          if (child instanceof THREE.Mesh || child instanceof THREE.Sprite) {
            const mat = child.material as THREE.Material & { map?: THREE.Texture };
            mat.map?.dispose();
            mat.dispose();
          }
        });
      }

      if (canInteract && match.phase === 'moving') {
        combinedTargets.forEach((chain, targetIdx) => {
          let bx = 0;
          let bz = 0;
          let by = 0.07;

          if (targetIdx === offIndexOf('white') || targetIdx === offIndexOf('black')) {
            const isTopTarget = targetIdx === offIndexOf(topColor);
            bx = TRAY_CENTER_X;
            bz = isTopTarget ? -2.9 : 2.9;
            by = 0.25;
          } else if (targetIdx >= 1 && targetIdx <= 24) {
            const { x, isTop } = getPointWorldAnchor(targetIdx, perspective);
            const rawCount = Math.abs(match.points[targetIdx]);
            const dir = isTop ? 1 : -1;
            const baseZ = isTop
              ? -(HALF_INNER_Z - CHECKER_R - 0.14)
              : HALF_INNER_Z - CHECKER_R - 0.14;
            const posIdx = Math.min(rawCount, 4);
            bx = x;
            bz = baseZ + dir * posIdx * 0.87;
            by = 0.09 + (rawCount > 0 ? CHECKER_H : 0);
          } else {
            return;
          }

          const ringMat = new THREE.MeshBasicMaterial({
            color: chain.hitsAny ? 0xef4444 : 0xfbbf24,
            transparent: true,
            opacity: 0.92,
          });
          const ring = new THREE.Mesh(beaconRingGeo, ringMat);
          ring.position.set(bx, by, bz);
          ring.userData.pulseBeacon = true;
          beaconsGroup.add(ring);

          // Crisp floating pip count / hit badge
          const label = chain.hitsAny ? '✕' : formatNum(chain.totalPips, lang);
          const badgeTex = createBadgeTexture(
            label,
            chain.hitsAny ? '#DC2626' : '#F59E0B',
            chain.hitsAny ? '#FFFFFF' : '#1E0E04',
            '#FEF3C7',
            96
          );
          const sprite = new THREE.Sprite(
            new THREE.SpriteMaterial({ map: badgeTex, depthTest: false })
          );
          sprite.scale.set(0.68, 0.68, 1);
          sprite.position.set(bx, by + 0.52, bz);
          sprite.renderOrder = 20;
          beaconsGroup.add(sprite);
        });
      }

      // Sync 3D Physical Dice State & Launch Physics Throw when rolling!
      const canRollNow =
        canInteract &&
        !p.diceRolling &&
        match.phase === 'rolling' &&
        match.rolledTurnId !== match.turnId;

      if (match.dice) {
        const [d1, d2] = match.dice;
        const isDoubles = d1 === d2;
        const rem = [...match.remainingDice];
        const items: Array<{ value: number; used: boolean }> = isDoubles
          ? [0, 1, 2, 3].map((idx) => ({
              value: d1,
              used: idx < 4 - rem.length,
            }))
          : [d1, d2].map((val) => {
              const idx = rem.indexOf(val);
              if (idx !== -1) {
                rem.splice(idx, 1);
                return { value: val, used: false };
              }
              return { value: val, used: true };
            });

        const onRightHalf = match.turn === bottomColor;
        const baseX = onRightHalf ? 3.85 : -3.85;
        const count = items.length;

        for (let i = 0; i < 4; i++) {
          const die = dicePool[i];
          if (i >= count) {
            die.visible = false;
            die.group.visible = false;
            die.shadow.visible = false;
            continue;
          }
          const info = items[i];
          die.visible = true;
          die.used = info.used;
          die.value = info.value;
          die.settledTurnId = match.turnId;
          die.group.visible = true;
          die.shadow.visible = true;

          // Swap luxury die body + all 6 concave-pip face materials cleanly for used vs active dice
          setLuxuryDieUsedState(die.group, info.used, luxuryDiePbr);

          const spread = count === 4 ? 1.04 : 1.24;
          const fx = baseX + (i - (count - 1) / 2) * spread;
          const fz = (i % 2 === 0 ? -0.24 : 0.26) + (onRightHalf ? 0.14 : -0.14);
          die.finalX = fx;
          die.finalZ = fz;

          if (launchDiceRoll && !firstSync && lastLaunchedTurnId !== match.turnId) {
            lastLaunchedTurnId = match.turnId;
            const yaw = (Math.random() - 0.5) * 0.72;
            die.targetQuat.copy(quaternionForDieFace(info.value, yaw));
            // Launch naturally from outer wooden rail inward across the recessed walnut cavity!
            const launchFromX = onRightHalf ? 6.55 : -6.55;
            const launchFromZ = onRightHalf ? 3.1 : -3.1;
            die.pos.set(
              launchFromX + (Math.random() - 0.5) * 0.55,
              2.4 + i * 0.42,
              launchFromZ + (i - 0.5) * 0.9
            );
            die.duration = 0.88 + i * 0.08;
            die.elapsed = 0;
            die.bounces = 0;
            die.rolling = true;
            die.vel.set(
              (fx - die.pos.x) / die.duration,
              2.5 + Math.random() * 1.2,
              (fz - die.pos.z) / die.duration
            );
            die.angVel.set(
              (Math.random() > 0.5 ? 1 : -1) * (14 + Math.random() * 7),
              (Math.random() > 0.5 ? 1 : -1) * (11 + Math.random() * 6),
              (Math.random() > 0.5 ? 1 : -1) * (14 + Math.random() * 7)
            );
            die.group.position.copy(die.pos);
            die.group.scale.setScalar(1);
          } else if (!die.rolling) {
            const yaw = i % 2 === 0 ? -0.16 : 0.22;
            die.targetQuat.copy(quaternionForDieFace(info.value, yaw));
            die.pos.set(fx, DIE_HALF + 0.018, fz);
            die.group.position.copy(die.pos);
            die.group.quaternion.copy(die.targetQuat);
            die.group.scale.setScalar(info.used ? 0.86 : 1.0);
            die.shadow.position.set(fx + 0.09, 0.022, fz + 0.11);
            die.shadow.scale.setScalar(info.used ? 0.82 : 1.0);
          }
        }
      } else if (canRollNow) {
        // Resting ready-to-roll dice: keep the blank ivory body with NO face
        // plates bright, so they never look like a rolled 6/5 before rolling.
        const readyVals = [0, 0];
        for (let i = 0; i < 4; i++) {
          const die = dicePool[i];
          if (i < 2) {
            die.visible = true;
            die.rolling = false;
            die.used = false;
            die.group.visible = true;
            die.shadow.visible = true;
            setLuxuryDieUsedState(die.group, false, luxuryDiePbr, true);
            die.value = readyVals[i];
            die.settledTurnId = -1;
            const fx = 3.25 + i * 1.18;
            const fz = i === 0 ? -0.2 : 0.24;
            die.pos.set(fx, DIE_HALF + 0.032, fz);
            die.targetQuat.identity();
            die.group.position.copy(die.pos);
            die.group.quaternion.copy(die.targetQuat);
            die.group.scale.setScalar(1.03);
            die.shadow.position.set(fx + 0.09, 0.022, fz + 0.11);
          } else {
            die.visible = false;
            die.group.visible = false;
            die.shadow.visible = false;
          }
        }
      } else {
        for (const die of dicePool) {
          die.visible = false;
          die.group.visible = false;
          die.shadow.visible = false;
        }
      }

      firstSync = false;
      updateDesiredCamera();
      wakeLoop();
    };

    // 15. RESPONSIVE CAMERA AUTO-FRAMING (Desktop + Tighter Mobile Landscape + Mobile Portrait)
    const desiredCamPos = new THREE.Vector3();
    const desiredCamTarget = new THREE.Vector3();
    let cachedW = Math.max(1, container.clientWidth);
    let cachedH = Math.max(1, container.clientHeight);

    const updateDesiredCamera = () => {
      const aspect = cachedW / cachedH;
      const isTopView = propsRef.current.cameraPreset === 'top';
      const isLandscapeMobile = cachedW > cachedH && cachedH <= 520;
      const vFovRad = THREE.MathUtils.degToRad(camera.fov);
      const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * aspect);

      const boardSpanX = isLandscapeMobile ? 17.3 : 18.0;
      const boardSpanZ = isLandscapeMobile
        ? isTopView
          ? 11.45
          : 11.95
        : isTopView
          ? 12.05
          : 12.75;

      const distForH = (boardSpanZ / 2) / Math.tan(vFovRad / 2);
      const distForW = (boardSpanX / 2) / Math.tan(hFovRad / 2);
      const marginMult = isLandscapeMobile ? 1.0 : aspect < 1 ? 1.02 : 1.03;
      const baseDist = Math.max(distForH, distForW) * marginMult;

      if (isTopView) {
        desiredCamPos.set(BOARD_CENTER_X, baseDist * 0.99, baseDist * 0.11);
        desiredCamTarget.set(BOARD_CENTER_X, 0, 0.05);
      } else {
        const pitchRad = aspect < 1 ? 0.30 : isLandscapeMobile ? 0.34 : 0.38;
        desiredCamPos.set(
          BOARD_CENTER_X,
          baseDist * Math.cos(pitchRad),
          baseDist * Math.sin(pitchRad) + 0.42
        );
        desiredCamTarget.set(BOARD_CENTER_X, -0.15, 0.16);
      }
    };

    const updateViewportAndCamera = (snap = false) => {
      cachedW = Math.max(1, container.clientWidth);
      cachedH = Math.max(1, container.clientHeight);
      camera.aspect = cachedW / cachedH;
      camera.updateProjectionMatrix();
      renderer.setSize(cachedW, cachedH, false);
      updateDesiredCamera();

      if (snap) {
        camPosCurrent.copy(desiredCamPos);
        camTargetCurrent.copy(desiredCamTarget);
        camera.position.copy(camPosCurrent);
        camera.lookAt(camTargetCurrent);
      }
      wakeLoop();
    };

    // Adaptive loop wake-up helper (declared before syncScene / resize observer invokes it)
    let frameId = 0;
    let isIdleScheduled = false;
    let disposed = false;
    const wakeLoop = () => {
      if (disposed || isSoftwareGl) return;
      if (isIdleScheduled) {
        window.clearTimeout(frameId);
        isIdleScheduled = false;
        frameId = requestAnimationFrame(tick);
      }
    };

    syncSceneRef.current = syncScene;
    syncScene(false);
    updateViewportAndCamera(true);
    const resizeObs = new ResizeObserver(() => updateViewportAndCamera(false));
    resizeObs.observe(container);

    // 16. UNIFIED TAP + SMOOTH TOUCH/MOUSE DRAG-AND-DROP RAYCASTING
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.68);

    interface ActiveDrag {
      pointerId: number;
      downX: number;
      downY: number;
      dragging: boolean;
      sourceIdx: number;
      checker: CheckerAnimState | null;
      dragWorldPos: THREE.Vector3;
    }
    let activeDrag: ActiveDrag | null = null;

    const hitTestBoard = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_pointer, camera);
      return raycaster.intersectObjects(hitboxes, false);
    };

    const onPointerDown = (e: PointerEvent) => {
      const p = propsRef.current;
      const hits = hitTestBoard(e.clientX, e.clientY);
      let sourceIdx = -1;
      let checker: CheckerAnimState | null = null;

      if (p.canInteract && p.match.phase === 'moving' && hits.length > 0) {
        const topColor: PlayerColor = p.perspective === 'white' ? 'black' : 'white';
        const bottomColor: PlayerColor = p.perspective;
        for (const hit of hits) {
          const ud = hit.object.userData;
          if (ud.hitType === 'point') {
            const pt = visualSlotToPoint(ud.col, ud.isTop, p.perspective);
            if (p.legalMoves.some((m) => m.from === pt)) {
              sourceIdx = pt;
              break;
            }
          } else if (ud.hitType === 'bar') {
            const barColor = ud.isTop ? topColor : bottomColor;
            if (barColor === p.match.turn) {
              const bIdx = barIndexOf(barColor);
              if (p.legalMoves.some((m) => m.from === bIdx)) {
                sourceIdx = bIdx;
                break;
              }
            }
          }
        }
        if (sourceIdx !== -1) {
          checker =
            checkersByColor[p.match.turn].find(
              (c) => c.mesh.visible && c.sourceIdx === sourceIdx
            ) ?? null;
        }
      }

      activeDrag = {
        pointerId: e.pointerId,
        downX: e.clientX,
        downY: e.clientY,
        dragging: false,
        sourceIdx,
        checker,
        dragWorldPos: checker
          ? checker.currentPos.clone().setY(0.68)
          : new THREE.Vector3(),
      };
      wakeLoop();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!activeDrag || activeDrag.pointerId !== e.pointerId || !activeDrag.checker) {
        return;
      }
      const dist = Math.hypot(
        e.clientX - activeDrag.downX,
        e.clientY - activeDrag.downY
      );
      if (!activeDrag.dragging && dist > 10) {
        activeDrag.dragging = true;
        const p = propsRef.current;
        if (p.selectedFrom !== activeDrag.sourceIdx) {
          if (activeDrag.sourceIdx >= 1 && activeDrag.sourceIdx <= 24) {
            p.onSelectPoint(activeDrag.sourceIdx);
          } else {
            p.onSelectBar(p.match.turn);
          }
        }
      }
      if (activeDrag.dragging) {
        const rect = renderer.domElement.getBoundingClientRect();
        _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(_pointer, camera);
        if (raycaster.ray.intersectPlane(dragPlane, _v3A)) {
          activeDrag.dragWorldPos.set(
            THREE.MathUtils.clamp(_v3A.x, LEFT_START_X - 0.5, TRAY_CENTER_X + 0.8),
            0.68,
            THREE.MathUtils.clamp(_v3A.z, -HALF_INNER_Z, HALF_INNER_Z)
          );
        }
        wakeLoop();
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!activeDrag || activeDrag.pointerId !== e.pointerId) return;
      const drag = activeDrag;
      activeDrag = null;

      const p = propsRef.current;
      const topColor: PlayerColor = p.perspective === 'white' ? 'black' : 'white';
      const bottomColor: PlayerColor = p.perspective;
      const hits = hitTestBoard(e.clientX, e.clientY);

      if (drag.dragging) {
        for (const hit of hits) {
          const ud = hit.object.userData;
          if (ud.hitType === 'point') {
            const pt = visualSlotToPoint(ud.col, ud.isTop, p.perspective);
            if (p.combinedTargets.has(pt)) {
              p.onSelectPoint(pt);
              return;
            }
          } else if (ud.hitType === 'bearoff') {
            const offColor = ud.isTop ? topColor : bottomColor;
            if (offColor === p.match.turn && p.combinedTargets.has(offIndexOf(offColor))) {
              p.onSelectBearOff(offColor);
              return;
            }
          }
        }
        wakeLoop();
        return;
      }

      const moveDist = Math.hypot(e.clientX - drag.downX, e.clientY - drag.downY);
      if (moveDist > 18 || hits.length === 0) return;

      const canRollNow =
        p.canInteract &&
        p.match.phase === 'rolling' &&
        p.match.rolledTurnId !== p.match.turnId;

      for (const hit of hits) {
        const ud = hit.object.userData;
        if (ud.hitType === 'roll') {
          if (canRollNow) {
            p.onRollClick();
            return;
          }
          continue;
        }
        if (ud.hitType === 'point') {
          const pt = visualSlotToPoint(ud.col, ud.isTop, p.perspective);
          p.onSelectPoint(pt);
          return;
        }
        if (ud.hitType === 'bar') {
          const barColor = ud.isTop ? topColor : bottomColor;
          p.onSelectBar(barColor);
          return;
        }
        if (ud.hitType === 'bearoff') {
          const offColor = ud.isTop ? topColor : bottomColor;
          p.onSelectBearOff(offColor);
          return;
        }
      }
    };

    const onPointerCancel = () => {
      activeDrag = null;
      wakeLoop();
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointercancel', onPointerCancel);

    // Pre-warm shaders on GPU devices
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 17. CONTINUOUS 3D PHYSICS & BATTERY-SMART ADAPTIVE ANIMATION LOOP
    const startMs = performance.now();
    let lastMs = startMs;
    sceneReadyForTexRedraw = true;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 65);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      isIdleScheduled = false;
      const nowMs = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastMs) / 1000));
      lastMs = nowMs;
      const elapsed = (nowMs - startMs) / 1000;
      let needsHighFps = Boolean(activeDrag?.dragging);

      // Smoothly damp camera toward preset (no per-frame setSize!)
      const dampLambda = isSoftwareGl ? 18 : 7.5;
      if (camPosCurrent.distanceToSquared(desiredCamPos) > 0.0004) {
        needsHighFps = true;
      }
      camPosCurrent.x = THREE.MathUtils.damp(camPosCurrent.x, desiredCamPos.x, dampLambda, dt);
      camPosCurrent.y = THREE.MathUtils.damp(camPosCurrent.y, desiredCamPos.y, dampLambda, dt);
      camPosCurrent.z = THREE.MathUtils.damp(camPosCurrent.z, desiredCamPos.z, dampLambda, dt);
      camTargetCurrent.x = THREE.MathUtils.damp(camTargetCurrent.x, desiredCamTarget.x, dampLambda, dt);
      camTargetCurrent.y = THREE.MathUtils.damp(camTargetCurrent.y, desiredCamTarget.y, dampLambda, dt);
      camTargetCurrent.z = THREE.MathUtils.damp(camTargetCurrent.z, desiredCamTarget.z, dampLambda, dt);
      camera.position.copy(camPosCurrent);
      camera.lookAt(camTargetCurrent);

      // Smoothly rotate 6-face antique-bronze doubling cube onto active stake face
      if (cubeGroup.quaternion.angleTo(cubeTargetQuat) > 0.008) {
        cubeGroup.quaternion.slerp(cubeTargetQuat, Math.min(1, dt * 10));
        needsHighFps = true;
      } else {
        cubeGroup.quaternion.copy(cubeTargetQuat);
      }

      // Animate 3D Checkers (drag override, smooth parabolic 3D arc, or gentle lift hover)
      for (const color of ['white', 'black'] as PlayerColor[]) {
        for (const ch of checkersByColor[color]) {
          if (!ch.mesh.visible) continue;
          if (activeDrag?.dragging && activeDrag.checker === ch) {
            ch.currentPos.lerp(activeDrag.dragWorldPos, Math.min(1, dt * 26));
            ch.mesh.position.copy(ch.currentPos);
            needsHighFps = true;
          } else if (ch.animT < 1) {
            needsHighFps = true;
            ch.animT = Math.min(1, ch.animT + dt * 4.2);
            const ease = 1 - Math.pow(1 - ch.animT, 3);
            ch.currentPos.lerpVectors(ch.startPos, ch.targetPos, ease);
            const arcHeight = Math.sin(ch.animT * Math.PI) * 1.25;
            ch.mesh.position.set(
              ch.currentPos.x,
              ch.currentPos.y + arcHeight,
              ch.currentPos.z
            );
          } else {
            if (ch.currentPos.distanceToSquared(ch.targetPos) > 0.0004) {
              needsHighFps = true;
            }
            ch.currentPos.x = THREE.MathUtils.damp(ch.currentPos.x, ch.targetPos.x, 14, dt);
            ch.currentPos.y = THREE.MathUtils.damp(ch.currentPos.y, ch.targetPos.y, 14, dt);
            ch.currentPos.z = THREE.MathUtils.damp(ch.currentPos.z, ch.targetPos.z, 14, dt);
            const hoverBob = ch.lifted ? Math.sin(elapsed * 5.2) * 0.045 : 0;
            ch.mesh.position.set(
              ch.currentPos.x,
              ch.currentPos.y + hoverBob,
              ch.currentPos.z
            );
          }

          ch.mesh.rotation.x = THREE.MathUtils.damp(
            ch.mesh.rotation.x,
            ch.targetRotX,
            12,
            dt
          );

          // Selection / Movable golden halo ring
          const halo = ch.mesh.getObjectByName('halo') as THREE.Mesh | undefined;
          if (halo) {
            const hm = halo.material as THREE.MeshBasicMaterial;
            if (ch.lifted) {
              hm.opacity = 0.95;
              hm.color.setHex(0xfde047);
            } else if (ch.movableGlow) {
              hm.opacity = 0.45 + Math.sin(elapsed * 4.0) * 0.18;
              hm.color.setHex(0xf59e0b);
            } else {
              hm.opacity = 0;
            }
          }
        }
      }

      // Animate glowing 3D target beacons
      for (const obj of beaconsGroup.children) {
        if (obj.userData.pulseBeacon) {
          const s = 0.92 + Math.sin(elapsed * 5.5) * 0.1;
          obj.scale.set(s, 1, s);
        }
      }

      // Animate 3D PHYSICAL BOUNCING DICE + Golden Landing Sparks!
      const p = propsRef.current;
      const canRollIdle =
        p.canInteract &&
        p.match.phase === 'rolling' &&
        p.match.rolledTurnId !== p.match.turnId &&
        !p.match.dice;

      for (let i = 0; i < dicePool.length; i++) {
        const die = dicePool[i];
        if (!die.visible) continue;

        if (die.rolling) {
          needsHighFps = true;
          die.elapsed += dt;
          const progress = Math.min(1, die.elapsed / die.duration);

          // Gravity & ballistic motion
          die.vel.y -= 28.0 * dt;
          die.pos.addScaledVector(die.vel, dt);

          // Steer smoothly toward final resting spot in XZ
          die.pos.x = THREE.MathUtils.lerp(die.pos.x, die.finalX, dt * 4.8);
          die.pos.z = THREE.MathUtils.lerp(die.pos.z, die.finalZ, dt * 4.8);

          // Bounce off wooden walnut playfield floor!
          const floorY = DIE_HALF + 0.02;
          if (die.pos.y <= floorY) {
            die.pos.y = floorY;
            if (Math.abs(die.vel.y) > 1.25 && die.bounces < 4) {
              const impactStrength = Math.min(1, Math.abs(die.vel.y) / 9.5);
              die.vel.y = Math.abs(die.vel.y) * 0.46;
              die.angVel.multiplyScalar(0.6);
              die.bounces += 1;
              emitBounceSparks(
                die.pos.x,
                0.04,
                die.pos.z,
                Math.round(6 + impactStrength * 8)
              );
            } else {
              die.vel.y = 0;
              die.vel.x *= 0.78;
              die.vel.z *= 0.78;
            }
          }

          // Rebound inside inner wooden cavity rails
          const minZ = -(HALF_INNER_Z - 0.68);
          const maxZ = HALF_INNER_Z - 0.68;
          if (die.pos.z < minZ) {
            die.pos.z = minZ;
            die.vel.z = Math.abs(die.vel.z) * 0.55;
            soundEngine.playDiceBounce(0.58, true);
          } else if (die.pos.z > maxZ) {
            die.pos.z = maxZ;
            die.vel.z = -Math.abs(die.vel.z) * 0.55;
            soundEngine.playDiceBounce(0.58, true);
          }

          // Prevent dice from ever clipping into each other mid-flight or landing
          for (let j = 0; j < i; j++) {
            const other = dicePool[j];
            if (!other.visible) continue;
            const dx = die.pos.x - other.pos.x;
            const dz = die.pos.z - other.pos.z;
            const dist = Math.hypot(dx, dz);
            const minSep = DIE_SIZE * 1.18;
            if (dist > 0.001 && dist < minSep) {
              const push = (minSep - dist) * 0.5;
              const nx = dx / dist;
              const nz = dz / dist;
              die.pos.x += nx * push;
              die.pos.z += nz * push;
              other.pos.x -= nx * push;
              other.pos.z -= nz * push;
            }
          }

          // Wild 3D tumble during first 66%, then crisp physical slerp onto exact rolled face!
          if (progress < 0.66) {
            _qA.setFromEuler(
              new THREE.Euler(
                die.angVel.x * dt,
                die.angVel.y * dt,
                die.angVel.z * dt
              )
            );
            die.group.quaternion.premultiply(_qA);
          } else {
            const settleAlpha = Math.min(1, dt * 15);
            die.group.quaternion.slerp(die.targetQuat, settleAlpha);
          }

          die.group.position.copy(die.pos);

          // Ground shadow tracks height realistically
          const heightAbove = Math.max(0, die.pos.y - floorY);
          die.shadow.position.set(
            die.pos.x + 0.09 + heightAbove * 0.14,
            0.022,
            die.pos.z + 0.11 + heightAbove * 0.14
          );
          const shScale = Math.max(0.55, 1.0 - heightAbove * 0.12);
          die.shadow.scale.setScalar(shScale);
          (die.shadow.material as THREE.MeshBasicMaterial).opacity =
            Math.max(0.18, 0.72 - heightAbove * 0.14);

          if (progress >= 1 && die.pos.y <= floorY + 0.01) {
            die.rolling = false;
            die.pos.set(die.finalX, floorY, die.finalZ);
            die.group.position.copy(die.pos);
            die.group.quaternion.copy(die.targetQuat);
            die.shadow.position.set(die.finalX + 0.09, 0.022, die.finalZ + 0.11);
            die.shadow.scale.setScalar(1);
            (die.shadow.material as THREE.MeshBasicMaterial).opacity = 0.72;
          }
        } else if (canRollIdle && i < 2) {
          // Gentle inviting hover bob on the resting bone dice when waiting to roll
          const bob = Math.sin(elapsed * 3.8 + i * 1.1) * 0.055;
          die.group.position.y = DIE_HALF + 0.05 + bob;
          _qB.setFromAxisAngle(_yAxis, Math.sin(elapsed * 1.9 + i) * 0.06);
          die.group.quaternion.copy(die.targetQuat).premultiply(_qB);
        }
      }

      // Update golden bounce dust/sparkle particles
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        sp.vel.y -= 9.5 * dt;
        sp.pos.addScaledVector(sp.vel, dt);
        if (sp.pos.y < 0.03) sp.pos.y = 0.03;
      }
      const posArr = sparkGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < MAX_SPARKS; i++) {
        if (i < sparks.length) {
          posArr[i * 3] = sparks[i].pos.x;
          posArr[i * 3 + 1] = sparks[i].pos.y;
          posArr[i * 3 + 2] = sparks[i].pos.z;
        } else {
          posArr[i * 3] = 0;
          posArr[i * 3 + 1] = -999;
          posArr[i * 3 + 2] = 0;
        }
      }
      if (sparks.length > 0) needsHighFps = true;
      sparkGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else if (needsHighFps) {
        frameId = requestAnimationFrame(tick);
      } else {
        // Battery-saving calm idle cadence (~12fps) when board is completely still
        isIdleScheduled = true;
        frameId = window.setTimeout(tick, 78);
      }
    };

    tick();

    // Clean disposal on unmount
    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObs.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onPointerCancel);

      Object.values(cubeFaceMats).forEach((m) => {
        m.map?.dispose();
        m.dispose();
      });
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
          obj.geometry?.dispose();
          const m = obj.material;
          if (Array.isArray(m)) m.forEach((mat) => mat.dispose());
          else m?.dispose();
        }
      });
      loadedTextures.forEach((tex) => tex.dispose());
      scene.environment?.dispose();
      renderer.dispose();
    };
  }, []);

  // Trigger lightweight imperative sync whenever match/selection/theme/camera/roll changes
  useEffect(() => {
    const isNewRoll = props.rollTriggerKey !== prevRollTriggerRef.current;
    prevRollTriggerRef.current = props.rollTriggerKey;
    syncSceneRef.current?.(isNewRoll);
  }, [
    props.match,
    props.perspective,
    props.theme,
    props.cameraPreset,
    props.lang,
    props.canInteract,
    props.diceRolling,
    props.legalMoves,
    props.combinedTargets,
    props.selectedFrom,
    props.rollTriggerKey,
  ]);

  return (
    <div
      ref={containerRef}
      data-testid="backgammon-board"
      dir="ltr"
      className="relative w-full h-full overflow-hidden select-none cursor-pointer"
    />
  );
}
