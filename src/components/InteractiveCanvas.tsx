import React, { useRef, useEffect } from "react";
import { TopicType } from "../types";

interface InteractiveCanvasProps {
  simId: string;
  topic: TopicType;
  params: Record<string, number>;
  isPlaying: boolean;
  time: number;
  onDataPoint: (t: number, param1: number, vel: number) => void;
  gravity?: number; // custom teacher gravity
}

export const InteractiveCanvas: React.FC<InteractiveCanvasProps> = ({
  simId,
  params,
  isPlaying,
  time,
  onDataPoint,
  gravity = 9.8,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Keep track of internal physics positions for continuous states
  const stateRef = useRef({
    posX: 100,
    velX: 0,
    skaterAX: 0,
    skaterBX: 0,
    skaterAVel: 0,
    skaterBVel: 0,
    gasMolecules: [] as Array<{ x: number; y: number; vx: number; vy: number; radius: number; color: string }>,
    electrons: [] as Array<{ progress: number; speed: number }>,
    lastTime: 0,
  });

  // Initialize particles/states on simId change
  useEffect(() => {
    const width = 640;
    const height = 360;
    
    // Setup gas molecules for "nhiet-hoc-1"
    const molecules = [];
    const colors = ["#fb923c", "#f97316", "#ea580c", "#fb7185", "#38bdf8"];
    for (let i = 0; i < 20; i++) {
      molecules.push({
        x: 100 + Math.random() * 440,
        y: 80 + Math.random() * 160,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        radius: 6,
        color: colors[i % colors.length],
      });
    }

    // Setup moving electrons for circuit
    const electronsList = [];
    for (let i = 0; i < 15; i++) {
      electronsList.push({
        progress: (i / 15) * 100,
        speed: 1,
      });
    }

    stateRef.current = {
      posX: 80,
      velX: 0,
      skaterAX: 0,
      skaterBX: 0,
      skaterAVel: 0,
      skaterBVel: 0,
      gasMolecules: molecules,
      electrons: electronsList,
      lastTime: 0,
    };
  }, [simId]);

  // Combined render and logic update loop driven by the standard timer loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Fixed internal coordinates size
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Update state calculations if actually playing
    const state = stateRef.current;
    const dt = 0.05; // fixed time step for smooth rendering

    if (isPlaying) {
      if (simId === "co-hoc-1") {
        const F = params.force ?? 40;
        const mass = params.mass ?? 20;
        const mu = params.friction ?? 0.2;
        
        // Calculate maximum static friction Force
        const F_fric_max = mu * mass * gravity;
        let netForce = F - F_fric_max;
        
        // Block starting if pushing force is less than static friction
        if (state.velX === 0 && F <= F_fric_max) {
          netForce = 0;
        }

        const acceleration = netForce / mass;
        state.velX += acceleration * dt;

        // Apply friction deceleration if engine is cut off
        if (F === 0 && state.velX > 0) {
          state.velX -= (F_fric_max / mass) * dt;
        }

        if (state.velX < 0) state.velX = 0;

        state.posX += state.velX * 3.5; // pixel scalar
        
        // Wall collisions / boundary
        if (state.posX < 40) {
          state.posX = 40;
          state.velX = -state.velX * 0.3; // minor bounce
        } else if (state.posX > W - 140) {
          state.posX = W - 140;
          state.velX = -state.velX * 0.3;
        }

        // report data point back up
        onDataPoint(time, F, state.velX);

      } else if (simId === "co-hoc-2") {
        const pushForce = params.pushForce ?? 100;
        const massA = params.massA ?? 80;
        const massB = params.massB ?? 40;

        // Ice has minimal friction (mu = 0.02)
        const iceFriction = 0.02;

        if (time < 1.2) {
          // Accelerate apart during active push
          state.skaterAVel = -(pushForce / massA) * 3;
          state.skaterBVel = (pushForce / massB) * 3;
        } else {
          // Gradually slide with slide friction
          state.skaterAVel *= (1 - iceFriction);
          state.skaterBVel *= (1 - iceFriction);
        }

        state.skaterAX += state.skaterAVel;
        state.skaterBX += state.skaterBVel;

        // Bounds
        if (W/2 - 60 + state.skaterAX < 20) state.skaterAVel = 0;
        if (W/2 + 30 + state.skaterBX > W - 40) state.skaterBVel = 0;

        // Report average speeds
        onDataPoint(time, pushForce, Math.abs(state.skaterBVel));

      } else if (simId === "co-hoc-3") {
        // Lever represents balance logic. No moving body, but reports calculations
        const wL = params.weightL ?? 100;
        const dL = params.distL ?? 2;
        const dR = params.distR ?? 4;
        const reqWR = (wL * dL) / dR;
        onDataPoint(time, wL, reqWR);

      } else if (simId === "ap-suat-1") {
        const wl = params.waterLevel ?? 60;
        const density = params.liquidDensity ?? 1000;
        
        // Gauge depth correlates with level
        const h = wl / 100; // in meters
        const pressure = density * gravity * h; // P = d * g * h
        onDataPoint(time, wl, pressure / 100);

      } else if (simId === "nhiet-hoc-1") {
        const temp = params.temp ?? 25;
        const vol = params.gasVolume ?? 2;
        
        // Speed of molecules is driven by temperature (Ideal Gas Law kinetic theory: v squared matches T)
        const temperatureKelvin = temp + 273;
        const speedMultiplier = Math.sqrt(temperatureKelvin) * 0.4 / (vol * 0.5);

        state.gasMolecules.forEach((mol) => {
          mol.x += mol.vx * speedMultiplier;
          mol.y += mol.vy * speedMultiplier;

          // Wall bounces within container bounds (x: 100 -> W - 100, y: 70 -> H-100)
          const leftBound = 80;
          const rightBound = W - 80;
          const topBound = 60;
          const bottomBound = H - 80;

          if (mol.x - mol.radius < leftBound) {
            mol.x = leftBound + mol.radius;
            mol.vx = -mol.vx;
          } else if (mol.x + mol.radius > rightBound) {
            mol.x = rightBound - mol.radius;
            mol.vx = -mol.vx;
          }

          if (mol.y - mol.radius < topBound) {
            mol.y = topBound + mol.radius;
            mol.vy = -mol.vy;
          } else if (mol.y + mol.radius > bottomBound) {
            mol.y = bottomBound - mol.radius;
            mol.vy = -mol.vy;
          }
        });

        // Speed indicator reported
        onDataPoint(time, temp, speedMultiplier * 10);

      } else if (simId === "dien-hoc-1") {
        const volt = params.voltage ?? 6;
        const isParallel = params.circuitType === 1;
        
        // speed of moving electrons depending on voltage
        const currentSpeed = volt * (isParallel ? 1.5 : 0.8);
        
        state.electrons.forEach((elec) => {
          elec.progress = (elec.progress + currentSpeed) % 100;
        });

        onDataPoint(time, volt, currentSpeed);
      }
    }

    // --- CANVAS DRAWING ACTIONS ---
    const drawGround = (yPosition: number, textureType: "ice" | "grass" | "normal") => {
      // Draw background skyline
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, W, H);

      // Star constellations
      ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
      for (let i = 0; i < 15; i++) {
        ctx.fillRect((i * 117 + 43) % W, (i * 89 + 17) % (yPosition - 10), 2, 2);
      }

      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1;
      ctx.strokeRect(4, 4, W - 8, H - 8);

      // Draw active environment ground
      if (textureType === "ice") {
        const iceGrad = ctx.createLinearGradient(0, yPosition, 0, H);
        iceGrad.addColorStop(0, "#bae6fd");
        iceGrad.addColorStop(0.3, "#38bdf8");
        iceGrad.addColorStop(1, "#075985");
        ctx.fillStyle = iceGrad;
      } else if (textureType === "grass") {
        const grassGrad = ctx.createLinearGradient(0, yPosition, 0, H);
        grassGrad.addColorStop(0, "#a16207");
        grassGrad.addColorStop(0.2, "#854d0e");
        grassGrad.addColorStop(1, "#422006");
        ctx.fillStyle = grassGrad;
      } else {
        const roadGrad = ctx.createLinearGradient(0, yPosition, 0, H);
        roadGrad.addColorStop(0, "#cbd5e1");
        roadGrad.addColorStop(0.2, "#94a3b8");
        roadGrad.addColorStop(1, "#475569");
        ctx.fillStyle = roadGrad;
      }
      ctx.fillRect(0, yPosition, W, H - yPosition);

      // Grass or ice gloss markings
      ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 6; i++) {
        const mx = (i * 123 + 20) % W;
        const my = yPosition + 15 + (i * 23) % (H - yPosition - 25);
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(mx + 25, my);
        ctx.stroke();
      }
    };

    const drawVectorArrow = (
      fromX: number,
      fromY: number,
      toX: number,
      toY: number,
      color: string,
      label: string,
      bold = false
    ) => {
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = bold ? 3.5 : 2;

      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.lineTo(toX, toY);
      ctx.stroke();

      const angle = Math.atan2(toY - fromY, toX - fromX);
      ctx.beginPath();
      ctx.moveTo(toX, toY);
      ctx.lineTo(toX - 8 * Math.cos(angle - Math.PI / 6), toY - 8 * Math.sin(angle - Math.PI / 6));
      ctx.lineTo(toX - 8 * Math.cos(angle + Math.PI / 6), toY - 8 * Math.sin(angle + Math.PI / 6));
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#f8fafc";
      ctx.font = "normal 10px sans-serif";
      ctx.fillText(label, fromX + (toX - fromX) / 2 - 10, fromY - 6);
    };

    // RENDERS PER EXPERIMENT
    if (simId === "co-hoc-1") {
      const gY = H * 0.7; // ground Y
      
      let terrain: "ice" | "grass" | "normal" = "normal";
      const frictionVal = params.friction ?? 0.2;
      if (frictionVal < 0.1) terrain = "ice";
      else if (frictionVal > 0.4) terrain = "grass";

      drawGround(gY, terrain);

      // Draw vehicle
      const x = state.posX;
      const y = gY - 45;

      // Draw wagon body
      ctx.fillStyle = "#fb7185";
      ctx.fillRect(x, y, 100, 30);
      
      // Wagon details (steel trim)
      ctx.strokeStyle = "#e11d48";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 100, 30);

      // Load representation (mass boxes)
      const massVal = params.mass ?? 20;
      const loadCount = Math.min(5, Math.ceil(massVal / 20));
      ctx.fillStyle = "#b45309";
      for (let i = 0; i < loadCount; i++) {
        ctx.fillRect(x + 10 + i * 16, y - 16, 12, 16);
        ctx.strokeStyle = "#78350f";
        ctx.strokeRect(x + 10 + i * 16, y - 16, 12, 16);
      }

      // Rollers (wheels)
      const wheelRotation = state.posX * 0.1;
      const drawWheel = (wx: number, wy: number) => {
        ctx.fillStyle = "#1e293b";
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(wx, wy, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // spokes for visual rotation
        ctx.strokeStyle = "#64748b";
        ctx.beginPath();
        ctx.moveTo(wx + 15 * Math.cos(wheelRotation), wy + 15 * Math.sin(wheelRotation));
        ctx.lineTo(wx - 15 * Math.cos(wheelRotation), wy - 15 * Math.sin(wheelRotation));
        ctx.moveTo(wx + 15 * Math.cos(wheelRotation + Math.PI/2), wy + 15 * Math.sin(wheelRotation + Math.PI/2));
        ctx.lineTo(wx - 15 * Math.cos(wheelRotation + Math.PI/2), wy - 15 * Math.sin(wheelRotation + Math.PI/2));
        ctx.stroke();
      };
      drawWheel(x + 25, gY - 10);
      drawWheel(x + 75, gY - 10);

      // Force vectors
      const engineF = params.force ?? 40;
      if (engineF > 0) {
        drawVectorArrow(x + 100, y + 15, x + 100 + engineF * 0.9, y + 15, "#f97316", `F_kéo (${engineF}N)`, true);
      }

      const frictionF = frictionVal * massVal * gravity;
      if (frictionF > 0 && (state.velX > 0 || engineF > 0)) {
        drawVectorArrow(x, y + 15, x - frictionF * 0.9, y + 15, "#ef4444", `F_ms (${Math.round(frictionF)}N)`);
      }

      // Velocity indicator vector arrow
      if (state.velX > 0) {
        drawVectorArrow(x + 50, y - 30, x + 50 + state.velX * 10, y - 30, "#38bdf8", `v = ${state.velX.toFixed(1)} m/s`, true);
      }
      
    } else if (simId === "co-hoc-2") {
      const gY = H * 0.75;
      drawGround(gY, "ice"); // Ice skaters

      const center = W / 2;
      const skaterAX = center - 60 + state.skaterAX;
      const skaterBX = center + 30 + state.skaterBX;

      const massA = params.massA ?? 80;
      const massB = params.massB ?? 40;

      // Draw Helper center wall
      ctx.fillStyle = "rgba(51, 65, 85, 0.4)";
      ctx.fillRect(center - 2, gY - 140, 4, 140);
      ctx.fillStyle = "#64748b";
      ctx.fillText("Vị trí đẩy ban đầu", center - 40, gY - 145);

      // Draw Skater A (Blue)
      ctx.fillStyle = "#3b82f6";
      ctx.fillRect(skaterAX, gY - 80, 26, 80); // torso
      ctx.fillStyle = "#93c5fd";
      ctx.beginPath();
      ctx.arc(skaterAX + 13, gY - 92, 10, 0, Math.PI * 2); // head
      ctx.fill();

      // Label Mass
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 9px monospace";
      ctx.fillText(`${massA} kg`, skaterAX - 5, gY - 108);

      // Draw Skater B (Pink)
      ctx.fillStyle = "#ec4899";
      ctx.fillRect(skaterBX, gY - 80, 26, 80); // torso
      ctx.fillStyle = "#fbcfe8";
      ctx.beginPath();
      ctx.arc(skaterBX + 13, gY - 92, 10, 0, Math.PI * 2); // head
      ctx.fill();

      // Label Mass
      ctx.fillStyle = "#f8fafc";
      ctx.fillText(`${massB} kg`, skaterBX - 5, gY - 108);

      // Action forces active at push
      if (isPlaying && time < 1.0) {
        const pushForce = params.pushForce ?? 100;
        // Skater A is pushed Left, Skater B is pushed Right
        drawVectorArrow(center - 10, gY - 40, center - 10 - pushForce * 0.5, gY - 40, "#ef4444", `F_pản lực (${pushForce}N)`);
        drawVectorArrow(center + 10, gY - 40, center + 10 + pushForce * 0.5, gY - 40, "#38bdf8", `F_đẩy (${pushForce}N)`);
      }

      // Velocities
      if (Math.abs(state.skaterAVel) > 0.01) {
        drawVectorArrow(skaterAX + 13, gY - 30, skaterAX + 13 + state.skaterAVel * 18, gY - 30, "#ef4444", `v_A`);
      }
      if (Math.abs(state.skaterBVel) > 0.01) {
        drawVectorArrow(skaterBX + 13, gY - 30, skaterBX + 13 + state.skaterBVel * 18, gY - 30, "#38bdf8", `v_B`);
      }

    } else if (simId === "co-hoc-3") {
      // Dynamic Static balanced lever seesaw block
      const pivotX = W / 2;
      const pivotY = H * 0.65;

      // Draw stand support triangle
      ctx.fillStyle = "#475569";
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      ctx.lineTo(pivotX - 30, pivotY + 70);
      ctx.lineTo(pivotX + 30, pivotY + 70);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Beam Seesaw rotation angle based on torque difference
      const wL = params.weightL ?? 100;
      const dL = params.distL ?? 2;
      const dR = params.distR ?? 4;
      
      const torqueL = wL * dL;
      // We assume correct equilibrium happens when torqueR === torqueL
      // Real weight at Right equals a default value.
      // Let's assume right load is 50N
      const wR = Math.round(torqueL / dR);

      // Draw Ruler Beam
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(pivotX - 220, pivotY);
      ctx.lineTo(pivotX + 220, pivotY);
      ctx.stroke();

      // Helper ticks
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1;
      for (let offset = -5; offset <= 5; offset++) {
        const tx = pivotX + offset * 40;
        ctx.beginPath();
        ctx.moveTo(tx, pivotY - 5);
        ctx.lineTo(tx, pivotY + 5);
        ctx.stroke();
        ctx.fillStyle = "#94a3b8";
        ctx.font = "9px monospace";
        ctx.fillText(`${Math.abs(offset)}m`, tx - 6, pivotY + 20);
      }

      // Left Load box
      const leftX = pivotX - dL * 40;
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(leftX - 16, pivotY - 26, 32, 21);
      ctx.strokeStyle = "#d97706";
      ctx.strokeRect(leftX - 16, pivotY - 26, 32, 21);
      ctx.fillStyle = "#1e293b";
      ctx.font = "bold 9px sans-serif";
      ctx.fillText(`${wL}N`, leftX - 10, pivotY - 12);

      // Right Load box
      const rightX = pivotX + dR * 40;
      ctx.fillStyle = "#10b981";
      ctx.fillRect(rightX - 16, pivotY - 26, 32, 21);
      ctx.strokeStyle = "#059669";
      ctx.strokeRect(rightX - 16, pivotY - 26, 32, 21);
      ctx.fillStyle = "#1e293b";
      ctx.fillText(`${wR}N`, rightX - 10, pivotY - 12);

      // Text diagnostics
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 13px sans-serif";
      ctx.fillText(`Tính toán thăng bằng:`, 20, 45);
      ctx.font = "normal 11px monospace";
      ctx.fillText(`Vế trái (M1) = F1 * d1 = ${wL}N * ${dL}m = ${torqueL} N.m`, 20, 65);
      ctx.fillText(`Vế phải (M2) = F2 * d2 = ${wR}N * ${dR}m = ${Math.round(wR * dR)} N.m`, 20, 85);

      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(pivotX, pivotY, 5, 0, Math.PI * 2);
      ctx.fill();

    } else if (simId === "ap-suat-1") {
      const wl = params.waterLevel ?? 60; // range 10 - 100
      const d_density = params.liquidDensity ?? 1000;
      const waterHeightPixels = wl * 1.8;

      // Draw container outlines
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 4;
      
      // Left wide beaker (x: 100 -> 240)
      ctx.beginPath();
      ctx.moveTo(100, 80);
      ctx.lineTo(100, 280);
      ctx.lineTo(240, 280);
      ctx.lineTo(240, 80);
      ctx.stroke();

      // connecting base tube
      ctx.beginPath();
      ctx.moveTo(240, 250);
      ctx.lineTo(400, 250);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(240, 280);
      ctx.lineTo(400, 280);
      ctx.stroke();

      // Right winding narrow flask tube (x: 400 -> 500)
      ctx.beginPath();
      ctx.moveTo(400, 80);
      ctx.lineTo(460, 280);
      ctx.lineTo(520, 280);
      ctx.lineTo(440, 80);
      ctx.stroke();

      // Water fill
      ctx.fillStyle = "rgba(14, 165, 233, 0.45)"; // Blue clear water
      ctx.fillRect(102, 278 - waterHeightPixels, 136, waterHeightPixels); // left
      ctx.fillRect(238, 252, 164, 26); // link
      
      // Polygon for right skewed tube water
      ctx.beginPath();
      const topY = 278 - waterHeightPixels;
      // Interpolate slope for right slanted walls
      const scaleX1 = ( (280 - topY) / 200 ) * 60; // skew correction
      ctx.moveTo(400 + scaleX1, topY);
      ctx.lineTo(460, 278);
      ctx.lineTo(518, 278);
      ctx.lineTo(440 + scaleX1, topY);
      ctx.closePath();
      ctx.fill();

      // Display height equalization text
      ctx.strokeStyle = "rgba(239, 68, 68, 0.6)";
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(60, topY);
      ctx.lineTo(W - 60, topY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "#ef4444";
      ctx.font = "bold 10px monospace";
      ctx.fillText(`Cùng độ cao h = ${wl} cm`, 50, topY - 5);

      // Probe indicator
      const probeY = 278 - waterHeightPixels * 0.6; // place halfway
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(170, probeY, 6, 0, Math.PI * 2);
      ctx.fill();

      // hydrostatic pressure: P = d * g * h
      const currentH = (waterHeightPixels * 0.6) / 100 / 1.8; // meters representation
      const calcP = Math.round(d_density * gravity * currentH);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "normal 11px monospace";
      ctx.fillText(`Áp suất ở độ sâu d: P = ${calcP} N/m² (Pa)`, 185, probeY + 4);

    } else if (simId === "nhiet-hoc-1") {
      // Helium expansion chamber
      const vol = params.gasVolume ?? 2;
      const wallOffset = 40 + vol * 15;

      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 4;
      ctx.strokeRect(wallOffset, 50, W - wallOffset * 2, H - 100);

      // Draw Gas Molecules bouncy balls
      state.gasMolecules.forEach((mol) => {
        // Enforce boundary strictly on display
        if (mol.x < wallOffset + 10) mol.x = wallOffset + 11;
        if (mol.x > W - wallOffset - 10) mol.x = W - wallOffset - 11;

        ctx.fillStyle = mol.color;
        ctx.beginPath();
        ctx.arc(mol.x, mol.y, mol.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      // Overlay text stats
      ctx.fillStyle = "#ea580c";
      ctx.font = "bold 12px sans-serif";
      ctx.fillText(`Nhiệt độ lượng phân tử: ${params.temp}°C`, 50, 40);

    } else if (simId === "dien-hoc-1") {
      const isParallel = params.circuitType === 1;
      const volt = params.voltage ?? 6;

      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 2.5;

      // Draw Battery (Red is +, Black is -)
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(W / 2 - 40, H - 60, 40, 30);
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(W / 2, H - 60, 40, 30);
      // Terminals
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(W / 2 - 20, H - 70, 8, 10);
      ctx.fillRect(W / 2 + 12, H - 70, 8, 10);

      ctx.fillStyle = "#fff";
      ctx.font = "bold 10px monospace";
      ctx.fillText(`${volt}V`, W / 2 - 15, H - 42);

      // Wires routing logic
      ctx.strokeStyle = volt > 0 ? "#facc15" : "#475569";
      ctx.lineWidth = 3.5;

      if (!isParallel) {
        // Series circuit routing rectangle loop: Battery -> Bulb A -> Bulb B -> Battery
        ctx.beginPath();
        ctx.moveTo(W / 2 - 16, H - 70); // source +
        ctx.lineTo(80, H - 70);
        ctx.lineTo(80, 100);
        ctx.lineTo(W - 80, 100);
        ctx.lineTo(W - 80, H - 70);
        ctx.lineTo(W / 2 + 16, H - 70); // source -
        ctx.stroke();

        // Lamps
        drawLamp(ctx, W/2 - 80, 100, volt > 0);
        drawLamp(ctx, W/2 + 80, 100, volt > 0);

      } else {
        // Parallel loops
        ctx.beginPath();
        ctx.moveTo(W / 2 - 16, H - 70);
        ctx.lineTo(80, H - 70);
        ctx.lineTo(80, 80);
        ctx.lineTo(W - 80, 80);
        ctx.lineTo(W - 80, H - 70);
        ctx.lineTo(W / 2 + 16, H - 70);
        ctx.stroke();

        // parallel branch Y
        ctx.beginPath();
        ctx.moveTo(140, 80);
        ctx.lineTo(140, 150);
        ctx.lineTo(W - 140, 150);
        ctx.lineTo(W - 140, 80);
        ctx.stroke();

        drawLamp(ctx, W/2, 80, volt > 0, true);
        drawLamp(ctx, W/2, 150, volt > 0, true);
      }

      // Draw moving current electron dots if active
      if (volt > 0) {
        ctx.fillStyle = "#60a5fa";
        state.electrons.forEach((elec) => {
          // Calculate path xy from progress percentage
          // For series loop perimeter: width=480, height=190, perimeter=1340
          let x = 80;
          let y = 100;
          const perimeter = 1340;
          const s = (elec.progress / 100) * perimeter;

          if (s < 480) {
            x = 80 + s;
            y = 100;
          } else if (s < 670) {
            x = W - 80;
            y = 100 + (s - 480);
          } else if (s < 1150) {
            x = W - 80 - (s - 670);
            y = H - 70;
          } else {
            x = 80;
            y = H - 70 - (s - 1150);
          }

          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    }
  }, [simId, params, isPlaying, time, gravity]);

  // Helper lamp renderer
  const drawLamp = (ctx: CanvasRenderingContext2D, lx: number, ly: number, isOn: boolean, isParallel = false) => {
    // Lamp outline
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2.5;
    ctx.fillStyle = isOn ? "rgba(253, 224, 71, 0.85)" : "#334155";
    ctx.beginPath();
    ctx.arc(lx, ly, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // inner light filament Cross mark
    ctx.strokeStyle = isOn ? "#eab308" : "#475569";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx - 10, ly - 10);
    ctx.lineTo(lx + 10, ly + 10);
    ctx.moveTo(lx + 10, ly - 10);
    ctx.lineTo(lx - 10, ly + 10);
    ctx.stroke();

    // Screw socket base
    ctx.fillStyle = "#64748b";
    ctx.fillRect(lx - 10, ly + 21, 20, 8);
  };

  return (
    <div className="w-full h-full relative" id="physics-canvas-container">
      <canvas
        ref={canvasRef}
        width={640}
        height={360}
        className="w-full h-full block rounded-2xl bg-slate-950/80 shadow-inner"
        id="physics-main-canvas"
      />
    </div>
  );
};
