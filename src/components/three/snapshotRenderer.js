import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DEFAULT_JERSEY_GLB_URL } from '../../data/catalogData';
import { createPanelTexture } from './jerseyTexture';
import { applyJerseyCustomizationToScene, normalizeGlbScene } from './jerseyGlbMaterial';

const snapshotCache = new Map();
const gltfCache = new Map();
let sharedRenderer = null;
let renderQueue = Promise.resolve();

function getRenderer() {
  if (sharedRenderer) return sharedRenderer;
  sharedRenderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  sharedRenderer.setSize(420, 420);
  sharedRenderer.setPixelRatio(1);
  sharedRenderer.outputColorSpace = THREE.SRGBColorSpace;
  return sharedRenderer;
}

function loadGlb(url) {
  if (gltfCache.has(url)) return gltfCache.get(url);
  const loader = new GLTFLoader();
  const promise = new Promise((resolve, reject) => {
    loader.load(url, resolve, undefined, reject);
  });
  gltfCache.set(url, promise);
  return promise;
}

/**
 * Renders a crisp PNG snapshot of Torso 3D Blueprint.glb for product cards and view thumbnails
 * using one shared offscreen WebGL context and an in-memory cache.
 */
export function renderJerseySnapshot({ kitConfig = {}, rotY = -0.22, rotX = 0.05 }) {
  const modelUrl = kitConfig.modelGlbUrl || DEFAULT_JERSEY_GLB_URL;
  const cacheKey = JSON.stringify({
    modelUrl,
    body: kitConfig.body,
    sleeves: kitConfig.sleeves,
    collar: kitConfig.collar,
    cuffs: kitConfig.cuffs,
    patternId: kitConfig.patternId,
    patternColor: kitConfig.patternColor,
    playerName: kitConfig.playerName || kitConfig.name,
    playerNumber: kitConfig.playerNumber || kitConfig.number,
    sponsorText: kitConfig.sponsorText,
    rotY,
    rotX,
  });

  if (snapshotCache.has(cacheKey)) {
    return Promise.resolve(snapshotCache.get(cacheKey));
  }

  const task = renderQueue.then(async () => {
    if (snapshotCache.has(cacheKey)) {
      return snapshotCache.get(cacheKey);
    }

    const gltf = await loadGlb(modelUrl);
    const renderer = getRenderer();
    const scene = new THREE.Scene();

    const ambient = new THREE.AmbientLight(0xffffff, 0.95);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(3, 4, 4);
    const rimLight = new THREE.DirectionalLight(0xdbeafe, 0.65);
    rimLight.position.set(-3, 2, -3);
    scene.add(ambient, keyLight, rimLight);

    const modelGroup = new THREE.Group();
    const cloned = gltf.scene.clone(true);
    normalizeGlbScene(cloned, 2.1);

    const frontTex = createPanelTexture({
      side: 'front',
      bodyColor: kitConfig.body || '#111111',
      patternId: kitConfig.patternId || 'solid',
      patternColor: kitConfig.patternColor || '#FFFFFF',
      accentColor: kitConfig.collar || '#FFFFFF',
      playerName: kitConfig.playerName || kitConfig.name || 'JERSEYON',
      playerNumber: kitConfig.playerNumber || kitConfig.number || '10',
      sponsorText: kitConfig.sponsorText || '',
      logos: kitConfig.logos || [],
    });

    const backTex = createPanelTexture({
      side: 'back',
      bodyColor: kitConfig.body || '#111111',
      patternId: kitConfig.patternId || 'solid',
      patternColor: kitConfig.patternColor || '#FFFFFF',
      accentColor: kitConfig.collar || '#FFFFFF',
      playerName: kitConfig.playerName || kitConfig.name || 'JERSEYON',
      playerNumber: kitConfig.playerNumber || kitConfig.number || '10',
      sponsorText: kitConfig.sponsorText || '',
      logos: kitConfig.logos || [],
    });

    const disposeMaterials = applyJerseyCustomizationToScene({
      sceneRoot: cloned,
      kitConfig,
      frontTexture: frontTex,
      backTexture: backTex,
    });

    modelGroup.add(cloned);
    modelGroup.rotation.set(rotX, rotY, 0);
    scene.add(modelGroup);

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 20);
    camera.position.set(0, 0.08, 3.6);
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
    const dataUrl = renderer.domElement.toDataURL('image/png');

    disposeMaterials();
    frontTex.dispose();
    backTex.dispose();

    snapshotCache.set(cacheKey, dataUrl);
    return dataUrl;
  });

  renderQueue = task.catch(() => null);
  return task;
}
