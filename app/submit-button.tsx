'use client';
import { useFormStatus } from 'react-dom';
export default function SubmitButton({
  children,
  className = 'button',
  pendingLabel = 'Please wait…',
}: {
  children: React.ReactNode;
  className?: string;
  pendingLabel?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending} aria-disabled={pending}>
      {pending ? pendingLabel : children}
    </button>
  );
}
