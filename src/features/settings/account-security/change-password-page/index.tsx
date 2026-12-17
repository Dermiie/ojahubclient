import { useNavigate } from 'react-router';
import { ChevronLeft } from 'lucide-react';
import ChangePasswordForm from '@/components/change-password-form';

export default function ChangePasswordPage() {
  const navigate = useNavigate();

  return (
    <>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="flex size-11.5 shrink-0 items-center justify-center rounded-full border border-border-default"
        >
          <ChevronLeft className="size-5" />
        </button>
        <div className="flex flex-col">
          <h1 className="text-[24px] leading-tight font-bold">
            Change password
          </h1>
          <p className="text-xs text-text-secondary">
            We'll email you a code to confirm it's you
          </p>
        </div>
      </div>
      <div className="mx-auto w-full max-w-lg space-y-6 lg:p-6 border border-border-subtle rounded-2xl">
        <ChangePasswordForm onDone={() => navigate(-1)} />
      </div>
    </>
  );
}
