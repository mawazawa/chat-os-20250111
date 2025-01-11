'use client';

import dynamic from 'next/dynamic';
import { ToolCall, PDFViewerTool, CanvasTool } from '@/types/tools';
import type { PDFViewerProps } from './PDFViewer';
import type { CanvasProps } from './Canvas';

const PDFViewer = dynamic<PDFViewerProps>(() => import('./PDFViewer'), { ssr: false });
const Canvas = dynamic<CanvasProps>(() => import('./Canvas'), { ssr: false });

interface ToolRendererProps {
  tool: ToolCall;
}

export default function ToolRenderer({ tool }: ToolRendererProps) {
  switch (tool.tool.name) {
    case 'viewPDF': {
      const pdfTool = tool.tool as PDFViewerTool;
      return (
        <PDFViewer
          url={tool.parameters.url}
          initialPage={tool.parameters.page}
        />
      );
    }
    case 'canvas': {
      const canvasTool = tool.tool as CanvasTool;
      return (
        <Canvas
          width={tool.parameters.width}
          height={tool.parameters.height}
          operations={tool.parameters.operations}
        />
      );
    }
    default:
      return (
        <div className="text-red-500">
          Unknown tool type: {tool.tool.name}
        </div>
      );
  }
}