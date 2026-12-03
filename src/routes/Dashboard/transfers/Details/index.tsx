import { useState } from "react";
import { Check, ChevronLeft, Truck } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";
import { parseApiError } from "@/api/api";
import {
  useCancelTransfer,
  useMarkTransferSent,
  useReceiveTransfer,
  useTransfer,
} from "@/routes/Dashboard/transfers/transfersApi";
import TransferBanner from "@/routes/Dashboard/transfers/transfer-banner";
import TransferItems from "@/routes/Dashboard/transfers/transfer-items";
import TransferTimeline from "@/routes/Dashboard/transfers/transfer-timeline";
import {
  itemKey,
  totalQuantity,
} from "@/routes/Dashboard/transfers/transfer-utils";

const BUTTON_BASE =
  "flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-b2-regular font-semibold disabled:cursor-not-allowed disabled:opacity-50";
const PRIMARY = `${BUTTON_BASE} bg-primary-base text-text-inverse hover:bg-primary-hover`;
const GRAY_OUTLINE = `${BUTTON_BASE} border border-border-default bg-background-main text-text-primary hover:bg-background-card`;
const GREEN_OUTLINE = `${BUTTON_BASE} border border-primary-base bg-background-main text-primary-base hover:bg-primary-subtle`;
// The desktop Edit button has softer corners than the pill buttons, as in the design
const EDIT_DESKTOP = GRAY_OUTLINE.replace("rounded-full", "rounded-xl");

export default function TransferDetail() {
  const { transferId } = useParams();
  const navigate = useNavigate();
  const {
    data: transfer,
    isPending,
    isError,
    refetch,
  } = useTransfer(transferId);

  const receive = useReceiveTransfer();
  const markSent = useMarkTransferSent();
  const cancel = useCancelTransfer();

  // Set while the "Different amount arrived" amounts are being typed in
  const [arrivedDraft, setArrivedDraft] = useState<Record<
    string,
    number
  > | null>(null);

  if (isPending) {
    return (
      <div className="p-4 md:p-0 md:[zoom:0.8]">
        <div className="h-10 w-48 animate-pulse rounded-lg bg-background-card" />
        <div className="mt-5 h-32 animate-pulse rounded-2xl bg-background-card" />
        <div className="mt-4 h-48 animate-pulse rounded-2xl bg-background-card" />
      </div>
    );
  }

  if (isError || !transfer) {
    return (
      <div className="flex flex-col items-center gap-3 p-10 text-center">
        <h1 className="text-xl font-bold text-text-primary">
          We could not load this transfer
        </h1>
        <p className="max-w-[360px] text-b2-regular text-text-secondary">
          It may have been removed, or the link may be wrong.
        </p>
        <div className="flex gap-4 text-b2-regular font-semibold">
          <button
            type="button"
            onClick={() => refetch()}
            className="text-primary-base hover:underline"
          >
            Try again
          </button>
          <Link to="/transfers" className="text-primary-base hover:underline">
            Back to transfers
          </Link>
        </div>
      </div>
    );
  }

  const { status } = transfer;
  const isInTransit = status === "in_transit";
  const total = totalQuantity(transfer.items);
  const isEditingArrived = isInTransit && arrivedDraft !== null;

  // How many are confirmed as arrived (all of them, unless amounts were typed in)
  const arrivedTotal = isEditingArrived
    ? transfer.items.reduce(
        (sum, item) => sum + (arrivedDraft[itemKey(item)] ?? item.quantity),
        0,
      )
    : total;

  const actionError = [receive, markSent, cancel].find((m) => m.isError)?.error;

  const startDifferentAmount = () =>
    setArrivedDraft(
      Object.fromEntries(
        transfer.items.map((item) => [itemKey(item), item.quantity]),
      ),
    );

  const confirmReceived = () =>
    receive.mutate(
      { id: transfer.id, arrived: arrivedDraft ?? undefined },
      { onSuccess: () => setArrivedDraft(null) },
    );

  const handleMarkSent = () => markSent.mutate(transfer.id);

  const handleCancel = () => {
    const sure = window.confirm(
      `Cancel ${transfer.code}? Nothing has left ${transfer.from} yet, so no stock changes.`,
    );
    if (!sure) return;
    cancel.mutate(transfer.id, {
      onSuccess: () => navigate("/transfers", { replace: true }),
    });
  };

  const editPath = `/transfers/${transfer.id}/edit`;
  const confirmLabel = receive.isPending
    ? "Confirming..."
    : isEditingArrived
      ? `Confirm ${arrivedTotal} received`
      : `Confirm all ${total} received`;

  // Buttons next to the page title (desktop)
  const headerActions =
    status === "pending" ? (
      <>
        <Link to={editPath} className={EDIT_DESKTOP}>
          Edit
        </Link>
        <button
          type="button"
          onClick={handleMarkSent}
          disabled={markSent.isPending}
          className={PRIMARY}
        >
          <Truck size={16} aria-hidden="true" />
          {markSent.isPending ? "Marking as sent..." : "Mark as sent"}
        </button>
      </>
    ) : status === "received" ? (
      <Link to="/locations" className={GRAY_OUTLINE}>
        View {transfer.to} stock
      </Link>
    ) : null;

  // Content under the items list (desktop)
  const desktopFooter =
    status === "pending" ? (
      <button
        type="button"
        onClick={handleCancel}
        disabled={cancel.isPending}
        className="text-b2-regular font-semibold text-destructive disabled:opacity-50"
      >
        {cancel.isPending ? "Cancelling..." : "Cancel transfer"}
      </button>
    ) : isInTransit ? (
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={
            isEditingArrived
              ? () => setArrivedDraft(null)
              : startDifferentAmount
          }
          disabled={receive.isPending}
          className={GRAY_OUTLINE}
        >
          {isEditingArrived ? "Cancel" : "Different amount arrived"}
        </button>
        <button
          type="button"
          onClick={confirmReceived}
          disabled={receive.isPending}
          className={PRIMARY}
        >
          <Check size={16} aria-hidden="true" />
          {confirmLabel}
        </button>
      </div>
    ) : null;

  // Buttons at the bottom of the page (mobile)
  const mobileActions =
    status === "pending" ? (
      <>
        <button
          type="button"
          onClick={handleCancel}
          disabled={cancel.isPending}
          className="text-center text-b2-regular font-semibold text-destructive disabled:opacity-50"
        >
          {cancel.isPending ? "Cancelling..." : "Cancel transfer"}
        </button>
        <button
          type="button"
          onClick={handleMarkSent}
          disabled={markSent.isPending}
          className={PRIMARY}
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full border border-white">
            <Check size={12} aria-hidden="true" />
          </span>
          {markSent.isPending ? "Marking as sent..." : "Mark as sent"}
        </button>
        <Link to={editPath} className={GREEN_OUTLINE}>
          Edit
        </Link>
      </>
    ) : isInTransit ? (
      <>
        <button
          type="button"
          onClick={confirmReceived}
          disabled={receive.isPending}
          className={PRIMARY}
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full border border-white">
            <Check size={12} aria-hidden="true" />
          </span>
          {confirmLabel}
        </button>
        <button
          type="button"
          onClick={
            isEditingArrived
              ? () => setArrivedDraft(null)
              : startDifferentAmount
          }
          disabled={receive.isPending}
          className={GREEN_OUTLINE}
        >
          {isEditingArrived ? "Cancel" : "Different amount arrived?"}
        </button>
      </>
    ) : (
      <Link to="/locations" className={GRAY_OUTLINE}>
        View {transfer.to} stock
      </Link>
    );

  return (
    <div className="p-4 md:p-0 md:[zoom:0.8]">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/transfers"
            aria-label="Back to transfers"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-background-main text-text-primary"
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </Link>

          <div className="hidden md:block">
            <p className="text-b3-regular text-text-secondary">Transfers</p>
            <h1 className="text-h4-bold text-text-primary">{transfer.code}</h1>
          </div>
        </div>

        <h1 className="text-b2-regular text-text-secondary md:hidden">
          {transfer.code}
        </h1>

        {headerActions && (
          <div className="hidden items-center gap-3 md:flex">
            {headerActions}
          </div>
        )}
      </div>

      {actionError && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-b2-regular text-red-700"
        >
          That did not work. {parseApiError(actionError).message}
        </p>
      )}

      {/* Body */}
      <div className="mt-5 flex flex-col gap-4">
        {isInTransit && <TransferBanner transfer={transfer} />}

        <div
          className={`grid gap-4 md:items-start ${
            isInTransit ? "md:grid-cols-[3fr_7fr]" : "md:grid-cols-2"
          }`}
        >
          <div className="flex flex-col gap-4">
            {!isInTransit && <TransferBanner transfer={transfer} />}
            <TransferTimeline
              transfer={transfer}
              title={isInTransit ? "Progress" : undefined}
            />
          </div>

          <TransferItems
            transfer={transfer}
            footer={desktopFooter}
            arrivedDraft={isEditingArrived ? arrivedDraft : null}
            onArrivedChange={(key, value) =>
              setArrivedDraft((previous) => ({
                ...(previous ?? {}),
                [key]: value,
              }))
            }
          />
        </div>
      </div>

      {/* Buttons at the bottom (mobile) */}
      <div className="mt-6 flex flex-col gap-3 md:hidden">{mobileActions}</div>
    </div>
  );
}
