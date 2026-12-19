import { useState, useEffect, useCallback } from "react";
import { MenuService, extraerLista, categoriaANombre, normalizarTexto } from "../Services/MenuService";

export function useMenuState() {
  const [openPrincipio, setOpenPrincipio] = useState(false);
  const [openProteina, setOpenProteina] = useState(false);
  const [openAcompanamiento, setOpenAcompanamiento] = useState(false);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [itemSeleccionado, setItemSeleccionado] = useState(null);

  const [datosPrincipio, setDatosPrincipio] = useState([]);
  const [datosProteina, setDatosProteina] = useState([]);
  const [datosAcompanamiento, setDatosAcompanamiento] = useState([]);
  const [datosAdicionales, setDatosAdicionales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleAbrirModal = (item) => {
    setItemSeleccionado(item);
    setModalAbierto(true);
  };

  const handleCerrarModal = () => {
    setModalAbierto(false);
    setItemSeleccionado(null);
  };

  const cargarIngredientes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await MenuService.getIngredientes();
      const lista = extraerLista(data);

      const principio = [];
      const proteina = [];
      const acompanamiento = [];

      lista.forEach((ing) => {
        const nombreCat = categoriaANombre(
          ing.categoria_nombre ?? ing.categoria_display ?? ing.categoria_id ?? ing.categoria
        );
        const normalizado = normalizarTexto(nombreCat);
        const item = {
          id: ing.id,
          codigo: ing.codigo ?? "",
          imagen: ing.imagen ?? "",
          titulo: ing.nombre ?? ing.titulo ?? "",
          descripcion: ing.descripcion ?? "",
          categoria: nombreCat,
          ...ing,
        };
        if (normalizado === "principio") principio.push(item);
        else if (normalizado === "proteina") proteina.push(item);
        else if (normalizado === "acompanamiento") acompanamiento.push(item);
      });

      setDatosPrincipio(principio);
      setDatosProteina(proteina);
      setDatosAcompanamiento(acompanamiento);

      const dataAdicionales = await MenuService.getAdicionales();
      const listaAdicionales = extraerLista(dataAdicionales).map((ad) => ({
        id: ad.id,
        nombre: ad.nombre ?? "",
        descripcion: ad.descripcion ?? "",
        precio: Number(ad.precio ?? 0),
        imagen: ad.imagen ?? "",
        disponibilidad: ad.disponible ?? ad.disponibilidad ?? true,
        cantidad: ad.cantidad ?? 0,
        ...ad,
      }));
      setDatosAdicionales(listaAdicionales);
    } catch (err) {
      setError(err.message || "Error al cargar los ingredientes");
      console.error("Error cargando ingredientes:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      cargarIngredientes();
    }, 0);
    return () => clearTimeout(id);
  }, [cargarIngredientes]);

  return {
    datosPrincipio,
    datosProteina,
    datosAcompanamiento,
    datosAdicionales,
    loading,
    error,
    openPrincipio,
    setOpenPrincipio,
    openProteina,
    setOpenProteina,
    openAcompanamiento,
    setOpenAcompanamiento,
    modalAbierto,
    itemSeleccionado,
    handleAbrirModal,
    handleCerrarModal,
  };
}
