export async function obtenerFichas() {
  const url = "https://raw.githubusercontent.com/CesarMCuellarCha/apis/refs/heads/main/JUICIOS_ADSO.json";
  const respuesta = await fetch(url);
  const datos = await respuesta.json();
  return datos.fichas;
}
