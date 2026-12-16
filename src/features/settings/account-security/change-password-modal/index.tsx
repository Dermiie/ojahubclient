import Modal from "@/components/ui/modal";
import ChangePasswordForm from "@/components/change-password-form";

export default function ChangePasswordModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="change password"
      description="Use at least 8 characters, an uppercase letter and a number"
    >
      {open && <ChangePasswordForm onDone={onClose} />}
    </Modal>
  );
}
