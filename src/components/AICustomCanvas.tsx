import React, { useRef, useEffect, useState } from "react";

interface VisualComponent {
  type: string;
  x?: string | number;
  y?: string | number;
  width?: string | number;
  height?: string | number;
  radius?: string | number;
  color?: string;
  label?: string;
  fromX?: string | number;
  fromY?: string | number;
  toX?: string | number;
  toY?: string | number;
  count?: number;
  speedExpr?: string;
}

interface AICustomCanvasProps {
  visualComponents: VisualComponent[];
  params: Record<string, number>;
  isPlaying: boolean;
  time: number;
}

export const AICustomCanvas: React.FC<AICustomCanvasProps> = ({
  visualComponents,
  params,
  isPlaying,
  time,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Keep continuous particle states
  const particlesRef = useRef<
    Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      color: string;
    }>
  >([]);

  // Initialize particles once if count decreases or increases
  const particlesCount = visualComponents.find((c) => c.type === "particles")?.count || 0;
  const particlesColor = visualComponents.find((c) => c.type === "particles")?.color || "#f97316";

  useEffect(() => {
    if (particlesCount > 0) {
      const items = [];
      for (let i = 0; i < particlesCount; i++) {
        items.push({
          x: 150 + Math.random() * 340,
          y: 90 + Math.random() * 180,
          vx: Math.random() - 0.5,
          vy: Math.random() - 0.5,
          color: particlesColor,
        });
      };
      particlesRef.current = items;
    } else {
      particlesRef.current = [];
    }
  }, [particlesCount, particlesColor]);

  // Safe Math & Variable evaluator helper
  const evaluateValue = (
    expr: string | number | undefined,
    currentParams: Record<string, number>,
    currentTime: number
  ): number => {
    if (expr === undefined) return 0;
    if (typeof expr === "number") return expr;
    if (!expr) return 0;

    try {
      let temp = String(expr).trim();
      
      // Replace params syntax (e.g. params.force -> 50)
      Object.keys(currentParams).forEach((key) => {
        temp = temp.replaceAll(`params.${key}`, String(currentParams[key]));
      });

      // Replace time variable
      temp = temp.replaceAll("time", String(currentTime));

      // Replace common JavaScript safe references
      temp = temp.replaceAll("Math.sin", "sin_placeholder");
      temp = temp.replaceAll("Math.cos", "cos_placeholder");
      temp = temp.replaceAll("Math.abs", "abs_placeholder");

      // Now substitute placeholders to safe localized formulas
      temp = temp.replaceAll("sin_placeholder", "Math.sin");
      temp = temp.replaceAll("cos_placeholder", "Math.cos");
      temp = temp.replaceAll("abs_placeholder", "Math.abs");

      // Strict sanitization - only keep numbers, basic operators, Math functions, spaces and parenthesis
      const sanitized = temp.replace(/[^0-9+\-*/().\s,]|Math\.[a-z]+/gi, (match) => {
        // Only allow specific Math methods safely
        if (match === "Math.sin" || match === "Math.cos" || match === "Math.abs" || match === "Math.PI") {
          return match;
        }
        return "";
      });

      // Check if sanitized is empty or has mismatched parentheses
      if (!sanitized.trim()) return 0;

      // Safe isolated function execution
      const result = Function(`"use strict"; return (${sanitized})`)();
      return typeof result === "number" && !isNaN(result) ? result : 0;
    } catch (e) {
      return 0;
    }
  };

  // Render loop driven by standard timer properties
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Default fill background if no background component specified
    const hasBackground = visualComponents.some((c) => c.type === "background");
    if (!hasBackground) {
      ctx.fillStyle = "#090d16";
      ctx.fillRect(0, 0, W, H);
    }

    // Update kinetic particle speeds if active
    const particlesComponent = visualComponents.find((c) => c.type === "particles");
    if (particlesComponent && isPlaying) {
      const speed = evaluateValue(particlesComponent.speedExpr, params, time);
      const speedMultiplier = Math.max(0.1, speed) * 3;

      particlesRef.current.forEach((p) => {
        p.x += p.vx * speedMultiplier;
        p.y += p.vy * speedMultiplier;

        // Container bounds or default canvas bounds (x: 130 -> 510, y: 70 -> 290)
        if (p.x < 130 || p.x > 510) {
          p.vx = -p.vx;
          p.x = p.x < 130 ? 131 : 509;
        }
        if (p.y < 70 || p.y > 290) {
          p.vy = -p.vy;
          p.y = p.y < 70 ? 71 : 289;
        }
      });
    }

    // DRAW ALL DYNAMIC COMPONENTS IN ORDER
    visualComponents.forEach((comp) => {
      ctx.save();

      if (comp.type === "background") {
        ctx.fillStyle = comp.color || "#0b0f19";
        ctx.fillRect(0, 0, W, H);

        // draw background stars for atmospheric style
        ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
        for (let i = 0; i < 15; i++) {
          ctx.fillRect((i * 117 + 43) % W, (i * 89 + 17) % (H - 50), 2, 2);
        }
      } 
      
      else if (comp.type === "ground") {
        const gy = evaluateValue(comp.y, params, time) || 280;
        const color = comp.color || "#1e1b4b";

        const grad = ctx.createLinearGradient(0, gy, 0, H);
        grad.addColorStop(0, color);
        grad.addColorStop(1, "#020617");
        ctx.fillStyle = grad;
        ctx.fillRect(0, gy, W, H - gy);

        // Grid pattern on ground
        ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
        ctx.lineWidth = 1;
        for (let x = 0; x < W; x += 40) {
          ctx.beginPath();
          ctx.moveTo(x, gy);
          ctx.lineTo(x, H);
          ctx.stroke();
        }
      } 
      
      else if (comp.type === "container") {
        const cx = evaluateValue(comp.x, params, time);
        const cy = evaluateValue(comp.y, params, time);
        const cw = evaluateValue(comp.width, params, time) || 100;
        const ch = evaluateValue(comp.height, params, time) || 100;

        ctx.strokeStyle = comp.color || "#475569";
        ctx.lineWidth = 4;
        ctx.strokeRect(cx, cy, cw, ch);
      } 
      
      else if (comp.type === "liquid") {
        const lx = evaluateValue(comp.x, params, time);
        const ly = evaluateValue(comp.y, params, time);
        const lw = evaluateValue(comp.width, params, time) || 100;
        const lh = evaluateValue(comp.height, params, time) || 100;

        ctx.fillStyle = comp.color || "rgba(14, 165, 233, 0.4)";
        // Liquid rises from bottom
        ctx.fillRect(lx, ly, lw, lh);
      } 
      
      else if (comp.type === "box") {
        const bx = evaluateValue(comp.x, params, time);
        const by = evaluateValue(comp.y, params, time);
        const bw = evaluateValue(comp.width, params, time) || 60;
        const bh = evaluateValue(comp.height, params, time) || 60;

        // Draw shadow
        ctx.shadowColor = "rgba(0, 0, 0, 0.4)";
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 4;

        ctx.fillStyle = comp.color || "#a855f7";
        ctx.fillRect(bx, by, bw, bh);

        // Inner frame border
        ctx.shadowBlur = 0; // reset
        ctx.shadowOffsetY = 0;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, bw, bh);

        if (comp.label) {
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 11px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(comp.label, bx + bw / 2, by + bh / 2 + 4);
        }
      } 
      
      else if (comp.type === "circle") {
        const cx = evaluateValue(comp.x, params, time);
        const cy = evaluateValue(comp.y, params, time);
        const cr = evaluateValue(comp.radius, params, time) || 15;

        ctx.fillStyle = comp.color || "#f43f5e";
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        if (comp.label) {
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 9px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(comp.label, cx, cy - cr - 6);
        }
      } 
      
      else if (comp.type === "wheel") {
        const wx = evaluateValue(comp.x, params, time);
        const wy = evaluateValue(comp.y, params, time);
        const wr = evaluateValue(comp.radius, params, time) || 12;

        ctx.fillStyle = "#1e293b";
        ctx.strokeStyle = comp.color || "#f8fafc";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(wx, wy, wr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // spokes for rotation animation representation
        const rotationAngle = time * 5;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
        ctx.beginPath();
        ctx.moveTo(wx + wr * Math.cos(rotationAngle), wy + wr * Math.sin(rotationAngle));
        ctx.lineTo(wx - wr * Math.cos(rotationAngle), wy - wr * Math.sin(rotationAngle));
        ctx.moveTo(wx + wr * Math.cos(rotationAngle + Math.PI/2), wy + wr * Math.sin(rotationAngle + Math.PI/2));
        ctx.lineTo(wx - wr * Math.cos(rotationAngle + Math.PI/2), wy - wr * Math.sin(rotationAngle + Math.PI/2));
        ctx.stroke();
      } 
      
      else if (comp.type === "vector") {
        const fromX = evaluateValue(comp.fromX, params, time);
        const fromY = evaluateValue(comp.fromY, params, time);
        const toX = evaluateValue(comp.toX, params, time);
        const toY = evaluateValue(comp.toY, params, time);
        const color = comp.color || "#fb923c";

        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 3;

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

        if (comp.label) {
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 10px sans-serif";
          ctx.fillText(comp.label, fromX + (toX - fromX) / 2 - 15, fromY - 8);
        }
      } 
      
      else if (comp.type === "text") {
        const tx = evaluateValue(comp.x, params, time);
        const ty = evaluateValue(comp.y, params, time);
        const color = comp.color || "#ffffff";

        ctx.fillStyle = color;
        ctx.font = "600 12px sans-serif";
        ctx.fillText(comp.label || "", tx, ty);
      } 
      
      else if (comp.type === "particles" && particlesRef.current.length > 0) {
        particlesRef.current.forEach((p) => {
          ctx.fillStyle = p.color || "#fb923c";
          ctx.beginPath();
          ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
          ctx.fill();

          // simple glowing envelope
          ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
          ctx.lineWidth = 1;
          ctx.stroke();
        });
      }

      ctx.restore();
    });

    // Draw UI container outline frame to align style
    ctx.strokeStyle = "rgba(255,255,255,0.15)";
    ctx.lineWidth = 1;
    ctx.strokeRect(4, 4, W - 8, H - 8);

  }, [visualComponents, params, isPlaying, time]);

  return (
    <div className="w-full h-full relative" id="ai-physics-canvas-container">
      <canvas
        ref={canvasRef}
        width={640}
        height={360}
        className="w-full h-full block rounded-2xl bg-slate-950/90 shadow-2xl transition-all duration-300"
        id="ai-physics-canvas-screen"
      />
    </div>
  );
};
