export interface Tool {
  name: string;
  description: string;
  parameters: {
    type: string;
    properties: Record<string, any>;
    required: string[];
  };
}

export interface PDFViewerTool {
  name: 'viewPDF';
  parameters: {
    url: string;
    page?: number;
  };
}

export interface CanvasTool {
  name: 'canvas';
  parameters: {
    width: number;
    height: number;
    operations: Array<{
      type: string;
      data: any;
    }>;
  };
}

export type ToolType = PDFViewerTool | CanvasTool;

export interface ToolCall {
  tool: ToolType;
  parameters: Record<string, any>;
}