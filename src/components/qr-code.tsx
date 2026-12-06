import { useMemo } from "react";
import { encode } from "uqr";

/** 黑白 QR code。深色模式也維持白底黑碼，掃描器才讀得到；四格留白是規格要求的靜區。 */
export function QrCode({ value, size = 224, label }: { value: string; size?: number; label: string }) {
  const { path, n } = useMemo(() => {
    const qr = encode(value, { ecc: "M", border: 4 });
    let d = "";
    qr.data.forEach((row, y) => row.forEach((on, x) => { if (on) d += `M${x} ${y}h1v1h-1z` }));
    return { path: d, n: qr.size };
  }, [value]);
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${n} ${n}`} width={size} height={size}
      shapeRendering="crispEdges" className="block rounded-md bg-white">
      <rect width={n} height={n} fill="#fff" />
      <path d={path} fill="#000" />
    </svg>
  );
}
