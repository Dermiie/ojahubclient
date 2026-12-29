// The photo card on the Product details page: the photo and the small tag on it.
import { useState } from "react";
import boxIcon from "../assets/icons/box.svg";
import tagIcon from "../assets/icons/tag.svg";
import type { Product } from "../types";

// a photo this wide (or wider) fills the frame with only a small crop
const WIDE_ENOUGH = 2.2;

export default function ProductPhotoCard({ product }: { product: Product }) {
  // the big photo if the product has one, if not the normal photo, empty if there is none
  const photo = product.coverImage ?? product.image;
  // "Wax prints · sold by the bundle", or just "Sold by the bundle" with no category
  const tagText = product.category
    ? `${product.category} · sold by the ${product.unit}`
    : `Sold by the ${product.unit}`;

  // we remember which photo we measured and if it is wide
  const [measured, setMeasured] = useState<{
    src: string;
    wide: boolean;
  } | null>(null);
  // until the photo is measured (or if it changed) we show it whole, so nothing is cut
  const isWide = measured?.src === photo && measured?.wide === true;

  return (
    <div className="relative hidden h-[187.04px] overflow-hidden rounded-[22.72px] bg-primary-subtle lg:block">
      {photo ? (
        isWide ? (
          // a wide photo fills the frame, centred, like Figma
          <img
            src={photo}
            alt={product.name}
            className="size-full object-cover object-center"
          />
        ) : (
          <>
            {/* a soft blurred copy of the photo fills the sides */}
            <img
              src={photo}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 size-full scale-110 object-cover object-center opacity-60 blur-xl"
            />
            {/* the whole photo, centred, nothing cut off */}
            <img
              src={photo}
              alt={product.name}
              onLoad={(e) =>
                setMeasured({
                  src: photo,
                  wide:
                    e.currentTarget.naturalWidth /
                      e.currentTarget.naturalHeight >=
                    WIDE_ENOUGH,
                })
              }
              className="relative size-full object-contain object-center"
            />
          </>
        )
      ) : (
        // no photo yet: a soft green box with a bigger icon, so the space is not blank
        <div className="flex size-full items-center justify-center pb-6">
          <img src={boxIcon} alt="" className="size-[60px] opacity-70" />
        </div>
      )}

      {/* the tag on the photo */}
      <div className="absolute bottom-[16.23px] left-[16.23px] flex items-center gap-[6.49px] rounded-[12.98px] bg-background-main px-[11.36px] py-[8.12px]">
        <span className="text-[12px] font-medium leading-[1.3] tracking-[-0.02em] text-text-primary">
          {tagText}
        </span>
        <img src={tagIcon} alt="" className="size-[12.98px]" />
      </div>
    </div>
  );
}
