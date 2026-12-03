import AddProduct from '@/assets/Images/AddProduct.png';
import { Button } from '../ui/button';

export default function EmptyStock() {
  return (
    <div className="p-6 border border-border-subtle rounded-2xl flex justify-center items-center flex-col text-center">
      <div className="h-30 w-30">
        <img src={AddProduct} className="size-full object-contain" />
      </div>
      <div className="space-y-2 mb-4">
        <h2 className="text-h5-bold">No stock to watch yet</h2>
        <p className="text-text-secondary">
          Add products and we’ll text you before your best sellers run out.
        </p>
      </div>
      <Button size={'lg'} variant={'outline'}>
        Add a product +
      </Button>
    </div>
  );
}
