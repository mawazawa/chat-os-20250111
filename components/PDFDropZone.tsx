'use client'

import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion } from 'framer-motion'

interface PDFDropZoneProps {
  onFileAccepted: (file: File) => void
}

export default function PDFDropZone({ onFileAccepted }: PDFDropZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onFileAccepted(acceptedFiles[0])
    }
  }, [onFileAccepted])

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    maxFiles: 1,
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false)
  })

  const dropzoneProps = getRootProps()

  return (
    <div
      {...dropzoneProps}
      className={`p-6 border-2 border-dashed rounded-lg text-center cursor-pointer transition-all duration-200 ${
        isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-600 hover:border-blue-500'
      }`}
    >
      <input {...getInputProps()} />
      <motion.div
        initial={{ scale: 1 }}
        animate={{ scale: isDragActive ? 1.05 : 1 }}
        transition={{ duration: 0.2 }}
      >
        <p className="text-lg mb-2">Drop your PDF here, or click to select</p>
        <p className="text-sm text-gray-500">Only PDF files are accepted</p>
      </motion.div>
    </div>
  )
}

