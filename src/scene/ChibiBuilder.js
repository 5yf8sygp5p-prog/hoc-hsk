import * as THREE from 'three';

let sharedShadowTexture = null;
const textureLoader = new THREE.TextureLoader();

function getGroundShadowTexture() {
  if (sharedShadowTexture) return sharedShadowTexture;
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
      grad.addColorStop(0, 'rgba(15, 23, 42, 0.44)');
      grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.22)');
      grad.addColorStop(1, 'rgba(15, 23, 42, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
      const tex = new THREE.CanvasTexture(canvas);
      tex.needsUpdate = true;
      sharedShadowTexture = tex;
      return tex;
    }
  }
  return null;
}

const CHARACTER_SPRITES = {
  // Blossom naturally faces RIGHT (+1) in the new pose
  swordsman: {
    name: 'Blossom',
    url: '/characters/blossom.png',
    naturalFacing: 1,
    aura: 0xff5da2,
    size: 2.35,
  },
  // Bubbles naturally faces RIGHT (+1)
  archer: {
    name: 'Bubbles',
    url: '/characters/bubbles.png',
    naturalFacing: 1,
    aura: 0x38bdf8,
    size: 2.25,
  },
  // Bliss naturally faces RIGHT (+1)
  mage: {
    name: 'Bliss',
    url: '/characters/bliss.png',
    naturalFacing: 1,
    aura: 0xa855f7,
    size: 2.45,
  },
  // Buttercup naturally faces RIGHT (+1)
  monk: {
    name: 'Buttercup',
    url: '/characters/buttercup.png',
    naturalFacing: 1,
    aura: 0x22c55e,
    size: 2.25,
  },
};

function createStarShape(outerR = 0.16, innerR = 0.07, points = 5) {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const sx = Math.cos(angle) * r;
    const sy = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(sx, sy);
    else shape.lineTo(sx, sy);
  }
  shape.closePath();
  return shape;
}

function createExtrudedStarGeometry(outerR = 0.16, innerR = 0.07, depth = 0.045, points = 5) {
  const shape = createStarShape(outerR, innerR, points);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

function createPetalShape(width = 0.11, height = 0.18) {
  const shape = new THREE.Shape();
  shape.moveTo(0, -height * 0.5);
  shape.bezierCurveTo(width, -height * 0.2, width * 0.9, height * 0.45, 0, height * 0.55);
  shape.bezierCurveTo(-width * 0.9, height * 0.45, -width, -height * 0.2, 0, -height * 0.5);
  shape.closePath();
  return shape;
}

/**
 * Builds elegant, character-tailored 3D glowing aura & orbiting ornaments mounted on
 * spritePivot behind/around the hero so they move, tilt, squash, and flip cleanly without
 * ever covering the character's head, bow, or face.
 */
function buildSkinAccessories(skinId, cfg, glowAccents) {
  const normalizedSkin =
    skinId === 'hanfu' || skinId === 'starlight' || skinId === 'champion' ? skinId : 'classic';

  const skinGroup = new THREE.Group();
  skinGroup.name = `skin_${normalizedSkin}`;

  if (normalizedSkin === 'hanfu') {
    // Flowing crimson-gold silk ribbon ring behind the character + 4 gentle orbiting golden sakura petals
    const ribbonRing = new THREE.Group();
    ribbonRing.position.set(0, 0.02, -0.1);

    const crimsonRibbonMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: new THREE.Color(0xef4444),
      emissiveIntensity: 0.72,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    crimsonRibbonMat.userData.origEmissive = crimsonRibbonMat.emissive.clone();
    crimsonRibbonMat.userData.origEmissiveIntensity = crimsonRibbonMat.emissiveIntensity;
    glowAccents.push({ material: crimsonRibbonMat, baseIntensity: 0.72, speed: 2.8, pulseAmp: 0.2 });

    const goldRibbonMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: new THREE.Color(0xf59e0b),
      emissiveIntensity: 0.82,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    goldRibbonMat.userData.origEmissive = goldRibbonMat.emissive.clone();
    goldRibbonMat.userData.origEmissiveIntensity = goldRibbonMat.emissiveIntensity;
    glowAccents.push({ material: goldRibbonMat, baseIntensity: 0.82, speed: 3.3, pulseAmp: 0.24 });

    const charGlowMat = new THREE.MeshBasicMaterial({
      color: cfg.aura,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const outerSilk = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.048, 10, 42), crimsonRibbonMat);
    outerSilk.scale.set(1.06, 0.96, 1);

    const innerGoldSilk = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.024, 8, 42), goldRibbonMat);
    innerGoldSilk.rotation.x = 0.26;
    innerGoldSilk.rotation.y = 0.18;

    const secondarySilk = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.02, 8, 36), goldRibbonMat);
    secondarySilk.rotation.x = -0.22;
    secondarySilk.rotation.y = -0.16;

    const softBackingGlow = new THREE.Mesh(new THREE.RingGeometry(0.76, 0.94, 36), charGlowMat);
    ribbonRing.add(outerSilk, innerGoldSilk, secondarySilk, softBackingGlow);
    skinGroup.add(ribbonRing);

    // 4 gentle orbiting golden sakura / cloud petals behind the character
    const petalGeo = new THREE.ShapeGeometry(createPetalShape(0.1, 0.17));
    const petalColors = [0xfef08a, 0xfbbf24, 0xfca5a5, cfg.aura];
    const orbitPetals = petalColors.map((pColor, idx) => {
      const petalMat = new THREE.MeshStandardMaterial({
        color: pColor,
        emissive: new THREE.Color(idx % 2 === 0 ? 0xf59e0b : 0xef4444),
        emissiveIntensity: 0.72,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      petalMat.userData.origEmissive = petalMat.emissive.clone();
      petalMat.userData.origEmissiveIntensity = petalMat.emissiveIntensity;
      glowAccents.push({ material: petalMat, baseIntensity: 0.72, speed: 3.0 + idx * 0.35, pulseAmp: 0.18 });

      const petalGroup = new THREE.Group();
      const petalMesh = new THREE.Mesh(petalGeo, petalMat);
      const glowDot = new THREE.Mesh(
        new THREE.CircleGeometry(0.13, 12),
        new THREE.MeshBasicMaterial({
          color: 0xfde68a,
          transparent: true,
          opacity: 0.38,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      glowDot.position.z = -0.01;
      petalGroup.add(petalMesh, glowDot);
      skinGroup.add(petalGroup);

      return {
        group: petalGroup,
        mesh: petalMesh,
        phase: (idx / 4) * Math.PI * 2,
        rx: 1.08 + (idx % 2) * 0.1,
        ry: 0.88 + (idx % 2) * 0.08,
        zOffset: -0.14 - (idx % 2) * 0.04,
      };
    });

    skinGroup.userData = {
      skinId: 'hanfu',
      ribbonRing,
      orbitPetals,
    };
  } else if (normalizedSkin === 'starlight') {
    // Glowing rainbow-gold starlight halo behind the hero + 4 twinkling mini-stars orbiting cleanly around outer perimeter
    const starlightHalo = new THREE.Group();
    starlightHalo.position.set(0, 0.04, -0.11);

    const goldHaloMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: new THREE.Color(0xfacc15),
      emissiveIntensity: 0.88,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    goldHaloMat.userData.origEmissive = goldHaloMat.emissive.clone();
    goldHaloMat.userData.origEmissiveIntensity = goldHaloMat.emissiveIntensity;
    glowAccents.push({ material: goldHaloMat, baseIntensity: 0.88, speed: 3.4, pulseAmp: 0.25 });

    const rainbowAccentMat = new THREE.MeshBasicMaterial({
      color: cfg.aura,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const cyanShimmerMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const mainHaloRing = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.036, 10, 44), goldHaloMat);
    const rainbowBand = new THREE.Mesh(new THREE.RingGeometry(0.8, 0.95, 40), rainbowAccentMat);
    const outerCyanRing = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.018, 8, 44), cyanShimmerMat);
    outerCyanRing.rotation.x = 0.2;
    outerCyanRing.rotation.y = -0.16;

    starlightHalo.add(mainHaloRing, rainbowBand, outerCyanRing);
    skinGroup.add(starlightHalo);

    // 4 twinkling mini-stars orbiting cleanly around the outer perimeter
    const miniStarGeo = createExtrudedStarGeometry(0.105, 0.045, 0.028, 4);
    const orbitColors = [
      { color: 0xfef08a, emissive: 0xfacc15, halo: 0xfde047 },
      { color: 0x38bdf8, emissive: 0x0ea5e9, halo: 0x7dd3fc },
      { color: cfg.aura, emissive: cfg.aura, halo: cfg.aura },
      { color: 0xf0abfc, emissive: 0xe879f9, halo: 0xf5d0fe },
    ];

    const orbitStars = orbitColors.map((pal, idx) => {
      const sMat = new THREE.MeshStandardMaterial({
        color: pal.color,
        emissive: new THREE.Color(pal.emissive),
        emissiveIntensity: 0.95,
        roughness: 0.2,
        metalness: 0.3,
      });
      sMat.userData.origEmissive = sMat.emissive.clone();
      sMat.userData.origEmissiveIntensity = sMat.emissiveIntensity;
      glowAccents.push({ material: sMat, baseIntensity: 0.95, speed: 3.8 + idx * 0.45, pulseAmp: 0.26 });

      const starHolder = new THREE.Group();
      const starMesh = new THREE.Mesh(miniStarGeo, sMat);
      const halo = new THREE.Mesh(
        new THREE.CircleGeometry(0.16, 14),
        new THREE.MeshBasicMaterial({
          color: pal.halo,
          transparent: true,
          opacity: 0.48,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      halo.position.z = -0.02;
      starHolder.add(starMesh, halo);
      skinGroup.add(starHolder);

      return {
        group: starHolder,
        starMesh,
        phase: (idx / 4) * Math.PI * 2,
        rx: 1.12 + (idx % 2) * 0.08,
        ry: 0.96 + (idx % 2) * 0.06,
        zOffset: -0.08 - (idx % 2) * 0.06,
      };
    });

    skinGroup.userData = {
      skinId: 'starlight',
      starlightHalo,
      orbitStars,
    };
  } else if (normalizedSkin === 'champion') {
    // Radiant double golden dragon-gold energy ring + rising golden sparkle motes behind the character
    const outerDragonRing = new THREE.Group();
    outerDragonRing.position.set(0, 0.04, -0.11);

    const innerDragonRing = new THREE.Group();
    innerDragonRing.position.set(0, 0.04, -0.09);

    const dragonGoldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: new THREE.Color(0xf59e0b),
      emissiveIntensity: 0.95,
      roughness: 0.22,
      metalness: 0.65,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    dragonGoldMat.userData.origEmissive = dragonGoldMat.emissive.clone();
    dragonGoldMat.userData.origEmissiveIntensity = dragonGoldMat.emissiveIntensity;
    glowAccents.push({ material: dragonGoldMat, baseIntensity: 0.95, speed: 3.0, pulseAmp: 0.26 });

    const brightGoldMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: new THREE.Color(0xfbbf24),
      emissiveIntensity: 1.0,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    brightGoldMat.userData.origEmissive = brightGoldMat.emissive.clone();
    brightGoldMat.userData.origEmissiveIntensity = brightGoldMat.emissiveIntensity;
    glowAccents.push({ material: brightGoldMat, baseIntensity: 1.0, speed: 3.6, pulseAmp: 0.25 });

    const outerTorus = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.044, 10, 44), dragonGoldMat);
    const outerAuraGlow = new THREE.Mesh(
      new THREE.RingGeometry(0.84, 1.02, 40),
      new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.36,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    outerDragonRing.add(outerTorus, outerAuraGlow);

    // 8 radiant golden crest spikes around the outer dragon ring
    const rayGeo = new THREE.ConeGeometry(0.048, 0.22, 4);
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const ray = new THREE.Mesh(rayGeo, i % 2 === 0 ? dragonGoldMat : brightGoldMat);
      ray.position.set(Math.cos(ang) * 1.15, Math.sin(ang) * 1.15, 0);
      ray.rotation.z = ang - Math.PI / 2;
      outerDragonRing.add(ray);
    }

    const innerTorus = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.026, 8, 36), brightGoldMat);
    const charAccentRing = new THREE.Mesh(
      new THREE.RingGeometry(0.7, 0.82, 36),
      new THREE.MeshBasicMaterial({
        color: cfg.aura,
        transparent: true,
        opacity: 0.34,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    innerDragonRing.add(innerTorus, charAccentRing);

    skinGroup.add(outerDragonRing, innerDragonRing);

    // Rising golden sparkle motes behind the character
    const moteGeo = new THREE.OctahedronGeometry(0.055, 0);
    const risingMotes = Array.from({ length: 6 }, (_, idx) => {
      const moteMat = new THREE.MeshBasicMaterial({
        color: idx % 2 === 0 ? 0xfef08a : 0xfbbf24,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mote = new THREE.Mesh(moteGeo, moteMat);
      const baseX = (idx - 2.5) * 0.38;
      mote.position.set(baseX, -0.7 + idx * 0.25, -0.15);
      skinGroup.add(mote);
      return {
        mesh: mote,
        baseX,
        speed: 0.55 + (idx % 3) * 0.2,
        phase: idx * 1.15,
      };
    });

    skinGroup.userData = {
      skinId: 'champion',
      outerDragonRing,
      innerDragonRing,
      risingMotes,
    };
  } else {
    skinGroup.userData = { skinId: 'classic' };
  }

  return { skinGroup, skinId: normalizedSkin };
}

/**
 * Builds an attachable 3D Action Energy Aura + Power Fist child group mounted on spritePivot.
 * Hidden during idle and lit up dynamically during punch/beam/slam attacks!
 */
function buildActionFXGroup(cfg, desiredFacing) {
  const actionFXGroup = new THREE.Group();
  actionFXGroup.name = `action_fx_${cfg.name.toLowerCase()}`;
  actionFXGroup.visible = false;

  // 1. Blazing radial energy aura burst behind hero
  const auraBurst = new THREE.Group();
  auraBurst.position.set(0, 0, -0.05);

  const ringMat = new THREE.MeshBasicMaterial({
    color: cfg.aura,
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const coreRingMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const outerEnergyRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.072, 10, 28), ringMat);
  const innerEnergyRing = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.84, 24), coreRingMat);
  auraBurst.add(outerEnergyRing, innerEnergyRing);

  const flareGeo = new THREE.ConeGeometry(0.088, 0.44, 4);
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const flare = new THREE.Mesh(flareGeo, i % 2 === 0 ? ringMat : coreRingMat);
    flare.position.set(Math.cos(ang) * 1.12, Math.sin(ang) * 1.12, 0);
    flare.rotation.z = ang - Math.PI / 2;
    auraBurst.add(flare);
  }
  actionFXGroup.add(auraBurst);

  // 2. Glowing 3D Power Fist / Energy Gauntlet on the hero's attacking front side
  const powerFist = new THREE.Group();
  powerFist.position.set(desiredFacing * 0.76, -0.04, 0.14);

  const fistCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.22, 1),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const fistShell = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 12, 10),
    new THREE.MeshBasicMaterial({
      color: cfg.aura,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const fistCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.34, 0.62, 12, 1, true),
    new THREE.MeshBasicMaterial({
      color: cfg.aura,
      transparent: true,
      opacity: 0.76,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  fistCone.rotation.z = desiredFacing > 0 ? -Math.PI / 2 : Math.PI / 2;
  fistCone.position.x = desiredFacing * 0.18;

  const energyRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.042, 8, 18),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  energyRing.rotation.y = Math.PI / 2;

  powerFist.add(fistShell, fistCone, energyRing, fistCore);
  actionFXGroup.add(powerFist);

  actionFXGroup.userData = {
    auraBurst,
    powerFist,
    energyRing,
  };

  return actionFXGroup;
}

/**
 * Renders the exact Powerpuff Girls (Power of Four) artwork as a crisp 2.5D floating
 * superhero inside the 3D BattleArena, oriented cleanly toward the front camera and
 * facing their opponent, with soft ground shadow blob, 3D glowing aura ring,
 * unlockable 3D skin aura ornaments, attachable action energy FX, and full
 * BattleArena animation/hit-flash compatibility.
 */
export function createChibiCharacter(classType = 'swordsman', options = {}) {
  const cfg = CHARACTER_SPRITES[classType] || CHARACTER_SPRITES.swordsman;
  const side = options.side || 'player'; // 'player' stands on left (+X facing), 'bot' on right (-X facing)
  const requestedSkin = options.skinId || 'classic';
  const desiredFacing = side === 'bot' ? -1 : 1;

  const flashMaterials = [];
  const capeOrRibbons = [];
  const glowAccents = [];

  const root = new THREE.Group();
  root.name = `ppg_${classType}_${side}`;

  // Soft ground contact shadow blob (hoisted to arena floor by BattleArena)
  const shadowTex = getGroundShadowTexture();
  const shadowMat = shadowTex
    ? new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    : new THREE.MeshBasicMaterial({
        color: 0x0f172a,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      });
  const shadowDisc = new THREE.Mesh(new THREE.CircleGeometry(0.78, 32), shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.02;
  shadowDisc.userData.isGroundShadow = true;
  root.add(shadowDisc);

  // Hovering superhero container
  const hoverBaseY = 0.34;
  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = hoverBaseY;
  root.add(bodyGroup);

  // Load crisp transparent PNG texture (safe no-op in Node SSR/smoke tests)
  let spriteMap = null;
  if (typeof window !== 'undefined') {
    spriteMap = textureLoader.load(cfg.url);
    spriteMap.colorSpace = THREE.SRGBColorSpace;
    spriteMap.anisotropy = 4;
  }

  // Use MeshStandardMaterial with emissive map so BattleArena's emissive hit-flash works cleanly
  // while preserving vivid cartoon colors!
  const spriteMat = new THREE.MeshStandardMaterial({
    map: spriteMap,
    color: 0xffffff,
    roughness: 1.0,
    metalness: 0.0,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: spriteMap,
    emissiveIntensity: 0.52,
    transparent: true,
    alphaTest: 0.12,
    side: THREE.DoubleSide,
  });
  spriteMat.userData.origEmissive = spriteMat.emissive.clone();
  spriteMat.userData.origEmissiveIntensity = spriteMat.emissiveIntensity;
  flashMaterials.push(spriteMat);

  // Dedicated torso-centered pivot for screen-space squash-and-stretch, banking tilt & backflips
  // Player slotGroup has rotation.y = +PI/2, Bot slotGroup has rotation.y = -PI/2;
  // counter-rotating spritePivot aligns its local XY plane directly with screen space (+Z toward camera).
  const spritePivot = new THREE.Group();
  spritePivot.name = `sprite_pivot_${classType}_${side}`;
  spritePivot.position.set(0, cfg.size * 0.48, 0);
  spritePivot.rotation.y = side === 'bot' ? Math.PI / 2 : -Math.PI / 2;
  bodyGroup.add(spritePivot);

  const spritePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(cfg.size, cfg.size),
    spriteMat
  );
  spritePlane.position.set(0, 0, 0);
  spritePlane.castShadow = false;

  // Flip horizontally if artwork's natural facing direction doesn't match opponent direction
  const baseFlipX = cfg.naturalFacing === desiredFacing ? 1 : -1;
  spritePlane.scale.set(baseFlipX, 1, 1);
  spritePivot.add(spritePlane);

  // 3D Unlockable Character-Tailored Aura & Ornaments mounted on spritePivot
  const { skinGroup, skinId } = buildSkinAccessories(requestedSkin, cfg, glowAccents);
  spritePivot.add(skinGroup);

  // Attachable 3D Action Energy Aura / Power Fist (hidden during idle, lit during attacks)
  const actionFXGroup = buildActionFXGroup(cfg, desiredFacing);
  spritePivot.add(actionFXGroup);

  // Lively floating cartoon Power Energy Hands (shadow-box in idle, 1-2 punch flurry in attack!)
  const powerHands = new THREE.Group();
  powerHands.name = `power_hands_${classType}_${side}`;
  const handMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(cfg.aura),
    emissiveIntensity: 0.9,
    transparent: true,
    opacity: 0.85,
  });
  const handGlowMat = new THREE.MeshBasicMaterial({
    color: cfg.aura,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const makeEnergyHand = (x, y, z) => {
    const h = new THREE.Group();
    h.position.set(x, y, z);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), handMat);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), handGlowMat);
    h.add(core, halo);
    return h;
  };
  const leftPowerHand = makeEnergyHand(-desiredFacing * 0.42, -0.18, 0.16);
  const rightPowerHand = makeEnergyHand(desiredFacing * 0.56, -0.06, 0.22);
  powerHands.add(leftPowerHand, rightPowerHand);
  powerHands.userData = { leftPowerHand, rightPowerHand, desiredFacing };
  spritePivot.add(powerHands);

  // Subtle 3D glowing superhero aura ring behind character
  const auraMat = new THREE.MeshStandardMaterial({
    color: cfg.aura,
    emissive: new THREE.Color(cfg.aura),
    emissiveIntensity: 0.65,
    transparent: true,
    opacity: 0.32,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  auraMat.userData.origEmissive = auraMat.emissive.clone();
  auraMat.userData.origEmissiveIntensity = auraMat.emissiveIntensity;

  const auraRing = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.8, 36), auraMat);
  auraRing.position.set(side === 'bot' ? -0.14 : 0.14, cfg.size * 0.48, 0);
  auraRing.rotation.y = side === 'bot' ? Math.PI / 2 : -Math.PI / 2;
  bodyGroup.add(auraRing);
  glowAccents.push({ material: auraMat, baseIntensity: 0.65, speed: 2.8, pulseAmp: 0.25 });

  // Lightweight dummy rig nodes so BattleArena's limb animations never throw
  const head = new THREE.Group();
  const leftArm = new THREE.Group();
  const rightArm = new THREE.Group();
  const leftLeg = new THREE.Group();
  const rightLeg = new THREE.Group();
  bodyGroup.add(head, leftArm, rightArm, leftLeg, rightLeg);

  root.userData = {
    classType,
    bodyGroup,
    spritePivot,
    spritePlane,
    baseFlipX,
    auraColor: cfg.aura,
    auraRing,
    spriteSize: cfg.size,
    actionFXGroup,
    powerHands,
    skinGroup,
    skinId,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    weapon: rightArm,
    flashMaterials,
    baseY: hoverBaseY,
    floatingOrb: null,
    capeOrRibbons,
    glowAccents,
    shadowDisc,
  };

  return root;
}

export default createChibiCharacter;
