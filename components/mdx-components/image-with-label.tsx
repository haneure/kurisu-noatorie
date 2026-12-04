'use client'

import Image from 'next/image'
import React, { useRef } from 'react'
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

  return (
    <div className='my-8 text-center'>
      <button
        onClick={() => dialogRef.current?.showModal()}
        type='button'
        className='cursor-zoom-in'
      >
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
        className='m-auto w-fit overflow-hidden border-0 bg-transparent p-0 backdrop:bg-black/70 backdrop:backdrop-blur-sm backdrop:transition-colors backdrop:duration-300 backdrop:ease-in-out'
      >
        <div className='relative w-fit text-center'>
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

          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            className={clsx(
              'mx-auto h-auto max-h-[calc(100dvh-12rem)] w-auto max-w-[min(90vw,1000px)] rounded-lg object-contain',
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
          <div className='mt-4 rounded-b-xl bg-black/60 px-5 py-4 text-center text-lg text-white italic backdrop-blur-sm'>
            <p>
              <a href={href} target='_blank' rel='noopener noreferrer'>
                {label}
              </a>
            </p>
          </div>
        </div>
      </dialog>
    </div>
  )
}
