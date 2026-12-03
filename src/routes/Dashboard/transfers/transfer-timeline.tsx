import { Check, Truck } from "lucide-react";
import type {
  Transfer,
  TransferStatus,
} from "@/routes/Dashboard/transfers/transfersApi";
import { formatTransferTime, totalQuantity } from "./transfer-utils";

type StepState = "done" | "current" | "upcoming";

interface Step {
  title: string;
  detail: string;
  state: StepState;
}

function buildSteps(transfer: Transfer): Step[] {
  const { status } = transfer;
  const total = totalQuantity(transfer.items);

  const requested: Step = {
    title: "Requested",
    detail: `${formatTransferTime(transfer.requestedAt)} · by ${transfer.requestedBy}`,
    state: "done",
  };

  const onTheWay: Step =
    status === "pending"
      ? {
          title: "On the way",
          detail: `Tap "Mark as sent" when the goods leave ${transfer.from}`,
          state: "current",
        }
      : {
          title: "On the way",
          detail: [
            transfer.sentAt ? formatTransferTime(transfer.sentAt) : null,
            `marked as sent by ${transfer.sentBy ?? "you"}`,
            `${total} removed from ${transfer.from}`,
          ]
            .filter(Boolean)
            .join(" · "),
          state: status === "in_transit" ? "current" : "done",
        };

  const received: Step =
    status === "received"
      ? {
          title: "Received",
          detail: [
            transfer.receivedAt
              ? formatTransferTime(transfer.receivedAt)
              : null,
            `confirmed by ${transfer.receivedBy ?? "you"}`,
            `added to ${transfer.to}`,
          ]
            .filter(Boolean)
            .join(" · "),
          state: "done",
        }
      : {
          title: "Received",
          detail:
            status === "in_transit"
              ? `Waiting for confirmation at ${transfer.to}`
              : `At ${transfer.to}`,
          state: "upcoming",
        };

  return [requested, onTheWay, received];
}

function StepIcon({
  state,
  status,
}: {
  state: StepState;
  status: TransferStatus;
}) {
  if (state === "done") {
    return (
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-hover text-text-inverse">
        <Check size={14} aria-hidden="true" />
      </span>
    );
  }

  if (state === "current") {
    if (status === "in_transit") {
      return (
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#8A5A2B] text-text-inverse">
          <Truck size={14} aria-hidden="true" />
        </span>
      );
    }
    return (
      <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-text-primary bg-background-main">
        <span className="h-2 w-2 rounded-full bg-text-primary" />
      </span>
    );
  }

  return (
    <span className="block h-7 w-7 rounded-full border-2 border-dashed border-border-default bg-background-main" />
  );
}

interface TransferTimelineProps {
  transfer: Transfer;
  // Heading shown on desktop only
  title?: string;
}

export default function TransferTimeline({
  transfer,
  title,
}: TransferTimelineProps) {
  const steps = buildSteps(transfer);

  return (
    <section className="rounded-2xl border border-border-subtle bg-background-main p-4">
      {title && (
        <h2 className="mb-4 hidden text-b2-regular font-semibold text-text-primary md:block">
          {title}
        </h2>
      )}

      <ol>
        {steps.map((step, index) => {
          const next = steps[index + 1];

          return (
            <li key={step.title} className="relative flex gap-3 pb-5 last:pb-0">
              {next && (
                <span
                  aria-hidden="true"
                  className={`absolute bottom-0 left-[13px] top-7 w-0.5 ${
                    next.state === "upcoming"
                      ? "bg-border-default"
                      : "bg-primary-hover"
                  }`}
                />
              )}

              <span className="relative z-10 shrink-0">
                <StepIcon state={step.state} status={transfer.status} />
              </span>

              <div>
                <p
                  className={`text-b2-regular font-semibold ${
                    step.state === "upcoming"
                      ? "text-icon-grey"
                      : "text-text-primary"
                  }`}
                >
                  {step.title}
                </p>
                <p className="mt-0.5 text-b3-regular text-text-secondary">
                  {step.detail}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
