'use client'

import { useState } from 'react';
import dynamic from 'next/dynamic';

// Dynamically import react-pdf components
const Document = dynamic(() => import('react-pdf').then(mod => mod.Document), { ssr: false });
const Page = dynamic(() => import('react-pdf').then(mod => mod.Page), { ssr: false });

// Import pdfjs directly since we need it for configuration
import { pdfjs } from 'react-pdf';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import 'react-pdf/dist/esm/Page/TextLayer.css';

// Set up the worker for PDF.js
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

export interface PDFViewerProps {
  url: string;
  initialPage?: number;
}

export default function PDFViewer({ url, initialPage = 1 }: PDFViewerProps) {
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(initialPage);
  const [scale, setScale] = useState<number>(1.0);
  const [error, setError] = useState<Error | null>(null);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
    setError(null);
  }

  function onDocumentLoadError(error: Error) {
    console.error('Error loading PDF:', error);
    setError(error);
  }

  return (
    <div className="flex flex-col items-center w-full max-w-4xl mx-auto p-4 space-y-4">
      {error ? (
        <div className="text-red-500">Error loading PDF: {error.message}</div>
      ) : (
        <>
          <div className="flex items-center space-x-4 mb-4">
            <button
              onClick={() => setPageNumber(Math.max(1, pageNumber - 1))}
              disabled={pageNumber <= 1}
              className="px-4 py-2 bg-gray-200 rounded-md disabled:opacity-50"
            >
              Previous
            </button>
            <span>
              Page {pageNumber} of {numPages}
            </span>
            <button
              onClick={() => setPageNumber(Math.min(numPages, pageNumber + 1))}
              disabled={pageNumber >= numPages}
              className="px-4 py-2 bg-gray-200 rounded-md disabled:opacity-50"
            >
              Next
            </button>
            <button
              onClick={() => setScale(scale - 0.1)}
              disabled={scale <= 0.5}
              className="px-4 py-2 bg-gray-200 rounded-md disabled:opacity-50"
            >
              Zoom Out
            </button>
            <button
              onClick={() => setScale(scale + 0.1)}
              disabled={scale >= 2.0}
              className="px-4 py-2 bg-gray-200 rounded-md disabled:opacity-50"
            >
              Zoom In
            </button>
          </div>
          <div className="border rounded-lg p-4 bg-white shadow-lg">
            <Document
              file={url}
              onLoadSuccess={onDocumentLoadSuccess}
              onLoadError={onDocumentLoadError}
              loading={<div>Loading PDF...</div>}
            >
              <Page
                pageNumber={pageNumber}
                scale={scale}
                loading={<div>Loading page...</div>}
                error={<div>Error loading page.</div>}
              />
            </Document>
          </div>
        </>
      )}
    </div>
  );
}

