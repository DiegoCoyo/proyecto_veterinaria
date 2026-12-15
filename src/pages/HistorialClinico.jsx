import { useState, useEffect } from 'react';
import { Search, FileText, Download, User, Dog } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import toast from 'react-hot-toast';
import api from '../services/api'; // <-- NUEVO: importamos axios

export default function HistorialClinico() {
  const [busqueda, setBusqueda] = useState('');
  const [mascotaSeleccionada, setMascotaSeleccionada] = useState(null);

  // NUEVO: mascotas del backend
  const [mascotas, setMascotas] = useState([]);
  // NUEVO: consultas de la mascota seleccionada
  const [consultas, setConsultas] = useState([]);

  // 0. CARGAR MASCOTAS DESDE EL BACKEND
  const cargarMascotas = async () => {
    try {
      const respuesta = await api.get('/mascotas');
      setMascotas(respuesta.data);
    } catch {
      toast.error('Error al cargar las mascotas');
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargarMascotas();
  }, []);

  // 1. FILTRAR MASCOTAS SEGUN EL BUSCADOR
  const mascotasFiltradas = mascotas.filter(m =>
    (m.nombre || '').toLowerCase().includes(busqueda.toLowerCase()) ||
    (m.dueno_nombre || '').toLowerCase().includes(busqueda.toLowerCase())
  );

  // 2. CUANDO SE SELECCIONA UNA MASCOTA, CARGAR SUS CONSULTAS
  const seleccionarMascota = async (mascota) => {
    setMascotaSeleccionada(mascota);
    try {
      const respuesta = await api.get(`/consultas/mascota/${mascota.id}`);
      setConsultas(respuesta.data);
    } catch {
      toast.error('Error al cargar las consultas');
      setConsultas([]);
    }
  };

  // --- GENERACION DE PDF ---
  const generarPDF = (mascota) => {
    const doc = new jsPDF();

    // Configuracion de colores y fuentes
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(5, 150, 105); // Verde esmeralda
    doc.text("VetCare System", 14, 20);

    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text("Historial Clinico Veterinario", 14, 28);

    doc.setDrawColor(200, 200, 200);
    doc.line(14, 32, 196, 32); // Linea horizontal

    // Datos de la mascota (usando los campos del backend)
    doc.setFontSize(14);
    doc.setTextColor(30, 41, 59);
    doc.text("Informacion del Paciente", 14, 45);

    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text(`Nombre: ${mascota.nombre}`, 14, 55);
    doc.text(`Especie: ${mascota.especie}`, 14, 62);
    doc.text(`Raza: ${mascota.raza || '-'}`, 14, 69);
    doc.text(`Edad: ${mascota.edad || '-'}`, 14, 76);
    doc.text(`Dueno: ${mascota.dueno_nombre || '-'}`, 14, 83);

    // Tabla de consultas
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Historial de Consultas", 14, 100);

    const columnas = ["Fecha", "Diagnostico", "Tratamiento", "Medicamentos", "Observaciones"];
    const filas = consultas.map(c => [
      c.cita_fecha || c.fecha_registro,
      c.diagnostico,
      c.tratamiento,
      c.medicamentos || '-',
      c.observaciones || '-'
    ]);

    autoTable(doc, {
      head: [columnas],
      body: filas,
      startY: 105,
      theme: 'grid',
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [5, 150, 105], textColor: 255 },
      alternateRowStyles: { fillColor: [241, 245, 249] }
    });

    // Guardar el PDF
    doc.save(`Historial_${mascota.nombre}.pdf`);
    toast.success('PDF generado y descargado');
  };


  return (
    <div className="p-8 max-w-7xl mx-auto">
      
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-vet-dark">Historial Clínico</h1>
        <p className="text-vet-gray mt-1">Busca una mascota para ver sus consultas y descargar su PDF.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* COLUMNA IZQUIERDA: Buscador y Lista */}
        <div className="lg:col-span-1">
          <div className="bg-vet-white p-4 rounded-xl shadow-sm border border-gray-100 mb-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-vet-gray" />
              </div>
              <input 
                type="text" 
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
                placeholder="Buscar mascota o dueño..."
              />
            </div>
          </div>

          <div className="space-y-3">
            {mascotasFiltradas.map(mascota => (
              <div 
                key={mascota.id}
                onClick={() => seleccionarMascota(mascota)}
                className={`p-4 rounded-xl cursor-pointer border transition-all flex items-center gap-4
                  ${mascotaSeleccionada?.id === mascota.id 
                    ? 'bg-vet-mint border-vet-green shadow-sm' 
                    : 'bg-vet-white border-gray-100 hover:border-vet-green/30 hover:shadow-sm'}`}
              >
                <div className={`p-2 rounded-full ${mascota.especie === 'Gato' ? 'bg-vet-green/20 text-vet-green' : 'bg-vet-blue/20 text-vet-blue'}`}>
                  <Dog size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-vet-dark">{mascota.nombre}</h3>
                  <p className="text-xs text-vet-gray">Dueño: {mascota.dueno_nombre}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* COLUMNA DERECHA: Detalle de la mascota y consultas */}
        <div className="lg:col-span-2">
          {mascotaSeleccionada ? (
            <div className="bg-vet-white rounded-xl shadow-sm border border-gray-100 p-6">
              
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 pb-6 border-b border-gray-100 gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-vet-dark flex items-center gap-2">
                    <Dog className="text-vet-green" /> {mascotaSeleccionada.nombre}
                  </h2>
                  <p className="text-vet-gray text-sm mt-1">
                    {mascotaSeleccionada.especie} • {mascotaSeleccionada.raza} • {mascotaSeleccionada.edad}
                  </p>
                  <p className="text-vet-gray text-sm flex items-center gap-1 mt-1">
                    <User size={14} /> {mascotaSeleccionada.dueno_nombre}
                  </p>
                </div>
                <button 
                  onClick={() => generarPDF(mascotaSeleccionada)}
                  className="bg-vet-blue hover:bg-blue-600 text-white px-5 py-2.5 rounded-lg font-bold flex items-center gap-2 transition-colors shadow-sm"
                >
                  <Download size={18} />
                  Descargar PDF
                </button>
              </div>

              <h3 className="text-lg font-bold text-vet-dark mb-4 flex items-center gap-2">
                <FileText className="text-vet-yellow" /> Consultas Registradas
              </h3>

              {consultas.length > 0 ? (
                <div className="space-y-4">
                  {consultas.map(consulta => (
                    <div key={consulta.id} className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                      <div className="flex justify-between items-center mb-3">
                        <span className="bg-vet-mint text-vet-green font-bold text-xs px-2 py-1 rounded">
                          {consulta.cita_fecha || consulta.fecha_registro}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="font-semibold text-vet-dark mb-1">Diagnóstico:</p>
                          <p className="text-vet-gray">{consulta.diagnostico}</p>
                        </div>
                        <div>
                          <p className="font-semibold text-vet-dark mb-1">Tratamiento:</p>
                          <p className="text-vet-gray">{consulta.tratamiento}</p>
                        </div>
                        <div>
                          <p className="font-semibold text-vet-dark mb-1">Medicamentos:</p>
                          <p className="text-vet-gray">{consulta.medicamentos}</p>
                        </div>
                        <div>
                          <p className="font-semibold text-vet-dark mb-1">Observaciones:</p>
                          <p className="text-vet-gray">{consulta.observaciones}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-100">
                  <FileText size={40} className="mx-auto text-gray-300 mb-2" />
                  <p className="text-vet-gray">Esta mascota no tiene consultas registradas aún.</p>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-vet-white rounded-xl shadow-sm border border-gray-100 p-12 text-center h-full flex flex-col justify-center items-center">
              <Dog size={64} className="text-gray-200 mb-4" />
              <h3 className="text-xl font-bold text-vet-dark mb-2">Selecciona una mascota</h3>
              <p className="text-vet-gray">Elige una mascota de la lista de la izquierda para ver su historial clínico.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}