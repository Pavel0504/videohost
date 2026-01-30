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

      if (isCtrlKey) {
        if (newSet.has(itemId)) {
          newSet.delete(itemId);
        } else {
          newSet.add(itemId);
        }
      } else {
        if (newSet.has(itemId) && newSet.size === 1) {
          newSet.clear();
        } else {
          newSet.clear();
          newSet.add(itemId);
        }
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
