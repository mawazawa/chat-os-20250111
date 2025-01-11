'use client';

import { useEffect, useRef } from 'react';

interface CanvasOperation {
  type: 'draw' | 'text' | 'image';
  data: any;
}

interface CanvasProps {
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

    // Execute operations
    operations.forEach(operation => {
      switch (operation.type) {
        case 'draw':
          handleDrawOperation(ctx, operation.data);
          break;
        case 'text':
          handleTextOperation(ctx, operation.data);
          break;
        case 'image':
          handleImageOperation(ctx, operation.data);
          break;
      }
    });
  }, [width, height, operations]);

  function handleDrawOperation(ctx: CanvasRenderingContext2D, data: any) {
    const { path, strokeStyle = 'black', lineWidth = 2 } = data;

    if (!path || path.length < 2) return;

    ctx.beginPath();
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;

    ctx.moveTo(path[0].x, path[0].y);
    for (let i = 1; i < path.length; i++) {
      ctx.lineTo(path[i].x, path[i].y);
    }

    ctx.stroke();
  }

  function handleTextOperation(ctx: CanvasRenderingContext2D, data: any) {
    const {
      text,
      x,
      y,
      font = '16px Arial',
      fillStyle = 'black',
      textAlign = 'left',
      textBaseline = 'top'
    } = data;

    ctx.font = font;
    ctx.fillStyle = fillStyle;
    ctx.textAlign = textAlign as CanvasTextAlign;
    ctx.textBaseline = textBaseline as CanvasTextBaseline;
    ctx.fillText(text, x, y);
  }

  async function handleImageOperation(ctx: CanvasRenderingContext2D, data: any) {
    const { src, x, y, width, height } = data;

    if (!src) return;

    try {
      const img = new Image();
      img.src = src;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });
      ctx.drawImage(img, x, y, width, height);
    } catch (error) {
      console.error('Error loading image:', error);
    }
  }

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="border rounded-lg bg-white shadow-lg"
    />
  );
}