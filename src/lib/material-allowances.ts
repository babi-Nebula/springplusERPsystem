const floors3To13: Record<string, number> = {
  "PVC-PIPE-110": 11,
  "PVC-PIPE-50": 9,
  "PVC-PIPE-75": 1,
  "PVC-Y-REDUCER-110-50": 7,
  "PVC-Y-BRANCH-110": 9,
  "PVC-ELBOW-110-45": 7,
  "PVC-ELBOW-110-90": 5,
  "PVC-ELBOW-50-90": 11,
  "PVC-ELBOW-50-45": 9,
  "SOCKET-110": 2,
  "SOCKET-50": 4,
  "PVC-REDUCER-110-50": 2,
  "PVC-REDUCER-110-75": 4,
  "PVC-Y-BRANCH-50": 6,
  "O-CLAMP-50": 6,
  "O-CLAMP-75": 3,
  "O-CLAMP-110": 12,
  "STRAP": 2,
  "FLOOR-GULLY-110": 4,
  "CROSS-Y-50": 3,
  "PVC-ELBOW-75-45": 3,
  "SOLVENT-717": 5,
};

const floor15: Record<string, number> = {
  "PVC-Y-REDUCER-110-50": 2,
  "PVC-PIPE-75": 1,
  "PVC-PIPE-50": 8,
  "PVC-PIPE-110": 15,
  "PVC-Y-BRANCH-110": 10,
  "PVC-ELBOW-110-45": 4,
  "CROSS-Y-110": 3,
  "PVC-ELBOW-110-90": 4,
  "PVC-ELBOW-50-90": 12,
  "PVC-ELBOW-110-75": 6,
  "PVC-ELBOW-50-45": 15,
  "SOCKET-50": 8,
  "SOCKET-110": 5,
  "PVC-REDUCER-110-50": 4,
  "PVC-REDUCER-110-75": 3,
  "PVC-Y-BRANCH-50": 5,
  "O-CLAMP-50": 9,
  "O-CLAMP-110": 12,
  "O-CLAMP-75": 3,
  "STRAP": 2,
};

export function getRoomMaterialAllowance(floor: string, itemCode: string): number {
  const floorNumber = Number(floor.match(/\d+/)?.[0]);
  const allowances = floorNumber >= 3 && floorNumber <= 13 ? floors3To13 : floorNumber === 15 ? floor15 : undefined;
  return allowances?.[itemCode] ?? 0;
}
