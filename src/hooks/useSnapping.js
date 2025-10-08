// Return the exact bonding point object to ensure reference equality
export function getBondingPoints(element) {
  const { x, y, symbol } = element;

  const padding = 10;
  const fontSize = 65;
  const verticalOffset = fontSize * 0.55 - 5;
  const rectHeight = fontSize + padding * 2 - 10;

  // Approximate width using symbol length
  const ctx = document.createElement("canvas").getContext("2d");
  ctx.font = `${fontSize}px sans-serif`;
  const textWidth = ctx.measureText(symbol).width;
  const rectWidth = textWidth + padding * 2;

  // CREATING BONDING POINTS FOR ELEMENT
  return [
    { x, y: y - verticalOffset - padding }, // top edge center
    { x: x + rectWidth / 2, y: y - verticalOffset - padding }, // top right corner
    { x: x + rectWidth / 2, y }, // right edge center
    { x: x - rectWidth / 2, y: y - verticalOffset - padding }, // top left corner
    { x, y: y - verticalOffset - padding + rectHeight }, // bottom edge center
    { x: x - rectWidth / 2, y: y - verticalOffset - padding + rectHeight }, // bottom left corner
    { x: x + rectWidth / 2, y: y - verticalOffset - padding + rectHeight }, // bottom right corner
    { x: x - rectWidth / 2, y }, // left edge center
  ];
}

function isSnapDisallowed(bond, elementId, currentEnd) {
  if (currentEnd === "from") {
    return bond.to.elementId === elementId;
  } else if (currentEnd === "to") {
    return bond.from.elementId === elementId;
  }
  return false;
}

// Snap radius defaults to 35 pixels
export function getSnappedBondPoint(
  pos,
  elements,
  bonds,
  draggingBondId = null,
  draggingEnd = null,
  radius = 35
) {
  let candidates = [];

  // Add bonding points from elements where snapping allowed
  for (const el of elements) {
    if (draggingBondId && draggingEnd) {
      const bond = bonds.find((b) => b.id === draggingBondId);

      // this if statement sees if you are dragging a bond 
      // uses the isSnapDisallowed to detect if either point of bond is already connected to same element
      if (bond && isSnapDisallowed(bond, el.id, draggingEnd)) {
        continue; // skip this element
      }
    }
    // Add bonding points for this element, tagged with elementId
    candidates.push(
      ...getBondingPoints(el).map((pt) => ({ ...pt, elementId: el.id }))
    );
  }

  // Add bond endpoints except current dragged bond's handles
  for (const bond of bonds) {
    if (bond.id === draggingBondId) continue;
    candidates.push(bond.from);
    candidates.push(bond.to);
  }

  // Find closest candidate point within radius
  let closest = null;
  let minDist = Infinity;

  for (const pt of candidates) {
    const dx = pos.x - pt.x;
    const dy = pos.y - pt.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < radius && dist < minDist) {
      minDist = dist;
      closest = pt;
    }
  }

  return closest;
}
