export interface Tool {
  name: string;
  description: string;
  parameters: {
    type: string;
    properties: Record<string, any>;
    required: string[];
  };
}

export interface PDFViewerTool extends Tool {
  name: 'viewPDF';
  parameters: {
    type: 'object';
    properties: {
      url: {
        type: 'string';
        description: 'URL of the PDF to view';
      };
      page?: {
        type: 'number';
        description: 'Page number to view (optional)';
      };
    };
    required: ['url'];
  };
}

export interface CanvasTool extends Tool {
  name: 'canvas';
  parameters: {
    type: 'object';
    properties: {
      width: {
        type: 'number';
        description: 'Width of the canvas';
      };
      height: {
        type: 'number';
        description: 'Height of the canvas';
      };
      operations: {
        type: 'array';
        items: {
          type: 'object';
          properties: {
            type: {
              type: 'string';
              enum: ['draw', 'text', 'image'];
            };
            data: {
              type: 'object';
            };
          };
        };
      };
    };
    required: ['width', 'height', 'operations'];
  };
}

export type ToolType = PDFViewerTool | CanvasTool;

export interface ToolCall {
  tool: ToolType;
  parameters: Record<string, any>;
}