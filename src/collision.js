(function (root) {
  const SH = (root.ShadowHouse = root.ShadowHouse || {});

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function distance(ax, ay, bx, by) {
    return Math.hypot(ax - bx, ay - by);
  }

  function circleIntersectsRect(cx, cy, r, rect) {
    const nearestX = clamp(cx, rect.x, rect.x + rect.w);
    const nearestY = clamp(cy, rect.y, rect.y + rect.h);
    const dx = cx - nearestX;
    const dy = cy - nearestY;
    return dx * dx + dy * dy < r * r;
  }

  function resolveCircleRect(circle, rect) {
    const nearestX = clamp(circle.x, rect.x, rect.x + rect.w);
    const nearestY = clamp(circle.y, rect.y, rect.y + rect.h);
    let dx = circle.x - nearestX;
    let dy = circle.y - nearestY;
    const distSq = dx * dx + dy * dy;

    if (distSq >= circle.r * circle.r) {
      return false;
    }

    if (distSq > 0.0001) {
      const dist = Math.sqrt(distSq);
      const overlap = circle.r - dist;
      circle.x += (dx / dist) * overlap;
      circle.y += (dy / dist) * overlap;
      return true;
    }

    // Center is inside the rectangle: push out along nearest edge.
    const leftPen = circle.x - rect.x;
    const rightPen = rect.x + rect.w - circle.x;
    const topPen = circle.y - rect.y;
    const bottomPen = rect.y + rect.h - circle.y;
    const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);

    if (minPen === leftPen) circle.x = rect.x - circle.r;
    else if (minPen === rightPen) circle.x = rect.x + rect.w + circle.r;
    else if (minPen === topPen) circle.y = rect.y - circle.r;
    else circle.y = rect.y + rect.h + circle.r;

    return true;
  }

  function resolveCircleWalls(circle, walls, width, height, margin) {
    // Run two passes for clean corner sliding.
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < walls.length; i++) {
        resolveCircleRect(circle, walls[i]);
      }
      circle.x = clamp(circle.x, margin + circle.r, width - margin - circle.r);
      circle.y = clamp(circle.y, margin + circle.r, height - margin - circle.r);
    }
  }

  function pointInRect(px, py, rect) {
    return (
      px >= rect.x &&
      px <= rect.x + rect.w &&
      py >= rect.y &&
      py <= rect.y + rect.h
    );
  }

  SH.Collision = {
    clamp,
    distance,
    circleIntersectsRect,
    resolveCircleRect,
    resolveCircleWalls,
    pointInRect
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
