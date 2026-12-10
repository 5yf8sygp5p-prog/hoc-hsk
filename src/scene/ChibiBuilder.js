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
  // Blossom naturally faces LEFT (-1) in the source artwork
  swordsman: {
    name: 'Blossom',
    url: '/characters/blossom.png',
    naturalFacing: -1,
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

/**
 * Builds 3D unlockable outfit accessories mounted directly on spritePivot so they
 * move, tilt, squash, and flip cleanly with the hero.
 */
function buildSkinAccessories(skinId, cfg, glowAccents) {
  const normalizedSkin =
    skinId === 'hanfu' || skinId === 'starlight' || skinId === 'champion' ? skinId : 'classic';

  const skinGroup = new THREE.Group();
  skinGroup.name = `skin_${normalizedSkin}`;
  const headTopY = cfg.size * 0.43;

  if (normalizedSkin === 'hanfu') {
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: new THREE.Color(0xf59e0b),
      emissiveIntensity: 0.42,
      roughness: 0.28,
      metalness: 0.65,
    });
    goldMat.userData.origEmissive = goldMat.emissive.clone();
    goldMat.userData.origEmissiveIntensity = goldMat.emissiveIntensity;
    glowAccents.push({ material: goldMat, baseIntensity: 0.42, speed: 2.6, pulseAmp: 0.14 });

    const crimsonMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: new THREE.Color(0xef4444),
      emissiveIntensity: 0.55,
      roughness: 0.32,
      metalness: 0.18,
    });
    crimsonMat.userData.origEmissive = crimsonMat.emissive.clone();
    crimsonMat.userData.origEmissiveIntensity = crimsonMat.emissiveIntensity;
    glowAccents.push({ material: crimsonMat, baseIntensity: 0.55, speed: 3.1, pulseAmp: 0.2 });

    // Golden Chinese hairpin / tiara ornament above the head
    const headOrnament = new THREE.Group();
    headOrnament.position.set(0, headTopY + 0.04, 0.09);

    const tiaraArch = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.032, 8, 22, Math.PI),
      goldMat
    );
    headOrnament.add(tiaraArch);

    const centerCrest = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 5), goldMat);
    centerCrest.position.set(0, 0.36, 0);
    headOrnament.add(centerCrest);

    const leftPetal = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.18, 5), goldMat);
    leftPetal.position.set(-0.15, 0.29, 0);
    leftPetal.rotation.z = 0.45;
    headOrnament.add(leftPetal);

    const rightPetal = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.18, 5), goldMat);
    rightPetal.position.set(0.15, 0.29, 0);
    rightPetal.rotation.z = -0.45;
    headOrnament.add(rightPetal);

    const jadeGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), crimsonMat);
    jadeGem.position.set(0, 0.22, 0.05);
    headOrnament.add(jadeGem);

    const hairpinRod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.96, 8), goldMat);
    hairpinRod.rotation.z = Math.PI / 2;
    hairpinRod.position.set(0, 0.12, -0.02);
    headOrnament.add(hairpinRod);

    const tassels = [];
    [-1, 1].forEach((dir) => {
      const tipBead = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), goldMat);
      tipBead.position.set(dir * 0.48, 0.12, -0.01);
      headOrnament.add(tipBead);

      const tasselPivot = new THREE.Group();
      tasselPivot.position.set(dir * 0.48, 0.08, -0.01);

      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 6), goldMat);
      cord.position.y = -0.07;
      tasselPivot.add(cord);

      const tasselCone = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.18, 6), crimsonMat);
      tasselCone.position.y = -0.2;
      tasselPivot.add(tasselCone);

      headOrnament.add(tasselPivot);
      tassels.push({ group: tasselPivot, phase: dir < 0 ? 0 : Math.PI * 0.7 });
    });

    skinGroup.add(headOrnament);

    // Glowing crimson-gold silk ribbon ring behind the hero
    const ribbonRing = new THREE.Group();
    ribbonRing.position.set(0, 0.04, -0.09);

    const crimsonRibbonMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: new THREE.Color(0xef4444),
      emissiveIntensity: 0.72,
      transparent: true,
      opacity: 0.86,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    crimsonRibbonMat.userData.origEmissive = crimsonRibbonMat.emissive.clone();
    crimsonRibbonMat.userData.origEmissiveIntensity = crimsonRibbonMat.emissiveIntensity;
    glowAccents.push({ material: crimsonRibbonMat, baseIntensity: 0.72, speed: 2.9, pulseAmp: 0.22 });

    const goldRibbonMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: new THREE.Color(0xf59e0b),
      emissiveIntensity: 0.78,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    goldRibbonMat.userData.origEmissive = goldRibbonMat.emissive.clone();
    goldRibbonMat.userData.origEmissiveIntensity = goldRibbonMat.emissiveIntensity;
    glowAccents.push({ material: goldRibbonMat, baseIntensity: 0.78, speed: 3.4, pulseAmp: 0.24 });

    const outerSilk = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.052, 8, 36), crimsonRibbonMat);
    outerSilk.scale.set(1.06, 0.96, 1);
    const innerGoldSilk = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.026, 8, 36), goldRibbonMat);
    innerGoldSilk.rotation.x = 0.28;
    innerGoldSilk.rotation.y = 0.2;
    const secondarySilk = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.022, 8, 32), goldRibbonMat);
    secondarySilk.rotation.x = -0.24;
    secondarySilk.rotation.y = -0.18;

    ribbonRing.add(outerSilk, innerGoldSilk, secondarySilk);
    skinGroup.add(ribbonRing);

    skinGroup.userData = {
      skinId: 'hanfu',
      headOrnament,
      headBaseY: headOrnament.position.y,
      ribbonRing,
      tassels,
    };
  } else if (normalizedSkin === 'starlight') {
    const crownGoldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: new THREE.Color(0xf59e0b),
      emissiveIntensity: 0.58,
      roughness: 0.24,
      metalness: 0.62,
    });
    crownGoldMat.userData.origEmissive = crownGoldMat.emissive.clone();
    crownGoldMat.userData.origEmissiveIntensity = crownGoldMat.emissiveIntensity;
    glowAccents.push({ material: crownGoldMat, baseIntensity: 0.58, speed: 3.2, pulseAmp: 0.22 });

    const brightStarMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: new THREE.Color(0xfacc15),
      emissiveIntensity: 0.9,
      roughness: 0.2,
      metalness: 0.45,
    });
    brightStarMat.userData.origEmissive = brightStarMat.emissive.clone();
    brightStarMat.userData.origEmissiveIntensity = brightStarMat.emissiveIntensity;
    glowAccents.push({ material: brightStarMat, baseIntensity: 0.9, speed: 3.8, pulseAmp: 0.28 });

    // Bright golden 3D Star Crown floating above the head
    const starCrown = new THREE.Group();
    starCrown.position.set(0, headTopY + 0.16, 0.1);

    const crownBand = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.036, 8, 24), crownGoldMat);
    crownBand.rotation.x = Math.PI / 2;
    starCrown.add(crownBand);

    const centerStar = new THREE.Mesh(
      createExtrudedStarGeometry(0.18, 0.078, 0.048, 5),
      brightStarMat
    );
    centerStar.position.set(0, 0.16, 0.04);
    starCrown.add(centerStar);

    [-1, 1].forEach((dir) => {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.19, 5), crownGoldMat);
      spike.position.set(dir * 0.22, 0.1, 0.02);
      spike.rotation.z = -dir * 0.35;
      starCrown.add(spike);

      const miniGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.052, 0), brightStarMat);
      miniGem.position.set(dir * 0.25, 0.2, 0.02);
      starCrown.add(miniGem);
    });

    skinGroup.add(starCrown);

    // 3 orbiting glowing cyan/gold mini-stars
    const miniStarGeo = createExtrudedStarGeometry(0.11, 0.048, 0.032, 5);
    const orbitColors = [
      { color: 0x38bdf8, emissive: 0x0ea5e9, halo: 0x7dd3fc },
      { color: 0xfef08a, emissive: 0xfacc15, halo: 0xfde047 },
      { color: 0x67e8f9, emissive: 0x22d3ee, halo: 0xa5f3fc },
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
      glowAccents.push({ material: sMat, baseIntensity: 0.95, speed: 4.0 + idx * 0.5, pulseAmp: 0.25 });

      const starHolder = new THREE.Group();
      const starMesh = new THREE.Mesh(miniStarGeo, sMat);
      const halo = new THREE.Mesh(
        new THREE.CircleGeometry(0.17, 14),
        new THREE.MeshBasicMaterial({
          color: pal.halo,
          transparent: true,
          opacity: 0.5,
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
        phase: (idx / 3) * Math.PI * 2,
        centerY: 0.2 + idx * 0.14,
        rx: 0.88 + idx * 0.08,
        ry: 0.22,
        rz: 0.22,
      };
    });

    skinGroup.userData = {
      skinId: 'starlight',
      starCrown,
      crownBaseY: starCrown.position.y,
      orbitStars,
    };
  } else if (normalizedSkin === 'champion') {
    const imperialGoldMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: new THREE.Color(0xf59e0b),
      emissiveIntensity: 0.56,
      roughness: 0.25,
      metalness: 0.68,
    });
    imperialGoldMat.userData.origEmissive = imperialGoldMat.emissive.clone();
    imperialGoldMat.userData.origEmissiveIntensity = imperialGoldMat.emissiveIntensity;
    glowAccents.push({ material: imperialGoldMat, baseIntensity: 0.56, speed: 2.8, pulseAmp: 0.2 });

    const royalRedMat = new THREE.MeshStandardMaterial({
      color: 0xb91c1c,
      emissive: new THREE.Color(0x991b1b),
      emissiveIntensity: 0.28,
      roughness: 0.38,
      metalness: 0.18,
    });

    // Imperial Golden Scholar Hat (Mũ Trạng Nguyên with golden side wings) above the head
    const scholarHat = new THREE.Group();
    scholarHat.position.set(0, headTopY + 0.08, 0.1);

    const capBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.17, 14), royalRedMat);
    scholarHat.add(capBase);

    const capRim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.032, 8, 24), imperialGoldMat);
    capRim.rotation.x = Math.PI / 2;
    capRim.position.y = -0.07;
    scholarHat.add(capRim);

    const upperTier = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.24), royalRedMat);
    upperTier.position.set(0, 0.16, -0.02);
    scholarHat.add(upperTier);

    const topPlate = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.045, 0.28), imperialGoldMat);
    topPlate.position.set(0, 0.27, -0.02);
    scholarHat.add(topPlate);

    const frontMedallion = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), imperialGoldMat);
    frontMedallion.position.set(0, 0.06, 0.24);
    scholarHat.add(frontMedallion);

    // Iconic two horizontal golden scholar side wings
    [-1, 1].forEach((dir) => {
      const wing = new THREE.Group();
      wing.position.set(dir * 0.32, 0.04, 0);
      wing.rotation.z = dir * 0.12;

      const wingArm = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.095, 0.038), imperialGoldMat);
      wingArm.position.x = dir * 0.2;
      wing.add(wingArm);

      const wingTip = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.042, 12), imperialGoldMat);
      wingTip.rotation.x = Math.PI / 2;
      wingTip.position.x = dir * 0.42;
      wing.add(wingTip);

      const wingInner = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.042, 0.045), royalRedMat);
      wingInner.position.x = dir * 0.18;
      wing.add(wingInner);

      scholarHat.add(wing);
    });

    skinGroup.add(scholarHat);

    // Radiant golden halo ring behind the hero
    const haloRing = new THREE.Group();
    haloRing.position.set(0, 0.08, -0.09);

    const haloTorusMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: new THREE.Color(0xf59e0b),
      emissiveIntensity: 0.9,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    haloTorusMat.userData.origEmissive = haloTorusMat.emissive.clone();
    haloTorusMat.userData.origEmissiveIntensity = haloTorusMat.emissiveIntensity;
    glowAccents.push({ material: haloTorusMat, baseIntensity: 0.9, speed: 3.0, pulseAmp: 0.26 });

    const haloTorus = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.052, 10, 36), haloTorusMat);
    const haloGlow = new THREE.Mesh(
      new THREE.RingGeometry(0.72, 0.9, 32),
      new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.44,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    haloRing.add(haloTorus, haloGlow);

    const rayGeo = new THREE.ConeGeometry(0.055, 0.24, 4);
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const ray = new THREE.Mesh(rayGeo, haloTorusMat);
      ray.position.set(Math.cos(ang) * 1.08, Math.sin(ang) * 1.08, 0);
      ray.rotation.z = ang - Math.PI / 2;
      haloRing.add(ray);
    }

    skinGroup.add(haloRing);

    skinGroup.userData = {
      skinId: 'champion',
      scholarHat,
      hatBaseY: scholarHat.position.y,
      haloRing,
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
 * unlockable 3D outfit accessories, attachable action energy FX, and full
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

  // 3D Unlockable Outfit Accessories mounted on spritePivot
  const { skinGroup, skinId } = buildSkinAccessories(requestedSkin, cfg, glowAccents);
  spritePivot.add(skinGroup);

  // Attachable 3D Action Energy Aura / Power Fist (hidden during idle, lit during attacks)
  const actionFXGroup = buildActionFXGroup(cfg, desiredFacing);
  spritePivot.add(actionFXGroup);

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

  const auraRing = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.80, 36), auraMat);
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
