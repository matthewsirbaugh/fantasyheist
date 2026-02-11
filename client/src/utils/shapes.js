function normalizeOffsets(offsets) {
  const minR = Math.min(...offsets.map((o) => o.dr));
  const minC = Math.min(...offsets.map((o) => o.dc));
  return offsets.map(({ dr, dc }) => ({ dr: dr - minR, dc: dc - minC }));
}

function rotateOffsets(offsets, times) {
  let result = offsets;
  for (let i = 0; i < (times % 4); i++) {
    result = result.map(({ dr, dc }) => ({ dr: dc, dc: -dr }));
  }
  return normalizeOffsets(result);
}

function flipOffsets(offsets) {
  return normalizeOffsets(offsets.map(({ dr, dc }) => ({ dr, dc: -dc })));
}

function getCells(anchor, offsets) {
  return offsets.map(({ dr, dc }) => ({ r: anchor.r + dr, c: anchor.c + dc }));
}

export { rotateOffsets, flipOffsets, normalizeOffsets, getCells };
