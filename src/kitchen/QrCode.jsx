import { toDataURL } from 'qrcode';
import { useEffect, useState } from 'react';

const SIZE = 640;

export default function QrCode({ value }) {
  const [src, setSrc] = useState(null);
  useEffect(() => void toDataURL(value, { width: SIZE, margin: 2 }).then(setSrc), [value]);
  return <div className="kitchen__code">{src && <img src={src} alt="קוד לסריקה שפותח את האתר בטלפון" />}</div>;
}
