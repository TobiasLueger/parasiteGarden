import { createContext, useContext } from 'react';

const ItemDetailHoverContext = createContext(null);

export function ItemDetailHoverProvider({ value, children }) {
  return (
    <ItemDetailHoverContext.Provider value={value}>{children}</ItemDetailHoverContext.Provider>
  );
}

export function useItemDetailHover() {
  return useContext(ItemDetailHoverContext);
}
