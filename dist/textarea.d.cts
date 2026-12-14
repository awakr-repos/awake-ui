import * as react from 'react';
import { ComponentProps } from 'react';

type TextareaProps = ComponentProps<'textarea'>;
declare function Textarea({ className, ...props }: TextareaProps): react.JSX.Element;

export { Textarea };
