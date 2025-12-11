import { useState } from 'react';

export function useZoomControl() {
  const [zoom, setZoom] = useState(1.5);
  return { zoom, setZoom };
}
