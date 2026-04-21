import type {
  InputHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

import { cn } from "@/lib/utils";

type BaseFieldProps = {
  label: string;
  hint?: string;
  className?: string;
};

type InputProps = BaseFieldProps & InputHTMLAttributes<HTMLInputElement>;
type TextareaProps = BaseFieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>;

const fieldBase =
  "w-full border-0 border-b border-outline-variant bg-transparent px-0 py-4 text-lg text-on-surface placeholder:text-on-surface-variant/30 focus:border-primary focus:outline-none";

export function Input({ label, hint, className, ...props }: InputProps) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
        {label}
      </span>
      <input className={fieldBase} {...props} />
      {hint ? <span className="mt-2 block text-xs text-on-surface-variant/70">{hint}</span> : null}
    </label>
  );
}

export function Textarea({ label, hint, className, ...props }: TextareaProps) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
        {label}
      </span>
      <textarea className={cn(fieldBase, "min-h-28 resize-y")} {...props} />
      {hint ? <span className="mt-2 block text-xs text-on-surface-variant/70">{hint}</span> : null}
    </label>
  );
}

