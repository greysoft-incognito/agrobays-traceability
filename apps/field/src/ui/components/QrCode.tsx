import QRCode from 'qrcode';
import { useMemo } from 'react';
import Svg, { Rect } from 'react-native-svg';

import { colors } from '../theme';

export function QrCode({
  value,
  size = 96,
  color = colors.forest,
  background = colors.white,
}: {
  value: string;
  size?: number;
  color?: string;
  background?: string;
}) {
  const matrix = useMemo(
    () => QRCode.create(value, { errorCorrectionLevel: 'M' }).modules,
    [value],
  );
  const count = matrix.size;
  const cell = size / (count + 4);
  const cells: { x: number; y: number }[] = [];

  for (let y = 0; y < count; y++) {
    for (let x = 0; x < count; x++) {
      if (matrix.get(x, y)) {
        cells.push({ x, y });
      }
    }
  }

  return (
    <Svg width={size} height={size} accessibilityLabel={`QR code for ${value}`}>
      <Rect width={size} height={size} rx={10} fill={background} />
      {cells.map(({ x, y }) => (
        <Rect
          key={`${x}-${y}`}
          x={(x + 2) * cell}
          y={(y + 2) * cell}
          width={cell + 0.3}
          height={cell + 0.3}
          fill={color}
        />
      ))}
    </Svg>
  );
}
