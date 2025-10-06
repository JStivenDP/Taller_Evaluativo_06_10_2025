export async function obtenerAprendices(urlFicha) {
  const respuesta = await fetch(urlFicha);
  const datos = await respuesta.json();
  return datos;
}
