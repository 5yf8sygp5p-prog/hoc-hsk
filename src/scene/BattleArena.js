import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { createChibiCharacter } from './ChibiBuilder.js';

const FLOOR_Y = 0.06;
const HOME_X = 2.3;
const HOME_Z = 0.25;
const TARGET_MODEL_HEIGHT = 2.15;

const MODEL_PATHS = {
  swordsman: '/models/kiemkhach.glb',
  archer: '/models/cungthu.glb',
  mage: '/models/phapsu.glb',
  monk: '/models/votang.glb',
};

const CLASS_VFX_COLORS = {
  swordsman: { primary: 0xff5da2, core: 0xffe4f0, trail: [0xff5da2, 0xff9ec7, 0xffffff] }, // Blossom pink
  archer: { primary: 0x38bdf8, core: 0xe0f2fe, trail: [0x38bdf8, 0x7dd3fc, 0xffffff] }, // Bubbles blue
  mage: { primary: 0xa855f7, core: 0xf3e8ff, trail: [0xa855f7, 0x22d3ee, 0xf0abfc] }, // Bliss purple
  monk: { primary: 0x22c55e, core: 0xdcfce7, trail: [0x22c55e, 0x86efac, 0xffffff] }, // Buttercup green
};

const CLIP_PATTERNS = {
  idle: /idle|stand|breath|wait|hover|float/i,
  attack: /attack|slash|strike|punch|kick|cast|shoot|fire|skill|swing/i,
  hit: /hit|hurt|damage|flinch|impact|recoil|gethit/i,
  ko: /ko|die|death|dead|defeat|fall|down|knockout/i,
};

function easeOutQuad(t) {
  return 1 - (1 - t) * (1 - t);
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export class BattleArena {
  /**
   * @param {HTMLElement} containerElement
   * @param {{ playerClass?: string, botClass?: string, playerSkin?: string, botSkin?: string, arenaBg?: string }} [options]
   */
  constructor(
    containerElement,
    {
      playerClass = 'swordsman',
      botClass = 'mage',
      playerSkin = 'classic',
      botSkin = 'classic',
      arenaBg = 'starry',
    } = {}
  ) {
    if (!containerElement) {
      throw new Error('BattleArena requires a valid containerElement');
    }

    this.container = containerElement;
    this.playerClass = playerClass;
    this.botClass = botClass;
    this.playerSkin = playerSkin;
    this.botSkin = botSkin;
    this.arenaBg = arenaBg === 'townsville' ? 'townsville' : 'starry';

    this.disposed = false;
    this._disposed = false;
    this._rafId = null;
    this._clock = new THREE.Clock();
    this._elapsed = 0;
    this._gltfLoader = new GLTFLoader();
    this._textureLoader = new THREE.TextureLoader();

    // Camera base framing & decaying impact shake
    this._baseCameraPos = new THREE.Vector3(0, 3.45, 8.75);
    this._baseCameraLookAt = new THREE.Vector3(0, 1.38, -0.45);
    this._shakeIntensity = 0;
    this._shakeDecay = 5.5;

    // Animated environment elements
    this._clouds = [];
    this._petals = [];
    this._effects = [];
    this._shootingStarTimer = 2.8;

    this._initRendererAndCamera();
    this._initLighting();
    this._buildEnvironment();
    this._initCharacters();
    this._bindResize();

    // Start continuous animation loop (idle runs automatically)
    this.playIdle();
    this._animate();
  }

  _initRendererAndCamera() {
    const width = this.container.clientWidth || 800;
    const height = this.container.clientHeight || 500;

    // Crisp full-bleed CSS background image directly on the container (zero distortion/borders)
    const bgUrl =
      this.arenaBg === 'townsville'
        ? "url('/backgrounds/townsville.jpg')"
        : "url('/backgrounds/starry-sky.jpg')";
    this.container.style.backgroundImage = bgUrl;
    this.container.style.backgroundSize = 'cover';
    this.container.style.backgroundPosition = 'center';
    this.container.style.backgroundRepeat = 'no-repeat';

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
    this._updateCameraForAspect(width / height, height);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    const canvas = this.renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    this.container.appendChild(canvas);
  }

  _updateCameraForAspect(aspect, height = 800) {
    // Pull the camera back on narrow screens so both fighters stay inside the frame, and aim
    // lower so the fighters sit in the upper part of the screen (above the question panel).
    const dist = aspect < 1.13 ? Math.max(8.75, 9.9 / aspect) : 8.75;
    let shift = aspect < 1.15 ? Math.min(3.6, (1.15 - aspect) * 5) : 0;
    if (height < 520) shift = Math.max(shift, 1.15);
    else if (height < 700 && aspect > 1.15) shift = Math.max(shift, 0.45);
    this._baseCameraPos.set(0, 3.45 + shift * 0.15, dist);
    this._baseCameraLookAt.set(0, 1.38 - shift, -0.45);
    this.camera.position.copy(this._baseCameraPos);
    this.camera.lookAt(this._baseCameraLookAt);
  }

  _initLighting() {
    // Bright pastel sky hemisphere bounce so fighters pop cleanly against starry sky & Townsville
    const hemiLight = new THREE.HemisphereLight(0xf0f9ff, 0xe0e7ff, 1.12);
    hemiLight.position.set(0, 22, 0);
    this.scene.add(hemiLight);

    // Warm key sunlight with crisp 2048x2048 shadow map tightly focused on the arena
    const sunLight = new THREE.DirectionalLight(0xfff6e5, 1.6);
    sunLight.position.set(7.5, 14.5, 8.5);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 32;
    const d = 8.2;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.025;
    this.scene.add(sunLight);

    // Warm rim/back fill light so cel-shaded anime silhouettes pop sharply
    const rimLight = new THREE.DirectionalLight(0xfef3c7, 0.48);
    rimLight.position.set(-7, 6.5, -8.5);
    this.scene.add(rimLight);
  }

  _buildEnvironment() {
    this._buildGroundAndArena();
    this._buildFloatingPetals();
  }

  _buildGroundAndArena() {
    const isTownsville = this.arenaBg === 'townsville';
    const rimGlowColor = isTownsville ? 0x7dd3fc : 0xf9a8d4;
    const underGlowColor = isTownsville ? 0x38bdf8 : 0xf472b6;

    // Sleek translucent frosted Floating Sky Arena disc so the sky/city shines through around it
    const skyStageMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: new THREE.Color(isTownsville ? 0xe0f2fe : 0xfce7f3),
      emissiveIntensity: 0.24,
      roughness: 0.26,
      metalness: 0.08,
      transparent: true,
      opacity: 0.34,
    });
    const battleRing = new THREE.Mesh(
      new THREE.CylinderGeometry(4.55, 4.72, FLOOR_Y * 2, 56),
      skyStageMat
    );
    battleRing.position.set(0, 0, 0.2);
    battleRing.receiveShadow = true;
    this.scene.add(battleRing);

    // Subtle soft pastel glass sheen on top of the floating stage
    const topSheenMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });
    const topSheen = new THREE.Mesh(new THREE.CircleGeometry(4.48, 56), topSheenMat);
    topSheen.rotation.x = -Math.PI / 2;
    topSheen.position.set(0, FLOOR_Y + 0.002, 0.2);
    this.scene.add(topSheen);

    // Glowing luminous floating rim ring around the sky arena
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: new THREE.Color(rimGlowColor),
      emissiveIntensity: 0.85,
      roughness: 0.2,
      metalness: 0.15,
      transparent: true,
      opacity: 0.9,
    });
    const outerRim = new THREE.Mesh(new THREE.TorusGeometry(4.62, 0.095, 12, 64), rimMat);
    outerRim.rotation.x = Math.PI / 2;
    outerRim.position.set(0, FLOOR_Y + 0.01, 0.2);
    this.scene.add(outerRim);
    this._floatingStageRim = outerRim;

    // Crisp luminous inner battle-zone circle line
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const innerRing = new THREE.Mesh(new THREE.RingGeometry(3.56, 3.66, 56), innerRingMat);
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.set(0, FLOOR_Y + 0.006, 0.2);
    this.scene.add(innerRing);

    // Soft glowing under-halo beneath the floating sky platform
    const underHaloMat = new THREE.MeshBasicMaterial({
      color: underGlowColor,
      transparent: true,
      opacity: 0.26,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const underHalo = new THREE.Mesh(new THREE.RingGeometry(4.05, 4.98, 56), underHaloMat);
    underHalo.rotation.x = -Math.PI / 2;
    underHalo.position.set(0, -0.02, 0.2);
    this.scene.add(underHalo);
  }

  _buildFloatingPetals() {
    const petalGeo = new THREE.PlaneGeometry(0.11, 0.07);
    const petalMat = new THREE.MeshBasicMaterial({
      color: this.arenaBg === 'townsville' ? 0xfef08a : 0xf9a8d4,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.78,
    });

    for (let i = 0; i < 18; i++) {
      const petal = new THREE.Mesh(petalGeo, petalMat);
      petal.position.set(
        (Math.random() - 0.5) * 14,
        1.2 + Math.random() * 5.2,
        -6 + Math.random() * 8
      );
      this.scene.add(petal);
      this._petals.push({
        mesh: petal,
        vx: 0.22 + Math.random() * 0.3,
        vy: -(0.22 + Math.random() * 0.2),
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  _initCharacters() {
    this.fighters = {
      player: this._createFighterSlot('player', this.playerClass, -HOME_X, Math.PI / 2, 1, this.playerSkin),
      bot: this._createFighterSlot('bot', this.botClass, HOME_X, -Math.PI / 2, -1, this.botSkin),
    };
  }

  _createFighterSlot(side, classType, homeX, homeRotY, facingDir, skinId = 'classic') {
    // Persistent slot container positioned on the arena floor, facing opponent
    const slotGroup = new THREE.Group();
    slotGroup.name = `fighter-slot-${side}`;
    slotGroup.position.set(homeX, FLOOR_Y, HOME_Z);
    slotGroup.rotation.y = homeRotY;
    this.scene.add(slotGroup);

    // Immediately mount the Power of Four character so the arena is instantly alive
    const fallbackGroup = createChibiCharacter(classType, { side, skinId });
    const rig = fallbackGroup.userData;

    // Hoist the soft ground contact shadow blob onto slotGroup so it persists under GLB swaps & hops
    const shadowDisc = rig.shadowDisc || null;
    if (shadowDisc) {
      slotGroup.add(shadowDisc);
    }

    // Container-level motion group for hover/bob, dash tilt, hit recoil & KO tip-over
    const motionGroup = new THREE.Group();
    motionGroup.name = `fighter-motion-${side}`;
    const chibiBaseY = rig.baseY ?? 0.18;
    if (rig.bodyGroup) {
      rig.bodyGroup.position.y = 0;
    }
    motionGroup.position.y = chibiBaseY;
    motionGroup.add(fallbackGroup);
    slotGroup.add(motionGroup);

    const fighter = {
      side,
      group: slotGroup,
      motionGroup,
      shadowDisc,
      fallbackGroup,
      glbModel: null,
      rig,
      flashMaterials: rig.flashMaterials || [],
      isGLB: false,
      mixer: null,
      actions: {},
      activeAction: null,
      baseY: chibiBaseY,
      classType,
      skinId: rig.skinId || skinId,
      attackCounter: 0,
      auraColor: rig.auraColor || CLASS_VFX_COLORS[classType]?.primary || 0xff5da2,
      homePos: new THREE.Vector3(homeX, FLOOR_Y, HOME_Z),
      homeRotY,
      facingDir, // +1 for player (faces right +X), -1 for bot (faces left -X)
      idlePhase: side === 'player' ? 0 : Math.PI * 0.75,
      ambientSparkleTimer: side === 'player' ? 0.08 : 0.22,
      blinkCooldown: side === 'player' ? 1.4 : 2.3,
      blinkActiveTimer: 0,
      doubleBlinkPending: false,
      winkSparkleFired: false,
      isVictory: false,
      victoryTimer: 0,
      comboActive: false,
      isKO: false,
      koTimer: 0,
      koDuration: 0.62,
      koShockwaveFired: false,
      koDizzyGroup: null,
      koDizzyElapsed: 0,
      hitTimer: 0,
      hitDuration: 0.48,
      attackAnim: null,
      resetting: false,
      resetTimer: 0,
      resetDuration: 0.45,
      resetStartPos: new THREE.Vector3(),
      resetStartBodyRotX: 0,
      resetStartBodyY: chibiBaseY,
      resetStartPivotRotZ: 0,
      resetStartPivotScaleX: 1,
      resetStartPivotScaleY: 1,
    };

    this._loadGLBForFighter(fighter);
    return fighter;
  }

  _loadGLBForFighter(fighter) {
    const modelPath = MODEL_PATHS[fighter.classType] || MODEL_PATHS.swordsman;

    this._gltfLoader.load(
      modelPath,
      (gltf) => {
        if (this.disposed || this._disposed) {
          this._disposeObject(gltf.scene);
          return;
        }

        const model = gltf.scene;

        // Auto-scale uniformly to TARGET_MODEL_HEIGHT (2.15), center X/Z to 0, place min.y at y = 0
        model.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        box.getSize(size);
        if (size.y > 0.0001) {
          const scaleFactor = TARGET_MODEL_HEIGHT / size.y;
          model.scale.multiplyScalar(scaleFactor);
        }
        model.updateMatrixWorld(true);
        box.setFromObject(model);
        const center = new THREE.Vector3();
        box.getCenter(center);
        model.position.x -= center.x;
        model.position.z -= center.z;
        model.position.y -= box.min.y;

        // Enable shadows on all child meshes & collect clone-safe emissive materials for hit-flash
        const clonedMaterialMap = new Map();
        const flashMaterials = [];
        model.traverse((obj) => {
          if (!obj.isMesh) return;
          obj.castShadow = true;
          obj.receiveShadow = true;
          if (!obj.material) return;

          const cloneForFlash = (mat) => {
            if (!mat) return mat;
            if (clonedMaterialMap.has(mat)) return clonedMaterialMap.get(mat);
            const cloned = mat.clone();
            clonedMaterialMap.set(mat, cloned);
            if (cloned.emissive && cloned.emissive.isColor) {
              cloned.userData.origEmissive = cloned.emissive.clone();
              cloned.userData.origEmissiveIntensity = cloned.emissiveIntensity ?? 1;
              flashMaterials.push(cloned);
            }
            return cloned;
          };

          obj.material = Array.isArray(obj.material)
            ? obj.material.map(cloneForFlash)
            : cloneForFlash(obj.material);
        });

        // Swap fallback mesh out cleanly while preserving the ground shadow blob on slotGroup
        if (fighter.fallbackGroup) {
          fighter.motionGroup.remove(fighter.fallbackGroup);
          this._disposeObject(fighter.fallbackGroup);
          fighter.fallbackGroup = null;
        }

        fighter.motionGroup.add(model);
        fighter.glbModel = model;
        fighter.rig = null;
        fighter.isGLB = true;
        fighter.baseY = 0;
        fighter.flashMaterials = flashMaterials;

        // Initialize AnimationMixer & map clips by fuzzy name match (idle, attack, hit, ko)
        if (Array.isArray(gltf.animations) && gltf.animations.length > 0) {
          const mixer = new THREE.AnimationMixer(model);
          const actions = {};

          Object.entries(CLIP_PATTERNS).forEach(([state, pattern]) => {
            const clip = gltf.animations.find((c) => pattern.test(c.name || ''));
            if (!clip) return;
            const action = mixer.clipAction(clip);
            if (state === 'idle') {
              action.setLoop(THREE.LoopRepeat, Infinity);
              action.clampWhenFinished = false;
            } else {
              action.setLoop(THREE.LoopOnce, 1);
              action.clampWhenFinished = true;
            }
            actions[state] = action;
          });

          mixer.addEventListener('finished', (event) => {
            if (this.disposed || fighter.isKO) return;
            if (event.action === actions.attack || event.action === actions.hit) {
              this._playClip(fighter, 'idle', 0.18);
            }
          });

          fighter.mixer = mixer;
          fighter.actions = actions;

          if (fighter.isKO && actions.ko) {
            this._playClip(fighter, 'ko', 0.05);
          } else if (actions.idle) {
            actions.idle.play();
            fighter.activeAction = actions.idle;
          }
        }
      },
      undefined,
      () => {
        if (this.disposed || this._disposed) return;
        console.info(
          `[BattleArena] 3D Power of Four fallback active for ${fighter.side} (${fighter.classType}) — ${modelPath} not found in public/models/.`
        );
      }
    );
  }

  _playClip(fighter, stateName, fadeDuration = 0.14) {
    if (!fighter?.mixer || !fighter.actions?.[stateName]) return false;
    const nextAction = fighter.actions[stateName];
    const prevAction = fighter.activeAction;

    if (prevAction === nextAction && stateName === 'idle' && nextAction.isRunning()) {
      return true;
    }

    nextAction.reset();
    if (stateName === 'idle') {
      nextAction.setLoop(THREE.LoopRepeat, Infinity);
      nextAction.clampWhenFinished = false;
    } else {
      nextAction.setLoop(THREE.LoopOnce, 1);
      nextAction.clampWhenFinished = true;
    }
    nextAction.fadeIn(fadeDuration).play();

    if (prevAction && prevAction !== nextAction) {
      prevAction.fadeOut(fadeDuration);
    }

    fighter.activeAction = nextAction;
    return true;
  }

  _bindResize() {
    this._onResize = () => {
      if (this._disposed || !this.container) return;
      const w = this.container.clientWidth || 800;
      const h = this.container.clientHeight || 500;
      this.camera.aspect = w / h;
      this._updateCameraForAspect(w / h, h);
      this.camera.updateProjectionMatrix();
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(w, h, false);
    };

    window.addEventListener('resize', this._onResize);

    if (typeof ResizeObserver !== 'undefined') {
      this._resizeObserver = new ResizeObserver(this._onResize);
      this._resizeObserver.observe(this.container);
    }
  }

  // =========================================================================
  // PUBLIC ANIMATION API
  // =========================================================================

  /**
   * Ensures continuous idle breathing/bobbing, orb spinning & weapon sway is active.
   */
  playIdle() {
    if (this.disposed) return;
    this._idleActive = true;
    Object.values(this.fighters).forEach((f) => {
      if (!f.isKO && !f.attackAnim) {
        this._restoreFlashMaterials(f);
        this._playClip(f, 'idle', 0.18);
      }
    });
  }

  /**
   * Cycles through 3 completely different cartoon action moves per fighter (`attackCounter % 3`):
   * - Variant 0 — Signature Power Beam / Wave (Blossom Pink-Ice Beam + crystals, Bubbles 3x Sonic Boom Rings,
   *   Bliss Jagged Purple Lightning + Thunderbolt Pillar, Buttercup Emerald Energy Wave + Slash Arc).
   * - Variant 1 — High-Speed Zig-Zag Super-Punch Combo (diagonal zip up, rapid double-hit dash with bright
   *   Powerpuff speed streaks + comic impact burst + double camera shake, snappy 360° backflip home).
   * - Variant 2 — Aerial Meteor Dive-Slam (shoots high up +2.4Y spinning like a glowing colored meteor comet,
   *   dive-bombs diagonally straight down onto opponent with massive ground shockwave + starburst, bounces back).
   *
   * @param {'player'|'bot'} attackerSide
   * @param {'swordsman'|'archer'|'mage'|'monk'} [classType]
   * @returns {Promise<void>}
   */
  playAttack(attackerSide = 'player', classType) {
    if (this.disposed) return Promise.resolve();
    const attacker = this.fighters[attackerSide];
    const defender = this.fighters[attackerSide === 'player' ? 'bot' : 'player'];
    if (!attacker || !defender || attacker.isKO) return Promise.resolve();

    const activeClass = classType || attacker.classType;
    const variant = (attacker.attackCounter++) % 3;
    const variantDurations = {
      0: { swordsman: 0.96, archer: 0.94, mage: 0.98, monk: 0.96 }[activeClass] || 0.96,
      1: 1.08,
      2: 1.12,
    };

    this._playClip(attacker, 'attack', 0.1);

    return new Promise((resolve) => {
      attacker.resetting = false;
      attacker.attackAnim = {
        variant,
        type: variant === 0 ? 'ranged' : 'melee',
        classType: activeClass,
        timer: 0,
        duration: variantDurations[variant] || 1.0,
        targetPos: defender.homePos.clone(),
        windupFired: false,
        skillFired: false,
        sonicRingCount: 0,
        impactFired: false,
        secondDashFired: false,
        secondHitFired: false,
        diveFired: false,
        cometTrailTimer: 0,
        flightTrailTimer: 0,
        takeoffDustFired: false,
        strikeFired: false,
        projectileFired: false,
        landingDustFired: false,
        resolve,
      };
    });
  }

  /**
   * Target jolts backward with elastic squash-and-stretch wobble, knockback recoil,
   * comic impact starburst, white/red emissive flash, and camera shake.
   * @param {'player'|'bot'} targetSide
   */
  playHit(targetSide = 'bot') {
    if (this.disposed) return;
    const target = this.fighters[targetSide];
    if (!target || target.isKO) return;

    this._playClip(target, 'hit', 0.08);
    target.hitTimer = target.hitDuration;
    this._triggerCameraShake(0.18);
    this._spawnComicHitStarburst(
      target.group.position.x - target.facingDir * 0.12,
      FLOOR_Y + 1.38,
      target.group.position.z + 0.22
    );
    this._spawnDustPuff(target.group.position.x, FLOOR_Y + 0.12, target.group.position.z, 5, 0xfef3c7);
  }

  /**
   * Loser dramatically tumbles backward onto the arena floor with an expanding white circular
   * shockwave ring, orbiting golden dizzy stars, and stronger camera shake.
   * @param {'player'|'bot'} loserSide
   */
  playKO(loserSide = 'bot') {
    if (this.disposed) return;
    const loser = this.fighters[loserSide];
    if (!loser) return;

    if (loser.attackAnim?.resolve) {
      loser.attackAnim.resolve();
    }
    this._clearKODizzyStars(loser);
    loser.attackAnim = null;
    loser.resetting = false;
    loser.hitTimer = 0;
    loser.isKO = true;
    loser.koTimer = 0;
    loser.koShockwaveFired = false;
    loser.koDizzyElapsed = 0;
    loser.rig?.setExpression?.('ko');
    this._restoreFlashMaterials(loser);
    this._playClip(loser, 'ko', 0.12);
    this._triggerCameraShake(0.28);
    this._spawnKOStarExplosion(
      loser.group.position.x,
      FLOOR_Y + 1.25,
      loser.group.position.z + 0.15,
      20
    );
  }

  /**
   * Celebratory victory pose: happy rhythmic hops + golden victory star burst + joyful wink!
   * @param {'player'|'bot'} winnerSide
   */
  playVictory(winnerSide = 'player') {
    if (this.disposed) return;
    const winner = this.fighters[winnerSide];
    if (!winner || winner.isKO) return;
    winner.isVictory = true;
    winner.victoryTimer = 0;
    winner.rig?.setExpression?.('wink');
    this._spawnKOStarExplosion(
      winner.group.position.x,
      FLOOR_Y + 1.4,
      winner.group.position.z + 0.15,
      14
    );
  }

  /**
   * Toggles radiant Combo Aura when a player reaches Combo >= 3.
   * @param {'player'|'bot'} side
   * @param {boolean} active
   */
  setComboAura(side = 'player', active = false) {
    if (this.disposed) return;
    const f = this.fighters[side];
    if (!f) return;
    f.comboActive = Boolean(active);
  }

  /**
   * Smoothly restores both characters to hovering idle state for rematch.
   */
  resetCharacters() {
    if (this.disposed) return;
    this._shakeIntensity = 0;
    Object.values(this.fighters).forEach((f) => {
      if (f.attackAnim?.resolve) {
        f.attackAnim.resolve();
      }
      this._clearKODizzyStars(f);
      f.attackAnim = null;
      f.hitTimer = 0;
      f.isKO = false;
      f.isVictory = false;
      f.victoryTimer = 0;
      f.comboActive = false;
      f.koTimer = 0;
      f.koShockwaveFired = false;
      f.koDizzyElapsed = 0;
      f.blinkActiveTimer = 0;
      f.blinkCooldown = 1.6 + Math.random() * 1.8;
      f.rig?.setExpression?.('open');
      this._restoreFlashMaterials(f);
      this._playClip(f, 'idle', 0.18);

      f.resetting = true;
      f.resetTimer = 0;
      f.resetStartPos.copy(f.group.position);
      f.resetStartBodyRotX = f.motionGroup.rotation.x;
      f.resetStartBodyY = f.motionGroup.position.y;
      if (f.rig?.spritePivot) {
        // Normalize angle to [-PI, PI] so rematch reset smoothly un-tilts without extra spins
        let rotZ = f.rig.spritePivot.rotation.z % (Math.PI * 2);
        if (rotZ > Math.PI) rotZ -= Math.PI * 2;
        if (rotZ < -Math.PI) rotZ += Math.PI * 2;
        f.resetStartPivotRotZ = rotZ;
        f.resetStartPivotScaleX = f.rig.spritePivot.scale.x;
        f.resetStartPivotScaleY = f.rig.spritePivot.scale.y;
      } else {
        f.resetStartPivotRotZ = 0;
        f.resetStartPivotScaleX = 1;
        f.resetStartPivotScaleY = 1;
      }
    });
  }

  /**
   * Cleanly stops loop, mixers, disconnects observers/listeners, disposes GPU resources and removes canvas.
   */
  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this._disposed = true;

    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }

    if (this.fighters) {
      Object.values(this.fighters).forEach((f) => {
        if (f.attackAnim?.resolve) {
          f.attackAnim.resolve();
          f.attackAnim = null;
        }
        this._clearKODizzyStars(f);
        if (f.mixer) {
          f.mixer.stopAllAction();
          f.mixer.uncacheRoot(f.mixer.getRoot());
          f.mixer = null;
        }
        f.actions = {};
        f.activeAction = null;
      });
    }

    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
    if (this._onResize) {
      window.removeEventListener('resize', this._onResize);
      this._onResize = null;
    }

    this._effects.forEach((fx) => this._disposeObject(fx.object));
    this._effects = [];

    this._disposeObject(this.scene);

    this.renderer.dispose();
    if (this.renderer.domElement && this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }

  // =========================================================================
  // CAMERA SHAKE & VFX HELPERS
  // =========================================================================

  _triggerCameraShake(amount) {
    this._shakeIntensity = Math.min(0.42, Math.max(this._shakeIntensity, amount));
  }

  _updateCameraShake(dt) {
    if (this._shakeIntensity > 0.002) {
      const s = this._shakeIntensity;
      const ox = (Math.random() - 0.5) * 2 * s;
      const oy = (Math.random() - 0.5) * 1.6 * s;
      const oz = (Math.random() - 0.5) * 0.8 * s;
      this.camera.position.set(
        this._baseCameraPos.x + ox,
        this._baseCameraPos.y + oy,
        this._baseCameraPos.z + oz
      );
      this.camera.lookAt(
        this._baseCameraLookAt.x + ox * 0.35,
        this._baseCameraLookAt.y + oy * 0.35,
        this._baseCameraLookAt.z
      );
      this._shakeIntensity = Math.max(0, this._shakeIntensity - this._shakeDecay * s * dt - 0.12 * dt);
    } else if (this._shakeIntensity > 0) {
      this._shakeIntensity = 0;
      this.camera.position.copy(this._baseCameraPos);
      this.camera.lookAt(this._baseCameraLookAt);
    }
  }

  _registerEffect(object, maxLife, updateFn) {
    this.scene.add(object);
    this._effects.push({
      object,
      life: 0,
      maxLife,
      update: updateFn,
    });
  }

  _spawnDustPuff(x, y, z, count = 6, color = 0xffffff) {
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const particles = [];
    const geo = new THREE.SphereGeometry(0.13, 8, 6);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.95,
        transparent: true,
        opacity: 0.82,
      });
      const mesh = new THREE.Mesh(geo, mat);
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.6;
      const speed = 0.65 + Math.random() * 0.85;
      mesh.position.set((Math.random() - 0.5) * 0.24, Math.random() * 0.08, (Math.random() - 0.5) * 0.24);
      group.add(mesh);
      particles.push({
        mesh,
        mat,
        vx: Math.cos(angle) * speed,
        vy: 0.72 + Math.random() * 0.68,
        vz: Math.sin(angle) * speed,
      });
    }

    this._registerEffect(group, 0.5, (dt, progress) => {
      particles.forEach((p) => {
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.vx *= 0.94;
        p.vz *= 0.94;
        p.vy *= 0.92;
        const s = 0.65 + easeOutQuad(progress) * 1.25;
        p.mesh.scale.setScalar(s);
        p.mat.opacity = 0.82 * (1 - progress);
      });
    });
  }

  /**
   * Curved glowing additive Slash Arc mesh (TorusGeometry + RingGeometry ribbon)
   * using Power of Four class colors: Blossom pink (#FF5DA2), Buttercup green (#22C55E), etc.
   */
  _spawnSlashArc(x, y, z, facingDir, classType) {
    const palette = CLASS_VFX_COLORS[classType] || CLASS_VFX_COLORS.swordsman;
    const primaryColor = palette.primary;
    const coreColor = palette.core;

    const group = new THREE.Group();
    group.position.set(x, y, z);

    const outerMat = new THREE.MeshBasicMaterial({
      color: primaryColor,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const coreMat = new THREE.MeshBasicMaterial({
      color: coreColor,
      transparent: true,
      opacity: 0.96,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const rimMat = new THREE.MeshBasicMaterial({
      color: primaryColor,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    // Wide sweeping energy ribbon + bright inner core + 3D curved Torus leading edge
    const outerArc = new THREE.Mesh(
      new THREE.RingGeometry(0.56, 1.18, 24, 1, -Math.PI * 0.48, Math.PI * 0.96),
      outerMat
    );
    const coreArc = new THREE.Mesh(
      new THREE.RingGeometry(0.78, 1.02, 24, 1, -Math.PI * 0.44, Math.PI * 0.88),
      coreMat
    );
    const torusEdge = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.048, 8, 24, Math.PI * 0.92),
      rimMat
    );
    torusEdge.rotation.z = -Math.PI * 0.46;

    group.add(outerArc, coreArc, torusEdge);

    // Orient arc facing camera & angled along slash plane
    group.rotation.y = facingDir > 0 ? 0.16 : Math.PI - 0.16;
    group.rotation.z = 0.65;

    this._registerEffect(group, 0.3, (dt, progress) => {
      const e = easeOutCubic(progress);
      group.rotation.z = 0.78 - e * 1.72;
      const scale = 0.72 + e * 0.78;
      group.scale.setScalar(scale);
      const fade = 1 - progress;
      outerMat.opacity = 0.92 * fade;
      coreMat.opacity = 0.96 * fade;
      rimMat.opacity = 0.85 * fade;
    });
  }

  /**
   * Spawns a small glowing particle behind a flying projectile for a live animated trail.
   */
  _spawnTrailParticle(pos, color, size = 0.085) {
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(size, 8, 6), mat);
    mesh.position.set(
      pos.x + (Math.random() - 0.5) * 0.12,
      pos.y + (Math.random() - 0.5) * 0.12,
      pos.z + (Math.random() - 0.5) * 0.12
    );

    const driftY = 0.25 + Math.random() * 0.35;
    this._registerEffect(mesh, 0.24, (dt, progress) => {
      mesh.position.y += driftY * dt;
      const sc = Math.max(0.05, 1 - progress);
      mesh.scale.setScalar(sc);
      mat.opacity = 0.9 * (1 - progress);
    });
  }

  _spawnProjectile(startPos, endPos, classType) {
    const isArcher = classType === 'archer';
    const vfx = CLASS_VFX_COLORS[classType] || CLASS_VFX_COLORS.mage;
    const projGroup = new THREE.Group();
    projGroup.position.copy(startPos);

    const dir = new THREE.Vector3().subVectors(endPos, startPos);
    const facingRight = dir.x >= 0;

    if (isArcher) {
      // Glowing Bubbles sky-blue (#38BDF8) energy bolt / star-arrow
      const shaftMat = new THREE.MeshBasicMaterial({ color: vfx.core });
      const glowMat = new THREE.MeshBasicMaterial({
        color: vfx.primary,
        blending: THREE.AdditiveBlending,
      });
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.0, 8), shaftMat);
      shaft.rotation.z = Math.PI / 2;
      projGroup.add(shaft);

      const head = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.28, 6), glowMat);
      head.rotation.z = facingRight ? -Math.PI / 2 : Math.PI / 2;
      head.position.x = facingRight ? 0.54 : -0.54;
      projGroup.add(head);

      const aura = new THREE.Mesh(
        new THREE.ConeGeometry(0.15, 0.76, 8),
        new THREE.MeshBasicMaterial({
          color: 0x7dd3fc,
          transparent: true,
          opacity: 0.6,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      aura.rotation.z = facingRight ? Math.PI / 2 : -Math.PI / 2;
      aura.position.x = facingRight ? -0.42 : 0.42;
      projGroup.add(aura);
    } else {
      // Glowing Bliss violet/purple (#A855F7) & aqua energy orb
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 14, 12),
        new THREE.MeshBasicMaterial({ color: vfx.core })
      );
      projGroup.add(core);

      const outerGlow = new THREE.Mesh(
        new THREE.SphereGeometry(0.34, 14, 12),
        new THREE.MeshBasicMaterial({
          color: vfx.primary,
          transparent: true,
          opacity: 0.65,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      projGroup.add(outerGlow);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.36, 0.032, 8, 18),
        new THREE.MeshBasicMaterial({
          color: 0x22d3ee,
          transparent: true,
          opacity: 0.88,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      projGroup.add(ring);
    }

    const flightDuration = 0.3;
    const trailPalette = vfx.trail;
    let trailAccum = 0;
    let trailIdx = 0;
    let exploded = false;

    this._registerEffect(projGroup, flightDuration, (dt, progress) => {
      projGroup.position.lerpVectors(startPos, endPos, easeOutQuad(progress));
      projGroup.position.y += Math.sin(progress * Math.PI) * (isArcher ? 0.42 : 0.24);

      if (isArcher) {
        const pitch = (0.5 - progress) * 0.36;
        projGroup.rotation.z = facingRight ? pitch : -pitch;
      } else {
        projGroup.rotation.x += dt * 10;
        projGroup.rotation.y += dt * 13;
      }

      // Live particle trail spawning behind projectile
      trailAccum += dt;
      while (trailAccum >= 0.022 && progress < 0.94) {
        trailAccum -= 0.022;
        const c = trailPalette[trailIdx++ % trailPalette.length];
        this._spawnTrailParticle(projGroup.position, c, isArcher ? 0.072 : 0.105);
      }

      if (progress >= 0.95 && !exploded) {
        exploded = true;
        this._spawnImpactBurst(endPos.x, endPos.y, endPos.z, vfx.trail);
      }
    });
  }

  _spawnImpactBurst(x, y, z, palette = [0x38bdf8, 0xfbbf24, 0xffffff]) {
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const flashMat = new THREE.MeshBasicMaterial({
      color: palette[0],
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const flashSphere = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), flashMat);
    group.add(flashSphere);

    const sparks = [];
    const sparkGeo = new THREE.OctahedronGeometry(0.11, 0);
    for (let i = 0; i < 14; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: palette[i % palette.length],
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(sparkGeo, mat);
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI;
      const speed = 2.6 + Math.random() * 2.8;
      group.add(mesh);
      sparks.push({
        mesh,
        mat,
        vx: Math.cos(theta) * Math.cos(phi) * speed,
        vy: Math.sin(phi) * speed + 1.35,
        vz: Math.sin(theta) * Math.cos(phi) * speed,
      });
    }

    this._registerEffect(group, 0.44, (dt, progress) => {
      const flashScale = 0.65 + easeOutCubic(progress) * 2.4;
      flashSphere.scale.setScalar(flashScale);
      flashMat.opacity = 0.9 * (1 - progress);

      sparks.forEach((s) => {
        s.mesh.position.x += s.vx * dt;
        s.mesh.position.y += s.vy * dt;
        s.mesh.position.z += s.vz * dt;
        s.vy -= 6.8 * dt;
        s.mesh.rotation.x += dt * 9;
        s.mesh.rotation.y += dt * 7;
        const sc = Math.max(0.01, 1 - progress);
        s.mesh.scale.setScalar(sc);
        s.mat.opacity = 1 - progress;
      });
    });
  }

  _spawnKOShockwave(x, z) {
    const group = new THREE.Group();
    group.position.set(x, FLOOR_Y + 0.03, z);

    const outerMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const outerRing = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.66, 40), outerMat);
    outerRing.rotation.x = -Math.PI / 2;
    group.add(outerRing);

    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const innerRing = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.34, 36), innerMat);
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = 0.005;
    group.add(innerRing);

    this._registerEffect(group, 0.72, (dt, progress) => {
      const e = easeOutCubic(progress);
      outerRing.scale.setScalar(0.6 + e * 4.8);
      innerRing.scale.setScalar(0.5 + e * 3.4);
      outerMat.opacity = 0.92 * (1 - progress);
      innerMat.opacity = 0.72 * (1 - progress);
    });

    this._spawnDustPuff(x, FLOOR_Y + 0.08, z, 9, 0xffffff);
  }

  // =========================================================================
  // POWERPUFF SIGNATURE SKILL VFX & CARTOON FEEDBACK HELPERS
  // =========================================================================

  _createStarGeometry(outerR = 0.16, innerR = 0.068, points = 5) {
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
    return new THREE.ShapeGeometry(shape);
  }

  /**
   * Gentle ambient colored Powerpuff sparkle drifting off behind each hovering hero.
   */
  _spawnAmbientSparkle(x, y, z, facingDir, color) {
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), mat);
    mesh.position.set(
      x - facingDir * (0.28 + Math.random() * 0.35),
      y + (Math.random() - 0.5) * 0.7,
      z - 0.14 + (Math.random() - 0.5) * 0.28
    );

    const vx = -facingDir * (0.45 + Math.random() * 0.45);
    const vy = 0.22 + Math.random() * 0.35;
    this._registerEffect(mesh, 0.55, (dt, progress) => {
      mesh.position.x += vx * dt;
      mesh.position.y += vy * dt;
      mesh.rotation.z += dt * 5.2;
      mesh.rotation.y += dt * 4.0;
      const pulse = Math.sin(progress * Math.PI);
      mesh.scale.setScalar(Math.max(0.01, pulse * 1.15));
      mat.opacity = 0.85 * (1 - progress);
    });
  }

  /**
   * Swirling wind-up charge ring around hero during anticipation phase.
   */
  _spawnChargeRing(x, y, z, primaryColor, secondaryColor = 0xffffff, duration = 0.28) {
    const group = new THREE.Group();
    group.position.set(x, y, z + 0.08);

    const outerMat = new THREE.MeshBasicMaterial({
      color: primaryColor,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const innerMat = new THREE.MeshBasicMaterial({
      color: secondaryColor,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.055, 8, 28), outerMat);
    const innerRing = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.62, 24), innerMat);
    group.add(outerRing, innerRing);

    const shards = [];
    const shardGeo = new THREE.OctahedronGeometry(0.085, 0);
    for (let i = 0; i < 6; i++) {
      const sMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? primaryColor : secondaryColor,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const shard = new THREE.Mesh(shardGeo, sMat);
      const ang = (i / 6) * Math.PI * 2;
      group.add(shard);
      shards.push({ mesh: shard, mat: sMat, baseAng: ang });
    }

    this._registerEffect(group, duration, (dt, progress) => {
      const e = easeOutQuad(progress);
      const contract = 1.25 - e * 0.55;
      outerRing.scale.setScalar(contract);
      outerRing.rotation.z += dt * 11;
      innerRing.scale.setScalar(0.75 + e * 0.45);
      innerRing.rotation.z -= dt * 9;
      shards.forEach((s) => {
        const ang = s.baseAng + progress * Math.PI * 2.4;
        const r = 1.05 * (1 - e * 0.52);
        s.mesh.position.set(Math.cos(ang) * r, Math.sin(ang) * r, 0.04);
        s.mesh.rotation.z += dt * 8;
        s.mat.opacity = 0.95 * (1 - progress * 0.5);
      });
      outerMat.opacity = 0.9 * (1 - progress * 0.35);
      innerMat.opacity = 0.88 * (1 - progress * 0.4);
    });
  }

  /**
   * Thick glowing Powerpuff Flight Streak ribbon trailing behind a lunging/dashing hero.
   */
  _spawnFlightStreak(startPos, endPos, color, duration = 0.38) {
    const dir = new THREE.Vector3().subVectors(endPos, startPos);
    const length = Math.max(0.4, dir.length());
    const mid = new THREE.Vector3().addVectors(startPos, endPos).multiplyScalar(0.5);

    const group = new THREE.Group();
    group.position.copy(mid);
    group.rotation.z = Math.atan2(dir.y, dir.x);

    const outerMat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const outerRibbon = new THREE.Mesh(new THREE.PlaneGeometry(length, 0.72), outerMat);
    const coreRibbon = new THREE.Mesh(new THREE.PlaneGeometry(length * 0.94, 0.28), coreMat);
    coreRibbon.position.z = 0.02;
    group.add(outerRibbon, coreRibbon);

    this._registerEffect(group, duration, (dt, progress) => {
      const fade = 1 - progress;
      outerRibbon.scale.y = 1 + progress * 0.35;
      coreRibbon.scale.y = Math.max(0.08, fade);
      outerMat.opacity = 0.82 * fade;
      coreMat.opacity = 0.9 * fade;
    });
  }

  /**
   * Blossom Signature Skill (swordsman):
   * Thick glowing Pink + Ice-Cyan Laser/Ice Breath Beam spanning across the arena
   * + flying glowing ice crystal shards (OctahedronGeometry) + icy impact burst!
   */
  _spawnBlossomIceBeam(startPos, endPos, facingDir) {
    const dir = new THREE.Vector3().subVectors(endPos, startPos);
    const length = Math.max(1.2, dir.length());
    const mid = new THREE.Vector3().addVectors(startPos, endPos).multiplyScalar(0.5);

    const group = new THREE.Group();
    group.position.copy(mid);

    const outerPinkMat = new THREE.MeshBasicMaterial({
      color: 0xff5da2,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const midIceMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const coreWhiteMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const outerBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.48, length, 14, 1, true), outerPinkMat);
    outerBeam.rotation.z = Math.PI / 2;
    const midBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, length, 12, 1, true), midIceMat);
    midBeam.rotation.z = Math.PI / 2;
    const coreBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.13, length, 10), coreWhiteMat);
    coreBeam.rotation.z = Math.PI / 2;

    // Muzzle flare at Blossom
    const muzzleMat = new THREE.MeshBasicMaterial({
      color: 0xff9ec7,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), muzzleMat);
    muzzle.position.x = -facingDir * (length * 0.5);

    // Pulsing frost rings traveling along the beam
    const pulseRings = [];
    for (let i = 0; i < 4; i++) {
      const rMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x7dd3fc : 0xff5da2,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.045, 8, 20), rMat);
      ring.rotation.y = Math.PI / 2;
      group.add(ring);
      pulseRings.push({ mesh: ring, mat: rMat, offset: i * 0.25 });
    }

    group.add(outerBeam, midBeam, coreBeam, muzzle);

    // Flying glowing ice crystal shards (OctahedronGeometry)
    const shards = [];
    const shardGeo = new THREE.OctahedronGeometry(0.14, 0);
    const iceColors = [0x38bdf8, 0xe0f2fe, 0xff5da2, 0x7dd3fc];
    for (let i = 0; i < 12; i++) {
      const sMat = new THREE.MeshBasicMaterial({
        color: iceColors[i % iceColors.length],
        transparent: true,
        opacity: 0.96,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const shard = new THREE.Mesh(shardGeo, sMat);
      group.add(shard);
      shards.push({
        mesh: shard,
        mat: sMat,
        delay: (i / 12) * 0.32,
        yOff: (Math.random() - 0.5) * 0.72,
        zOff: (Math.random() - 0.5) * 0.55,
        spinSpeed: 8 + Math.random() * 8,
      });
    }

    let impactTriggered = false;
    this._registerEffect(group, 0.48, (dt, progress) => {
      const grow = Math.min(1, progress / 0.18);
      const fade = progress > 0.65 ? Math.max(0, 1 - (progress - 0.65) / 0.35) : 1;
      const pulse = 1 + Math.sin(progress * Math.PI * 10) * 0.12;

      outerBeam.scale.set(pulse * fade, grow, pulse * fade);
      midBeam.scale.set(pulse * fade, grow, pulse * fade);
      coreBeam.scale.set(fade, grow, fade);
      muzzle.scale.setScalar(0.8 + pulse * 0.4 * fade);

      outerPinkMat.opacity = 0.78 * fade;
      midIceMat.opacity = 0.88 * fade;
      coreWhiteMat.opacity = 0.96 * fade;
      muzzleMat.opacity = 0.92 * fade;

      pulseRings.forEach((r) => {
        const rp = (progress * 1.8 + r.offset) % 1;
        r.mesh.position.x = facingDir * (-length * 0.5 + rp * length);
        r.mesh.scale.setScalar(0.65 + rp * 0.75);
        r.mat.opacity = 0.88 * fade * (1 - rp * 0.5);
      });

      shards.forEach((s) => {
        const sp = Math.max(0, Math.min(1, (progress - s.delay) / 0.55));
        s.mesh.position.set(
          facingDir * (-length * 0.5 + easeOutQuad(sp) * length),
          s.yOff * (0.4 + sp * 0.8),
          s.zOff
        );
        s.mesh.rotation.x += dt * s.spinSpeed;
        s.mesh.rotation.y += dt * s.spinSpeed * 0.8;
        const sc = sp > 0 && sp < 1 ? 0.85 + Math.sin(sp * Math.PI) * 0.55 : 0.01;
        s.mesh.scale.setScalar(sc);
        s.mat.opacity = 0.96 * (1 - sp * 0.5) * fade;
      });

      if (!impactTriggered && progress >= 0.24) {
        impactTriggered = true;
        this._triggerCameraShake(0.2);
        this._spawnImpactBurst(endPos.x, endPos.y, endPos.z, [0x38bdf8, 0xff5da2, 0xe0f2fe, 0xffffff]);
      }
    });
  }

  /**
   * Bubbles Signature Skill (archer):
   * Expanding glowing Sky-Blue Sonic Boom Ring (TorusGeometry) flying rapidly into the opponent
   * + blue star-spark burst on hit!
   */
  _spawnSonicBoomRing(startPos, endPos, ringIndex = 0) {
    const group = new THREE.Group();
    group.position.copy(startPos);

    const outerMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.94,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const outerTorus = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.068, 10, 28), outerMat);
    outerTorus.rotation.y = Math.PI / 2;
    const innerTorus = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.036, 8, 24), innerMat);
    innerTorus.rotation.y = Math.PI / 2;
    const haloRing = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.52, 24), haloMat);
    haloRing.rotation.y = Math.PI / 2;

    group.add(outerTorus, innerTorus, haloRing);

    let trailAccum = 0;
    let exploded = false;
    const duration = 0.34;
    this._registerEffect(group, duration, (dt, progress) => {
      const e = easeOutQuad(progress);
      group.position.lerpVectors(startPos, endPos, e);
      group.position.y += Math.sin(progress * Math.PI) * (0.12 + ringIndex * 0.05);

      const expand = 0.55 + e * (1.55 + ringIndex * 0.22);
      group.scale.set(0.85, expand, expand);
      outerTorus.rotation.x += dt * 7;
      innerTorus.rotation.x -= dt * 9;

      const fade = progress > 0.72 ? Math.max(0, 1 - (progress - 0.72) / 0.28) : 1;
      outerMat.opacity = 0.94 * fade;
      innerMat.opacity = 0.96 * fade;
      haloMat.opacity = 0.55 * fade;

      trailAccum += dt;
      if (trailAccum >= 0.035 && progress < 0.9) {
        trailAccum = 0;
        this._spawnTrailParticle(group.position, ringIndex % 2 === 0 ? 0x38bdf8 : 0xe0f2fe, 0.075);
      }

      if (!exploded && progress >= 0.9) {
        exploded = true;
        if (ringIndex === 0 || ringIndex === 2) {
          this._triggerCameraShake(0.14);
        }
        this._spawnImpactBurst(endPos.x, endPos.y, endPos.z, [0x38bdf8, 0x7dd3fc, 0xe0f2fe, 0xffffff]);
      }
    });
  }

  /**
   * Bliss Wind-Up VFX (mage):
   * Glowing spinning purple rune ring underneath Bliss + rising violet sparks.
   */
  _spawnBlissRuneRing(x, y, z, duration = 0.42) {
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const outerMat = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xf0abfc,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const outerTorus = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.048, 8, 32), outerMat);
    outerTorus.rotation.x = Math.PI / 2;
    const innerRing = new THREE.Mesh(new THREE.RingGeometry(0.56, 0.68, 6), innerMat);
    innerRing.rotation.x = -Math.PI / 2;
    group.add(outerTorus, innerRing);

    const spokes = [];
    const spokeGeo = new THREE.OctahedronGeometry(0.08, 0);
    for (let i = 0; i < 6; i++) {
      const sMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xc084fc : 0x22d3ee,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const spoke = new THREE.Mesh(spokeGeo, sMat);
      const ang = (i / 6) * Math.PI * 2;
      spoke.position.set(Math.cos(ang) * 0.92, 0.04, Math.sin(ang) * 0.92);
      group.add(spoke);
      spokes.push({ mesh: spoke, mat: sMat, baseAng: ang });
    }

    this._registerEffect(group, duration, (dt, progress) => {
      group.rotation.y += dt * 5.6;
      const scale = 0.45 + easeOutBack(Math.min(1, progress * 1.4)) * 0.65;
      group.scale.setScalar(scale);
      const fade = progress > 0.7 ? Math.max(0, 1 - (progress - 0.7) / 0.3) : 1;
      outerMat.opacity = 0.92 * fade;
      innerMat.opacity = 0.85 * fade;
      spokes.forEach((s, idx) => {
        s.mesh.position.y = 0.05 + progress * (0.45 + (idx % 2) * 0.25);
        s.mat.opacity = 0.95 * fade;
      });
    });
  }

  /**
   * Builds a jagged multi-segment glowing lightning bolt between two 3D points.
   */
  _buildLightningSegments(pA, pB, segments, jitter, coreRadius, glowRadius, coreColor, glowColor) {
    const boltGroup = new THREE.Group();
    const pts = [];
    for (let i = 0; i <= segments; i++) {
      const f = i / segments;
      const pt = new THREE.Vector3().lerpVectors(pA, pB, f);
      if (i > 0 && i < segments) {
        pt.x += (Math.random() - 0.5) * jitter;
        pt.y += (Math.random() - 0.5) * jitter;
        pt.z += (Math.random() - 0.5) * jitter * 0.5;
      }
      pts.push(pt);
    }

    const coreMat = new THREE.MeshBasicMaterial({
      color: coreColor,
      transparent: true,
      opacity: 0.98,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const glowMat = new THREE.MeshBasicMaterial({
      color: glowColor,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < segments; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const segVec = new THREE.Vector3().subVectors(b, a);
      const segLen = Math.max(0.05, segVec.length());
      const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
      const quat = new THREE.Quaternion().setFromUnitVectors(up, segVec.clone().normalize());

      const coreCyl = new THREE.Mesh(new THREE.CylinderGeometry(coreRadius, coreRadius, segLen, 6), coreMat);
      coreCyl.position.copy(mid);
      coreCyl.quaternion.copy(quat);

      const glowCyl = new THREE.Mesh(new THREE.CylinderGeometry(glowRadius, glowRadius, segLen, 6), glowMat);
      glowCyl.position.copy(mid);
      glowCyl.quaternion.copy(quat);

      boltGroup.add(glowCyl, coreCyl);
    }

    return { boltGroup, coreMat, glowMat };
  }

  /**
   * Bliss Signature Skill (mage):
   * Jagged multi-segment glowing Purple Lightning Bolt connecting Bliss straight to opponent
   * + dramatic vertical Purple Thunderbolt Pillar slamming down onto the opponent!
   */
  _spawnPurpleLightningStrike(startPos, endPos) {
    const group = new THREE.Group();

    // 1. Horizontal jagged Purple Lightning Bolt from Bliss -> opponent
    const horiz = this._buildLightningSegments(
      startPos,
      endPos,
      8,
      0.52,
      0.055,
      0.16,
      0xf5d0fe,
      0xa855f7
    );
    group.add(horiz.boltGroup);

    // 2. Dramatic vertical Purple Thunderbolt Pillar slamming from sky onto opponent
    const skyTop = new THREE.Vector3(endPos.x, FLOOR_Y + 6.4, endPos.z);
    const groundHit = new THREE.Vector3(endPos.x, FLOOR_Y + 0.05, endPos.z);
    const pillarHeight = skyTop.y - groundHit.y;

    const pillarOuterMat = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const pillarCoreMat = new THREE.MeshBasicMaterial({
      color: 0xf3e8ff,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const pillarOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.62, pillarHeight, 14, 1, true),
      pillarOuterMat
    );
    pillarOuter.position.set(endPos.x, groundHit.y + pillarHeight * 0.5, endPos.z);

    const pillarCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.24, pillarHeight, 10),
      pillarCoreMat
    );
    pillarCore.position.copy(pillarOuter.position);

    // Jagged vertical thunderbolt running through the pillar
    const vertBolt = this._buildLightningSegments(
      skyTop,
      groundHit,
      9,
      0.58,
      0.065,
      0.19,
      0xffffff,
      0xc084fc
    );

    // Electric ground shock ring
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const shockRing = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.68, 32), ringMat);
    shockRing.rotation.x = -Math.PI / 2;
    shockRing.position.set(endPos.x, FLOOR_Y + 0.04, endPos.z);

    group.add(pillarOuter, pillarCore, vertBolt.boltGroup, shockRing);

    this._triggerCameraShake(0.26);
    this._spawnImpactBurst(endPos.x, endPos.y, endPos.z, [0xa855f7, 0xf0abfc, 0x22d3ee, 0xffffff]);

    this._registerEffect(group, 0.46, (dt, progress) => {
      const flicker = 0.75 + Math.abs(Math.sin(progress * Math.PI * 16)) * 0.35;
      const fade = progress > 0.45 ? Math.max(0, 1 - (progress - 0.45) / 0.55) : 1;

      horiz.coreMat.opacity = 0.98 * fade * flicker;
      horiz.glowMat.opacity = 0.72 * fade * flicker;
      vertBolt.coreMat.opacity = 0.98 * fade * flicker;
      vertBolt.glowMat.opacity = 0.72 * fade * flicker;

      const pillarWidth = (0.85 + Math.sin(progress * Math.PI * 8) * 0.2) * fade;
      pillarOuter.scale.set(Math.max(0.05, pillarWidth), 1, Math.max(0.05, pillarWidth));
      pillarCore.scale.set(Math.max(0.05, fade), 1, Math.max(0.05, fade));
      pillarOuterMat.opacity = 0.72 * fade;
      pillarCoreMat.opacity = 0.96 * fade;

      const ringScale = 0.6 + easeOutCubic(progress) * 2.8;
      shockRing.scale.setScalar(ringScale);
      ringMat.opacity = 0.92 * (1 - progress);
    });
  }

  /**
   * Buttercup Signature Skill (monk):
   * Spinning Green Tornado Cones whipping around the super-punch impact!
   */
  _spawnGreenTornado(x, y, z, duration = 0.48) {
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const outerMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.74,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0x86efac,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    // Inverted spinning tornado cones (wide top, pointed base)
    const outerCone = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.35, 16, 1, true), outerMat);
    outerCone.rotation.x = Math.PI;
    outerCone.position.y = 1.15;

    const innerCone = new THREE.Mesh(new THREE.ConeGeometry(0.56, 2.1, 14, 1, true), innerMat);
    innerCone.rotation.x = Math.PI;
    innerCone.position.y = 1.05;

    group.add(outerCone, innerCone);

    // Swirling emerald wind rings stacked along the funnel
    const rings = [];
    for (let i = 0; i < 4; i++) {
      const rMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x4ade80 : 0xdcfce7,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const r = 0.34 + i * 0.22;
      const torus = new THREE.Mesh(new THREE.TorusGeometry(r, 0.048, 8, 22), rMat);
      torus.rotation.x = Math.PI / 2 + (i % 2 === 0 ? 0.16 : -0.16);
      torus.position.y = 0.35 + i * 0.52;
      group.add(torus);
      rings.push({ mesh: torus, mat: rMat, speed: (i % 2 === 0 ? 1 : -1) * (10 + i * 2) });
    }

    this._registerEffect(group, duration, (dt, progress) => {
      const grow = Math.min(1, progress / 0.22);
      const fade = progress > 0.6 ? Math.max(0, 1 - (progress - 0.6) / 0.4) : 1;
      group.rotation.y += dt * 15;
      group.scale.set(0.6 + grow * 0.65, 0.5 + grow * 0.65, 0.6 + grow * 0.65);

      outerMat.opacity = 0.74 * fade;
      innerMat.opacity = 0.85 * fade;
      rings.forEach((r) => {
        r.mesh.rotation.z += dt * r.speed;
        r.mat.opacity = 0.88 * fade;
      });
    });
  }

  /**
   * Buttercup Variant 0 Signature Skill (monk):
   * Surging Emerald Energy Wave + Twin Crescent Slash Arc flying across the arena
   * and erupting into a spinning green tornado burst on impact!
   */
  _spawnButtercupEmeraldWave(startPos, endPos, facingDir) {
    const group = new THREE.Group();
    group.position.copy(startPos);

    const outerMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xdcfce7,
      transparent: true,
      opacity: 0.96,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const edgeMat = new THREE.MeshBasicMaterial({
      color: 0x86efac,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const outerCrescent = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 1.08, 24, 1, -Math.PI * 0.44, Math.PI * 0.88),
      outerMat
    );
    const coreCrescent = new THREE.Mesh(
      new THREE.RingGeometry(0.66, 0.9, 24, 1, -Math.PI * 0.4, Math.PI * 0.8),
      coreMat
    );
    const leadingTorus = new THREE.Mesh(
      new THREE.TorusGeometry(0.84, 0.06, 8, 22, Math.PI * 0.86),
      edgeMat
    );
    leadingTorus.rotation.z = -Math.PI * 0.43;

    group.add(outerCrescent, coreCrescent, leadingTorus);
    group.rotation.y = facingDir > 0 ? 0.12 : Math.PI - 0.12;

    let trailAccum = 0;
    let exploded = false;
    const duration = 0.36;

    this._registerEffect(group, duration, (dt, progress) => {
      const e = easeOutQuad(progress);
      group.position.lerpVectors(startPos, endPos, e);
      const scale = 0.72 + e * 0.72;
      group.scale.set(scale, scale * 1.12, scale);
      group.rotation.z = Math.sin(progress * Math.PI * 3) * 0.12;

      const fade = progress > 0.75 ? Math.max(0, 1 - (progress - 0.75) / 0.25) : 1;
      outerMat.opacity = 0.92 * fade;
      coreMat.opacity = 0.96 * fade;
      edgeMat.opacity = 0.88 * fade;

      trailAccum += dt;
      if (trailAccum >= 0.028 && progress < 0.9) {
        trailAccum = 0;
        this._spawnTrailParticle(group.position, 0x22c55e, 0.095);
        this._spawnTrailParticle(group.position, 0xdcfce7, 0.065);
      }

      if (!exploded && progress >= 0.88) {
        exploded = true;
        this._triggerCameraShake(0.24);
        this._spawnGreenTornado(endPos.x, FLOOR_Y + 0.06, endPos.z, 0.46);
        this._spawnSlashArc(endPos.x - facingDir * 0.25, endPos.y, endPos.z + 0.14, facingDir, 'monk');
        this._spawnImpactBurst(endPos.x, endPos.y, endPos.z + 0.06, [0x22c55e, 0x86efac, 0xfef08a, 0xffffff]);
      }
    });
  }

  /**
   * Massive colored ground shockwave ring + rising vertical energy blast for Variant 2 Aerial Meteor Dive-Slam.
   */
  _spawnMeteorShockwave(x, z, primaryColor, coreColor = 0xffffff) {
    const group = new THREE.Group();
    group.position.set(x, FLOOR_Y + 0.04, z);

    const outerMat = new THREE.MeshBasicMaterial({
      color: primaryColor,
      transparent: true,
      opacity: 0.94,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const innerMat = new THREE.MeshBasicMaterial({
      color: coreColor,
      transparent: true,
      opacity: 0.96,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const domeMat = new THREE.MeshBasicMaterial({
      color: primaryColor,
      transparent: true,
      opacity: 0.56,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const outerRing = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.82, 40), outerMat);
    outerRing.rotation.x = -Math.PI / 2;
    const innerRing = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.42, 36), innerMat);
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = 0.01;
    const blastDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.62, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      domeMat
    );

    group.add(outerRing, innerRing, blastDome);

    this._registerEffect(group, 0.58, (dt, progress) => {
      const e = easeOutCubic(progress);
      outerRing.scale.setScalar(0.5 + e * 4.4);
      innerRing.scale.setScalar(0.45 + e * 3.1);
      blastDome.scale.set(0.6 + e * 2.4, 0.7 + e * 1.6, 0.6 + e * 2.4);
      const fade = 1 - progress;
      outerMat.opacity = 0.94 * fade;
      innerMat.opacity = 0.96 * fade;
      domeMat.opacity = 0.56 * fade;
    });

    this._spawnDustPuff(x, FLOOR_Y + 0.1, z, 10, coreColor);
  }

  /**
   * Punchy comic-book starburst flash on playHit.
   */
  _spawnComicHitStarburst(x, y, z) {
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const outerMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.98,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const outerStar = new THREE.Mesh(this._createStarGeometry(0.68, 0.24, 7), outerMat);
    const innerStar = new THREE.Mesh(this._createStarGeometry(0.42, 0.16, 7), innerMat);
    innerStar.position.z = 0.02;
    innerStar.rotation.z = Math.PI / 7;
    group.add(outerStar, innerStar);

    this._registerEffect(group, 0.28, (dt, progress) => {
      const pop = easeOutBack(Math.min(1, progress * 2.2));
      group.scale.setScalar(0.35 + pop * 0.95);
      outerStar.rotation.z += dt * 4.5;
      innerStar.rotation.z -= dt * 5.5;
      const fade = 1 - progress;
      outerMat.opacity = 0.95 * fade;
      innerMat.opacity = 0.98 * fade;
    });
  }

  /**
   * Spawns a twinkling golden wink star burst near the character's winking eye before casting a skill.
   */
  _spawnWinkStar(x, y, z, accentColor = 0xfacc15) {
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const goldMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const accentMat = new THREE.MeshBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const star4 = new THREE.Mesh(this._createStarGeometry(0.32, 0.08, 4), goldMat);
    const halo = new THREE.Mesh(new THREE.CircleGeometry(0.36, 16), accentMat);
    halo.position.z = -0.02;
    group.add(halo, star4);

    this._registerEffect(group, 0.34, (dt, progress) => {
      const pop = Math.sin(progress * Math.PI);
      group.scale.setScalar(0.3 + pop * 1.15);
      star4.rotation.z += dt * 7.5;
      goldMat.opacity = 1 - progress * 0.85;
      accentMat.opacity = 0.85 * (1 - progress);
    });
  }

  /**
   * Spawns a dramatic "Chết sao sao" fountain explosion of 3D colorful cartoon stars on K.O.!
   */
  _spawnKOStarExplosion(x, y, z, count = 20) {
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const starGeoLarge = this._createStarGeometry(0.24, 0.1, 5);
    const starGeoSmall = this._createStarGeometry(0.16, 0.068, 5);
    const palette = [0xfacc15, 0xfef08a, 0xff5da2, 0x38bdf8, 0xc084fc, 0x4ade80];
    const stars = [];

    for (let i = 0; i < count; i++) {
      const col = palette[i % palette.length];
      const mat = new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: 1,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(i % 2 === 0 ? starGeoLarge : starGeoSmall, mat);

      const haloMat = new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const halo = new THREE.Mesh(new THREE.CircleGeometry(0.24, 10), haloMat);
      halo.position.z = -0.01;
      mesh.add(halo);

      const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const speed = 1.6 + Math.random() * 2.5;
      stars.push({
        mesh,
        mat,
        haloMat,
        vx: Math.cos(angle) * speed,
        vy: 2.3 + Math.random() * 2.6,
        vz: (Math.random() - 0.5) * 1.8,
        spin: (Math.random() - 0.5) * 12,
        baseScale: 0.75 + Math.random() * 0.55,
      });
      group.add(mesh);
    }

    const floorLocalY = FLOOR_Y + 0.14 - y;
    this._registerEffect(group, 1.35, (dt, progress) => {
      const fade = progress > 0.65 ? 1 - (progress - 0.65) / 0.35 : 1;
      stars.forEach((s) => {
        s.vy -= 7.8 * dt;
        s.mesh.position.x += s.vx * dt;
        s.mesh.position.y += s.vy * dt;
        s.mesh.position.z += s.vz * dt;
        if (s.mesh.position.y < floorLocalY) {
          s.mesh.position.y = floorLocalY;
          s.vy = Math.abs(s.vy) * 0.48;
          s.vx *= 0.82;
        }
        s.mesh.rotation.z += s.spin * dt;
        const twinkle = s.baseScale * (0.85 + Math.sin(progress * 22 + s.spin) * 0.2);
        s.mesh.scale.setScalar(Math.max(0.05, twinkle * fade));
        s.mat.opacity = fade;
        s.haloMat.opacity = 0.45 * fade;
      });
    });
  }

  /**
   * Attaches a radiant 6-star 3D Dizzy Crown + glowing golden orbit ring above the KO'd hero's head ("chết sao sao").
   */
  _attachKODizzyStars(fighter) {
    this._clearKODizzyStars(fighter);

    const dizzyGroup = new THREE.Group();
    dizzyGroup.name = `ko-dizzy-stars-${fighter.side}`;

    // Glowing golden dizzy orbit track ring
    const orbitRingMat = new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.022, 8, 40), orbitRingMat);
    orbitRing.rotation.x = Math.PI / 2 - 0.28;
    dizzyGroup.add(orbitRing);

    const starGeoBig = this._createStarGeometry(0.22, 0.095, 5);
    const starGeoMed = this._createStarGeometry(0.15, 0.064, 5);
    const starColors = [0xfacc15, 0xff5da2, 0xfef08a, 0x38bdf8, 0xfacc15, 0xc084fc];
    const stars = [];

    for (let i = 0; i < 6; i++) {
      const col = starColors[i % starColors.length];
      const starMat = new THREE.MeshBasicMaterial({
        color: col,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.99,
      });
      const starMesh = new THREE.Mesh(i % 2 === 0 ? starGeoBig : starGeoMed, starMat);
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0.58,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const halo = new THREE.Mesh(new THREE.CircleGeometry(0.26, 14), haloMat);
      halo.position.z = -0.01;
      starMesh.add(halo);
      dizzyGroup.add(starMesh);
      stars.push({ mesh: starMesh, phase: (i / 6) * Math.PI * 2, isBig: i % 2 === 0 });
    }

    dizzyGroup.userData.stars = stars;
    dizzyGroup.userData.orbitRing = orbitRing;
    this.scene.add(dizzyGroup);
    fighter.koDizzyGroup = dizzyGroup;
  }

  _clearKODizzyStars(fighter) {
    if (!fighter?.koDizzyGroup) return;
    this.scene.remove(fighter.koDizzyGroup);
    this._disposeObject(fighter.koDizzyGroup);
    fighter.koDizzyGroup = null;
  }

  // =========================================================================
  // CHARACTER STATE UPDATES
  // =========================================================================

  _restoreFlashMaterials(fighter) {
    const flashMaterials = fighter.flashMaterials;
    if (!flashMaterials || flashMaterials.length === 0) return;
    flashMaterials.forEach((mat) => {
      if (mat.emissive && mat.userData.origEmissive) {
        mat.emissive.copy(mat.userData.origEmissive);
        mat.emissiveIntensity = mat.userData.origEmissiveIntensity ?? 0;
      }
    });
  }

  _applyHitFlash(fighter, intensity) {
    const flashMaterials = fighter.flashMaterials;
    if (!flashMaterials || flashMaterials.length === 0) return;
    const flashColor = intensity > 0.55 ? new THREE.Color(0xffffff) : new THREE.Color(0xef4444);
    flashMaterials.forEach((mat) => {
      if (!mat.emissive) return;
      const orig = mat.userData.origEmissive || new THREE.Color(0x000000);
      const origInt = mat.userData.origEmissiveIntensity ?? 0;
      mat.emissive.copy(orig).lerp(flashColor, intensity);
      mat.emissiveIntensity = origInt + intensity * 1.0;
    });
  }

  _updateSecondaryMotion(f, t, dt, motionBoost = 1) {
    if (!f.rig) return;
    const { floatingOrb, capeOrRibbons, glowAccents } = f.rig;

    // Spin & gently bob/pulse Bliss's floating violet energy aura
    if (floatingOrb) {
      floatingOrb.rotation.y += dt * (2.2 * motionBoost);
      floatingOrb.rotation.x = Math.sin(t * 2.1) * 0.18;
      floatingOrb.position.y = 0.72 + Math.sin(t * 3.4) * 0.05;
      const orbPulse = 1 + Math.sin(t * 4.2) * 0.06;
      floatingOrb.scale.setScalar(orbPulse);
    }

    // Gentle sway on pigtails, ribbons, bows & flowing hair
    if (capeOrRibbons && capeOrRibbons.length > 0) {
      capeOrRibbons.forEach((item) => {
        const wave = Math.sin(t * (3.2 * motionBoost) + item.phase);
        const flutter = Math.cos(t * (2.3 * motionBoost) + item.phase * 1.3);
        item.object.rotation.x = item.baseRotX + wave * item.amp * motionBoost;
        item.object.rotation.z = item.baseRotZ + flutter * (item.amp * 0.55) * motionBoost;
      });
    }

    // Gentle glow pulse on energy hand sparks & aura rings (when not hit-flashing)
    if (glowAccents && glowAccents.length > 0 && f.hitTimer <= 0) {
      glowAccents.forEach((g) => {
        const intensity = g.baseIntensity + Math.sin(t * g.speed) * g.pulseAmp;
        g.material.emissiveIntensity = intensity;
        g.material.userData.origEmissiveIntensity = intensity;
      });
    }

    // Gentle idle & battle animation for 3D character-tailored skin auras (skinGroup)
    const skinData = f.rig.skinGroup?.userData;
    if (skinData) {
      if (skinData.skinId === 'hanfu') {
        if (skinData.ribbonRing) {
          skinData.ribbonRing.rotation.z += dt * (0.65 * motionBoost);
          skinData.ribbonRing.rotation.y = Math.sin(t * 1.8) * 0.2;
        }
        if (skinData.orbitPetals) {
          const orbitSpeed = 1.25 * motionBoost;
          skinData.orbitPetals.forEach((petal) => {
            const ang = t * orbitSpeed + petal.phase;
            petal.group.position.set(
              Math.cos(ang) * petal.rx,
              Math.sin(ang) * petal.ry,
              petal.zOffset + Math.sin(ang * 2) * 0.05
            );
            petal.mesh.rotation.z = ang + Math.sin(t * 2.4 + petal.phase) * 0.35;
          });
        }
      } else if (skinData.skinId === 'starlight') {
        if (skinData.starlightHalo) {
          skinData.starlightHalo.rotation.z += dt * (0.55 * motionBoost);
          const haloPulse = 1 + Math.sin(t * 2.8) * 0.035;
          skinData.starlightHalo.scale.setScalar(haloPulse);
        }
        if (skinData.orbitStars) {
          const orbitSpeed = 1.75 * motionBoost;
          skinData.orbitStars.forEach((star) => {
            const ang = t * orbitSpeed + star.phase;
            star.group.position.set(
              Math.cos(ang) * star.rx,
              Math.sin(ang) * star.ry,
              star.zOffset + Math.cos(ang * 2) * 0.05
            );
            star.starMesh.rotation.z += dt * 3.2;
            const twinkle = 0.82 + Math.sin(t * 5.2 + star.phase) * 0.26;
            star.group.scale.setScalar(twinkle);
          });
        }
      } else if (skinData.skinId === 'champion') {
        if (skinData.outerDragonRing) {
          skinData.outerDragonRing.rotation.z += dt * (0.85 * motionBoost);
          const outerPulse = 1 + Math.sin(t * 3.0) * 0.04;
          skinData.outerDragonRing.scale.setScalar(outerPulse);
        }
        if (skinData.innerDragonRing) {
          skinData.innerDragonRing.rotation.z -= dt * (1.15 * motionBoost);
        }
        if (skinData.risingMotes) {
          skinData.risingMotes.forEach((mote) => {
            const cycle = ((t * mote.speed + mote.phase) % 1.8) / 1.8;
            mote.mesh.position.set(
              mote.baseX + Math.sin(t * 2.6 + mote.phase) * 0.12,
              -0.85 + cycle * 1.95,
              -0.15
            );
            mote.mesh.rotation.y += dt * 3.4;
            const fade = Math.sin(cycle * Math.PI);
            mote.mesh.scale.setScalar(0.5 + fade * 0.85);
            if (mote.mesh.material) {
              mote.mesh.material.opacity = fade * 0.88;
            }
          });
        }
      }
    }
  }

  _updateFighter(f, dt) {
    if (f.mixer) {
      f.mixer.update(dt);
    }

    const motionGroup = f.motionGroup;
    const shadowDisc = f.shadowDisc;
    const baseY = f.baseY;
    const rig = f.rig;
    const spritePivot = rig?.spritePivot || null;
    const auraRing = rig?.auraRing || null;
    const t = this._elapsed + f.idlePhase;

    // 1. Smooth reset transition (for rematch)
    if (f.resetting) {
      f.resetTimer += dt;
      const p = Math.min(1, f.resetTimer / f.resetDuration);
      const e = easeOutCubic(p);
      f.group.position.lerpVectors(f.resetStartPos, f.homePos, e);
      motionGroup.rotation.x = THREE.MathUtils.lerp(f.resetStartBodyRotX, 0, e);
      motionGroup.rotation.z = THREE.MathUtils.lerp(motionGroup.rotation.z, 0, e);
      motionGroup.position.y = THREE.MathUtils.lerp(f.resetStartBodyY, baseY, e);
      if (spritePivot) {
        spritePivot.rotation.z = THREE.MathUtils.lerp(f.resetStartPivotRotZ, 0, e);
        spritePivot.scale.set(
          THREE.MathUtils.lerp(f.resetStartPivotScaleX, 1, e),
          THREE.MathUtils.lerp(f.resetStartPivotScaleY, 1, e),
          1
        );
      }
      if (auraRing) auraRing.scale.setScalar(1);
      if (rig?.actionFXGroup) rig.actionFXGroup.visible = false;
      if (shadowDisc) shadowDisc.scale.setScalar(1);
      this._updateSecondaryMotion(f, t, dt, 1);
      if (p >= 1) {
        f.resetting = false;
      }
      return;
    }

    // 2. KO dramatic backward tumble onto floor, white shockwave & 3 orbiting golden dizzy stars
    if (f.isKO) {
      f.koTimer = Math.min(f.koDuration, f.koTimer + dt);
      f.koDizzyElapsed += dt;
      const p = f.koTimer / f.koDuration;
      const fallP = Math.min(1, p / 0.72);
      const hasKOClip = Boolean(f.isGLB && f.actions?.ko);

      if (spritePivot) {
        // Keep flat sprite plane strictly facing camera; tumble backward in screen space
        motionGroup.rotation.x = 0;
        motionGroup.rotation.z = 0;
        const tumbleEase = easeOutCubic(fallP);
        // 450 deg backward tumble (2.5 * PI) lands hero cleanly lying flat on their back (+90 / -90 deg)
        spritePivot.rotation.z = f.facingDir * (Math.PI * 2.5) * tumbleEase;
        // Parabolic drop down onto floor
        const dropY = THREE.MathUtils.lerp(baseY, -0.32, easeOutQuad(fallP));
        const arcLift = Math.sin(fallP * Math.PI) * 0.48;
        motionGroup.position.y = dropY + arcLift;

        // Elastic floor-impact bounce squash right after landing
        if (p >= 0.68 && p < 0.96) {
          const bp = (p - 0.68) / 0.28;
          const squash = Math.sin(bp * Math.PI) * 0.18;
          spritePivot.scale.set(1 - squash * 0.8, 1 + squash, 1);
        } else {
          spritePivot.scale.set(1, 1, 1);
        }
      } else if (!hasKOClip) {
        const fallEase = easeOutBack(Math.min(1, p * 1.12));
        motionGroup.rotation.x = (-Math.PI / 2) * Math.min(1, fallEase);
        motionGroup.rotation.z = 0;
        motionGroup.position.y = baseY + 0.24 * Math.min(1, p * 1.2);
      } else {
        motionGroup.rotation.x = THREE.MathUtils.lerp(motionGroup.rotation.x, 0, dt * 8);
        motionGroup.rotation.z = THREE.MathUtils.lerp(motionGroup.rotation.z, 0, dt * 8);
        motionGroup.position.y = THREE.MathUtils.lerp(motionGroup.position.y, baseY, dt * 8);
      }

      f.group.position.x = THREE.MathUtils.lerp(
        f.group.position.x,
        f.homePos.x - f.facingDir * 0.56,
        dt * 6
      );

      if (auraRing) {
        auraRing.scale.setScalar(Math.max(0.01, 1 - fallP));
      }
      if (rig?.actionFXGroup) {
        rig.actionFXGroup.visible = false;
      }

      if (rig) {
        rig.leftArm.rotation.x = -0.48 * p;
        rig.rightArm.rotation.x = -0.48 * p;
        rig.leftLeg.rotation.x = 0.16 * p;
        rig.rightLeg.rotation.x = -0.16 * p;
      }

      if (p >= 0.68 && !f.koShockwaveFired) {
        f.koShockwaveFired = true;
        this._triggerCameraShake(0.32);
        this._spawnKOShockwave(f.group.position.x - f.facingDir * 0.35, f.group.position.z);
        this._spawnKOStarExplosion(
          f.group.position.x - f.facingDir * 0.45,
          FLOOR_Y + 0.55,
          f.group.position.z + 0.18,
          18
        );
        this._attachKODizzyStars(f);
      }

      // Orbit 6 radiant dizzy stars + glowing crown above the KO'd hero's head
      if (f.koDizzyGroup && f.koDizzyGroup.userData.stars) {
        const headX = f.group.position.x - f.facingDir * 0.65;
        const headY = FLOOR_Y + 1.24 + Math.sin(f.koDizzyElapsed * 3.2) * 0.05;
        const headZ = f.group.position.z + 0.22;
        f.koDizzyGroup.position.set(headX, headY, headZ);

        const spinT = f.koDizzyElapsed * 4.4;
        if (f.koDizzyGroup.userData.orbitRing) {
          f.koDizzyGroup.userData.orbitRing.rotation.z = spinT * 0.5;
        }
        f.koDizzyGroup.userData.stars.forEach((star) => {
          const ang = spinT + star.phase;
          const rx = 0.68;
          const ry = 0.22;
          const rz = 0.32;
          star.mesh.position.set(
            Math.cos(ang) * rx,
            Math.sin(ang) * ry + Math.sin(spinT * 2.4 + star.phase) * 0.06,
            Math.sin(ang) * rz
          );
          star.mesh.rotation.z = spinT * 2.1 + star.phase;
          const baseS = star.isBig ? 1.08 : 0.86;
          const depthScale = baseS * (0.85 + Math.sin(ang) * 0.24);
          star.mesh.scale.setScalar(depthScale);
        });
      }
      return;
    }

    // Natural Eye Blinking, Hit Blink & Pre-Skill Signature Wink
    if (rig?.setExpression) {
      if (f.attackAnim) {
        const ap = f.attackAnim.timer / Math.max(0.01, f.attackAnim.duration);
        if (ap < 0.3) {
          rig.setExpression('wink');
          if (!f.attackAnim.winkSparkleFired) {
            f.attackAnim.winkSparkleFired = true;
            this._spawnWinkStar(
              f.group.position.x + f.facingDir * 0.38,
              FLOOR_Y + baseY + 1.48,
              f.group.position.z + 0.28,
              f.auraColor
            );
          }
        } else {
          rig.setExpression('open');
        }
      } else if (f.hitTimer > f.hitDuration * 0.35) {
        rig.setExpression('blink');
      } else {
        if (f.blinkActiveTimer > 0) {
          f.blinkActiveTimer -= dt;
          rig.setExpression('blink');
          if (f.blinkActiveTimer <= 0) {
            rig.setExpression('open');
            if (f.doubleBlinkPending) {
              f.doubleBlinkPending = false;
              f.blinkCooldown = 0.11;
            } else {
              f.blinkCooldown = 2.1 + Math.random() * 2.2;
            }
          }
        } else {
          rig.setExpression('open');
          f.blinkCooldown -= dt;
          if (f.blinkCooldown <= 0) {
            f.blinkActiveTimer = 0.14;
            f.doubleBlinkPending = Math.random() < 0.28;
          }
        }
      }
    }

    // 3. Lively Cartoon Idle: figure-8 hover, elastic squash-and-stretch, shadow-boxing hands & banking tilt
    let bobY = f.isGLB ? (Math.sin(t * 3.0) * 0.5 + 0.5) * 0.07 : Math.sin(t * 3.1) * 0.17;
    const hoverX = f.isGLB ? 0 : Math.sin(t * 1.55) * 0.12;
    let bodyTiltX = Math.sin(t * 1.8) * 0.04;
    let bodyTiltZ = 0;
    let pivotScaleY = 1 + Math.sin(t * 4.4) * 0.06;
    let pivotScaleX = 1 - Math.sin(t * 4.4) * 0.045;
    let pivotTiltZ = -Math.cos(t * 1.55) * 0.11;
    let auraScale = 1 + Math.sin(t * 3.5) * 0.08;

    // Animate lively floating power hands (shadow-boxing rhythm in idle, rapid 1-2 punch jab in attack!)
    if (rig?.powerHands?.userData) {
      const { leftPowerHand, rightPowerHand, desiredFacing } = rig.powerHands.userData;
      if (f.attackAnim) {
        const flurry = Math.sin(this._elapsed * 28);
        leftPowerHand.position.set(
          desiredFacing * (0.45 + Math.max(0, flurry) * 0.65),
          -0.08 + Math.cos(this._elapsed * 24) * 0.18,
          0.22
        );
        rightPowerHand.position.set(
          desiredFacing * (0.55 + Math.max(0, -flurry) * 0.78),
          0.02 + Math.sin(this._elapsed * 24) * 0.18,
          0.26
        );
        leftPowerHand.scale.setScalar(1.25 + Math.max(0, flurry) * 0.45);
        rightPowerHand.scale.setScalar(1.25 + Math.max(0, -flurry) * 0.45);
      } else {
        // Energetic martial-arts guard bounce
        leftPowerHand.position.set(
          -desiredFacing * 0.42 + Math.sin(t * 5.2) * 0.12,
          -0.16 + Math.cos(t * 5.2) * 0.12,
          0.16
        );
        rightPowerHand.position.set(
          desiredFacing * 0.56 + Math.cos(t * 5.2) * 0.15,
          -0.04 + Math.sin(t * 5.2) * 0.14,
          0.22
        );
        leftPowerHand.scale.setScalar(0.75 + Math.sin(t * 4) * 0.12);
        rightPowerHand.scale.setScalar(0.85 + Math.cos(t * 4) * 0.12);
      }
    }

    let headRotY = Math.sin(t * 1.35) * 0.055;
    let headRotX = Math.sin(t * 3.0 - 0.5) * 0.038;
    let leftArmX = Math.sin(t * 2.5) * 0.09;
    let rightArmX = -0.12 + Math.sin(t * 2.5 + 0.85) * 0.11;
    let leftLegX = 0;
    let rightLegX = 0;
    let posX = f.homePos.x + hoverX;
    let posZ = f.homePos.z;
    let motionBoost = 1;

    // Celebratory Victory Bounce for the winning hero
    if (f.isVictory && !f.attackAnim) {
      f.victoryTimer += dt;
      bobY = Math.abs(Math.sin(f.victoryTimer * 6.5)) * 0.42 + 0.08;
      pivotTiltZ = Math.sin(f.victoryTimer * 6.5) * 0.16;
      pivotScaleY = 1 + Math.sin(f.victoryTimer * 13) * 0.08;
      pivotScaleX = 1 - Math.sin(f.victoryTimer * 13) * 0.06;
      auraScale = 1.32 + Math.sin(f.victoryTimer * 8) * 0.14;
      rig?.setExpression?.(Math.floor(f.victoryTimer * 2.2) % 2 === 0 ? 'wink' : 'open');
    } else if (f.comboActive && !f.attackAnim) {
      // Radiant Combo 3x+ Aura
      auraScale = 1.28 + Math.sin(t * 7.5) * 0.14;
      f.ambientSparkleTimer -= dt * 1.4;
    }

    // Gentle ambient colored Powerpuff sparkles drifting off behind each hero
    if (!f.attackAnim && f.hitTimer <= 0) {
      f.ambientSparkleTimer -= dt;
      if (f.ambientSparkleTimer <= 0) {
        f.ambientSparkleTimer = 0.24 + Math.random() * 0.14;
        this._spawnAmbientSparkle(
          posX,
          FLOOR_Y + baseY + bobY + 1.05,
          posZ,
          f.facingDir,
          f.auraColor
        );
      }
    }

    // 4. Multi-Action Variety: 3 Distinct Cartoon Moves per Hero (Variant 0, 1, 2)
    let actionFXActive = false;
    if (f.attackAnim) {
      const anim = f.attackAnim;
      anim.timer += dt;
      const p = Math.min(1, anim.timer / anim.duration);
      const cls = anim.classType;
      const variant = anim.variant ?? 0;
      const vfx = CLASS_VFX_COLORS[cls] || CLASS_VFX_COLORS.swordsman;
      motionBoost = 2.4;

      if (variant === 0) {
        // =====================================================================
        // VARIANT 0 — Signature Power Beam / Wave (Bespoke per Powerpuff Hero)
        // =====================================================================
        actionFXActive = p >= 0.08 && p <= 0.78;

        if (cls === 'swordsman') {
          // BLOSSOM — Pink-Ice Breath Beam + Ice Crystal Shards
          if (p < 0.28) {
            const wp = easeOutCubic(p / 0.28);
            posX = f.homePos.x - f.facingDir * 0.3 * wp;
            bobY = 0.22 * wp;
            pivotScaleX = 1 + 0.15 * wp;
            pivotScaleY = 1 - 0.15 * wp;
            pivotTiltZ = f.facingDir * 0.24 * wp;
            auraScale = 1 + 0.34 * wp;
            bodyTiltX = -0.18 * wp;

            if (!anim.windupFired) {
              anim.windupFired = true;
              this._spawnChargeRing(
                f.homePos.x,
                FLOOR_Y + baseY + 1.18,
                f.homePos.z,
                0xff5da2,
                0x38bdf8,
                0.28
              );
            }
          } else if (p < 0.72) {
            const sp = (p - 0.28) / 0.44;
            const lunge = easeOutCubic(Math.min(1, sp * 2.4));
            posX = THREE.MathUtils.lerp(
              f.homePos.x - f.facingDir * 0.3,
              f.homePos.x + f.facingDir * 0.65,
              lunge
            );
            bobY = 0.26 + Math.sin(sp * Math.PI * 6) * 0.035;
            pivotScaleX = 1.2 - Math.sin(sp * Math.PI * 5) * 0.04;
            pivotScaleY = 0.88 + Math.sin(sp * Math.PI * 5) * 0.04;
            pivotTiltZ = -f.facingDir * 0.22;
            auraScale = 1.4;
            bodyTiltX = 0.24;

            if (!anim.skillFired) {
              anim.skillFired = true;
              const beamStart = new THREE.Vector3(
                f.homePos.x + f.facingDir * 0.92,
                FLOOR_Y + 1.38,
                f.homePos.z + 0.06
              );
              const beamEnd = new THREE.Vector3(anim.targetPos.x, FLOOR_Y + 1.32, anim.targetPos.z + 0.06);
              this._spawnBlossomIceBeam(beamStart, beamEnd, f.facingDir);
              this._spawnFlightStreak(
                new THREE.Vector3(f.homePos.x - f.facingDir * 0.7, FLOOR_Y + 1.32, f.homePos.z - 0.08),
                new THREE.Vector3(f.homePos.x + f.facingDir * 0.55, FLOOR_Y + 1.36, f.homePos.z - 0.08),
                0xff5da2,
                0.42
              );
              this._spawnDustPuff(f.homePos.x, FLOOR_Y + 0.08, f.homePos.z, 6, 0xffe4f0);
            }
          } else {
            const rp = easeInOutCubic((p - 0.72) / 0.28);
            posX = THREE.MathUtils.lerp(f.homePos.x + f.facingDir * 0.65, f.homePos.x, rp);
            bobY = 0.26 * (1 - rp) + Math.sin(rp * Math.PI) * 0.34;
            pivotScaleX = THREE.MathUtils.lerp(1.2, 1, rp);
            pivotScaleY = THREE.MathUtils.lerp(0.88, 1, rp);
            pivotTiltZ = THREE.MathUtils.lerp(-f.facingDir * 0.22, 0, rp);
            auraScale = THREE.MathUtils.lerp(1.4, 1, rp);
            bodyTiltX = THREE.MathUtils.lerp(0.24, 0, rp);
          }
        } else if (cls === 'archer') {
          // BUBBLES — 3x Staggered Expanding Sky-Blue Sonic Boom Rings
          if (p < 0.26) {
            const wp = easeOutBack(Math.min(1, p / 0.26));
            posX = f.homePos.x - f.facingDir * 0.16 * Math.min(1, p / 0.26);
            bobY = 0.4 * Math.min(1, p / 0.26);
            const puff = 1 + 0.18 * Math.min(1.15, wp);
            pivotScaleX = puff;
            pivotScaleY = puff;
            pivotTiltZ = f.facingDir * 0.16 * Math.min(1, p / 0.26);
            auraScale = 1 + 0.42 * Math.min(1, p / 0.26);
            bodyTiltX = -0.16 * Math.min(1, p / 0.26);

            if (!anim.windupFired) {
              anim.windupFired = true;
              this._spawnChargeRing(
                f.homePos.x,
                FLOOR_Y + baseY + 1.32,
                f.homePos.z,
                0x38bdf8,
                0xe0f2fe,
                0.26
              );
            }
          } else if (p < 0.74) {
            const sp = (p - 0.26) / 0.48;
            const pulseRecoil = Math.sin(sp * Math.PI * 3);
            posX = f.homePos.x + f.facingDir * (0.24 - Math.max(0, pulseRecoil) * 0.14);
            bobY = 0.36 - sp * 0.1;
            pivotScaleX = 1.18 + Math.abs(pulseRecoil) * 0.08;
            pivotScaleY = 0.88 - Math.abs(pulseRecoil) * 0.05;
            pivotTiltZ = -f.facingDir * (0.28 + Math.abs(pulseRecoil) * 0.06);
            auraScale = 1.35 + Math.abs(pulseRecoil) * 0.18;
            bodyTiltX = 0.22;

            const thresholds = [0.0, 0.28, 0.56];
            while (anim.sonicRingCount < 3 && sp >= thresholds[anim.sonicRingCount]) {
              const idx = anim.sonicRingCount++;
              const startPos = new THREE.Vector3(
                f.homePos.x + f.facingDir * 0.72,
                FLOOR_Y + 1.44 + (idx - 1) * 0.06,
                f.homePos.z + 0.06
              );
              const endPos = new THREE.Vector3(anim.targetPos.x, FLOOR_Y + 1.32, anim.targetPos.z + 0.06);
              this._spawnSonicBoomRing(startPos, endPos, idx);
              if (idx === 0) {
                this._spawnDustPuff(f.homePos.x, FLOOR_Y + 0.08, f.homePos.z, 5, 0xe0f2fe);
              }
            }
          } else {
            const rp = easeOutCubic((p - 0.74) / 0.26);
            posX = THREE.MathUtils.lerp(f.homePos.x + f.facingDir * 0.24, f.homePos.x, rp);
            bobY = 0.26 * (1 - rp) + Math.sin(rp * Math.PI) * 0.16;
            pivotScaleX = THREE.MathUtils.lerp(1.18, 1, rp);
            pivotScaleY = THREE.MathUtils.lerp(0.88, 1, rp);
            pivotTiltZ = THREE.MathUtils.lerp(-f.facingDir * 0.28, 0, rp);
            auraScale = THREE.MathUtils.lerp(1.35, 1, rp);
            bodyTiltX = THREE.MathUtils.lerp(0.22, 0, rp);
          }
        } else if (cls === 'mage') {
          // BLISS — Spinning Purple Rune Ring + Jagged Purple Lightning + Thunderbolt Pillar
          if (p < 0.3) {
            const wp = easeOutCubic(p / 0.3);
            posX = f.homePos.x - f.facingDir * 0.12 * wp;
            bobY = 0.56 * wp;
            pivotScaleX = 1 - 0.08 * wp;
            pivotScaleY = 1 + 0.12 * wp;
            pivotTiltZ = f.facingDir * 0.14 * wp;
            auraScale = 1 + 0.45 * wp;
            bodyTiltX = -0.14 * wp;

            if (!anim.windupFired) {
              anim.windupFired = true;
              this._spawnBlissRuneRing(f.homePos.x, FLOOR_Y + 0.22, f.homePos.z, 0.48);
              this._spawnChargeRing(
                f.homePos.x,
                FLOOR_Y + baseY + 1.42,
                f.homePos.z,
                0xa855f7,
                0x22d3ee,
                0.3
              );
            }
          } else if (p < 0.74) {
            const sp = (p - 0.3) / 0.44;
            const surge = easeOutCubic(Math.min(1, sp * 2.5));
            posX = THREE.MathUtils.lerp(
              f.homePos.x - f.facingDir * 0.12,
              f.homePos.x + f.facingDir * 0.38,
              surge
            );
            bobY = 0.56 - sp * 0.14 + Math.sin(sp * Math.PI * 10) * 0.03;
            pivotScaleX = 1.15;
            pivotScaleY = 0.9;
            pivotTiltZ = -f.facingDir * 0.22;
            auraScale = 1.48;
            bodyTiltX = 0.2;

            if (!anim.skillFired) {
              anim.skillFired = true;
              const startPos = new THREE.Vector3(
                f.homePos.x + f.facingDir * 0.68,
                FLOOR_Y + 1.72,
                f.homePos.z + 0.06
              );
              const endPos = new THREE.Vector3(anim.targetPos.x, FLOOR_Y + 1.3, anim.targetPos.z + 0.06);
              this._spawnPurpleLightningStrike(startPos, endPos);
            }
          } else {
            const rp = easeInOutCubic((p - 0.74) / 0.26);
            posX = THREE.MathUtils.lerp(f.homePos.x + f.facingDir * 0.38, f.homePos.x, rp);
            bobY = 0.42 * (1 - rp);
            pivotScaleX = THREE.MathUtils.lerp(1.15, 1, rp);
            pivotScaleY = THREE.MathUtils.lerp(0.9, 1, rp);
            pivotTiltZ = THREE.MathUtils.lerp(-f.facingDir * 0.22, 0, rp);
            auraScale = THREE.MathUtils.lerp(1.48, 1, rp);
            bodyTiltX = THREE.MathUtils.lerp(0.2, 0, rp);
          }
        } else {
          // BUTTERCUP (monk) — Emerald Energy Wave + Twin Crescent Slash Arc
          if (p < 0.28) {
            const wp = easeOutCubic(p / 0.28);
            posX = f.homePos.x - f.facingDir * 0.32 * wp;
            bobY = 0.34 * wp;
            pivotScaleX = THREE.MathUtils.lerp(1, 0.84, wp);
            pivotScaleY = THREE.MathUtils.lerp(1, 1.16, wp);
            pivotTiltZ = f.facingDir * 0.28 * wp;
            auraScale = 1 + 0.44 * wp;
            bodyTiltX = -0.2 * wp;

            if (!anim.windupFired) {
              anim.windupFired = true;
              this._spawnChargeRing(
                f.homePos.x,
                FLOOR_Y + baseY + 1.24,
                f.homePos.z,
                0x22c55e,
                0x86efac,
                0.28
              );
              this._spawnDustPuff(f.homePos.x, FLOOR_Y + 0.08, f.homePos.z, 6, 0xdcfce7);
            }
          } else if (p < 0.72) {
            const sp = (p - 0.28) / 0.44;
            const thrust = easeOutCubic(Math.min(1, sp * 2.6));
            posX = THREE.MathUtils.lerp(
              f.homePos.x - f.facingDir * 0.32,
              f.homePos.x + f.facingDir * 0.72,
              thrust
            );
            bobY = 0.34 - sp * 0.1;
            pivotScaleX = 1.24;
            pivotScaleY = 0.84;
            pivotTiltZ = -f.facingDir * 0.3;
            auraScale = 1.46;
            bodyTiltX = 0.28;

            if (!anim.skillFired) {
              anim.skillFired = true;
              const waveStart = new THREE.Vector3(
                f.homePos.x + f.facingDir * 0.82,
                FLOOR_Y + 1.34,
                f.homePos.z + 0.08
              );
              const waveEnd = new THREE.Vector3(anim.targetPos.x, FLOOR_Y + 1.3, anim.targetPos.z + 0.08);
              this._spawnSlashArc(
                f.homePos.x + f.facingDir * 0.86,
                FLOOR_Y + 1.34,
                f.homePos.z + 0.16,
                f.facingDir,
                'monk'
              );
              this._spawnButtercupEmeraldWave(waveStart, waveEnd, f.facingDir);
              this._spawnFlightStreak(
                new THREE.Vector3(f.homePos.x - f.facingDir * 0.6, FLOOR_Y + 1.32, f.homePos.z - 0.06),
                new THREE.Vector3(f.homePos.x + f.facingDir * 0.65, FLOOR_Y + 1.34, f.homePos.z - 0.06),
                0x22c55e,
                0.4
              );
            }
          } else {
            const rp = easeInOutCubic((p - 0.72) / 0.28);
            posX = THREE.MathUtils.lerp(f.homePos.x + f.facingDir * 0.72, f.homePos.x, rp);
            bobY = 0.24 * (1 - rp) + Math.sin(rp * Math.PI) * 0.28;
            pivotScaleX = THREE.MathUtils.lerp(1.24, 1, rp);
            pivotScaleY = THREE.MathUtils.lerp(0.84, 1, rp);
            pivotTiltZ = THREE.MathUtils.lerp(-f.facingDir * 0.3, 0, rp);
            auraScale = THREE.MathUtils.lerp(1.46, 1, rp);
            bodyTiltX = THREE.MathUtils.lerp(0.28, 0, rp);
          }
        }
      } else if (variant === 1) {
        // =====================================================================
        // VARIANT 1 — High-Speed Zig-Zag Super-Punch Combo (All 4 Heroes)
        // Diagonal zip up -> rapid double-hit dash + speed streaks + 360° backflip home!
        // =====================================================================
        const zigX = f.homePos.x + f.facingDir * 0.95;
        const strikeX = anim.targetPos.x - f.facingDir * 0.98;
        const ricochetX = strikeX - f.facingDir * 0.9;
        actionFXActive = p >= 0.06 && p <= 0.68;

        if (p < 0.18) {
          // Phase 1: Snappy diagonal ZIG up into the air
          const zp = easeOutCubic(p / 0.18);
          posX = THREE.MathUtils.lerp(f.homePos.x, zigX, zp);
          bobY = 1.18 * zp;
          pivotScaleX = 1.16;
          pivotScaleY = 0.86;
          pivotTiltZ = -f.facingDir * 0.34 * zp;
          auraScale = 1 + 0.42 * zp;
          bodyTiltX = 0.22 * zp;

          if (!anim.windupFired) {
            anim.windupFired = true;
            this._spawnChargeRing(
              f.homePos.x,
              FLOOR_Y + baseY + 1.05,
              f.homePos.z,
              vfx.primary,
              vfx.core,
              0.22
            );
            this._spawnFlightStreak(
              new THREE.Vector3(f.homePos.x, FLOOR_Y + 1.15, f.homePos.z - 0.06),
              new THREE.Vector3(zigX, FLOOR_Y + 2.25, f.homePos.z - 0.06),
              vfx.primary,
              0.36
            );
            this._spawnDustPuff(f.homePos.x, FLOOR_Y + 0.08, f.homePos.z, 6, vfx.core);
          }
        } else if (p < 0.4) {
          // Phase 2: HIT #1 — Rockets diagonally down-forward straight into opponent!
          const dp = easeOutCubic((p - 0.18) / 0.22);
          posX = THREE.MathUtils.lerp(zigX, strikeX, dp);
          bobY = THREE.MathUtils.lerp(1.18, 0.22, dp);
          pivotScaleX = 1.3;
          pivotScaleY = 0.78;
          pivotTiltZ = -f.facingDir * 0.42;
          auraScale = 1.52;
          bodyTiltX = 0.34;

          if (!anim.skillFired) {
            anim.skillFired = true;
            this._spawnFlightStreak(
              new THREE.Vector3(zigX, FLOOR_Y + 2.25, f.homePos.z - 0.06),
              new THREE.Vector3(strikeX, FLOOR_Y + 1.3, f.homePos.z - 0.06),
              vfx.primary,
              0.4
            );
          }

          if (!anim.impactFired && dp >= 0.78) {
            anim.impactFired = true;
            this._triggerCameraShake(0.2);
            this._spawnSlashArc(
              strikeX + f.facingDir * 0.48,
              FLOOR_Y + 1.32,
              f.homePos.z + 0.16,
              f.facingDir,
              cls
            );
            this._spawnComicHitStarburst(anim.targetPos.x, FLOOR_Y + 1.36, anim.targetPos.z + 0.22);
            this._spawnImpactBurst(anim.targetPos.x, FLOOR_Y + 1.3, anim.targetPos.z + 0.08, vfx.trail);
          }
        } else if (p < 0.66) {
          // Phase 3: HIT #2 — Ricochet hop back-up then second blazing super-punch dash!
          const cp = (p - 0.4) / 0.26;
          if (cp < 0.44) {
            const hp = easeOutQuad(cp / 0.44);
            posX = THREE.MathUtils.lerp(strikeX, ricochetX, hp);
            bobY = 0.22 + Math.sin(hp * Math.PI * 0.5) * 0.72;
            pivotScaleX = 0.88;
            pivotScaleY = 1.14;
            pivotTiltZ = f.facingDir * 0.28 * hp;
            auraScale = 1.38;
          } else {
            const sp2 = easeOutCubic((cp - 0.44) / 0.56);
            posX = THREE.MathUtils.lerp(ricochetX, strikeX + f.facingDir * 0.18, sp2);
            bobY = THREE.MathUtils.lerp(0.94, 0.26, sp2);
            pivotScaleX = 1.34;
            pivotScaleY = 0.76;
            pivotTiltZ = -f.facingDir * 0.46;
            auraScale = 1.6;
            bodyTiltX = 0.36;

            if (!anim.secondDashFired) {
              anim.secondDashFired = true;
              this._spawnFlightStreak(
                new THREE.Vector3(ricochetX, FLOOR_Y + 1.98, f.homePos.z - 0.05),
                new THREE.Vector3(strikeX + f.facingDir * 0.22, FLOOR_Y + 1.32, f.homePos.z - 0.05),
                vfx.primary,
                0.42
              );
            }

            if (!anim.secondHitFired && sp2 >= 0.72) {
              anim.secondHitFired = true;
              this._triggerCameraShake(0.28);
              this._spawnSlashArc(
                strikeX + f.facingDir * 0.56,
                FLOOR_Y + 1.3,
                f.homePos.z + 0.18,
                f.facingDir,
                cls
              );
              this._spawnComicHitStarburst(
                anim.targetPos.x + f.facingDir * 0.12,
                FLOOR_Y + 1.42,
                anim.targetPos.z + 0.24
              );
              this._spawnImpactBurst(anim.targetPos.x, FLOOR_Y + 1.32, anim.targetPos.z + 0.1, [
                ...vfx.trail,
                0xfef08a,
              ]);
              this._spawnDustPuff(anim.targetPos.x, FLOOR_Y + 0.1, anim.targetPos.z, 7, vfx.core);
            }
          }
        } else {
          // Phase 4: Snappy 360° mid-air backflip gracefully back to home!
          const rp = (p - 0.66) / 0.34;
          const easedRp = easeInOutCubic(rp);
          posX = THREE.MathUtils.lerp(strikeX + f.facingDir * 0.18, f.homePos.x, easedRp);
          bobY = Math.sin(rp * Math.PI) * 1.04;
          pivotTiltZ = f.facingDir * Math.PI * 2 * easedRp;
          if (rp < 0.82) {
            pivotScaleX = 0.94;
            pivotScaleY = 1.08;
          } else {
            const lp = (rp - 0.82) / 0.18;
            const landBounce = Math.sin(lp * Math.PI) * 0.14;
            pivotScaleX = 1 + landBounce;
            pivotScaleY = 1 - landBounce;
          }
          auraScale = THREE.MathUtils.lerp(1.45, 1, rp);
          bodyTiltX = -0.22 * Math.sin(rp * Math.PI);

          if (rp >= 0.9 && !anim.landingDustFired) {
            anim.landingDustFired = true;
            this._spawnDustPuff(f.homePos.x, FLOOR_Y + 0.08, f.homePos.z, 6, vfx.core);
          }
        }
      } else {
        // =====================================================================
        // VARIANT 2 — Aerial Meteor Dive-Slam (All 4 Heroes)
        // Shoots high up (+2.4Y) spinning like a glowing colored meteor comet ->
        // dive-bombs diagonally straight down onto opponent -> massive shockwave + bounce back!
        // =====================================================================
        const apexX = THREE.MathUtils.lerp(f.homePos.x, anim.targetPos.x, 0.36);
        const slamX = anim.targetPos.x - f.facingDir * 0.52;
        actionFXActive = p >= 0.05 && p <= 0.66;

        if (p < 0.32) {
          // Phase 1: Shoots high up (+2.45Y) spinning like a glowing meteor comet!
          const upP = easeOutCubic(p / 0.32);
          posX = THREE.MathUtils.lerp(f.homePos.x, apexX, upP);
          bobY = 2.45 * upP;
          pivotTiltZ = -f.facingDir * Math.PI * 4 * upP;
          pivotScaleX = 0.86 + Math.sin(upP * Math.PI) * 0.12;
          pivotScaleY = 1.22 - Math.sin(upP * Math.PI) * 0.1;
          auraScale = 1.15 + 0.55 * upP;
          bodyTiltX = -0.24 * upP;

          if (!anim.windupFired) {
            anim.windupFired = true;
            this._spawnChargeRing(
              f.homePos.x,
              FLOOR_Y + baseY + 1.0,
              f.homePos.z,
              vfx.primary,
              vfx.core,
              0.28
            );
            this._spawnFlightStreak(
              new THREE.Vector3(f.homePos.x, FLOOR_Y + 1.1, f.homePos.z - 0.06),
              new THREE.Vector3(apexX, FLOOR_Y + 3.4, f.homePos.z - 0.06),
              vfx.primary,
              0.42
            );
            this._spawnDustPuff(f.homePos.x, FLOOR_Y + 0.08, f.homePos.z, 8, vfx.core);
          }

          anim.cometTrailTimer -= dt;
          if (anim.cometTrailTimer <= 0) {
            anim.cometTrailTimer = 0.032;
            this._spawnTrailParticle(
              new THREE.Vector3(posX, FLOOR_Y + baseY + bobY + 0.9, posZ),
              vfx.primary,
              0.12
            );
          }
        } else if (p < 0.6) {
          // Phase 2: Dive-bombs diagonally straight down onto the opponent!
          const dp = (p - 0.32) / 0.28;
          const diveEase = dp * dp; // accelerating meteor gravity dive!
          posX = THREE.MathUtils.lerp(apexX, slamX, diveEase);
          bobY = THREE.MathUtils.lerp(2.45, 0.02, diveEase);
          pivotTiltZ = -f.facingDir * (Math.PI * 4 + Math.PI * 2 * dp);
          pivotScaleX = 1.26;
          pivotScaleY = 0.8;
          auraScale = 1.65;
          bodyTiltX = 0.42;

          if (!anim.diveFired) {
            anim.diveFired = true;
            this._spawnFlightStreak(
              new THREE.Vector3(apexX, FLOOR_Y + 3.45, f.homePos.z - 0.05),
              new THREE.Vector3(slamX, FLOOR_Y + 1.15, f.homePos.z - 0.05),
              vfx.primary,
              0.48
            );
          }

          anim.cometTrailTimer -= dt;
          if (anim.cometTrailTimer <= 0 && dp < 0.9) {
            anim.cometTrailTimer = 0.025;
            this._spawnTrailParticle(
              new THREE.Vector3(posX, FLOOR_Y + baseY + bobY + 0.85, posZ),
              vfx.primary,
              0.135
            );
            this._spawnTrailParticle(
              new THREE.Vector3(posX, FLOOR_Y + baseY + bobY + 0.85, posZ + 0.04),
              vfx.core,
              0.085
            );
          }

          if (!anim.impactFired && dp >= 0.86) {
            anim.impactFired = true;
            this._triggerCameraShake(0.32);
            this._spawnMeteorShockwave(anim.targetPos.x, anim.targetPos.z, vfx.primary, vfx.core);
            this._spawnComicHitStarburst(anim.targetPos.x, FLOOR_Y + 1.25, anim.targetPos.z + 0.24);
            this._spawnImpactBurst(anim.targetPos.x, FLOOR_Y + 1.15, anim.targetPos.z + 0.1, [
              ...vfx.trail,
              0xfef08a,
            ]);
          }
        } else {
          // Phase 3: Graceful acrobatic bounce back home!
          const rp = (p - 0.6) / 0.4;
          const easedRp = easeInOutCubic(rp);
          posX = THREE.MathUtils.lerp(slamX, f.homePos.x, easedRp);
          bobY = Math.sin(rp * Math.PI) * 1.18;
          pivotTiltZ = f.facingDir * 0.32 * Math.sin(rp * Math.PI);
          if (rp < 0.16) {
            // Brief impact squash right at takeoff from slam
            const sq = Math.sin((rp / 0.16) * Math.PI) * 0.22;
            pivotScaleX = 1 + sq;
            pivotScaleY = 1 - sq;
          } else if (rp > 0.84) {
            const lp = (rp - 0.84) / 0.16;
            const lb = Math.sin(lp * Math.PI) * 0.14;
            pivotScaleX = 1 + lb;
            pivotScaleY = 1 - lb;
          } else {
            pivotScaleX = 0.96;
            pivotScaleY = 1.06;
          }
          auraScale = THREE.MathUtils.lerp(1.5, 1, rp);
          bodyTiltX = -0.18 * Math.sin(rp * Math.PI);

          if (rp >= 0.9 && !anim.landingDustFired) {
            anim.landingDustFired = true;
            this._spawnDustPuff(f.homePos.x, FLOOR_Y + 0.08, f.homePos.z, 6, vfx.core);
          }
        }
      }

      if (p >= 1) {
        actionFXActive = false;
        const doneCb = anim.resolve;
        f.attackAnim = null;
        if (doneCb) doneCb();
      }
    }

    // Toggle & animate 3D Action Energy Aura / Power Fist during active attack frames
    if (rig?.actionFXGroup) {
      rig.actionFXGroup.visible = actionFXActive;
      if (actionFXActive) {
        const fxData = rig.actionFXGroup.userData;
        if (fxData?.auraBurst) {
          fxData.auraBurst.rotation.z += dt * 9.5;
          const auraPulse = 0.96 + Math.sin(this._elapsed * 26) * 0.12;
          fxData.auraBurst.scale.setScalar(auraPulse);
        }
        if (fxData?.powerFist) {
          const fistPulse = 0.94 + Math.sin(this._elapsed * 30) * 0.14;
          fxData.powerFist.scale.setScalar(fistPulse);
        }
        if (fxData?.energyRing) {
          fxData.energyRing.rotation.x += dt * 14;
        }
      }
    }

    // 5. Juicy Hit: Elastic Squash-and-Stretch Wobble (0.76 / 1.26 decaying), Knockback Tilt & Flash
    if (f.hitTimer > 0) {
      f.hitTimer = Math.max(0, f.hitTimer - dt);
      const hp = f.hitTimer / f.hitDuration; // 1 -> 0
      const elapsedHit = f.hitDuration - f.hitTimer;
      const knockback = Math.sin(hp * Math.PI) * 0.52;
      const shake = Math.sin(hp * Math.PI * 10) * 0.09 * hp;

      // Damped elastic sine wobble starting at scaleX: 0.76, scaleY: 1.26
      const wobble = Math.cos(elapsedHit * 26) * Math.exp(-elapsedHit * 5.2);
      pivotScaleX *= 1 - 0.24 * wobble;
      pivotScaleY *= 1 + 0.26 * wobble;
      pivotTiltZ += f.facingDir * 0.36 * hp;

      posX -= f.facingDir * knockback;
      posZ += shake;
      bodyTiltX -= 0.38 * hp;
      bodyTiltZ += shake * 1.45;
      bobY += Math.sin(hp * Math.PI) * 0.18;

      if (f.hitTimer > 0) {
        this._applyHitFlash(f, hp);
      } else {
        this._restoreFlashMaterials(f);
      }
    }

    // Apply container-level transforms with frame-rate-independent exponential smoothing
    const smoothAlpha = f.attackAnim || f.hitTimer > 0 ? 1 - Math.exp(-dt * 28) : 1 - Math.exp(-dt * 16);
    f.group.position.x = THREE.MathUtils.lerp(f.group.position.x, posX, smoothAlpha);
    f.group.position.y = FLOOR_Y;
    f.group.position.z = THREE.MathUtils.lerp(f.group.position.z, posZ, smoothAlpha);
    motionGroup.position.y = THREE.MathUtils.lerp(motionGroup.position.y, baseY + bobY, smoothAlpha);

    if (spritePivot) {
      // Keep motionGroup upright so flat 2.5D sprite NEVER rotates edge-on to camera
      motionGroup.rotation.x = 0;
      motionGroup.rotation.z = 0;
      spritePivot.rotation.z = THREE.MathUtils.lerp(spritePivot.rotation.z, pivotTiltZ, smoothAlpha);
      spritePivot.scale.set(
        THREE.MathUtils.lerp(spritePivot.scale.x, pivotScaleX, smoothAlpha),
        THREE.MathUtils.lerp(spritePivot.scale.y, pivotScaleY, smoothAlpha),
        1
      );
    } else {
      motionGroup.rotation.x = THREE.MathUtils.lerp(motionGroup.rotation.x, bodyTiltX, smoothAlpha);
      motionGroup.rotation.z = THREE.MathUtils.lerp(motionGroup.rotation.z, bodyTiltZ, smoothAlpha);
    }

    if (auraRing) {
      auraRing.scale.setScalar(THREE.MathUtils.lerp(auraRing.scale.x, auraScale, smoothAlpha));
    }

    // Apply procedural limb/head transforms & glow accent pulse
    if (rig) {
      rig.head.rotation.y = headRotY;
      rig.head.rotation.x = headRotX;
      rig.leftArm.rotation.x = leftArmX;
      rig.rightArm.rotation.x = rightArmX;
      rig.leftLeg.rotation.x = leftLegX;
      rig.rightLeg.rotation.x = rightLegX;
      this._updateSecondaryMotion(f, t, dt, motionBoost);
    }

    // Shrink contact shadow blob slightly when hovering higher or backflipping into the air
    if (shadowDisc) {
      const shadowScale = Math.max(0.55, 1 - Math.max(0, bobY) * 0.42);
      shadowDisc.scale.setScalar(shadowScale);
    }
  }

  _spawnShootingStar() {
    const group = new THREE.Group();
    const startX = -7 + Math.random() * 11;
    const startY = 4.6 + Math.random() * 1.8;
    const startZ = -4.5 - Math.random() * 2.5;
    group.position.set(startX, startY, startZ);

    const headMat = new THREE.MeshBasicMaterial({
      color: 0xfef9c3,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const tailMat = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), headMat);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.95, 6), tailMat);
    tail.rotation.z = -Math.PI / 2 - 0.36;
    tail.position.set(-0.44, 0.17, 0);
    group.add(head, tail);

    this._registerEffect(group, 0.95, (dt, progress) => {
      group.position.x += 7.8 * dt;
      group.position.y -= 2.9 * dt;
      const fade = progress < 0.2 ? progress / 0.2 : 1 - (progress - 0.2) / 0.8;
      headMat.opacity = 0.95 * Math.max(0, fade);
      tailMat.opacity = 0.65 * Math.max(0, fade);
    });
  }

  _updateEnvironment(dt) {
    this._shootingStarTimer -= dt;
    if (this._shootingStarTimer <= 0) {
      this._shootingStarTimer = 3.8 + Math.random() * 3.0;
      this._spawnShootingStar();
    }
    this._clouds.forEach((c) => {
      c.group.position.x += c.speed * dt;
      if (c.group.position.x > 22) {
        c.group.position.x = -22;
      }
    });

    this._petals.forEach((p) => {
      p.mesh.position.x += (p.vx + Math.sin(this._elapsed * 1.5 + p.phase) * 0.25) * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.rotation.x += dt * 1.8;
      p.mesh.rotation.y += dt * 2.3;
      if (p.mesh.position.y < 0.2 || p.mesh.position.x > 9) {
        p.mesh.position.set(-8 + Math.random() * 14, 5.5 + Math.random() * 1.8, -5.5 + Math.random() * 7);
      }
    });
  }

  _updateEffects(dt) {
    for (let i = this._effects.length - 1; i >= 0; i--) {
      const fx = this._effects[i];
      fx.life += dt;
      const progress = Math.min(1, fx.life / fx.maxLife);
      fx.update(dt, progress);
      if (fx.life >= fx.maxLife) {
        this.scene.remove(fx.object);
        this._disposeObject(fx.object);
        this._effects.splice(i, 1);
      }
    }
  }

  _disposeObject(root) {
    if (!root) return;
    if (root.userData?.expressionTextures) {
      Object.values(root.userData.expressionTextures).forEach((tex) => {
        if (tex && tex.dispose) tex.dispose();
      });
    }
    root.traverse((obj) => {
      if (obj.geometry) {
        obj.geometry.dispose();
      }
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m.map) m.map.dispose();
          if (m.gradientMap) m.gradientMap.dispose();
          m.dispose();
        });
      }
    });
  }

  _animate() {
    if (this.disposed) return;
    this._rafId = requestAnimationFrame(() => this._animate());

    const dt = Math.min(this._clock.getDelta(), 0.05);
    this._elapsed += dt;

    this._updateEnvironment(dt);
    this._updateFighter(this.fighters.player, dt);
    this._updateFighter(this.fighters.bot, dt);
    this._updateEffects(dt);
    this._updateCameraShake(dt);

    this.renderer.render(this.scene, this.camera);
  }
}

export default BattleArena;
