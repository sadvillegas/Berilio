import { useState } from 'react';
import type { DragEvent } from 'react';

export type DragPosition = 'above' | 'below';

const getDragPosition = (event: DragEvent<HTMLElement>): DragPosition => {
  const { top, height } = event.currentTarget.getBoundingClientRect();
  const offset = event.clientY - top;
  return offset < height / 2 ? 'above' : 'below';
};

interface UseDragReorderOptions<IdType extends string | number> {
  canDragOver?: (draggedId: IdType, targetId: IdType) => boolean;
  onReorder: (draggedId: IdType, targetId: IdType, position: DragPosition) => void;
}

export const useDragReorder = <IdType extends string | number>({
  canDragOver,
  onReorder
}: UseDragReorderOptions<IdType>) => {
  const [draggedId, setDraggedId] = useState<IdType | null>(null);
  const [dragOverId, setDragOverId] = useState<IdType | null>(null);
  const [dragOverPosition, setDragOverPosition] = useState<DragPosition | null>(null);

  const handleDragStart = (event: DragEvent<HTMLElement>, id: IdType) => {
    setDraggedId(id);
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', String(id));
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setDragOverId(null);
    setDragOverPosition(null);
  };

  const handleDragOver = (event: DragEvent<HTMLElement>, targetId: IdType) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (draggedId === null || draggedId === targetId) {
      setDragOverId(null);
      setDragOverPosition(null);
      return;
    }

    if (canDragOver && !canDragOver(draggedId, targetId)) {
      setDragOverId(null);
      setDragOverPosition(null);
      return;
    }

    const position = getDragPosition(event);
    setDragOverId(targetId);
    setDragOverPosition(position);
  };

  const handleDrop = (event: DragEvent<HTMLElement>, targetId: IdType) => {
    event.preventDefault();
    if (draggedId === null || draggedId === targetId) return;

    if (canDragOver && !canDragOver(draggedId, targetId)) {
      handleDragEnd();
      return;
    }

    const position = getDragPosition(event);
    onReorder(draggedId, targetId, position);
    handleDragEnd();
  };

  return {
    draggedId,
    dragOverId,
    dragOverPosition,
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDrop,
  };
};
