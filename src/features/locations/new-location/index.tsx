import { useNavigate } from 'react-router';
import { Store, Warehouse, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import lessThan from '@/assets/locations/LessThan.svg';
import { locationStepSchema } from '@/lib/validations';
import type z from 'zod';
import { useCreateLocation } from '@/api/locations/locationsApi';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from '@/lib/toast';
import { parseApiError } from '@/api/api';
import { cn } from 'cn';
import { FieldError } from '@/components/ui/field';

type LocationValues = z.infer<typeof locationStepSchema>;

const FIELDS: (keyof LocationValues)[] = ['type', 'name', 'address'];

const EMPTY_VALUES: LocationValues = {
  type: 'shop',
  name: '',
  address: '',
};

const NewLocation = () => {
  const navigate = useNavigate();
  const { mutate: createLocation, isPending } = useCreateLocation();

  const {
    register,
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<LocationValues>({
    resolver: zodResolver(locationStepSchema),
    mode: 'onTouched', // check a field after the user leaves it, then on every change
    defaultValues: EMPTY_VALUES,
  });

  const onSubmit = (values: LocationValues) => {
    clearErrors('root');

    createLocation(values, {
      onSuccess: (location) => {
        toast.success('Location added', {
          description: `${location.name} is ready to use.`,
        });
        navigate('/locations');
      },
      onError: (err) => {
        const { status, message, fieldErrors } = parseApiError(err);

        // 409: this business already has a location with that name
        if (status === 409) {
          setError('name', { type: 'server', message });
          return;
        }

        // 400: show each message under its own field
        let mapped = false;
        for (const [name, msg] of Object.entries(fieldErrors)) {
          if (FIELDS.includes(name as keyof LocationValues)) {
            setError(name as keyof LocationValues, {
              type: 'server',
              message: msg,
            });
            mapped = true;
          }
        }

        // Anything else (plan ended, no internet, server error): banner above the buttons.
        // 401 is handled by the api client: it sends the user to the login page.
        if (!mapped) setError('root.server', { type: 'server', message });
      },
    });
  };

  return (
    <div className="w-full space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          className="h-9 w-9 rounded-full"
          aria-label="Back to locations"
          onClick={() => navigate('/locations')}
        >
          <img src={lessThan} alt="Less than" />
        </Button>

        <div>
          <p className="text-xs text-text-secondary">Location</p>
          <h1 className="text-lg font-bold leading-6 text-text-primary">
            New Location
          </h1>
        </div>
      </div>

      {/* Location Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mx-auto w-full max-w-[680px] space-y-6 rounded-3xl bg-white p-4 sm:border sm:border-border-default sm:p-6"
      >
        {/* Location Type */}
        <Controller
          name="type"
          control={control}
          render={({ field }) => {
            const isShop = field.value === 'shop';
            const isWarehouse = field.value === 'warehouse';

            return (
              <div>
                <p
                  id="location-type-label"
                  className="mb-3 text-sm font-bold text-text-primary"
                >
                  Type
                </p>

                <div
                  role="radiogroup"
                  aria-labelledby="location-type-label"
                  className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                >
                  {/* Shop Option */}
                  <button
                    type="button"
                    role="radio"
                    aria-checked={isShop}
                    onClick={() => field.onChange('shop')}
                    className={`flex items-center gap-3 rounded-2xl border border-primary-base bg-white p-4 text-left transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-base focus-visible:ring-offset-2 ${
                      isShop ? 'ring-1 ring-primary-base' : ''
                    }`}
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-base text-white">
                      <Store size={20} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-text-primary">
                        Stall or Shop
                      </p>
                      <p className="text-xs text-text-secondary">
                        Where you sell
                      </p>
                    </div>

                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                        isShop ? 'border-primary-base' : 'border-border-strong'
                      }`}
                    >
                      {isShop && (
                        <span className="block h-2.5 w-2.5 rounded-full bg-primary-base" />
                      )}
                    </span>
                  </button>

                  {/* Warehouse Option */}
                  <button
                    type="button"
                    role="radio"
                    aria-checked={isWarehouse}
                    onClick={() => field.onChange('warehouse')}
                    className={`flex items-center gap-3 rounded-2xl border border-secondary-base bg-[#FAF4ED] p-4 text-left transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-base focus-visible:ring-offset-2 ${
                      isWarehouse ? 'ring-1 ring-secondary-base' : ''
                    }`}
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F3E8DA] text-secondary-base">
                      <Warehouse size={20} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-text-primary">
                        Warehouse
                      </p>
                      <p className="text-xs text-text-secondary">
                        Where you store your stock
                      </p>
                    </div>

                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                        isWarehouse
                          ? 'border-secondary-base'
                          : 'border-border-strong'
                      }`}
                    >
                      {isWarehouse && (
                        <span className="block h-2.5 w-2.5 rounded-full bg-secondary-base" />
                      )}
                    </span>
                  </button>
                </div>

                <FieldError errors={[errors.type]} className="mt-1.5" />
              </div>
            );
          }}
        />

        {/* Location Details */}
        <div className="space-y-4">
          <p className="text-xs font-medium text-text-secondary">Details</p>

          {/* Location Name */}
          <div>
            <label
              htmlFor="locationName"
              className="mb-1.5 block text-sm font-bold text-text-primary"
            >
              Location Name
            </label>

            <div
              className={cn(
                'flex items-center gap-2 rounded-xl border border-border-default px-3.5 transition-colors focus-within:border-primary-base',
                errors.name &&
                  'border-destructive focus-within:border-destructive',
              )}
            >
              <Store size={16} className="shrink-0 text-text-secondary" />

              <input
                id="locationName"
                type="text"
                placeholder="e.g. Maza Maza warehouse 2"
                aria-invalid={!!errors.name}
                className="h-11 w-full bg-transparent text-sm text-text-primary outline-none placeholder:text-text-tertiary"
                {...register('name')}
              />
            </div>
            <FieldError errors={[errors.name]} className="mt-1.5" />
          </div>

          {/* Landmark */}
          <div>
            <label
              htmlFor="landmark"
              className="mb-1.5 block text-sm font-bold text-text-primary"
            >
              Landmark
            </label>

            <div
              className={cn(
                'flex items-center gap-2 rounded-xl border border-border-default px-3.5 transition-colors focus-within:border-primary-base',
                errors.address &&
                  'border-destructive focus-within:border-destructive',
              )}
            >
              <MapPin size={16} className="shrink-0 text-text-secondary" />

              <input
                id="landmark"
                type="text"
                placeholder="e.g. Opposite the filling station"
                aria-invalid={!!errors.address}
                className="h-11 w-full bg-transparent text-sm text-text-primary outline-none placeholder:text-text-tertiary"
                {...register('address')}
              />
            </div>

            {errors.address ? (
              <FieldError errors={[errors.address]} className="mt-1.5" />
            ) : (
              <p className="mt-1.5 text-xs text-text-tertiary">
                A landmark helps people find this place easily.
              </p>
            )}
          </div>
        </div>

        {errors.root?.server && (
          <p
            role="alert"
            className="rounded-xl bg-destructive/10 px-3 py-2 text-b2-medium text-destructive"
          >
            {errors.root.server.message}
          </p>
        )}

        {/* Main Location Checkbox */}
        {/* <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-primary-subtle p-4">
          <div>
            <p className="text-sm font-bold text-text-primary">
              Make this my main location
            </p>
            <p className="mt-0.5 text-xs text-text-secondary">
              New invoices, sales and transfers start here first.
            </p>
          </div>

          <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
            <input
              type="checkbox"
              // checked={isMainLocation}
              // onChange={(e) => setIsMainLocation(e.target.checked)}
              className="peer absolute inset-0 h-full w-full cursor-pointer appearance-none rounded-md border-2 border-primary-base bg-white outline-none transition-colors checked:bg-primary-base focus-visible:ring-2 focus-visible:ring-primary-base focus-visible:ring-offset-2"
            />
            <Check
              size={14}
              strokeWidth={3}
              className="pointer-events-none relative text-white opacity-0 peer-checked:opacity-100"
            />
          </span>
        </label> */}

        {/* Form Actions */}
        <div className="flex flex-col-reverse items-center gap-3 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            className="h-11 w-full rounded-full px-6 sm:w-auto"
            onClick={() => navigate('/locations')}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={isPending}
            className="h-11 w-full rounded-full px-6 sm:w-auto"
          >
            {isPending ? 'Saving…' : 'Save Location'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default NewLocation;
