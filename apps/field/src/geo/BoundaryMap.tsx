import { View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Line,
  Pattern,
  Polygon,
  Polyline,
  Rect,
  Text as SvgText,
} from 'react-native-svg';

import type { GeoPoint } from '@/domain/events';
import { colors, fonts } from '@/ui/theme';
import { BoundaryWalk } from './BoundaryWalk';

type Props = { walk: BoundaryWalk; position: GeoPoint | null; width: number; height?: number };

/** Offline boundary sketch: the walked points projected to fit, with the phone's position. */
export function BoundaryMap({ walk, position, width, height = 300 }: Props) {
  const pad = 36;
  const all = position ? [...walk.points, position] : [...walk.points];
  const project = BoundaryMap.projector(all, width, height, pad);
  const pts = walk.points.map(project);
  const here = position ? project(position) : null;
  const scale = BoundaryMap.scaleBar(all, width - pad * 2);
  const polyline = pts.map(([x, y]) => `${x},${y}`).join(' ');

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={`Boundary with ${walk.points.length} points${walk.closed ? ', closed' : ''}`}
      style={{ width, height, backgroundColor: '#DCE8D2' }}
    >
      <Svg width={width} height={height}>
        <Defs>
          <Pattern id="grid" width={28} height={28} patternUnits="userSpaceOnUse">
            <Line x1={0} y1={0} x2={28} y2={0} stroke="#CFDDC4" strokeWidth={1} />
            <Line x1={0} y1={0} x2={0} y2={28} stroke="#CFDDC4" strokeWidth={1} />
          </Pattern>
        </Defs>
        <Rect x={0} y={0} width={width} height={height} fill="url(#grid)" />

        {walk.closed && pts.length >= 3 ? (
          <Polygon
            points={polyline}
            fill="rgba(196,235,107,0.38)"
            stroke={colors.forest}
            strokeWidth={3}
            strokeLinejoin="round"
          />
        ) : (
          <Polyline
            points={polyline}
            fill="none"
            stroke={colors.forest}
            strokeWidth={3}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}

        {!walk.closed && pts.length >= 1 && here ? (
          <Line
            x1={pts[pts.length - 1][0]}
            y1={pts[pts.length - 1][1]}
            x2={here[0]}
            y2={here[1]}
            stroke={colors.forest}
            strokeWidth={3}
            strokeDasharray="7 7"
            opacity={0.45}
          />
        ) : null}

        {!walk.closed && pts.length >= 3 ? (
          <Line
            x1={pts[pts.length - 1][0]}
            y1={pts[pts.length - 1][1]}
            x2={pts[0][0]}
            y2={pts[0][1]}
            stroke={colors.forest}
            strokeWidth={2}
            strokeDasharray="4 8"
            opacity={0.3}
          />
        ) : null}

        {pts.map(([x, y], i) => (
          <Circle
            key={i}
            cx={x}
            cy={y}
            r={i === 0 ? 8 : 6}
            fill={i === 0 ? colors.lime : colors.white}
            stroke={colors.forest}
            strokeWidth={3}
          />
        ))}

        {here && !walk.closed ? (
          <>
            <Circle cx={here[0]} cy={here[1]} r={22} fill="rgba(15,42,31,0.15)" />
            <Circle
              cx={here[0]}
              cy={here[1]}
              r={10}
              fill={colors.forest}
              stroke={colors.lime}
              strokeWidth={4}
            />
          </>
        ) : null}

        {scale ? (
          <>
            <Line
              x1={16}
              y1={height - 18}
              x2={16 + scale.px}
              y2={height - 18}
              stroke={colors.forest}
              strokeWidth={3}
              strokeLinecap="round"
            />
            <SvgText
              x={16}
              y={height - 26}
              fontSize={11}
              fontFamily={fonts.bold}
              fill={colors.forest}
            >
              {scale.label}
            </SvgText>
          </>
        ) : null}
      </Svg>
    </View>
  );
}

BoundaryMap.projector = (points: GeoPoint[], width: number, height: number, pad: number) => {
  if (points.length === 0) {
    return () => [width / 2, height / 2] as [number, number];
  }

  const lat0 = points.reduce((sum, p) => sum + p.latitude, 0) / points.length;
  const k = Math.cos((lat0 * Math.PI) / 180);
  const xs = points.map((p) => p.longitude * k);
  const ys = points.map((p) => p.latitude);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const span = Math.max(maxX - minX, maxY - minY, 0.0004);
  const unit = Math.min(width - pad * 2, height - pad * 2) / span;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;

  return (p: GeoPoint): [number, number] => [
    width / 2 + (p.longitude * k - cx) * unit,
    height / 2 - (p.latitude - cy) * unit,
  ];
};

BoundaryMap.scaleBar = (points: GeoPoint[], usable: number) => {
  if (points.length === 0) {
    return null;
  }

  const lat0 = points.reduce((sum, p) => sum + p.latitude, 0) / points.length;
  const k = Math.cos((lat0 * Math.PI) / 180);
  const xs = points.map((p) => p.longitude * k);
  const ys = points.map((p) => p.latitude);
  const spanDeg = Math.max(
    Math.max(...xs) - Math.min(...xs),
    Math.max(...ys) - Math.min(...ys),
    0.0004,
  );
  const metersPerPx = (spanDeg * 111_320) / usable;
  const nice = [10, 20, 50, 100, 200, 500, 1000].find((m) => m / metersPerPx >= 50) ?? 1000;

  return { px: nice / metersPerPx, label: nice >= 1000 ? `${nice / 1000} km` : `${nice} m` };
};

export { BoundaryWalk };
