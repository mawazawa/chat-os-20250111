'use client';

import { useEffect, useRef } from 'react';

export interface CanvasOperation {
  type: 'draw' | 'text' | 'image';
  data: DrawData | TextData | ImageData;
}

interface DrawData {
  path: Array<{ x: number; y: number }>;
  color: string;
  width: number;
}

interface TextData {
  text: string;
  x: number;
  y: number;
  font: string;
  color: string;
}

interface ImageData {
  src: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CanvasProps {
  width: number;
  height: number;
  operations: CanvasOperation[];
}

export default function Canvas({ width, height, operations }: CanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Process each operation
    operations.forEach(operation => {
      switch (operation.type) {
        case 'draw': {
          const data = operation.data as DrawData;
          if (data.path.length < 2) return;

          ctx.beginPath();
          ctx.strokeStyle = data.color;
          ctx.lineWidth = data.width;
          ctx.moveTo(data.path[0].x, data.path[0].y);

          for (let i = 1; i < data.path.length; i++) {
            ctx.lineTo(data.path[i].x, data.path[i].y);
          }

          ctx.stroke();
          break;
        }
        case 'text': {
          const data = operation.data as TextData;
          ctx.font = data.font;
          ctx.fillStyle = data.color;
          ctx.fillText(data.text, data.x, data.y);
          break;
        }
        case 'image': {
          const data = operation.data as ImageData;
          const img = new Image();
          img.src = data.src;
          img.onload = () => {
            ctx.drawImage(img, data.x, data.y, data.width, data.height);
          };
          break;
        }
      }
    });
  }, [width, height, operations]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="border rounded-lg"
    />
  );
}