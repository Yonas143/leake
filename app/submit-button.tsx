'use client';
import { useFormStatus } from 'react-dom';
export default function SubmitButton({ children, className = 'button' }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" className={className} disabled={pending} aria-disabled={pending}>{pending ? 'Please wait…' : children}</button>;
}
