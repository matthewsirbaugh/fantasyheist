import { BASE_SHAPES } from "../../constants/gameConstants.js";
import { PIECE_COLORS } from "../../constants/colors.js";

export default function ShapeThumbnail({ shape, color }) {
  const offsets = BASE_SHAPES[shape];
  const maxR = Math.max(...offsets.map((o) => o.dr));
  const maxC = Math.max(...offsets.map((o) => o.dc));
  const s = 7;
  const g = 1;
  const w = (maxC + 1) * (s + g);
  const h = (maxR + 1) * (s + g);
  const pc = PIECE_COLORS[color] || PIECE_COLORS.enemy;
  const fill = pc.solid;

  return (
    <svg width={w} height={h}>
      {offsets.map(({ dr, dc }, i) => (
        <rect key={i} x={dc * (s + g)} y={dr * (s + g)} width={s} height={s} fill={fill} rx={1} />
      ))}
    </svg>
  );
}
