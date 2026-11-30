import { VIDEO_ENABLED } from '../utils/cloudinary';

// Sección desplegable
function Sec({ icon, title, open = false, children }) {
  return (
    <details className="card instr-sec" open={open}>
      <summary><span className="instr-ico">{icon}</span><span>{title}</span></summary>
      <div className="instr-content">{children}</div>
    </details>
  );
}
const Row = ({ name, sub, children }) => (
  <div className="var-row">
    <div className="var-name">{name}{sub && <><br /><span className="var-sub">{sub}</span></>}</div>
    <div className="var-def">{children}</div>
  </div>
);

export default function InstructivoScreen({ onBack }) {
  return (
    <div className="screen instructivo-screen">
      <header className="app-header row">
        <button className="ghost-btn" onClick={onBack}>← Volver al menú</button>
        <div className="grow">
          <h1>Instructivo de Uso</h1>
          <p className="subtitle">Cómo usar cada parte de la aplicación</p>
        </div>
      </header>

      <div className="instr-body">

        <Sec icon="🚀" title="Empezar: el recorrido completo" open>
          <p>Un estudio de tiempos en línea mide cuánto tarda cada puesto y cada acción, para detectar <strong>cuellos de botella</strong>, equilibrar la línea y encontrar desperdicios.</p>
          <ol className="flow-list">
            <li><span className="step-num">1</span><div><strong>Toma de Tiempo</strong> (menú principal) — Completá tu nombre y elegí modelo, capacidad y línea.</div></li>
            <li><span className="step-num">2</span><div><strong>Takt Time</strong> — Ingresá el ritmo que pide el cliente, en segundos. Queda guardado para esa combinación modelo · capacidad · línea.</div></li>
            <li><span className="step-num">3</span><div><strong>Puestos y acciones</strong> — Cargá los puestos, sus acciones (y cómo clasificarlas), el operario y fotos de referencia. Podés usar una plantilla.</div></li>
            <li><span className="step-num">4</span><div><strong>Medir</strong> — Por acción con cronómetro individual, o con <strong>Toma continua</strong> (un solo botón para todo el ciclo).</div></li>
            <li><span className="step-num">5</span><div><strong>Resultados</strong> — Revisá el Takt Time, el gráfico <strong>Yamazumi</strong>, el balanceo de línea y la confiabilidad de las tomas.</div></li>
            <li><span className="step-num">6</span><div><strong>Guardar y exportar</strong> — Tocá <strong>💾 Guardar estudio</strong> y exportá a Excel o PDF.</div></li>
            <li><span className="step-num">7</span><div><strong>Problemas y Análisis</strong> — Si encontraste un cuello de botella, abrí un problema y analizalo con 5 Porqués, Ishikawa, Pareto, 8D, etc.</div></li>
          </ol>
        </Sec>

        <Sec icon="⚙️" title="1. Configurar el estudio">
          <Row name="Datos del estudio" sub="Analista, modelo, línea">
            Elegí el <strong>modelo</strong> (OnOff, Inverter, Wrac, Portátil), la <strong>capacidad</strong> y la <strong>línea</strong>: IDU (unidad interior), ODU (exterior) u ODU2 (variante de Wrac y Portátil).
          </Row>
          <Row name="Takt Time" sub="Ritmo del cliente">
            <code>Takt Time = tiempo disponible / demanda del cliente</code>. Se guarda por cada combinación de modelo, capacidad y línea y se vuelve a cargar solo. Si lo dejás vacío no se hace el análisis contra el Takt.
          </Row>
          <Row name="Puestos" sub="Nombre, operario, fotos">
            Con <strong>+ Agregar puesto</strong> sumás los puestos de la línea. Cada uno puede tener operario y {VIDEO_ENABLED ? 'fotos y videos' : 'fotos'} de referencia (galería o cámara).
          </Row>
          <Row name="Acciones" sub="Modo automático">
            Si un puesto <strong>tiene acciones</strong>, se mide <strong>por elemento</strong> (una medición por acción). Si <strong>no tiene</strong>, se mide el <strong>puesto completo</strong>. Es automático, no hay que elegir nada. Podés reordenar con ↑ ↓.
          </Row>
          <Row name="Clasificación de acciones" sub="Para el Yamazumi">
            Cada acción se clasifica en: <strong style={{ color: '#16a34a' }}>Valor agregado</strong> (transforma el producto: soldar, ensamblar), <strong style={{ color: '#f59e0b' }}>Necesaria sin valor</strong> (hace falta pero no agrega: inspeccionar, ajustar, transportar) o <strong style={{ color: '#dc2626' }}>Desperdicio</strong> (se puede eliminar: esperas, buscar herramientas, retrabajo). Es opcional; lo que no clasifiques sale en gris.
          </Row>
          <Row name="Plantillas" sub="Reutilizar puestos">
            Con <strong>📋 Plantillas</strong> guardás la estructura de puestos y acciones de un modelo para cargarla en otros estudios. Se comparten con todo el equipo.
          </Row>
          <Row name="Fotos de referencia" sub="Puestos">
            Subí fotos del puesto o de la hoja de proceso desde la galería o con la cámara. Se reducen, se suben a la nube en segundo plano y se reintentan solas si se corta la conexión. Durante la medición las abrís con <strong>Ver referencia</strong>.
          </Row>
        </Sec>

        <Sec icon="⏱" title="2. Medir los tiempos">
          <Row name="Por acción" sub="Cronómetro individual">
            Cada acción tiene su cronómetro: <strong>▶ Iniciar</strong>, <strong>⏸ Pausar</strong>, <strong>💾 Guardar</strong> (guarda la toma y sigue contando) y <strong>✓ Registrar</strong> (guarda y reinicia). ↺ resetea. También podés <strong>cargar un tiempo manual</strong> en segundos.
          </Row>
          <Row name="Toma continua" sub="Un botón por ciclo">
            En un puesto con acciones elegí <strong>⏱ Toma continua</strong>. Tocá <strong>Iniciar ciclo</strong> cuando el operario empiece, y el botón grande <strong>Terminó → siguiente</strong> cada vez que termine una acción. La app calcula el tiempo de cada una y el ciclo completo. Podés <strong>deshacer</strong> la última, <strong>descartar</strong> el ciclo o hacer <strong>Otro ciclo</strong> para sumar tomas. También funciona con la tecla <strong>Espacio</strong> o <strong>Enter</strong> (teclado o control remoto Bluetooth).
          </Row>
          <Row name="Puesto completo" sub="Sin acciones">
            Un cronómetro general: <strong>Iniciar</strong>, <strong>Guardar</strong> o <strong>Registrar</strong> cada vuelta del ciclo completo, o cargá el tiempo a mano.
          </Row>
          <Row name="Valoración" sub="Ritmo del operario">
            Porcentaje de 50 a 150: 100% es ritmo normal, más es más rápido, menos es más lento. Se aplica a cada toma que registres y afecta el T Normal.
          </Row>
          <Row name="Comentarios" sub="Observaciones del puesto">
            Anotá lo que notes (esperas, interrupciones, condiciones). Salen en los Resultados, el Excel y el PDF.
          </Row>
          <Row name="Formato MM:SS:CC" sub="Minutos : segundos : centésimas">
            Ejemplo: <code className="mono-ex">02:34:07</code> = 2 min, 34 s y 7 centésimas = 154,07 segundos.
          </Row>
          <p style={{ marginTop: 8 }}><strong>Autoguardado:</strong> si volvés a Config para agregar un puesto, lo medido y los comentarios se conservan mientras no cierres ni recargues la página. <strong>Si salís al menú principal</strong>, la app te avisa y, si aceptás, se borran las mediciones y la configuración del estudio en curso: para conservarlas, antes tocá 💾 Guardar estudio en Resultados.</p>
        </Sec>

        <Sec icon="🎯" title="3. Confiabilidad: ¿cuántas tomas necesito?">
          <p>Con pocas tomas el promedio puede engañar. Para cada acción (y para el puesto completo), la app calcula <strong>cuántas tomas hacen falta</strong> para que el promedio tenga un error máximo de <strong>±5%</strong> (o ±10%, a elección) con 95% de confianza.</p>
          <ul className="instr-list">
            <li>Depende de cuánto varían tus mediciones: si todas dan parecido alcanzan pocas; si varían mucho, hacen falta más.</li>
            <li>El <strong>mínimo es siempre 3 tomas</strong>.</li>
            <li>Estados: <em>Tomá al menos 3</em> · <em>Faltan N</em> · <em>Muy variable · revisá las tomas</em> · <em>✓ Confiable</em>.</li>
            <li>Una toma con <strong>⚠</strong> se aleja mucho de las demás: conviene revisarla (posible error).</li>
            <li>Aparece durante la medición, en Resultados (columna Tomas: hechas / necesarias), en el Excel y en el PDF.</li>
          </ul>
        </Sec>

        <Sec icon="📊" title="4. Resultados, Yamazumi y balanceo">
          <Row name="Análisis de Takt Time" sub="Cuellos de botella">
            Compara el T Real de cada puesto contra el Takt Time. Si lo supera, es un <strong>cuello de botella</strong> y limita la capacidad de toda la línea.
          </Row>
          <Row name="Gráfico Yamazumi" sub="Balanceo de línea">
            Una barra apilada por puesto: cada acción es un tramo, coloreado según su clasificación, y una línea punteada marca el Takt Time. Se ve qué acciones hacen que un puesto pase del límite y cuánto tiempo es desperdicio. Si un puesto se midió completo, aparece como un solo tramo gris.
          </Row>
          <Row name="Indicadores" sub="Debajo del gráfico">
            <strong>Balanceo de línea</strong> = carga promedio ÷ carga del puesto más cargado (más cerca de 100% es mejor; menos de 70% es desparejo). <strong>Puesto más cargado</strong>, <strong>% de valor agregado</strong> y <strong>% de desperdicio</strong> del tiempo medido.
          </Row>
          <Row name="T Real y T Normal">
            <strong>T Real</strong> es el tiempo medido, en segundos. <strong>T Normal = T Real × (Valoración / 100)</strong>: permite comparar entre operarios con distinto ritmo.
          </Row>
          <div className="badge-guide" style={{ marginTop: 10 }}>
            <div className="bg-row"><span className="badge ok">OK</span><span>El puesto está dentro del Takt Time.</span></div>
            <div className="bg-row"><span className="badge bottleneck">Cuello de botella</span><span>El T Real del puesto supera el Takt Time.</span></div>
            <div className="bg-row"><span className="badge pend">Sin medir</span><span>Puesto o acción sin medir; no cuenta en los totales.</span></div>
          </div>
        </Sec>

        <Sec icon="💾" title="5. Guardar y exportar">
          <ul className="instr-list">
            <li><strong>El estudio NO se guarda solo.</strong> Se guarda al tocar <strong>💾 Guardar estudio</strong> o <strong>+ Nuevo estudio</strong> (ambos te llevan al menú). Podés volver a medir, agregar puestos y volver a Resultados las veces que quieras sin duplicar nada.</li>
            <li>Mientras no esté guardado aparece el aviso naranja. Si salís con la flecha ← sin guardar, se pierde al cerrar.</li>
            <li>Los estudios guardados aparecen en el menú, <strong>📂 Estudios guardados</strong>; con <strong>Ver</strong> los abrís (con sus fotos) y con ✕ los eliminás para todos.</li>
          </ul>
          <Row name="Excel (.xlsx)" sub="3 hojas">
            <strong>Resumen</strong> (indicadores, estado por puesto, clasificación del tiempo), <strong>Detalle</strong> (por puesto y acción, con clasificación y confiabilidad) y <strong>Tomas individuales</strong> (con filtros). Con colores para ver de un vistazo qué está bien y qué no.
          </Row>
          <Row name="PDF" sub="Informe del estudio">
            Portada con indicadores, gráfico Yamazumi, resumen por puesto y el detalle de cada uno (con su foto y comentarios). Al terminar aparece un aviso verde de exportación realizada.
          </Row>
        </Sec>

        <Sec icon="🔎" title="6. Problemas y Análisis">
          <p>Para registrar un problema, analizarlo y seguirlo en equipo. Todos ven lo mismo en tiempo real. Podés crear uno desde cero o, en Resultados, con <strong>🔎 Analizar cuello de botella</strong> de un puesto (se carga con su medición).</p>
          <ul className="instr-list">
            <li><strong>Estados:</strong> Abierto · En análisis · En acción · Cerrado. En la lista tocá un contador para filtrar, buscá por texto o por línea.</li>
            <li><strong>Datos de calidad:</strong> tipo, severidad, cantidad afectada, dónde se detectó, contención inmediata, responsable.</li>
            <li>Los cambios se guardan con <strong>💾 Guardar</strong>; los comentarios se envían al instante con tu nombre.</li>
            <li>Si alguien más cambia el problema mientras lo editás, aparece un aviso.</li>
          </ul>
          <Row name="Es / No es" sub="Acotar el problema">Compará qué, dónde, cuándo y cuánto <em>sí</em> ocurre contra lo que podría ocurrir pero <em>no</em> ocurre. La causa suele estar en la diferencia.</Row>
          <Row name="5W2H" sub="Definir con 7 preguntas">Qué, por qué, dónde, cuándo, quién, cómo y cuánto. Un «no sé» es una tarea de investigación pendiente.</Row>
          <Row name="5 Porqués" sub="Causa raíz">Preguntá «¿por qué?» sobre cada respuesta hasta llegar a algo corregible (4 o 5 veces). Respondé con hechos y no culpes personas: preguntá por qué el proceso lo permitió.</Row>
          <Row name="Ishikawa" sub="Espina de pescado (6M)">Ordená las causas posibles en Mano de obra, Máquina, Método, Material, Medición y Medio ambiente. Se dibuja el diagrama de espina de pescado con tus causas.</Row>
          <Row name="Pareto" sub="Lo que más pesa (80/20)">Cargá categorías con su cantidad: el gráfico ordena de mayor a menor y marca el % acumulado. Desde la lista, <strong>📊 Pareto de problemas</strong> agrupa todos por puesto, tipo, severidad o línea.</Row>
          <Row name="8D" sub="Reporte formal">D1 Equipo · D2 Descripción · D3 Contención · D4 Causa raíz y punto de escape · D5 Acciones · D6 Validación · D7 Prevención · D8 Cierre. Varias secciones se completan con lo ya cargado.</Row>
          <Row name="Plan de acción" sub="Tareas con dueño y fecha">Cada acción con responsable, fecha y estado. La <strong>matriz impacto / esfuerzo</strong> ordena qué hacer primero: Quick wins (alto impacto, bajo esfuerzo), Proyectos grandes, Rellenos y Evitar.</Row>
          <Row name="Antes / Después" sub="Evidencia de la mejora">
            Cargá una foto de cómo estaba y otra de cómo quedó, y dibujá <strong>señalizaciones</strong> sobre ellas (flechas, círculos, recuadros, números y textos, en 6 colores). La foto original no se modifica y las marcas se pueden editar. Se escribe qué se cambió.
          </Row>
          <Row name="Evidencia" sub="Fotos del problema">En el Resumen del problema podés adjuntar fotos del defecto, la pieza o el puesto.</Row>
          <Row name="PDF del problema" sub="Completo o por herramienta">
            Cada herramienta sale con su propio formato (cadena de porqués, diagrama de Ishikawa, gráfico de Pareto, formulario 8D, cuadrantes de la matriz, fotos con marcas…). Podés exportar el <strong>reporte completo</strong> o <strong>solo la herramienta</strong> en la que estés.
          </Row>
        </Sec>

        <Sec icon="👥" title="7. Equipo, nube y actualizaciones">
          <ul className="instr-list">
            <li><strong>Sincronización:</strong> estudios, plantillas y problemas se guardan en la nube y los ve todo el equipo. En el menú, el indicador muestra si está <em>☁ Sincronizado</em> o <em>⚠ Sin conexión con la nube</em>. Sin conexión, un estudio que guardes queda <strong>solo en ese dispositivo</strong> (📵) y se sube solo cuando vuelva la conexión; mientras tanto tus compañeros no lo ven.</li>
            <li><strong>Fotos:</strong> se guardan en la nube. Si se subió sin conexión, queda solo en ese dispositivo (ícono 📵) y no la ven los demás; la subida se reintenta sola.</li>
            <li><strong>Instalar como app:</strong> en el celular, menú del navegador ⋮ → <em>Instalar aplicación</em>. Se abre en pantalla completa. Si ya la tenés instalada, el navegador no vuelve a ofrecerla.</li>
            <li><strong>Versión nueva:</strong> cuando se publica una actualización, aparece arriba una barra amarilla «Hay una versión nueva». <strong>Guardá lo que estés haciendo y tocá Actualizar.</strong> Si no la ves, recargá la página (Ctrl + Shift + R en la compu).</li>
            <li><strong>Modo oscuro:</strong> la app sigue el modo de tu dispositivo.</li>
          </ul>
        </Sec>

        <Sec icon="🛠" title="8. Si algo no funciona">
          <ul className="instr-list">
            <li><strong>No veo las fotos o no se suben:</strong> abrí <strong>🔧 Diagnóstico de conexión</strong> (al pie del menú). Si algo falla, tocá <em>Copiar resultado</em> y pasáselo a quien administra la app.</li>
            <li><strong>No veo una función nueva:</strong> la página quedó con una versión vieja; recargala (Ctrl + Shift + R) o tocá <em>Actualizar</em> en la barra amarilla.</li>
            <li><strong>No puedo exportar:</strong> actualizá la página y probá de nuevo; si falla, el aviso indica el motivo entre paréntesis.</li>
            <li><strong>Mi estudio no aparece guardado:</strong> recordá que se guarda solo con <em>Guardar estudio</em> o <em>Nuevo estudio</em>.</li>
          </ul>
        </Sec>

        <Sec icon="💡" title="Consejos prácticos">
          <ul className="instr-list">
            <li>Esperá a que el operario esté en ritmo normal: las primeras tomas suelen ser más lentas.</li>
            <li>Mirá el indicador de confiabilidad: en acciones simples alcanzan 5 a 8 tomas, en las complejas o variables hacen falta más.</li>
            <li>Anotá en comentarios las interrupciones y esperas: ayudan a interpretar un tiempo alto.</li>
            <li>Clasificá las acciones: el Yamazumi muestra rápido cuánto del tiempo es desperdicio.</li>
            <li>Usá la toma continua cuando observás un ciclo completo con una mano libre.</li>
            <li>Sacá la foto del «Antes» desde el mismo ángulo que usarás para el «Después».</li>
            <li>Guardá plantillas de los puestos que repetís en cada modelo.</li>
          </ul>
        </Sec>

      </div>
    </div>
  );
}
