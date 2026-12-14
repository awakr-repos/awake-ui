'use client';

import { ComponentProps } from 'react';
import clsx from 'clsx';
import './styles.css';

type TextareaProps = ComponentProps<'textarea'>;

export function Textarea({ className, ...props }: TextareaProps) {
  return (
    <textarea
      className={clsx('awake-textarea', className)}
      {...props}
    />
  );
}
