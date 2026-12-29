import { useEffect } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import { Button } from '@/components/ui/button';
import CategorySelect from '@/components/ui/categorySelect';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { parseApiError } from '@/api/api';
import { useMe } from '@/api/auth/authApi';
import {
  BUSINESS_CATEGORIES,
  useOnboardingState,
  useSaveBusiness,
} from '@/api/onboarding/onboarding';
import { businessStepSchema } from '@/lib/validations';
import { toast } from '@/lib/toast';

// Same form check as onboarding step 1: name, category, businessLocation.
type BusinessValues = z.infer<typeof businessStepSchema>;

const FIELDS: (keyof BusinessValues)[] = [
  'name',
  'category',
  'businessLocation',
];

const EMPTY_VALUES: BusinessValues = {
  name: '',
  category: 'Fabrics',
  businessLocation: '',
};

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || '?';

const inputClass = 'h-12 border border-border-default bg-background-main';

export default function BusinessProfile() {
  const { data: user } = useMe();
  const {
    data: savedProgress,
    isPending: isLoading,
    refetch,
  } = useOnboardingState();
  const { mutate: saveBusiness, isPending: isSaving } = useSaveBusiness();

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors, isDirty },
  } = useForm<BusinessValues>({
    resolver: zodResolver(businessStepSchema),
    mode: 'onTouched',
    defaultValues: EMPTY_VALUES,
  });

  // When the saved business arrives, fill the form with it.
  const savedBusiness = savedProgress?.business;
  useEffect(() => {
    if (!savedBusiness) return;

    reset({
      name: savedBusiness.name,
      category: savedBusiness.category ?? EMPTY_VALUES.category,
      businessLocation: savedBusiness.businessLocation ?? '',
    });
  }, [savedBusiness, reset]);

  // The phone comes from the user account and can't be edited yet.
  // Google sign-ups may have no phone, so the field is hidden for them.
  const phone = user?.phone ?? '';

  // Live values for the invoice preview.
  const name = useWatch({ control, name: 'name' });
  const businessLocation = useWatch({ control, name: 'businessLocation' });

  const onSubmit = (formData: BusinessValues) => {
    clearErrors('root');

    saveBusiness(formData, {
      onSuccess: () => {
        toast.success('Business profile saved');
        reset(formData);
      },
      onError: (err) => {
        const { status, message, fieldErrors } = parseApiError(err);

        // 409: the user already has another business with this name
        if (status === 409) {
          setError('name', { type: 'server', message });
          return;
        }

        // 400 validation → under each field
        let mapped = false;
        for (const [field, msg] of Object.entries(fieldErrors)) {
          if (FIELDS.includes(field as keyof BusinessValues)) {
            setError(field as keyof BusinessValues, {
              type: 'server',
              message: msg,
            });
            mapped = true;
          }
        }

        // 404, 429, 500, network → banner
        if (!mapped) setError('root.server', { type: 'server', message });
      },
    });
  };

  if (!savedBusiness) {
    if (isLoading) {
      return (
        <div
          aria-busy="true"
          aria-label="Loading business profile"
          className="h-96 animate-pulse rounded-2xl bg-background-card md:w-210"
        />
      );
    }

    return (
      <div
        role="alert"
        className="flex flex-col items-start gap-3 rounded-2xl border border-border-subtle p-4 md:w-210"
      >
        <p className="text-text-secondary">
          We couldn't load your business details.
        </p>
        <Button variant="outline" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:flex md:items-center">
      {/* Form card */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="md:w-210 md:rounded-2xl md:border md:border-border-subtle md:p-4"
      >
        <div className="hidden md:block">
          <h2 className="text-h4-bold">Business profile</h2>
          <p className="text-xs text-text-secondary">
            Customers see these details on every invoice.
          </p>
        </div>

        {/* Logo block: upload has no backend route yet, so initials only */}
        <div className="flex items-center gap-4 rounded-2xl bg-secondary-light p-4 md:mt-3 md:gap-3 md:rounded-xl md:p-3">
          <div
            aria-hidden="true"
            className="grid size-16 shrink-0 place-items-center rounded-full bg-secondary-base text-lg font-bold text-text-primary md:size-11.25"
          >
            {initials(name)}
          </div>
          <div className="grow">
            <p className="hidden text-sm font-bold md:block">Business logo</p>
            <p className="text-xs text-text-secondary">
              PNG or JPG, at least 200 × 200px
            </p>
          </div>

          <Button
            className={
              'bg-background-main text-text-primary hover:bg-background-muted'
            }
            disabled
          >
            Upload Logo
          </Button>
        </div>

        {/* Fields */}
        <div className="mt-4 grid gap-4 md:mt-3 md:grid-cols-2 md:gap-3">
          <Field data-invalid={!!errors.name}>
            <FieldLabel htmlFor="business-name">Business name</FieldLabel>
            <Input
              id="business-name"
              type="text"
              placeholder="Jimmy Electronics"
              aria-invalid={!!errors.name}
              className={inputClass}
              {...register('name')}
            />
            <FieldError errors={[errors.name]} />
          </Field>

          {phone && (
            <Field>
              <FieldLabel htmlFor="business-phone">Business phone</FieldLabel>
              <Input
                id="business-phone"
                type="tel"
                value={phone}
                disabled
                aria-describedby="business-phone-note"
                className={inputClass}
              />
            </Field>
          )}

          <Field
            data-invalid={!!errors.businessLocation}
            className="md:col-span-2"
          >
            <FieldLabel htmlFor="business-location">
              Market or address
            </FieldLabel>
            <Input
              id="business-location"
              type="text"
              placeholder="Balogun market, Lagos"
              aria-invalid={!!errors.businessLocation}
              className={inputClass}
              {...register('businessLocation')}
            />
            <FieldError errors={[errors.businessLocation]} />
          </Field>

          <Controller
            control={control}
            name="category"
            render={({ field, fieldState }) => (
              <div className="md:col-span-2">
                <CategorySelect
                  label="What you sell"
                  options={[...BUSINESS_CATEGORIES]}
                  value={field.value}
                  onChange={field.onChange}
                />
                <FieldError className="mt-2" errors={[fieldState.error]} />
              </div>
            )}
          />
        </div>

        {errors.root?.server && (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-destructive/10 px-3 py-2 text-b2-medium text-destructive"
          >
            {errors.root.server.message}
          </p>
        )}

        {/* Buttons */}
        <div className="mt-6 flex flex-col gap-3 md:mt-4 md:flex-row-reverse md:border-t md:border-border-subtle md:pt-3">
          <Button
            type="submit"
            size="lg"
            disabled={isSaving || !isDirty}
            className="h-11 rounded-full px-6 font-bold"
          >
            {isSaving ? 'Saving...' : 'Save changes'}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={isSaving || !isDirty}
            onClick={() => reset()}
            className="h-11 rounded-full px-6 font-bold"
          >
            Discard changes
          </Button>
        </div>
      </form>

      {/* Invoice preview (desktop only) */}
      <aside
        aria-label="Invoice preview"
        className="relative hidden overflow-hidden rounded-2xl bg-primary-active p-6 md:block md:min-h-95 md:w-112.5"
      >
        <div
          aria-hidden="true"
          className="absolute -right-16 -bottom-24 size-56 rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="absolute -right-6 -bottom-32 size-72 rounded-full border border-white/10"
        />

        <p className="relative text-sm font-semibold text-primary-light">
          How it looks on an invoice
        </p>

        <div className="relative mt-3 rounded-xl bg-background-main p-3">
          <div className="flex items-center gap-2">
            <div className="grid size-10.5 shrink-0 place-items-center rounded-full bg-secondary-base text-[15px] font-bold text-text-primary">
              {initials(name)}
            </div>
            <div className="min-w-0">
              <p className="truncate font-bold">{name || 'Your business'}</p>
              <p className="truncate text-xs text-text-secondary">
                {[businessLocation, phone].filter(Boolean).join(' · ')}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-border-subtle pt-2 text-sm">
            <span className="text-text-secondary">Super Wax × 8</span>
            <span className="font-bold">₦85,000</span>
          </div>

          <div className="mt-2 w-full rounded-full bg-primary-base py-2 text-center font-bold text-text-inverse">
            Pay ₦85,000
          </div>
        </div>
      </aside>
    </div>
  );
}
