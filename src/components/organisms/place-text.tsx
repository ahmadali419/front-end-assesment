import type { Place } from "@/lib/domain";
import { formatCoordinates } from "@/lib/format";

export const PlaceText = ({ place }: { place: Place }) => {
  return (
    <>
      {place.label}
      <span className="block font-normal text-muted-foreground tabular-nums">{formatCoordinates(place)}</span>
    </>
  );
};
