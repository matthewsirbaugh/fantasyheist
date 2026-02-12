import { BASE_SHAPES } from "../../constants/gameConstants.js";
import { PIECE_COLORS } from "../../constants/colors.js";

export default function ShapeThumbnail({ shape, color }) {
  const offsets = BASE_SHAPES[shape];
  const maxR = Math.max(...offsets.map((o) => o.dr));
  const maxC = Math.max(...offsets.map((o) => o.dc));
  const cellSize = 7;
  const cellGap = 1;
  const thumbWidth = (maxC + 1) * (cellSize + cellGap);
  const thumbHeight = (maxR + 1) * (cellSize + cellGap);
  const pieceColor = PIECE_COLORS[color] || PIECE_COLORS.enemy;
  const fill = pieceColor.solid;

  return (
    <svg width={thumbWidth} height={thumbHeight}>
      {offsets.map(({ dr, dc }, i) => (
        <rect key={i} x={dc * (cellSize + cellGap)} y={dr * (cellSize + cellGap)} width={cellSize} height={cellSize} fill={fill} rx={1} />
      ))}
    </svg>
  );
}
