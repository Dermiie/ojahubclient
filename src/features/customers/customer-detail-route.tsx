import { useNavigate, useParams } from "react-router";
import CustomerDetail from "./components/customer-detail";
import { useCustomer, useDeleteCustomer } from "@/api/customers/customersApi";
import { parseApiError } from "@/api/api";

export default function CustomerDetailRoute() {
  const navigate = useNavigate();
  const { customerId } = useParams();

  const { data: customer, isPending, isError } = useCustomer(customerId ?? "");

  const deleteCustomer = useDeleteCustomer();

  // Keep the error so it can be shown when a delete is rejected
  const handleDelete = () => {
    if (!customerId) return;

    deleteCustomer.mutate(customerId, {
      onSuccess: () =>
        navigate("/customers", { state: { customerDeleted: true } }),
    });
  };

  // message from the backend
  const deleteError = deleteCustomer.isError
    ? parseApiError(deleteCustomer.error).message
    : "";

  if (isPending) {
    return (
      <div
        className="loader border-t-2 rounded-full border-gray-500 bg-gray-300 animate-spin
aspect-square w-8 flex justify-center items-center text-yellow-700 mt-50 mx-auto "
      ></div>
    );
  }

  if (isError || !customer) {
    return (
      <div className="p-6">
        <p>Unable to load customer details.</p>
        <button onClick={() => navigate("/customers")}>
          Back to customers
        </button>
      </div>
    );
  }

  return (
    <CustomerDetail
      customer={customer}
      onBack={() => navigate("/customers")}
      onEdit={() => navigate(`/customers/${customer.id}/edit`)}
      onDelete={handleDelete}
      deleteError={deleteError}
    />
  );
}
