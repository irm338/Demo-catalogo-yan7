
let carrito = [];
let categoriaActual = "todos";
const TARIFA_ENVIO = 15.00; // Costo configurable según el negocio

const listaProductos = document.getElementById("listaProductos");
const botonesFiltro = document.querySelectorAll(".btn-filtro");
const inputBuscador = document.getElementById("inputBuscador");
const panelCarrito = document.getElementById("panelCarrito");
const fondoOscuro = document.getElementById("fondoOscuro");
const itemsCarrito = document.getElementById("itemsCarrito");
const contadorCarrito = document.getElementById("contadorCarrito");
const subtotalCarrito = document.getElementById("subtotalCarrito");
const costoEnvioEl = document.getElementById("costoEnvio");
const totalCarrito = document.getElementById("totalCarrito");
const tipoEntregaSelect = document.getElementById("tipoEntrega");
const direccionInput = document.getElementById("direccionCliente");
const toast = document.getElementById("notificacionToast");

// Renderizar productos filtrados por categoría y búsqueda
function mostrarProductos() {
  listaProductos.innerHTML = "";
  const textoBusqueda = inputBuscador.value.toLowerCase().trim();

  const filtrados = catalogoProductos.filter(prod => {
    const coincideCategoria = categoriaActual === "todos" || prod.categoria === categoriaActual;
    const coincideTexto = prod.nombre.toLowerCase().includes(textoBusqueda) ||
                          prod.descripcion.toLowerCase().includes(textoBusqueda);
    return coincideCategoria && coincideTexto;
  });

  if (filtrados.length === 0) {
    listaProductos.innerHTML = `<p style="text-align:center; grid-column: 1/-1; color:#AAAAAA;">No se encontraron productos con ese nombre.</p>`;
    return;
  }

  filtrados.forEach(producto => {
    const opcionesHTML = producto.opciones
      .map(op => `<option value="${op}">${op}</option>`)
      .join("");

    const tarjeta = document.createElement("article");
    tarjeta.classList.add("tarjeta-producto");
    tarjeta.innerHTML = `
      <img src="${producto.imagen}" alt="${producto.nombre}">
      <div class="info-producto">
        <h3>${producto.nombre}</h3>
        <p class="descripcion">${producto.descripcion}</p>
        <span class="precio">Q${producto.precio.toFixed(2)}</span>
        <select class="selector-opcion" id="opcion-${producto.id}">
          ${opcionesHTML}
        </select>
        <button class="btn-agregar" onclick="agregarAlCarrito(${producto.id})">
          + Agregar al pedido
        </button>
      </div>
    `;
    listaProductos.appendChild(tarjeta);
  });
}

// Eventos de filtros y búsqueda
botonesFiltro.forEach(boton => {
  boton.addEventListener("click", () => {
    document.querySelector(".btn-filtro.activo").classList.remove("activo");
    boton.classList.add("activo");
    categoriaActual = boton.dataset.categoria;
    mostrarProductos();
  });
});

inputBuscador.addEventListener("input", mostrarProductos);

// Mostrar notificación Toast
function mostrarToast(mensaje) {
  toast.textContent = mensaje;
  toast.classList.add("mostrar");
  setTimeout(() => {
    toast.classList.remove("mostrar");
  }, 2000);
}

// Agregar producto al carrito
function agregarAlCarrito(idProducto) {
  const producto = catalogoProductos.find(p => p.id === idProducto);
  const opcionElegida = document.getElementById(`opcion-${idProducto}`).value;

  const existente = carrito.find(
    item => item.id === idProducto && item.opcion === opcionElegida
  );

  if (existente) {
    existente.cantidad++;
  } else {
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      opcion: opcionElegida,
      cantidad: 1
    });
  }

  actualizarCarrito();
  mostrarToast(`✅ ${producto.nombre} agregado`);
}

// Eliminar producto del carrito
function eliminarDelCarrito(indice) {
  carrito.splice(indice, 1);
  actualizarCarrito();
}

// Actualizar vista y cálculos del carrito
function actualizarCarrito() {
  itemsCarrito.innerHTML = "";
  let subtotal = 0;
  let cantidadTotal = 0;

  if (carrito.length === 0) {
    itemsCarrito.innerHTML = `<p class="mensaje-vacio">Aún no agregas productos.</p>`;
  } else {
    carrito.forEach((item, index) => {
      subtotal += item.precio * item.cantidad;
      cantidadTotal += item.cantidad;

      const div = document.createElement("div");
      div.classList.add("item-carrito");
      div.innerHTML = `
        <div>
          <strong>${item.cantidad}x ${item.nombre}</strong>
          <p style="font-size: 0.8rem; color: #BBBBBB;">${item.opcion}</p>
          <span style="color: #FFC107;">Q${(item.precio * item.cantidad).toFixed(2)}</span>
        </div>
        <button class="btn-eliminar" onclick="eliminarDelCarrito(${index})">🗑</button>
      `;
      itemsCarrito.appendChild(div);
    });
  }

  const esDomicilio = tipoEntregaSelect.value === "Domicilio";
  direccionInput.style.display = esDomicilio ? "block" : "none";

  const envio = (esDomicilio && carrito.length > 0) ? TARIFA_ENVIO : 0;
  const totalFinal = subtotal + envio;

  contadorCarrito.textContent = cantidadTotal;
  subtotalCarrito.textContent = `Q${subtotal.toFixed(2)}`;
  costoEnvioEl.textContent = `Q${envio.toFixed(2)}`;
  totalCarrito.textContent = `Q${totalFinal.toFixed(2)}`;
}

// Recalcular si cambian el tipo de entrega
tipoEntregaSelect.addEventListener("change", actualizarCarrito);

// Abrir y cerrar carrito
document.getElementById("btnAbrirCarrito").addEventListener("click", () => {
  panelCarrito.classList.add("abierto");
  fondoOscuro.classList.add("activo");
});

function cerrarCarrito() {
  panelCarrito.classList.remove("abierto");
  fondoOscuro.classList.remove("activo");
}

document.getElementById("btnCerrarCarrito").addEventListener("click", cerrarCarrito);
fondoOscuro.addEventListener("click", cerrarCarrito);

// Generar mensaje y abrir WhatsApp
document.getElementById("btnEnviarWhatsapp").addEventListener("click", () => {
  if (carrito.length === 0) {
    alert("Agrega al menos un producto antes de enviar tu pedido.");
    return;
  }

  const nombre = document.getElementById("nombreCliente").value.trim() || "Cliente";
  const entrega = tipoEntregaSelect.value;
  const direccion = direccionInput.value.trim();
  const pago = document.getElementById("metodoPago").value;

  if (entrega === "Domicilio" && !direccion) {
    alert("Por favor ingresa tu dirección para el envío.");
    direccionInput.focus();
    return;
  }

  let mensaje = `¡Hola! Quiero hacer el siguiente pedido:%0A%0A`;
  mensaje += `*Cliente:* ${nombre}%0A`;
  mensaje += `*Entrega:* ${entrega}%0A`;
  if (entrega === "Domicilio") {
    mensaje += `*Dirección:* ${direccion}%0A`;
  }
  mensaje += `*Método de pago:* ${pago}%0A%0A`;
  mensaje += `*Detalle del pedido:*%0A`;

  let subtotal = 0;
  carrito.forEach(item => {
    const subItem = item.precio * item.cantidad;
    subtotal += subItem;
    mensaje += `• ${item.cantidad}x ${item.nombre} (${item.opcion}) - Q${subItem.toFixed(2)}%0A`;
  });

  const envio = entrega === "Domicilio" ? TARIFA_ENVIO : 0;
  const totalFinal = subtotal + envio;

  mensaje += `%0A*Subtotal:* Q${subtotal.toFixed(2)}%0A`;
  mensaje += `*Envío:* Q${envio.toFixed(2)}%0A`;
  mensaje += `*TOTAL A PAGAR: Q${totalFinal.toFixed(2)}*`;

  const url = `https://wa.me/${TELEFONO_NEGOCIO}?text=${mensaje}`;
  window.open(url, "_blank");
});

// Inicializar
mostrarProductos();
actualizarCarrito();