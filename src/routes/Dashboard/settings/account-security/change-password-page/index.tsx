import { useNavigate } from "react-router";
import ChangePasswordForm from "@/components/change-password-form";
import { IoChevronBackOutline } from "react-icons/io5";

export default function ChangePasswordPage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="flex size-11.5 shrink-0 items-center justify-center rounded-full border border-border-default"
        >
          <IoChevronBackOutline className="size-5" />
        </button>
        <div>
          <h1 className="text-[24px] font-bold leading-tight">
            Change password
          </h1>
          <p className="text-xs text-gray-500">
            Use at least 8 characters, an uppercase letter and a number
          </p>
        </div>
      </div>

      <ChangePasswordForm onDone={() => navigate(-1)} />
    </div>
  );
}
