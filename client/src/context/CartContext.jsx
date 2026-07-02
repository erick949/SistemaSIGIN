// Carrito de compras del portal de cliente. Persiste en memoria durante la
// sesión y expone totales para CartPanel / CarritoPage.
import { createContext, useCallback, useMemo, useState } from 'react';

export const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]); // { producto, cantidad }

  const agregar = useCallback((producto, cantidad = 1) => {
    setItems((prev) => {
      const existente = prev.find((i) => i.producto.id_producto === producto.id_producto);
      if (existente) {
        return prev.map((i) =>
          i.producto.id_producto === producto.id_producto
            ? { ...i, cantidad: i.cantidad + cantidad }
            : i
        );
      }
      return [...prev, { producto, cantidad }];
    });
  }, []);

  const actualizarCantidad = useCallback((idProducto, cantidad) => {
    setItems((prev) =>
      cantidad <= 0
        ? prev.filter((i) => i.producto.id_producto !== idProducto)
        : prev.map((i) => (i.producto.id_producto === idProducto ? { ...i, cantidad } : i))
    );
  }, []);

  const quitar = useCallback((idProducto) => {
    setItems((prev) => prev.filter((i) => i.producto.id_producto !== idProducto));
  }, []);

  const vaciar = useCallback(() => setItems([]), []);

  const totales = useMemo(() => {
    const subtotal = items.reduce((sum, i) => sum + Number(i.producto.precio) * i.cantidad, 0);
    const iva = subtotal * 0.16;
    return { subtotal, iva, total: subtotal + iva, cantidadItems: items.reduce((s, i) => s + i.cantidad, 0) };
  }, [items]);

  const value = useMemo(
    () => ({ items, agregar, actualizarCantidad, quitar, vaciar, ...totales }),
    [items, agregar, actualizarCantidad, quitar, vaciar, totales]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
