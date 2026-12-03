import { Plus } from "lucide-react";
import { Link } from "react-router";
import stockLogo from "@/assets/icons/stock-logo.svg";
import { parseApiError } from "@/api/api";
import {
  useConfirmTransferReceived,
  useTransfers,
  type TransferStatus,
} from "@/routes/Dashboard/transfers/transfersApi";
import moveStockIcon from "@/assets/icons/move-stock.svg";
import noTransfersIllustration from "@/assets/icons/no-transfers.svg";
import StockTabs from "@/routes/Dashboard/stock-tabs";
import TransferColumn from "@/routes/Dashboard/transfers/transfer-column";
import TransfersMobile from "@/routes/Dashboard/transfers/transfers-mobile";
import { newestFirst } from "@/routes/Dashboard/transfers/transfer-utils";

const COLUMNS: TransferStatus[] = ["pending", "in_transit", "received"];

export default function Transfers() {
  const {
    data: transfers = [],
    isPending,
    isError,
    error,
    refetch,
  } = useTransfers();
  const confirm = useConfirmTransferReceived();

  // The "No transfers yet" screen: only when the list loaded and nothing exists at all
  const isEmpty = !isPending && !isError && transfers.length === 0;

  return (
    // The dashboard layout already pads the page on desktop, so only mobile adds its own
    <div className="p-4 md:p-0 md:[zoom:0.8]">
      {/* Header: mobile */}
      <div className="flex items-center justify-between md:hidden">
        <div className="flex items-center gap-2">
          <img
            src={stockLogo}
            alt="Ojahub"
            className="h-9 w-9 object-contain"
          />
          <h1 className="text-h4-bold text-text-primary">Stock</h1>
        </div>

        <Link
          to="/transfers/new"
          aria-label="Move stock"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-base text-text-inverse hover:bg-primary-hover"
        >
          <Plus size={20} aria-hidden="true" />
        </Link>
      </div>

      {/* Header: desktop */}
      <div className="hidden items-start justify-between md:flex">
        <div>
          <p className="text-b3-regular text-text-secondary">Stocks</p>
          <h1 className="mt-1 text-h4-bold text-text-primary">Transfers</h1>
        </div>

        <Link
          to="/transfers/new"
          className="flex items-center gap-2 rounded-full bg-primary-base px-3.5 py-2 text-[13px] font-semibold text-text-inverse hover:bg-primary-hover"
        >
          <img
            src={moveStockIcon}
            alt=""
            className="h-4 w-4 brightness-0 invert"
          />
          Move stock
        </Link>
      </div>

      {/* Tabs */}
      <div className="mt-4 md:hidden">
        <StockTabs fullWidth />
      </div>
      {!isEmpty && (
        <div className="mt-6 hidden md:block">
          <StockTabs />
        </div>
      )}

      {/* Messages from the server */}
      {isError && (
        <div
          role="alert"
          className="mt-6 flex items-center justify-between gap-4 rounded-xl bg-red-50 px-4 py-3 text-b2-regular text-red-700"
        >
          <span>Could not load transfers. {parseApiError(error).message}</span>
          <button
            type="button"
            onClick={() => refetch()}
            className="font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}
      {confirm.isError && (
        <p
          role="alert"
          className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-b2-regular text-red-700"
        >
          Could not confirm this transfer.{" "}
          {parseApiError(confirm.error).message}
        </p>
      )}

      {isEmpty ? (
        <EmptyTransfers />
      ) : (
        <>
          {/* Mobile layout */}
          <div className="mt-5 md:hidden">
            <TransfersMobile transfers={transfers} isLoading={isPending} />
          </div>

          {/* Desktop layout: three columns */}
          <div className="mt-12 hidden items-start gap-6 md:grid md:grid-cols-3">
            {COLUMNS.map((status) => (
              <TransferColumn
                key={status}
                status={status}
                transfers={transfers
                  .filter((transfer) => transfer.status === status)
                  .sort(newestFirst)}
                isLoading={isPending}
                confirmingId={confirm.isPending ? confirm.variables : null}
                onConfirm={(id) => confirm.mutate(id)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// Shown when no transfer exists yet (desktop has the dashed box, mobile does not)
function EmptyTransfers() {
  return (
    <div className="mt-10 flex flex-col items-center text-center md:mt-6 md:min-h-[336px] md:justify-center md:rounded-3xl md:border md:border-dashed md:border-border-default md:p-10">
      <img src={noTransfersIllustration} alt="" className="w-40" />

      <h2 className="mt-4 text-h5-bold text-text-primary">No transfers yet</h2>
      <p className="mt-2 max-w-[300px] text-b2-regular text-text-secondary md:max-w-[340px]">
        When you move goods between locations, they show here, so you can
        confirm exactly what arrived.
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/transfers/new"
          className="flex items-center gap-2 rounded-full bg-primary-base px-5 py-2.5 text-b2-regular font-semibold text-text-inverse hover:bg-primary-hover"
        >
          <Plus size={16} aria-hidden="true" className="md:hidden" />
          <img
            src={moveStockIcon}
            alt=""
            className="hidden h-4 w-4 brightness-0 invert md:block"
          />
          Move stock
        </Link>
        <Link
          to="/locations"
          className="rounded-full border border-primary-base px-5 py-2.5 text-b2-regular font-semibold text-primary-base hover:bg-primary-subtle"
        >
          Add location
        </Link>
      </div>
    </div>
  );
}
