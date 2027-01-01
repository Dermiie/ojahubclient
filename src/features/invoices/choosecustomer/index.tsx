import { useEffect, useState } from 'react';

import {
  Check,
  ChevronRight,
  LoaderCircle,
  Plus,
  Search,
  UserRound,
  X,
} from 'lucide-react';

import { parseApiError } from '@/api/api';
import {
  BUYER_TYPE_LABELS,
  useCreateCustomerOption,
  useCustomerOptions,
  type BuyerType,
} from '@/api/customers/customersApi';
import { formatNaira, koboToNaira } from '@/lib/money';
import type { InvoiceCustomer } from '../invoiceformstate';

interface ChooseCustomerDialogProps {
  value: InvoiceCustomer | null;
  onChange: (customer: InvoiceCustomer) => void;
}

const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

// Example: "Bulk importer, owes ₦0"
const getCustomerSubtitle = (customer: InvoiceCustomer) =>
  [
    customer.buyerType ? BUYER_TYPE_LABELS[customer.buyerType] : '',
    typeof customer.totalOwedKobo === 'number'
      ? `owes ${formatNaira(koboToNaira(customer.totalOwedKobo))}`
      : '',
  ]
    .filter(Boolean)
    .join(', ') || 'Saved customer';

export default function ChooseCustomerDialog({
  value,
  onChange,
}: ChooseCustomerDialogProps) {
  const [open, setOpen] = useState(false);

  const choose = (customer: InvoiceCustomer) => {
    onChange(customer);
    setOpen(false);
  };

  return (
    <>
      {/* Selected customer field (New invoice styles this button by its
          structure, so keep the avatar, the three lines, the span and the icon) */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-3 rounded-xl border border-border-default bg-background-main p-3 text-left transition hover:border-primary-base hover:bg-primary-subtle"
      >
        <div className="grid size-11 flex-none place-items-center rounded-xl bg-primary-subtle text-sm font-bold text-primary-base">
          {value ? getInitials(value.name) : <UserRound size={20} />}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-text-secondary">Customer</p>

          <p className="mt-1 truncate text-sm font-semibold text-text-primary sm:text-base">
            {value?.name || 'Choose a customer'}
          </p>

          <p className="mt-1 text-xs text-text-secondary">
            {value ? 'Selected customer' : 'Select from your saved customers'}
          </p>
        </div>

        <span className="flex-none text-sm font-semibold text-primary-base">
          {value ? 'Change' : 'Choose'}
        </span>

        <ChevronRight size={18} className="flex-none text-icon-grey" />
      </button>

      {/* The list only loads while the dialog is open */}
      {open && (
        <CustomerDialog
          selectedId={value?._id}
          onChoose={choose}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

function CustomerDialog({
  selectedId,
  onChoose,
  onClose,
}: {
  selectedId?: string;
  onChoose: (customer: InvoiceCustomer) => void;
  onClose: () => void;
}) {
  const [searchTerm, setSearchTerm] = useState(''); // what is in the box
  const [search, setSearch] = useState(''); // what we ask the server for
  const [showNewCustomer, setShowNewCustomer] = useState(false);

  // ask the server 400 ms after the last key press (reads are limited)
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchTerm), 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const list = useCustomerOptions({ search, limit: 20 });
  const customers = list.data ?? [];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-text-primary/40 sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="choose-customer-title"
        className="flex max-h-[88dvh] w-full max-w-[480px] flex-col overflow-hidden rounded-t-[24px] bg-background-main shadow-2xl sm:max-h-[min(680px,90dvh)] sm:rounded-[24px]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pb-3 pt-5 sm:px-6">
          <div>
            <h2
              id="choose-customer-title"
              className="text-lg font-bold text-text-primary"
            >
              {showNewCustomer ? 'New customer' : 'Choose customer'}
            </h2>

            {showNewCustomer && (
              <p className="mt-1 text-sm text-text-secondary">
                Add a customer to your saved customer list.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close customer selection"
            className="grid size-8 place-items-center rounded-full border border-border-default bg-background-main text-icon-grey transition hover:bg-primary-subtle"
          >
            <X size={16} />
          </button>
        </div>

        {showNewCustomer ? (
          <NewCustomerForm
            onBack={() => setShowNewCustomer(false)}
            onCreated={onChoose}
          />
        ) : (
          <>
            {/* Search */}
            <div className="px-5 pt-2 sm:px-6">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-tertiary"
                />

                <input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search name or phone"
                  aria-label="Search customers"
                  className="h-11 w-full rounded-xl border border-transparent bg-background-card pl-10 pr-3 text-sm text-text-primary outline-none transition placeholder:text-text-tertiary focus:border-primary-base focus:bg-background-main"
                />
              </div>
            </div>

            {/* New customer action */}
            <div className="px-5 pt-3 sm:px-6">
              <button
                type="button"
                onClick={() => setShowNewCustomer(true)}
                className="flex w-full items-center gap-3 rounded-xl border border-primary-light bg-primary-subtle px-4 py-3.5 text-left transition hover:bg-primary-light/50"
              >
                <Plus size={18} className="flex-none text-primary-base" />

                <span className="flex-1 text-sm font-semibold text-primary-hover">
                  New customer
                </span>

                <ChevronRight size={18} className="text-primary-base" />
              </button>
            </div>

            {/* Customer list */}
            <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4 pt-3 sm:px-4">
              {list.isPending ? (
                <div className="flex min-h-32 items-center justify-center gap-3 text-sm text-text-secondary">
                  <LoaderCircle
                    size={20}
                    className="animate-spin text-primary-base"
                  />
                  Loading customers...
                </div>
              ) : list.isError ? (
                <div className="p-5 text-center">
                  <p className="text-sm text-error-base">
                    Unable to load customers. Please try again.
                  </p>

                  <button
                    type="button"
                    onClick={() => void list.refetch()}
                    className="mt-3 text-sm font-semibold text-primary-base"
                  >
                    Try again
                  </button>
                </div>
              ) : customers.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <div className="mx-auto grid size-12 place-items-center rounded-full bg-primary-subtle">
                    <UserRound size={21} className="text-primary-base" />
                  </div>

                  <p className="mt-3 text-sm font-semibold text-text-primary">
                    No customers found
                  </p>

                  <p className="mt-1 text-sm text-text-secondary">
                    {search
                      ? 'Try another search.'
                      : 'Add your first customer to continue.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  {customers.map((customer) => {
                    const isSelected = customer._id === selectedId;

                    return (
                      <button
                        type="button"
                        key={customer._id}
                        onClick={() => onChoose(customer)}
                        className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition hover:bg-background-card"
                      >
                        <span
                          className={`grid size-9 flex-none place-items-center rounded-lg text-xs font-bold ${
                            isSelected
                              ? 'bg-primary-subtle text-primary-base'
                              : 'bg-secondary-base/15 text-secondary-base'
                          }`}
                        >
                          {getInitials(customer.name)}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-text-primary">
                            {customer.name}
                          </span>

                          <span className="mt-0.5 block truncate text-xs text-text-secondary">
                            {getCustomerSubtitle(customer)}
                          </span>
                        </span>

                        {isSelected && (
                          <Check
                            size={18}
                            strokeWidth={2.5}
                            className="mr-1 flex-none text-primary-base"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

// The backend needs a name, a phone and a category for every customer
function NewCustomerForm({
  onBack,
  onCreated,
}: {
  onBack: () => void;
  onCreated: (customer: InvoiceCustomer) => void;
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [buyerType, setBuyerType] = useState<BuyerType>('retail');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const createCustomer = useCreateCustomerOption();

  const save = () => {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = "Enter the customer's name.";
    if (!phone.trim()) next.phone = "Enter the customer's phone number.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    createCustomer.mutate(
      { name: name.trim(), phone: phone.trim(), buyerType },
      {
        onSuccess: onCreated,
        onError: (error) => {
          const { status, message, fieldErrors } = parseApiError(error);
          if (status === 409) {
            // this phone number is already one of their customers
            setErrors({ phone: message });
          } else if (Object.keys(fieldErrors).length > 0) {
            setErrors(fieldErrors); // under the field they belong to
          } else {
            setErrors({ form: message });
          }
        },
      },
    );
  };

  const inputClass =
    'h-12 w-full rounded-xl border border-border-default bg-background-main px-3 text-base text-text-primary outline-none transition placeholder:text-text-tertiary focus:border-primary-base focus:ring-2 focus:ring-primary-base/10';

  return (
    <div className="space-y-5 overflow-y-auto p-5 sm:p-6">
      <div>
        <label
          htmlFor="new-customer-name"
          className="mb-2 block text-sm font-semibold text-text-primary"
        >
          Customer name
        </label>
        <input
          id="new-customer-name"
          autoFocus
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Enter customer or business name"
          className={inputClass}
        />
        {errors.name && (
          <p className="mt-1.5 text-sm text-error-base">{errors.name}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="new-customer-phone"
          className="mb-2 block text-sm font-semibold text-text-primary"
        >
          Phone number
        </label>
        <input
          id="new-customer-phone"
          type="tel"
          inputMode="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          placeholder="0805 214 7730"
          className={inputClass}
        />
        {errors.phone && (
          <p className="mt-1.5 text-sm text-error-base">{errors.phone}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="new-customer-type"
          className="mb-2 block text-sm font-semibold text-text-primary"
        >
          Customer type
        </label>
        <select
          id="new-customer-type"
          value={buyerType}
          onChange={(event) => setBuyerType(event.target.value as BuyerType)}
          className={inputClass}
        >
          {(Object.keys(BUYER_TYPE_LABELS) as BuyerType[]).map((type) => (
            <option key={type} value={type}>
              {BUYER_TYPE_LABELS[type]}
            </option>
          ))}
        </select>
      </div>

      {errors.form && (
        <p role="alert" className="text-sm text-error-base">
          {errors.form}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onBack}
          className="h-12 flex-1 rounded-full border border-border-default bg-background-main text-sm font-semibold text-text-primary transition hover:bg-primary-subtle"
        >
          Back
        </button>

        <button
          type="button"
          onClick={save}
          disabled={createCustomer.isPending}
          className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary-base text-sm font-semibold text-text-inverse transition hover:bg-primary-hover disabled:opacity-60"
        >
          {createCustomer.isPending && (
            <LoaderCircle size={18} className="animate-spin" />
          )}
          {createCustomer.isPending ? 'Saving...' : 'Save customer'}
        </button>
      </div>
    </div>
  );
}
