'use client'

import React, { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { FileIcon, UploadIcon } from 'lucide-react'
import { useDropzone } from 'react-dropzone'

interface PDFDropZoneProps {
  onFileAccepted: (file: File) => void
}

export function PDFDropZone({ onFileAccepted }: PDFDropZoneProps) {
  const [isDragging, setIsDragging] = useState(false)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onFileAccepted(acceptedFiles[0])
    }
  }, [onFileAccepted])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    multiple: false
  })

  return (
    <motion.div
      {...getRootProps()}
      initial={{ scale: 1 }}
      animate={{ scale: isDragActive ? 1.05 : 1 }}
      className="relative w-full h-32 border-2 border-dashed rounded-lg overflow-hidden cursor-pointer"
      style={{
        borderColor: isDragActive ? '#3b82f6' : '#4b5563',
        background: `radial-gradient(circle, ${isDragActive ? '#3b82f680' : '#4b556380'} 0%, transparent 70%)`
      }}
      onMouseEnter={() => setIsDragging(true)}
      onMouseLeave={() => setIsDragging(false)}
    >
      <input {...getInputProps()} />
      <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-300">
        <UploadIcon className="w-10 h-10 mb-2" />
        <p className="text-sm">Drag & drop a PDF file here, or click to select</p>
      </div>
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: isDragging ? 1 : 0 }}
        transition={{ duration: 0.2 }}
      >
        <FileIcon className="w-16 h-16 text-blue-500" />
      </motion.div>
    </motion.div>
  )
}

