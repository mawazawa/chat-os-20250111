'use client'

import React, { useEffect, useRef, useState } from 'react'
import { motion, useDragControls } from 'framer-motion'
import * as pdfjsLib from 'pdfjs-dist'
import { PDFDocumentProxy } from 'pdfjs-dist/types/src/display/api'
import { ChevronLeft, ChevronRight, Move, X } from 'lucide-react'

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`

interface PDFViewerProps {
  file: File
  onClose: () => void
}

export function PDFViewer({ file, onClose }: PDFViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [numPages, setNumPages] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null)
  const dragControls = useDragControls()

  useEffect(() => {
    const loadPDF = async () => {
      try {
        const arrayBuffer = await file.arrayBuffer()
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
        setPdfDoc(pdf)
        setNumPages(pdf.numPages)
      } catch (error) {
        console.error('Error loading PDF:', error)
      }
    }

    loadPDF()
  }, [file])

  useEffect(() => {
    const renderPage = async () => {
      if (pdfDoc && canvasRef.current) {
        const page = await pdfDoc.getPage(currentPage)
        const viewport = page.getViewport({ scale: 1.5 })
        const canvas = canvasRef.current
        const context = canvas.getContext('2d')

        canvas.height = viewport.height
        canvas.width = viewport.width

        await page.render({
          canvasContext: context!,
          viewport: viewport
        }).promise
      }
    }

    renderPage()
  }, [pdfDoc, currentPage])

  return (
    <motion.div
      drag
      dragControls={dragControls}
      dragMomentum={false}
      className="bg-gray-800 rounded-lg overflow-hidden shadow-lg max-w-3xl w-full"
    >
      <div className="flex justify-between items-center p-4 bg-gray-700 cursor-move"
           onPointerDown={(e) => dragControls.start(e)}
      >
        <span className="text-white flex items-center">
          <Move className="w-5 h-5 mr-2" />
          {file.name} - Page {currentPage} of {numPages}
        </span>
        <button
          onClick={onClose}
          className="text-white hover:text-gray-300"
        >
          <X className="w-6 h-6" />
        </button>
      </div>
      <div className="p-4">
        <canvas ref={canvasRef} className="w-full" />
      </div>
      {numPages > 1 && (
        <div className="flex justify-between items-center p-4 bg-gray-700">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="p-2 bg-blue-500 text-white rounded disabled:opacity-50"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, numPages))}
            disabled={currentPage === numPages}
            className="p-2 bg-blue-500 text-white rounded disabled:opacity-50"
            aria-label="Next page"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}
    </motion.div>
  )
}

