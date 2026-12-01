function nuevaMateria() {
    return {
        id: generarId("m"),

    
    };
}
class VistaMateria extends HTMLElement {

    constructor() {
        super();
        this.idEditando = null; 
    }

    connectedCallback() {
        this.innerHTML = `
      <div class="encabezado-pagina encabezado-pagina--con-boton">
        <div>
          <p class="sobretitulo">Materia</p>
          <h1>Gestión de materia</h1>
          <p class="texto-suave">Configura las materias</p>
        </div>
        <button type="button" class="boton" id="ex-nuevomateria">+ Nueva materia</button>
      </div>
      
      <section class="tarjeta">
        <h2>Exámenes registrados <span class="contador" id="contador-materias">0</span></h2>
        <div class="tabla-envoltura">
          <table class="tabla">
            <thead>
              <tr>
                <th>Código</th><th>Nombre</th><th>Descripcion</th><th>Numero de creditos</th><th>Acciones</th>
              </tr>
            </thead>
            <tbody id="tabla-materias"></tbody>
          </table>
        </div>
      </section>
      
       <div class="dos-columnas">
        <section class="tarjeta" id="tarjeta-form-materia">
          <h2 id="titulo-form-materia">Nueva Materia</h2>
          <form id="form-materia" class="formulario" novalidate>
            ${campoHTML("m-codigo", "Código", "text")}
            ${campoHTML("m-nombre", "Materia ", "text")}
            ${campoHTML("m-descripcion", "Descripcion", "text")}
            ${campoHTML("m-numerocreditos", "Numero de Creditos", "number")}
            <div class="formulario__acciones">
              <button type="button" class="boton boton--secundario oculto" id="m-cancelar">Cancelar</button>
              <button type="submit" class="boton" id="m-guardar">Crear Materia</button>
            </div>
          </form>
        </section>
      `
    }

    pintarTabla() {
        const materias = leerLista(CLAVES.materias);
        this.querySelector("#contador-materias").textContent = materias.length;
        this.cuerpoTabla.replaceChildren();

        if (materias.length === 0) {
            const fila = crearElemento("tr");
            const celda = crearElemento("td", ["tabla__vacia"], "Aún no hay materias.");
            celda.setAttribute("colspan", "5");
            fila.append(celda);
            this.cuerpoTabla.append(fila);
            return;
        }

        for (const materia of materias) {
            const { id, codigo, nombre, descripcion, numerocredito } = materia;

            const fila = crearElemento("tr");
            fila.setAttribute("data-id", id);
            fila.classList.toggle("fila--editando", id === this.idEditando);

            const datos = [
                ["Código", codigo],
                ["Nombre", nombre],
                ["Descripcion", descripcion],
                ["Numero de creditos", numerocredito],
            ];
            datos.forEach(([nombreMateria, valor]) => {
                const celda = crearElemento("td", undefined, valor);
                celda.setAttribute("data-titulo", nombreMateria);
                fila.append(celda);
            });

            const celdaAcciones = crearElemento("td", ["tabla__acciones"]);
            celdaAcciones.append(
                crearBotonAccion("Editar", "editar", id, ["boton", "boton--secundario", "boton--pequeno"]),
                crearBotonAccion("Eliminar", "eliminar", id, ["boton", "boton--peligro", "boton--pequeno"])
            );
            fila.append(celdaAcciones);
            this.cuerpoTabla.append(fila);
        }
    }

    alHacerClicEnTabla = (e) => {
        const accion = e.target.getAttribute("data-accion");
        const id = e.target.getAttribute("data-id");
        if (accion === "editar") {
            this.editar(id);
        }
        if (accion === "eliminar") {
            this.eliminar(id);
        }
    };

    editar(id) {
        const materia = leerLista(CLAVES.materias).find((m) => m.id === id);
        if (materia === undefined) {
            return;
        }
        this.idEditando = id;
        document.getElementById("m-codigo").value = materia.codigo;
        document.getElementById("m-nombre").value = materia.nombre;
        document.getElementById("m-descripcion").value = materia.descripcion;
        document.getElementById("m-numerocreditos").value = materia.numerocredito;


        this.querySelector("#titulo-form-materia").textContent = "Editar usuario";
        this.querySelector("#u-guardar").textContent = "Guardar cambios";
        this.querySelector("#u-cancelar").classList.remove("oculto");
        this.querySelector("#tarjeta-form-materia").classList.add("tarjeta--editando");
        limpiarErrores(this.formulario);
        this.pintarTabla();
        this.querySelector("#tarjeta-form-materia").scrollIntoView({ behavior: "smooth" });
    }

    guardar = (e) => {
        e.preventDefault();
        limpiarErrores(this.formulario);

        const datos = {
            codigo: document.getElementById("m-codigo").value.trim(),
            nombre: document.getElementById("m-nombre").value.trim(),
            descripcion: document.getElementById("m-descripcion").value.trim(),
            numerocredito: document.getElementById("m-numerocreditos").value.trim(),

        };
        const materias = leerLista(CLAVES.materias);
        // Las demás materias (sin el que se está editando), para revisar repetidos
        const otros = materias.filter((m) => m.id !== this.idEditando);
        let valido = true;

        if (materias.codigo.length < 2) {
            marcarError("u-codigo", "Escribe un código (mínimo 2 caracteres).");
            valido = false;
        } else if (otros.find((m) => m.codigo === materias.codigo) !== undefined) {
            marcarError("u-codigo", "Ya existe un materia con este código.");
            valido = false;
        }
        if (materias.nombre.length < 3) {
            marcarError("m-nombre", "Escribe la materia completa.");
            valido = false;
        }
       if (Number.isNaN(materias.numerocredito) || materias.numerocredito < 3) {
            marcarError("m-numerocreditos", "Usa solo números (mínimo 1 dígitos, maximo 2).");
            valido = false;
        }
        if (!valido) {
            return;
        }

        if (this.idEditando === null) {
            materias.push({ ...datos, id: generarId("m") });
            guardarLista(CLAVES.materias, materias);
            avisar("Materia creada exitosamente.", "exito");
        } else {
            const actualizados = materias.map((m) => {
                if (m.id !== this.idEditando) {
                    return m;
                }
            });
            guardarLista(CLAVES.materias, actualizados);
            avisar("Materia Actualizada.", "exito");
            
        }
        this.limpiarFormulario();
    };





}


customElements.define("vista-materia", VistaMateria);