'use client';

import { ToolCall } from '@/types/tools';
import { PDFViewer } from './PDFViewer';
import dynamic from 'next/dynamic';

// Dynamically import Canvas with no SSR
const Canvas = dynamic(() => import('./Canvas'), { ssr: false });

interface ToolRendererProps {
  toolCall: ToolCall;
}

export function ToolRenderer({ toolCall }: ToolRendererProps) {
  const { tool, parameters } = toolCall;

  switch (tool.name) {
    case 'viewPDF':
      return (
        <PDFViewer
          url={parameters.url}
          initialPage={parameters.page}
        />
      );
    case 'canvas':
      return (
        <Canvas
          width={parameters.width}
          height={parameters.height}
          operations={parameters.operations}
        />
      );
    default:
      return (
        <div className="text-red-500">
          Unknown tool: {tool.name}
        </div>
      );
  }
}