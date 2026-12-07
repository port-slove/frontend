import { Suspense } from "react";

import { MapControl } from "./_components/map-control";

export default function Page() {
  return (
    <Suspense fallback={<div className="fixed inset-0 z-40 bg-page" />}>
      <MapControl />
    </Suspense>
  );
}
