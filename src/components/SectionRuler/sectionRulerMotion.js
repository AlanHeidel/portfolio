export const dockStage = 2;
export const finalStage = 3;

export function getRulerTiming(railHeight, pendingY, scrollPerPixel, firstSection) {
  const dockY = railHeight * 0.25;
  const startY = Math.max(dockY, Math.min(railHeight * 0.8, pendingY));
  const travel = startY - dockY;
  const settle = railHeight * 0.18;
  const scrollScale = firstSection > 0
    ? Math.min(scrollPerPixel, firstSection / (travel + settle))
    : scrollPerPixel;
  const travelDistance = travel * scrollScale;
  const dockDistance = settle * scrollScale;

  return { startY, dockY, travelDistance, dockDistance, scrollScale };
}

export function getRulerFlight(timing, end, scroll) {
  const { startY, dockY, travelDistance, dockDistance, scrollScale } = timing;
  const dockAt = end - dockDistance;
  const startAt = Math.max(0, dockAt - travelDistance);

  if (scroll >= end) return { stage: finalStage, y: dockY - dockDistance / scrollScale };
  if (scroll <= startAt) return { stage: 0, y: startY };

  if (scroll >= dockAt) {
    const progress = (scroll - dockAt) / dockDistance;
    return { stage: dockStage + progress, y: dockY - (scroll - dockAt) / scrollScale };
  }

  const progress = (scroll - startAt) / travelDistance;
  const turnPortion = 0.36;
  const stage = progress < turnPortion
    ? progress / turnPortion
    : 1 + (progress - turnPortion) / (1 - turnPortion);

  return { stage, y: startY + (dockY - startY) * progress };
}
