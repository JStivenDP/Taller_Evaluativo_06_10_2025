export function validarIngreso(usuario, contrasena) {
  const usuarioValido = "Johan";
  const contrasenaValida = "06102025";

  if (usuario === usuarioValido && contrasena === contrasenaValida) {
    localStorage.setItem("usuario", usuario);
    return true;
  } else {
    return false;
  }
}

const formLogin = document.getElementById("formLogin");
if (formLogin) {
  formLogin.addEventListener("submit", (e) => {
    e.preventDefault();
    const usuario = document.getElementById("usuario").value.trim();
    const contrasena = document.getElementById("contrasena").value.trim();
    const mensaje = document.getElementById("mensajeError");

    if (validarIngreso(usuario, contrasena)) {
      window.location.href = "juiciosAprendicesFicha.html";
    } else {
      mensaje.textContent = "Usuario o contraseña incorrectos.";
    }
  });
}

