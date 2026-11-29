import React, { useRef, useEffect, useCallback } from 'react';
import { neonAudio } from './audio';
import { POWERUP_TYPES } from '../data/neonRushData';

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 520;
const HORIZON_Y = 160;
const TRACK_BOTTOM_Y = 520;

export const NeonRunnerCanvas = ({
  gameState, // 'menu' | 'playing' | 'paused' | 'gameover'
  character,
  environment,
  onGameOver,
  onUpdateStats,
  onMissionProgress,
  isPaused,
  activePowerups,
  onPowerupActivated,
  onPowerupExpired,
  mobileInputTrigger, // { type: 'jump'|'slide'|'left'|'right', timestamp }
}) => {
  const canvasRef = useRef(null);

  // Engine state kept in refs to avoid React re-renders during 60 FPS loop
  const engineRef = useRef({
    // Running progression
    distance: 0,
    score: 0,
    orbsCollected: 0,
    crystalsCollected: 0,
    speedMultiplier: 1.0,
    baseSpeed: 5.0,

    // Runner position
    currentLane: 1, // 0: Left, 1: Center, 2: Right
    targetLane: 1,
    laneOffsetRatio: 0.5, // 0 (left), 0.5 (center), 1.0 (right)

    // Vertical Jump / Slide physics
    isJumping: false,
    jumpVelocityY: 0,
    jumpOffset: 0, // negative when above ground
    gravity: 0.62,
    jumpStrength: -13.0,

    isSliding: false,
    slideTimer: 0,
    slideDuration: 38, // frames (~0.63s)

    // Invulnerability & Hit flash
    hasShield: false,
    invulnerableTimer: 0,
    screenShake: 0,

    // Power-up durations (in seconds)
    powerupTimers: {
      shield: 0,
      magnet: 0,
      speed_burst: 0,
      double_score: 0,
    },

    // Track objects
    obstacles: [],
    collectibles: [],
    particles: [],
    roadMarksZ: 0,
    nextObstacleDist: 0.85, // First hurdle arrives smoothly at ~1.8s
    nextCollectibleDist: 0.20, // Initial orbs arrive right away

    // City skyline & hovercars
    hovercars: [
      { x: 120, y: 70, speed: 1.2, color: '#00E5FF', size: 14 },
      { x: 450, y: 95, speed: -0.8, color: '#FF3366', size: 12 },
      { x: 680, y: 55, speed: 0.9, color: '#FFD166', size: 16 },
    ],

    // Stats for missions in this session
    sessionJumps: 0,
    sessionSlides: 0,
    sessionPowerups: 0,

    lastFrameTime: performance.now(),
    animationFrameId: null,
  });

  // Reset engine state on fresh run
  const resetEngine = useCallback(() => {
    const e = engineRef.current;
    e.distance = 0;
    e.score = 0;
    e.orbsCollected = 0;
    e.crystalsCollected = 0;
    e.speedMultiplier = 1.0;
    e.baseSpeed = 5.0;

    e.currentLane = 1;
    e.targetLane = 1;
    e.laneOffsetRatio = 0.5;

    e.isJumping = false;
    e.jumpVelocityY = 0;
    e.jumpOffset = 0;

    e.isSliding = false;
    e.slideTimer = 0;

    e.hasShield = false;
    e.invulnerableTimer = 0;
    e.screenShake = 0;

    e.powerupTimers = {
      shield: 0,
      magnet: 0,
      speed_burst: 0,
      double_score: 0,
    };

    e.obstacles = [];
    e.collectibles = [];
    e.particles = [];
    e.roadMarksZ = 0;
    e.nextObstacleDist = 0.85;
    e.nextCollectibleDist = 0.20;

    e.sessionJumps = 0;
    e.sessionSlides = 0;
    e.sessionPowerups = 0;
    e.lastFrameTime = performance.now();
  }, []);

  useEffect(() => {
    if (gameState === 'playing') {
      resetEngine();
    }
  }, [gameState, resetEngine]);

  // Helper: map depth z (0 = near player, 1 = at horizon) to screen coordinates
  const getTrackMetrics = (z) => {
    // z is from 1 (horizon) down to 0 (camera)
    const t = 1 - z; // 0 at horizon, 1 at bottom
    // Non-linear projection curve
    const curveT = Math.pow(t, 1.4);
    const y = HORIZON_Y + curveT * (TRACK_BOTTOM_Y - HORIZON_Y);

    const widthAtHorizon = 180;
    const widthAtBottom = 680;
    const trackWidth = widthAtHorizon + curveT * (widthAtBottom - widthAtHorizon);

    const trackLeft = (CANVAS_WIDTH - trackWidth) / 2;
    const laneWidth = trackWidth / 3;

    return { y, trackLeft, trackWidth, laneWidth, scale: 0.15 + curveT * 0.85 };
  };

  const getLaneCenterX = (laneIdx, z) => {
    const { trackLeft, laneWidth } = getTrackMetrics(z);
    return trackLeft + (laneIdx + 0.5) * laneWidth;
  };

  /* ─── INPUT ACTIONS ─── */
  const moveLeft = useCallback(() => {
    const e = engineRef.current;
    if (e.targetLane > 0) {
      e.targetLane -= 1;
      neonAudio.playJump();
    }
  }, []);

  const moveRight = useCallback(() => {
    const e = engineRef.current;
    if (e.targetLane < 2) {
      e.targetLane += 1;
      neonAudio.playJump();
    }
  }, []);

  const jump = useCallback(() => {
    const e = engineRef.current;
    if (!e.isJumping) {
      e.isJumping = true;
      e.jumpVelocityY = e.jumpStrength;
      e.isSliding = false; // cancel slide
      e.sessionJumps += 1;
      neonAudio.playJump();
    }
  }, []);

  const slide = useCallback(() => {
    const e = engineRef.current;
    if (!e.isSliding) {
      e.isSliding = true;
      e.slideTimer = e.slideDuration;
      // Fast fall if currently in air
      if (e.isJumping) {
        e.jumpVelocityY = 10;
      }
      e.sessionSlides += 1;
      neonAudio.playSlide();
    }
  }, []);

  // Keyboard bindings
  useEffect(() => {
    const handleKeyDown = (evt) => {
      if (gameState !== 'playing' || isPaused) return;

      switch (evt.code) {
        case 'ArrowLeft':
        case 'KeyA':
          evt.preventDefault();
          moveLeft();
          break;
        case 'ArrowRight':
        case 'KeyD':
          evt.preventDefault();
          moveRight();
          break;
        case 'ArrowUp':
        case 'KeyW':
        case 'Space':
          evt.preventDefault();
          jump();
          break;
        case 'ArrowDown':
        case 'KeyS':
          evt.preventDefault();
          slide();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, isPaused, moveLeft, moveRight, jump, slide]);

  // Touch Swipe Handling on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartTime = 0;

    const onTouchStart = (evt) => {
      if (evt.touches.length > 0) {
        touchStartX = evt.touches[0].clientX;
        touchStartY = evt.touches[0].clientY;
        touchStartTime = performance.now();
      }
    };

    const onTouchEnd = (evt) => {
      if (gameState !== 'playing' || isPaused) return;
      if (evt.changedTouches.length === 0) return;

      const dx = evt.changedTouches[0].clientX - touchStartX;
      const dy = evt.changedTouches[0].clientY - touchStartY;
      const dt = performance.now() - touchStartTime;

      const absX = Math.abs(dx);
      const absY = Math.abs(dy);

      // Minimum swipe distance
      if (Math.max(absX, absY) > 25 && dt < 450) {
        if (absX > absY) {
          // Horizontal swipe
          if (dx > 0) moveRight();
          else moveLeft();
        } else {
          // Vertical swipe
          if (dy < 0) jump();
          else slide();
        }
      }
    };

    canvas.addEventListener('touchstart', onTouchStart, { passive: true });
    canvas.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchend', onTouchEnd);
    };
  }, [gameState, isPaused, moveLeft, moveRight, jump, slide]);

  // React to mobile on-screen button triggers
  useEffect(() => {
    if (!mobileInputTrigger) return;
    switch (mobileInputTrigger.type) {
      case 'left': moveLeft(); break;
      case 'right': moveRight(); break;
      case 'jump': jump(); break;
      case 'slide': slide(); break;
      default: break;
    }
  }, [mobileInputTrigger, moveLeft, moveRight, jump, slide]);

  /* ─── PROCEDURAL OBJECT GENERATION ─── */
  const spawnObstacle = () => {
    const e = engineRef.current;
    const lane = Math.floor(Math.random() * 3);

    // Types:
    // 'road_barrier' -> jumpable
    // 'overhead_pipe' -> slide under
    // 'laser_gate' -> jump or switch lane
    // 'moving_barrier' -> moves between lanes
    const rand = Math.random();
    let type = 'road_barrier';
    let moving = false;

    if (rand < 0.35) {
      type = 'road_barrier';
    } else if (rand < 0.65) {
      type = 'overhead_pipe';
    } else if (rand < 0.85) {
      type = 'laser_gate';
    } else {
      type = 'road_barrier';
      moving = true;
    }

    e.obstacles.push({
      id: Math.random(),
      type,
      lane,
      baseLane: lane,
      z: 1.0, // starts at horizon
      moving,
      moveDir: 1,
      moveSpeed: 0.015,
      passed: false,
    });
  };

  const spawnCollectibleCluster = () => {
    const e = engineRef.current;
    const lane = Math.floor(Math.random() * 3);
    const count = 3 + Math.floor(Math.random() * 3);

    const isCrystal = Math.random() < 0.18;
    const isPowerup = !isCrystal && Math.random() < 0.12;

    if (isPowerup) {
      const keys = Object.keys(POWERUP_TYPES);
      const chosenKey = keys[Math.floor(Math.random() * keys.length)];
      e.collectibles.push({
        id: Math.random(),
        type: 'powerup',
        powerupId: chosenKey,
        lane,
        z: 1.0,
      });
    } else {
      for (let i = 0; i < count; i++) {
        e.collectibles.push({
          id: Math.random(),
          type: isCrystal && i === count - 1 ? 'crystal' : 'orb',
          lane,
          z: 1.0 + i * 0.06,
        });
      }
    }
  };

  /* ─── MAIN 60 FPS GAME LOOP ─── */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const updateAndRender = (now) => {
      const e = engineRef.current;
      const dt = Math.min((now - e.lastFrameTime) / 1000, 0.05); // cap delta
      e.lastFrameTime = now;

      if (gameState === 'playing' && !isPaused) {
        // 1. Advance Speed & Progression
        const speedBoost = e.powerupTimers.speed_burst > 0 ? 1.7 : 1.0;
        const currentSpeed = (e.baseSpeed + Math.min(e.distance * 0.0018, 5.0)) * speedBoost;
        const speedDelta = (currentSpeed * dt) * 0.28;

        e.distance += currentSpeed * dt * 3.5;
        const scoreMultiplier = (e.powerupTimers.double_score > 0 ? 2 : 1) * (e.powerupTimers.speed_burst > 0 ? 2 : 1);
        e.score += Math.round(currentSpeed * dt * 4 * scoreMultiplier);

        // 2. Power-Up Timers Countdown
        Object.keys(e.powerupTimers).forEach((key) => {
          if (e.powerupTimers[key] > 0) {
            e.powerupTimers[key] = Math.max(0, e.powerupTimers[key] - dt);
            if (e.powerupTimers[key] === 0) {
              onPowerupExpired(key);
            }
          }
        });

        // 3. Smooth Runner Lane Lerping
        const targetRatio = e.targetLane * 0.5;
        e.laneOffsetRatio += (targetRatio - e.laneOffsetRatio) * 0.22;

        // 4. Vertical Jump Physics
        if (e.isJumping) {
          e.jumpOffset += e.jumpVelocityY;
          e.jumpVelocityY += e.gravity;
          if (e.jumpOffset >= 0) {
            e.jumpOffset = 0;
            e.isJumping = false;
            e.jumpVelocityY = 0;
          }
        }

        // 5. Slide Physics
        if (e.isSliding) {
          e.slideTimer -= 1;
          if (e.slideTimer <= 0) {
            e.isSliding = false;
          }
        }

        // 6. Invulnerability Countdown
        if (e.invulnerableTimer > 0) {
          e.invulnerableTimer -= dt;
        }

        // 7. Screen Shake decay
        if (e.screenShake > 0) {
          e.screenShake = Math.max(0, e.screenShake - dt * 25);
        }

        // 8. Road Marks Scrolling
        e.roadMarksZ = (e.roadMarksZ + speedDelta) % 1.0;

        // 9. Spawning
        e.nextObstacleDist -= speedDelta;
        if (e.nextObstacleDist <= 0) {
          spawnObstacle();
          // Dynamic obstacle gap decreases with distance for excitement
          e.nextObstacleDist = Math.max(0.22, 0.45 - Math.min(e.distance * 0.00008, 0.2));
        }

        e.nextCollectibleDist -= speedDelta;
        if (e.nextCollectibleDist <= 0) {
          spawnCollectibleCluster();
          e.nextCollectibleDist = 0.35 + Math.random() * 0.25;
        }

        // 10. Advance Obstacles & Collision Check
        const playerZ = 0.12; // player's depth on track
        const playerLaneIdx = Math.round(e.laneOffsetRatio * 2);

        for (let i = e.obstacles.length - 1; i >= 0; i--) {
          const obs = e.obstacles[i];
          obs.z -= speedDelta;

          // Moving obstacles oscillate
          if (obs.moving) {
            obs.lane += obs.moveDir * obs.moveSpeed;
            if (obs.lane > 2.0) { obs.lane = 2.0; obs.moveDir = -1; }
            if (obs.lane < 0.0) { obs.lane = 0.0; obs.moveDir = 1; }
          }

          // Check collision with player when at the same depth
          if (Math.abs(obs.z - playerZ) < 0.055 && !obs.passed) {
            const laneDist = Math.abs(obs.lane - e.laneOffsetRatio * 2);
            if (laneDist < 0.55) {
              // Lane collision possible! Check vertical clearance
              let isHit = false;

              if (obs.type === 'road_barrier') {
                // Low hurdle -> Hit unless jumping sufficiently high
                if (e.jumpOffset > -40) {
                  isHit = true;
                }
              } else if (obs.type === 'overhead_pipe') {
                // High pipe -> Hit unless sliding low
                if (!e.isSliding) {
                  isHit = true;
                }
              } else if (obs.type === 'laser_gate') {
                // Laser fence -> Hit unless jumping high
                if (e.jumpOffset > -45) {
                  isHit = true;
                }
              }

              // Handle collision resolution
              if (isHit && e.invulnerableTimer <= 0) {
                // If in Speed Burst -> Smash through obstacle safely!
                if (e.powerupTimers.speed_burst > 0) {
                  obs.passed = true;
                  neonAudio.playHit();
                  e.screenShake = 6;
                } else if (e.powerupTimers.shield > 0) {
                  // Shield absorbs hit
                  e.powerupTimers.shield = 0;
                  onPowerupExpired('shield');
                  obs.passed = true;
                  e.invulnerableTimer = 1.2;
                  e.screenShake = 8;
                  neonAudio.playHit();
                } else {
                  // Fatal Crash! Game Over
                  obs.passed = true;
                  neonAudio.playGameOver();
                  e.screenShake = 15;
                  onGameOver({
                    score: Math.round(e.score),
                    distance: Math.round(e.distance),
                    orbs: e.orbsCollected,
                    crystals: e.crystalsCollected,
                    jumps: e.sessionJumps,
                    slides: e.sessionSlides,
                    powerups: e.sessionPowerups,
                  });
                }
              }
            }
          }

          // Remove past screen
          if (obs.z < -0.15) {
            e.obstacles.splice(i, 1);
          }
        }

        // 11. Advance Collectibles & Magnet Attraction
        for (let i = e.collectibles.length - 1; i >= 0; i--) {
          const col = e.collectibles[i];
          col.z -= speedDelta;

          // Magnet pull
          if (e.powerupTimers.magnet > 0 && col.z < 0.65 && col.z > 0) {
            const playerLane = e.laneOffsetRatio * 2;
            col.lane += (playerLane - col.lane) * 0.18;
          }

          // Pickup detection
          if (Math.abs(col.z - playerZ) < 0.07) {
            const laneDist = Math.abs(col.lane - e.laneOffsetRatio * 2);
            if (laneDist < 0.6) {
              // Collected!
              if (col.type === 'orb') {
                e.orbsCollected += 1;
                const orbPts = e.powerupTimers.double_score > 0 ? 30 : 15;
                e.score += orbPts;
                neonAudio.playOrb();
              } else if (col.type === 'crystal') {
                e.crystalsCollected += 1;
                const crystalPts = e.powerupTimers.double_score > 0 ? 150 : 75;
                e.score += crystalPts;
                neonAudio.playCrystal();
              } else if (col.type === 'powerup') {
                e.sessionPowerups += 1;
                const pType = POWERUP_TYPES[col.powerupId.toUpperCase()];
                if (pType) {
                  e.powerupTimers[pType.id] = pType.duration;
                  onPowerupActivated(pType.id, pType.duration);
                  neonAudio.playPowerup();
                }
              }

              // Spawn sparkle particle
              for (let p = 0; p < 8; p++) {
                e.particles.push({
                  x: getLaneCenterX(col.lane, playerZ),
                  y: getTrackMetrics(playerZ).y - 20,
                  vx: (Math.random() - 0.5) * 5,
                  vy: (Math.random() - 0.5) * 5 - 2,
                  life: 1.0,
                  color: col.type === 'crystal' ? '#FF007F' : '#00E5FF',
                });
              }

              e.collectibles.splice(i, 1);
              continue;
            }
          }

          if (col.z < -0.15) {
            e.collectibles.splice(i, 1);
          }
        }

        // 12. Update Particles
        for (let i = e.particles.length - 1; i >= 0; i--) {
          const p = e.particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.life -= dt * 2.5;
          if (p.life <= 0) e.particles.splice(i, 1);
        }

        // 13. Sync stats back to React HUD periodically
        onUpdateStats({
          score: Math.round(e.score),
          distance: Math.round(e.distance),
          orbs: e.orbsCollected,
          crystals: e.crystalsCollected,
          speed: (currentSpeed * 10).toFixed(0),
          powerupTimers: { ...e.powerupTimers },
        });

        // 14. Check mission progress
        onMissionProgress({
          distance: e.distance,
          orbs: e.orbsCollected,
          crystals: e.crystalsCollected,
          score: e.score,
          jumps: e.sessionJumps,
          slides: e.sessionSlides,
          powerups: e.sessionPowerups,
        });
      }

      /* ─── RENDERING ─── */
      ctx.save();

      // Screen shake translation
      if (e.screenShake > 0) {
        const shakeX = (Math.random() - 0.5) * e.screenShake;
        const shakeY = (Math.random() - 0.5) * e.screenShake;
        ctx.translate(shakeX, shakeY);
      }

      // 1. Background Sky & Far City Skyline
      renderSkyAndCity(ctx, e, environment);

      // 2. Futuristic Highway Perspective Track
      renderHighway(ctx, e, environment);

      // 3. Render Collectibles & Obstacles ordered by depth (z: 1 down to 0)
      renderTrackEntities(ctx, e);

      // 4. Render Runner Character
      renderRunner(ctx, e, character);

      // 5. Particles & Speed Trails
      renderParticles(ctx, e);

      ctx.restore();

      e.animationFrameId = requestAnimationFrame(updateAndRender);
    };

    engineRef.current.lastFrameTime = performance.now();
    engineRef.current.animationFrameId = requestAnimationFrame(updateAndRender);

    return () => {
      if (engineRef.current.animationFrameId) {
        cancelAnimationFrame(engineRef.current.animationFrameId);
      }
    };
  }, [
    gameState, 
    isPaused, 
    character, 
    environment, 
    onGameOver, 
    onUpdateStats, 
    onMissionProgress, 
    onPowerupActivated, 
    onPowerupExpired
  ]);

  /* ─── RENDER SUBROUTINES ─── */

  const renderSkyAndCity = (ctx, e, env) => {
    // Gradient sky
    const skyGrad = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
    skyGrad.addColorStop(0, env.skyColorTop);
    skyGrad.addColorStop(1, env.skyColorBottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, HORIZON_Y + 10);

    // Glowing Cyberpunk Moon / Digital Core
    ctx.save();
    const moonGrad = ctx.createRadialGradient(400, 75, 5, 400, 75, 60);
    moonGrad.addColorStop(0, '#FFFFFF');
    moonGrad.addColorStop(0.3, env.neonHighlights[0]);
    moonGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = moonGrad;
    ctx.beginPath();
    ctx.arc(400, 75, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Distant Parallax Skyscrapers
    ctx.fillStyle = env.buildingColorFar;
    const farOffset = (e.distance * 0.05) % 80;
    for (let x = -80; x < CANVAS_WIDTH + 80; x += 55) {
      const h = 40 + ((x * 13) % 65);
      ctx.fillRect(x - farOffset, HORIZON_Y - h, 45, h);
    }

    // Near Parallax Skyscrapers with glowing windows
    ctx.fillStyle = env.buildingColorNear;
    const nearOffset = (e.distance * 0.12) % 110;
    for (let x = -110; x < CANVAS_WIDTH + 110; x += 75) {
      const h = 60 + ((x * 29) % 80);
      const bx = x - nearOffset;
      const by = HORIZON_Y - h;
      ctx.fillRect(bx, by, 60, h);

      // Neon roof antenna
      ctx.strokeStyle = env.neonHighlights[(Math.abs(x) % env.neonHighlights.length)];
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(bx + 30, by);
      ctx.lineTo(bx + 30, by - 16);
      ctx.stroke();

      // Glowing windows
      ctx.fillStyle = env.neonHighlights[0];
      for (let wy = by + 12; wy < HORIZON_Y - 8; wy += 14) {
        if ((wy + x) % 3 === 0) {
          ctx.fillRect(bx + 14, wy, 8, 5);
          ctx.fillRect(bx + 38, wy, 8, 5);
        }
      }
    }

    // Hovercars in the sky
    e.hovercars.forEach((car) => {
      car.x += car.speed;
      if (car.x > CANVAS_WIDTH + 50) car.x = -40;
      if (car.x < -50) car.x = CANVAS_WIDTH + 40;

      ctx.fillStyle = car.color;
      ctx.fillRect(car.x, car.y, car.size, 4);
      // Headlight/taillight beam
      ctx.fillStyle = car.speed > 0 ? '#FFFFFF' : '#FF0055';
      ctx.fillRect(car.speed > 0 ? car.x + car.size : car.x - 4, car.y + 1, 4, 2);
    });

    // Horizon glowing barrier line
    ctx.strokeStyle = env.curbColor;
    ctx.lineWidth = 2;
    ctx.shadowColor = env.curbColor;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(0, HORIZON_Y);
    ctx.lineTo(CANVAS_WIDTH, HORIZON_Y);
    ctx.stroke();
    ctx.shadowBlur = 0;
  };

  const renderHighway = (ctx, e, env) => {
    const { trackLeft: topL, trackWidth: topW } = getTrackMetrics(1.0);
    const { trackLeft: botL, trackWidth: botW } = getTrackMetrics(0.0);

    // Track surface polygon
    ctx.fillStyle = env.floorColor;
    ctx.beginPath();
    ctx.moveTo(topL, HORIZON_Y);
    ctx.lineTo(topL + topW, HORIZON_Y);
    ctx.lineTo(botL + botW, TRACK_BOTTOM_Y);
    ctx.lineTo(botL, TRACK_BOTTOM_Y);
    ctx.closePath();
    ctx.fill();

    // Outer Neon Curbs
    ctx.strokeStyle = env.curbColor;
    ctx.lineWidth = 3.5;
    ctx.shadowColor = env.curbColor;
    ctx.shadowBlur = 12;

    ctx.beginPath();
    ctx.moveTo(topL, HORIZON_Y);
    ctx.lineTo(botL, TRACK_BOTTOM_Y);
    ctx.moveTo(topL + topW, HORIZON_Y);
    ctx.lineTo(botL + botW, TRACK_BOTTOM_Y);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Lane Dividers (2 lines separating 3 lanes)
    for (let lane = 1; lane <= 2; lane++) {
      ctx.strokeStyle = env.gridColor;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([12, 14]);
      ctx.lineDashOffset = -e.distance * 1.5;

      ctx.beginPath();
      ctx.moveTo(topL + (lane / 3) * topW, HORIZON_Y);
      ctx.lineTo(botL + (lane / 3) * botW, TRACK_BOTTOM_Y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Moving horizontal grid lines on track
    for (let i = 0; i < 10; i++) {
      const z = (i / 10 + e.roadMarksZ * 0.1) % 1.0;
      const { y, trackLeft, trackWidth } = getTrackMetrics(z);
      ctx.strokeStyle = env.gridColor;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(trackLeft, y);
      ctx.lineTo(trackLeft + trackWidth, y);
      ctx.stroke();
    }
  };

  const renderTrackEntities = (ctx, e) => {
    // Combine obstacles & collectibles sorted by z descending (horizon to foreground)
    const entities = [
      ...e.obstacles.map(o => ({ ...o, isObstacle: true })),
      ...e.collectibles.map(c => ({ ...c, isObstacle: false })),
    ].sort((a, b) => b.z - a.z);

    entities.forEach((ent) => {
      const { y, scale } = getTrackMetrics(ent.z);
      const x = getLaneCenterX(ent.lane, ent.z);

      if (ent.isObstacle) {
        renderSingleObstacle(ctx, ent, x, y, scale);
      } else {
        renderSingleCollectible(ctx, ent, x, y, scale);
      }
    });
  };

  const renderSingleObstacle = (ctx, obs, x, y, scale) => {
    const w = 65 * scale;

    ctx.save();
    if (obs.type === 'road_barrier') {
      // Low barrier / hurdle with warning stripes
      const h = 32 * scale;
      ctx.fillStyle = '#FF1744';
      ctx.fillRect(x - w / 2, y - h, w, h);

      // Yellow neon warning chevrons
      ctx.fillStyle = '#FFD700';
      ctx.beginPath();
      ctx.moveTo(x - w / 4, y - h);
      ctx.lineTo(x, y);
      ctx.lineTo(x - w / 6, y);
      ctx.lineTo(x - w / 3, y - h);
      ctx.fill();

      // Neon outline glow
      ctx.strokeStyle = '#FF3366';
      ctx.lineWidth = 2 * scale;
      ctx.shadowColor = '#FF3366';
      ctx.shadowBlur = 8;
      ctx.strokeRect(x - w / 2, y - h, w, h);
    } else if (obs.type === 'overhead_pipe') {
      // Overhead high beam requiring slide
      const pipeY = y - 65 * scale;
      const pipeH = 18 * scale;
      ctx.fillStyle = '#10223D';
      ctx.fillRect(x - w * 0.6, pipeY, w * 1.2, pipeH);

      // Warning hazard stripes
      ctx.strokeStyle = '#00E5FF';
      ctx.lineWidth = 2 * scale;
      ctx.strokeRect(x - w * 0.6, pipeY, w * 1.2, pipeH);

      // Dangling electric sparks
      ctx.strokeStyle = '#FFD166';
      ctx.beginPath();
      ctx.moveTo(x - w * 0.2, pipeY + pipeH);
      ctx.lineTo(x - w * 0.2, pipeY + pipeH + 12 * scale);
      ctx.moveTo(x + w * 0.2, pipeY + pipeH);
      ctx.lineTo(x + w * 0.2, pipeY + pipeH + 12 * scale);
      ctx.stroke();
    } else if (obs.type === 'laser_gate') {
      // Pulsing laser fence
      const h = 55 * scale;
      // Side posts
      ctx.fillStyle = '#07152F';
      ctx.fillRect(x - w / 2, y - h, 8 * scale, h);
      ctx.fillRect(x + w / 2 - 8 * scale, y - h, 8 * scale, h);

      // Flashing beam
      ctx.strokeStyle = '#FF007F';
      ctx.lineWidth = 4 * scale;
      ctx.shadowColor = '#FF007F';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(x - w / 2, y - h / 2);
      ctx.lineTo(x + w / 2, y - h / 2);
      ctx.stroke();
    }
    ctx.restore();
  };

  const renderSingleCollectible = (ctx, col, x, y, scale) => {
    ctx.save();
    const floatY = y - (24 + Math.sin(performance.now() * 0.006 + col.id * 10) * 5) * scale;
    const r = (col.type === 'crystal' ? 14 : col.type === 'powerup' ? 16 : 10) * scale;

    if (col.type === 'orb') {
      // Glowing Energy Orb
      const orbGrad = ctx.createRadialGradient(x, floatY, 1, x, floatY, r);
      orbGrad.addColorStop(0, '#FFFFFF');
      orbGrad.addColorStop(0.5, '#00E5FF');
      orbGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = orbGrad;
      ctx.beginPath();
      ctx.arc(x, floatY, r, 0, Math.PI * 2);
      ctx.fill();
    } else if (col.type === 'crystal') {
      // Spinning Diamond Crystal
      ctx.fillStyle = '#FF007F';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = '#FF007F';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(x, floatY - r);
      ctx.lineTo(x + r * 0.8, floatY);
      ctx.lineTo(x, floatY + r);
      ctx.lineTo(x - r * 0.8, floatY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (col.type === 'powerup') {
      // Power-up Pod
      const pColor = POWERUP_TYPES[col.powerupId.toUpperCase()]?.color || '#FFD166';
      ctx.fillStyle = '#07152F';
      ctx.strokeStyle = pColor;
      ctx.lineWidth = 2.5 * scale;
      ctx.shadowColor = pColor;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(x, floatY, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Icon initial inside pod
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `bold ${Math.round(12 * scale)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const initial = col.powerupId === 'shield' ? 'S' : col.powerupId === 'magnet' ? 'M' : col.powerupId === 'speed_burst' ? '⚡' : '2X';
      ctx.fillText(initial, x, floatY);
    }
    ctx.restore();
  };

  const renderRunner = (ctx, e, char) => {
    const playerZ = 0.12;
    const { y: baseY, scale } = getTrackMetrics(playerZ);
    const x = getLaneCenterX(e.laneOffsetRatio * 2, playerZ);

    // Apply jump & slide offsets
    const jumpY = e.jumpOffset;
    const isSliding = e.isSliding;

    const runnerH = (isSliding ? 24 : 58) * scale;
    const runnerW = (isSliding ? 48 : 28) * scale;
    const curY = baseY + jumpY - (isSliding ? 14 * scale : runnerH);

    ctx.save();

    // Invulnerability blink
    if (e.invulnerableTimer > 0 && Math.floor(performance.now() * 0.02) % 2 === 0) {
      ctx.globalAlpha = 0.4;
    }

    // 1. Shadow beneath runner on ground
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(x, baseY - 2, 22 * scale, 7 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Speed Burst Ghost Trail
    if (e.powerupTimers.speed_burst > 0) {
      ctx.fillStyle = char.trailColor;
      ctx.fillRect(x - runnerW * 0.5 - 6, curY + 6, runnerW, runnerH);
      ctx.fillRect(x - runnerW * 0.5 + 6, curY + 6, runnerW, runnerH);
    }

    // 3. Runner Torso & Body Suit
    ctx.fillStyle = '#07152F';
    ctx.fillRect(x - runnerW / 2, curY, runnerW, runnerH);

    // Cyber suit glowing panel
    ctx.fillStyle = char.color;
    ctx.fillRect(x - runnerW * 0.35, curY + runnerH * 0.25, runnerW * 0.7, runnerH * 0.45);

    // Visor / Helmet (if not sliding)
    if (!isSliding) {
      ctx.fillStyle = '#0A1A33';
      ctx.fillRect(x - runnerW * 0.4, curY - 14 * scale, runnerW * 0.8, 14 * scale);

      // Glowing Cyan Visor Line
      ctx.fillStyle = char.accent;
      ctx.shadowColor = char.accent;
      ctx.shadowBlur = 8;
      ctx.fillRect(x - runnerW * 0.3, curY - 9 * scale, runnerW * 0.6, 4 * scale);
      ctx.shadowBlur = 0;
    }

    // Runner outline
    ctx.strokeStyle = char.color;
    ctx.lineWidth = 2 * scale;
    ctx.strokeRect(x - runnerW / 2, curY, runnerW, runnerH);

    // 4. Energy Shield Bubble
    if (e.powerupTimers.shield > 0) {
      ctx.strokeStyle = '#00E5FF';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#00E5FF';
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.arc(x, curY + runnerH / 2, (runnerH * 0.75), 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // 5. Magnet Aura Particles
    if (e.powerupTimers.magnet > 0) {
      ctx.strokeStyle = '#FF3366';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, curY + runnerH / 2, (runnerH * 0.85) + Math.sin(performance.now() * 0.01) * 4, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  };

  const renderParticles = (ctx, e) => {
    e.particles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  };

  return (
    <div className="position-relative w-100 d-flex justify-content-center align-items-center">
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        style={{
          width: '100%',
          maxWidth: '800px',
          height: 'auto',
          aspectRatio: '800 / 520',
          borderRadius: '16px',
          boxShadow: '0 15px 40px rgba(0, 0, 0, 0.7), 0 0 30px rgba(0, 229, 255, 0.15)',
          border: '1.5px solid rgba(0, 229, 255, 0.3)',
          display: 'block',
          backgroundColor: '#050B14',
          touchAction: 'none',
        }}
      />
    </div>
  );
};
