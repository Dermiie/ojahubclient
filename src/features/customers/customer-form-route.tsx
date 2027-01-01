import { useNavigate, useParams } from "react-router";

import CustomerForm from "./components/customer-form";
import {
  useCreateCustomer,
  useCustomer,
  useUpdateCustomer,
  type CustomerWriteInput,
} from "@/api/customers/customersApi";

export default function CustomerFormRoute() {
  const navigate = useNavigate();
  const { customerId } = useParams();

  const isEditing = Boolean(customerId);

  // API mutations
  const createCustomer = useCreateCustomer();
  const updateCustomer = useUpdateCustomer();

  // Fetch existing customer when editing
  const { data: customer, isPending, isError } = useCustomer(customerId ?? "");

  const handleSave = async (data: CustomerWriteInput) => {
    if (customerId) {
      // Update existing customer
      await updateCustomer.mutateAsync({
        id: customerId,
        input: data,
      });

      navigate(`/customers/${customerId}`);
      return;
    }

    // Create new customer
    const newCustomer = await createCustomer.mutateAsync(data);

    // Navigate to the newly created customer's details.
    navigate(`/customers/${newCustomer.id}`);
  };

  // Loading state for edit mode
  if (isEditing && isPending) {
    return (
      <div
        className="loader border-t-2 rounded-full border-gray-500 bg-gray-300 animate-spin
aspect-square w-8 flex justify-center items-center text-yellow-700 mt-50 mx-auto "
      ></div>
    );
  }

  // Error state for edit mode
  if (isEditing && (isError || !customer)) {
    return (
      <div className="p-6">
        <p>Unable to load customer details.</p>

        <button type="button" onClick={() => navigate("/customers")}>
          Back to customers
        </button>
      </div>
    );
  }

  return (
    <CustomerForm
      onBack={() =>
        navigate(isEditing ? `/customers/${customerId}` : "/customers")
      }
      onSave={handleSave}
      initial={isEditing ? customer : null}
    />
  );
}
