import { obtenerFichas } from "./fichasADSO.js";
import { obtenerAprendices } from "./aprendicesFicha.js";

const usuario = localStorage.getItem("usuario");
if (!usuario) {
  alert("Debe iniciar sesión antes de acceder.");
  window.location.href = "index.html";
}

document.getElementById("nombreUsuario").textContent = `Usuario: ${usuario}`;

const selectFicha = document.getElementById("selectFicha");
const selectAprendiz = document.getElementById("selectAprendiz");
const tablaBody = document.querySelector("#tablaJuicios tbody");
const nombreAprendiz = document.getElementById("nombreAprendiz");
const estadoAprendiz = document.getElementById("estadoAprendiz");
const aprobados = document.getElementById("aprobados");
const porEvaluar = document.getElementById("porEvaluar");

document.getElementById("btnSalir").addEventListener("click", () => {
  localStorage.clear();
  window.location.href = "index.html";
});

let fichas = [];

async function cargarFichas() {
  fichas = await obtenerFichas();
  fichas.forEach(ficha => {
    const option = document.createElement("option");
    option.value = ficha.url;
    option.textContent = ficha.codigo;
    selectFicha.appendChild(option);
  });
}

selectFicha.addEventListener("change", async (e) => {
  const urlFicha = e.target.value;
  selectAprendiz.innerHTML = '<option value="">--Seleccione--</option>';
  tablaBody.innerHTML = "";
  nombreAprendiz.textContent = "";
  estadoAprendiz.textContent = "";
  aprobados.textContent = "";
  porEvaluar.textContent = "";

  if (urlFicha) {
    const aprendices = await obtenerAprendices(urlFicha);
    const aprendicesUnicos = agruparAprendices(aprendices);
    
    aprendicesUnicos.forEach(a => {
      const option = document.createElement("option");
      option.value = a.documento;
      option.textContent = `${a.nombres} ${a.apellidos} - ${a.documento}`;
      selectAprendiz.appendChild(option);
    });
    selectAprendiz.dataset.aprendices = JSON.stringify(aprendicesUnicos);
  }
});

function agruparAprendices(datos) {
  const aprendicesMap = new Map();
  
  datos.forEach(item => {
    const documento = item['Número de Documento'];
    if (!aprendicesMap.has(documento)) {
      aprendicesMap.set(documento, {
        documento: documento,
        nombres: item['Nombres'] || item['Nombre'],
        apellidos: item['Apellidos'],
        estado: item['Estado'] || 'EN FORMACION',
        juicios: []
      });
    }
    
    const aprendiz = aprendicesMap.get(documento);
    
    let fecha = "Sin evaluar";
    let hora = "Sin hora";
    
    if (item['Fecha y Hora del Juicio Evaluativo'] && item['Fecha y Hora del Juicio Evaluativo'] !== " - - ") {
      const fechaHora = item['Fecha y Hora del Juicio Evaluativo'].split(' ');
      if (fechaHora.length >= 2) {
        fecha = fechaHora[0];
        hora = fechaHora[1];
      }
    }
    
    let instructor = "Sin instructor";
    if (item['Funcionario que registro el juicio evaluativo'] && 
        item['Funcionario que registro el juicio evaluativo'] !== " - - ") {
      instructor = item['Funcionario que registro el juicio evaluativo'];
    }
    
    aprendiz.juicios.push({
      competencia: item['Competencia'],
      resultado: item['Resultado de Aprendizaje'],
      juicio: item['Juicio de Evaluación'],
      fecha: fecha,
      hora: hora,
      instructor: instructor
    });
  });
  
  return Array.from(aprendicesMap.values());
}

selectAprendiz.addEventListener("change", (e) => {
  const aprendices = JSON.parse(selectAprendiz.dataset.aprendices);
  const seleccionado = aprendices.find(a => a.documento == e.target.value);

  if (seleccionado) {
    nombreAprendiz.textContent = `${seleccionado.nombres} ${seleccionado.apellidos}`;
    estadoAprendiz.textContent = seleccionado.estado;
    const juicios = seleccionado.juicios;
    let totalAprobado = 0;
    let totalPorEvaluar = 0;

    tablaBody.innerHTML = "";
    juicios.forEach(j => {
      const fila = document.createElement("tr");
      fila.innerHTML = `
        <td>${j.competencia}</td>
        <td>${j.resultado}</td>
        <td>${j.juicio}</td>
        <td>${j.fecha}</td>
        <td>${j.hora}</td>
        <td>${j.instructor}</td>
      `;
      tablaBody.appendChild(fila);
      
      if (j.juicio === "APROBADO") {
        totalAprobado++;
      } else if (j.juicio === "POR EVALUAR") {
        totalPorEvaluar++;
      }
    });

    aprobados.textContent = totalAprobado;
    porEvaluar.textContent = totalPorEvaluar;
  }
});

cargarFichas();