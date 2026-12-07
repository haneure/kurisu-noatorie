'use client'

import Image from 'next/image'
import React, { useRef, useState } from 'react'
import clsx from 'clsx'

export default function ImageWithLabel({
  src,
  width,
  height,
  alt,
  label,
  href,
  rounded = 'md',
  className = ''
}: {
  src: string
  width: number
  height: number
  alt: string
  label: string
  href: string
  rounded?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | 'full'
  className?: string
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const previewImageRef = useRef<HTMLImageElement>(null)
  const [previewWidth, setPreviewWidth] = useState<number>()
  const [previewHeight, setPreviewHeight] = useState<number>()

  const [isZoomed, setIsZoomed] = useState(false)
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 })

  const [zoomScale, setZoomScale] = useState(1.5)
  const [zoomOrigin, setZoomOrigin] = useState({ x: 0, y: 0 })

  const updatePreviewWidth = (image: HTMLImageElement) => {
    if (!image.naturalWidth || !image.naturalHeight) return

    const maxWidth = Math.min(window.innerWidth * 0.9, 1000)
    const maxHeight = Math.max(window.innerHeight - 224, 1)
    const scale = Math.min(
      maxWidth / image.naturalWidth,
      maxHeight / image.naturalHeight
    )

    setPreviewWidth(image.naturalWidth * scale)
    setPreviewHeight(image.naturalHeight * scale)
  }

  const openPreview = () => {
    setIsZoomed(false)
    setPanOffset({ x: 0, y: 0 })
    setZoomScale(1.5)

    if (previewImageRef.current?.naturalWidth) {
      updatePreviewWidth(previewImageRef.current)
    }

    dialogRef.current?.showModal()
  }

  const dragStartRef = useRef<{
    pointerX: number
    pointerY: number
    panX: number
    panY: number
  } | null>(null)
  const didDragRef = useRef(false)

  return (
    <div className='my-8 text-center'>
      <button onClick={openPreview} type='button' className='cursor-zoom-in'>
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          className={clsx('mx-auto', {
            'rounded-none': rounded === 'none',
            'rounded-sm': rounded === 'sm',
            'rounded-md': rounded === 'md',
            'rounded-lg': rounded === 'lg',
            'rounded-xl': rounded === 'xl',
            'rounded-2xl': rounded === '2xl',
            'rounded-3xl': rounded === '3xl',
            'rounded-full': rounded === 'full'
          }).concat(' ', className)}
        />
      </button>

      <p className='text-muted-foreground mt-2 text-sm italic'>
        <a
          href={href}
          target='_blank'
          rel='noopener noreferrer'
          className='text-hyperlink hover:underline dark:text-sky-400'
        >
          {label}
        </a>
      </p>

      <dialog
        ref={dialogRef}
        onClick={event => {
          if (event.target === event.currentTarget) {
            dialogRef.current?.close()
          }
        }}
        className='open:animate-in open:fade-in open:zoom-in-95 m-auto w-fit overflow-hidden border-0 bg-transparent p-0 duration-200 ease-out backdrop:bg-black/70 backdrop:backdrop-blur-sm backdrop:transition-colors backdrop:duration-300 backdrop:ease-in-out'
      >
        <div className='flex items-center justify-center gap-3'>
          {isZoomed && (
            <label className='flex h-40 shrink-0 flex-col items-center justify-center gap-2 text-white'>
              <span className='text-xs'>Zoom</span>
              <input
                type='range'
                min={1.5}
                max={3}
                step={0.1}
                value={zoomScale}
                onChange={event => setZoomScale(Number(event.target.value))}
                className='h-32 w-2 accent-sky-400 [direction:rtl] [writing-mode:vertical-lr]'
              />
              <output className='text-xs'>{zoomScale.toFixed(1)}×</output>
            </label>
          )}
          <div
            className='relative text-center'
            style={{
              width: previewWidth ?? Number(width)
            }}
          >
            <div className='flex items-start justify-end p-4'>
              <button
                type='button'
                onClick={() => dialogRef.current?.close()}
                aria-label='Close image preview'
                className='z-10 size-11 cursor-pointer rounded-full bg-white p-3 text-slate-900 transition-colors hover:bg-sky-100'
              >
                X
              </button>
            </div>

            <div
              className={clsx(
                'touch-none overflow-hidden select-none',
                isZoomed
                  ? 'cursor-grab active:cursor-grabbing'
                  : 'cursor-zoom-in'
              )}
              style={{ width: previewWidth, height: previewHeight }}
              onPointerCancel={() => {
                dragStartRef.current = null
                didDragRef.current = false
              }}
              onPointerUp={() => {
                dragStartRef.current = null
              }}
              onPointerMove={event => {
                const dragStart = dragStartRef.current
                if (!dragStart) return

                const deltaX = event.clientX - dragStart.pointerX
                const deltaY = event.clientY - dragStart.pointerY

                if (Math.hypot(deltaX, deltaY) <= 3) return

                didDragRef.current = true
                setPanOffset({
                  x: dragStart.panX + deltaX,
                  y: dragStart.panY + deltaY
                })
              }}
              onPointerDown={event => {
                if (!isZoomed || event.button !== 0) return

                dragStartRef.current = {
                  pointerX: event.clientX,
                  pointerY: event.clientY,
                  panX: panOffset.x,
                  panY: panOffset.y
                }

                didDragRef.current = false
                event.currentTarget.setPointerCapture(event.pointerId)
              }}
              onClick={event => {
                if (didDragRef.current) {
                  didDragRef.current = false
                  return
                }

                if (!isZoomed) {
                  const bounds = event.currentTarget.getBoundingClientRect()
                  setZoomOrigin({
                    x: event.clientX - bounds.left,
                    y: event.clientY - bounds.top
                  })
                }
                setIsZoomed(current => !current)
                setPanOffset({ x: 0, y: 0 })
              }}
            >
              <Image
                ref={previewImageRef}
                src={src}
                alt={alt}
                width={width}
                height={height}
                draggable={false}
                style={{
                  transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${isZoomed ? zoomScale : 1})`,
                  transformOrigin: `${zoomOrigin.x}px ${zoomOrigin.y}px`
                }}
                onLoad={event => updatePreviewWidth(event.currentTarget)}
                className={clsx(
                  'mx-auto block h-auto w-full max-w-full rounded-lg object-contain',
                  {
                    'rounded-none': rounded === 'none',
                    'rounded-sm': rounded === 'sm',
                    'rounded-md': rounded === 'md',
                    'rounded-lg': rounded === 'lg',
                    'rounded-xl': rounded === 'xl',
                    'rounded-2xl': rounded === '2xl',
                    'rounded-3xl': rounded === '3xl',
                    'rounded-full': rounded === 'full'
                  }
                ).concat(' ', className)}
              />
            </div>

            <div className='mt-4 rounded-b-xl bg-black/60 px-5 py-4 text-center text-lg text-white italic backdrop-blur-sm'>
              <p>
                <a href={href} target='_blank' rel='noopener noreferrer'>
                  {label}
                </a>
              </p>
            </div>
          </div>
        </div>
      </dialog>
    </div>
  )
}
