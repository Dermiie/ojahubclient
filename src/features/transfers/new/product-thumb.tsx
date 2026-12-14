interface ProductThumbProps {
  name: string;
  imageUrl?: string;
}

export default function ProductThumb({ name, imageUrl }: ProductThumbProps) {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt=""
        className="h-10 w-10 shrink-0 rounded-lg object-cover"
      />
    );
  }

  // No picture yet: show the first letter of the product
  return (
    <span
      aria-hidden="true"
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-subtle text-b2-regular font-bold text-primary-base"
    >
      {name.charAt(0)}
    </span>
  );
}
