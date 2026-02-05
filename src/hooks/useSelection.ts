import { useState, useCallback } from 'react';
import type { GridItem } from '../types/gridItem';

export function useSelection() {
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());

  const isSelected = useCallback(
    (itemId: string) => selectedItems.has(itemId),
    [selectedItems]
  );

  const toggleSelection = useCallback((itemId: string, isCtrlKey: boolean = false) => {
    setSelectedItems((prev) => {
      const newSet = new Set(prev);

      // Если есть выделенные элементы, добавляем/убираем элемент из выделения
      if (newSet.size > 0) {
        if (newSet.has(itemId)) {
          newSet.delete(itemId);
        } else {
          newSet.add(itemId);
        }
      } else {
        // Если нет выделенных элементов, выделяем только этот
        newSet.add(itemId);
      }

      return newSet;
    });
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedItems(new Set());
  }, []);

  const selectItem = useCallback((itemId: string) => {
    setSelectedItems((prev) => {
      const newSet = new Set(prev);
      newSet.add(itemId);
      return newSet;
    });
  }, []);

  const getSelectedItems = useCallback(
    (allItems: GridItem[]) => {
      return allItems.filter((item) => selectedItems.has(item.id));
    },
    [selectedItems]
  );

  return {
    selectedItems,
    isSelected,
    toggleSelection,
    clearSelection,
    selectItem,
    getSelectedItems,
    selectionCount: selectedItems.size,
  };
}
