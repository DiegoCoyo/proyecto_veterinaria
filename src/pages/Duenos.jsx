import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, User, Phone, Mail, MapPin, Link as LinkIcon, Dog, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api'; // <-- NUEVO: importamos axios

export default function Duenos() {
  const [duenos, setDuenos] = useState([]); // <-- Ahora viene del backend
  const [mascotas, setMascotas] = useState([]); // <-- Ahora viene del backend
  const [busqueda, setBusqueda] = useState('');

  // --- ESTADOS PARA MODALES ---
  const [modalDuenoAbierto, setModalDuenoAbierto] = useState(false);
  const [modalVincularAbierto, setModalVincularAbierto] = useState(false);

  // --- ESTADOS DE FORMULARIO ---
  const [duenoEditando, setDuenoEditando] = useState(null);
  const [formData, setFormData] = useState({ nombre: '', telefono: '', correo: '', direccion: '' });

  // --- ESTADOS PARA VINCULAR MASCOTA ---
  const [duenoSeleccionadoParaVincular, setDuenoSeleccionadoParaVincular] = useState(null);
  const [mascotaSeleccionadaParaVincular, setMascotaSeleccionadaParaVincular] = useState('');

  // 0. CARGAR DUENOS Y MASCOTAS DESDE EL BACKEND
  const cargarDatos = async () => {
    try {
      const [resDuenos, resMascotas] = await Promise.all([
        api.get('/duenos'),
        api.get('/mascotas'),
      ]);
      setDuenos(resDuenos.data);
      setMascotas(resMascotas.data);
    } catch {
      toast.error('Error al cargar los datos');
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargarDatos();
  }, []);

  // 1. FILTRAR DUENOS (Solo activos y que coincidan con la busqueda)
  const duenosFiltrados = duenos.filter(d =>
    d.estado === 1 &&
    d.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  // 2. ABRIR MODAL (Nuevo o Editar)
  const abrirModalDueno = (dueno = null) => {
    if (dueno) {
      setDuenoEditando(dueno);
      setFormData({
        nombre: dueno.nombre,
        telefono: dueno.telefono,
        correo: dueno.correo || '',
        direccion: dueno.direccion || ''
      });
    } else {
      setDuenoEditando(null);
      setFormData({ nombre: '', telefono: '', correo: '', direccion: '' });
    }
    setModalDuenoAbierto(true);
  };

  // 3. GUARDAR DUENO - AHORA CONTRA EL BACKEND
  const guardarDueno = async (e) => {
    e.preventDefault();
    if (!formData.nombre || !formData.telefono) {
      toast.error('Nombre y telefono son obligatorios.');
      return;
    }

    try {
      if (duenoEditando) {
        await api.put(`/duenos/${duenoEditando.id}`, formData);
        toast.success('Dueno actualizado correctamente');
      } else {
        await api.post('/duenos', formData);
        toast.success('Dueno registrado correctamente');
      }
      setModalDuenoAbierto(false);
      cargarDatos(); // Recargamos la lista desde la BD
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al guardar el dueno');
    }
  };

  // 4. DESACTIVAR (Eliminacion Logica) - AHORA CONTRA EL BACKEND
  const desactivarDueno = async (id) => {
    if (window.confirm('¿Seguro que deseas eliminar este dueno?')) {
      try {
        await api.delete(`/duenos/${id}`);
        toast.success('Dueno eliminado');
        cargarDatos(); 
      } catch {
        toast.error('Error al desactivar el dueno');
      }
    }
  };

  // 5. VINCULAR MASCOTA - AHORA CONTRA EL BACKEND
  const abrirModalVincular = (dueno) => {
    setDuenoSeleccionadoParaVincular(dueno);
    setMascotaSeleccionadaParaVincular('');
    setModalVincularAbierto(true);
  };

  const guardarVinculacion = async (e) => {
    e.preventDefault();
    if (!mascotaSeleccionadaParaVincular) {
      toast.error('Selecciona una mascota.');
      return;
    }

    try {
      // Actualizamos la mascota en el backend con el nuevo id_dueno
      await api.put(`/mascotas/${mascotaSeleccionadaParaVincular}`, {
        id_dueno: duenoSeleccionadoParaVincular.id,
      });

      toast.success('Mascota vinculada exitosamente');
      setModalVincularAbierto(false);
      cargarDatos(); // Recargamos mascotas y duenos para reflejar el cambio
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al vincular la mascota');
    }
  };

  // Funcion auxiliar para obtener las mascotas de un dueno
  const getMascotasDeDueno = (idDueno) => {
    return mascotas.filter(m => m.id_dueno === idDueno && m.estado === 1);
  };


  return (
    <div className="p-8 max-w-7xl mx-auto relative">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-vet-dark">Dueños / Clientes</h1>
          <p className="text-vet-gray mt-1">Gestión de clientes ({duenosFiltrados.length} activos)</p>
        </div>
        <button 
          onClick={() => abrirModalDueno()}
          className="bg-vet-blue hover:bg-blue-600 text-white px-5 py-2.5 rounded-lg font-bold flex items-center gap-2 transition-colors shadow-sm"
        >
          <Plus size={20} />
          Nuevo Dueño
        </button>
      </div>

      {/* BARRA DE BÚSQUEDA */}
      <div className="bg-vet-white p-4 rounded-xl shadow-sm border border-gray-100 mb-8">
        <div className="relative max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-vet-gray" />
          </div>
          <input 
            type="text" 
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
            placeholder="Buscar dueño por nombre..."
          />
        </div>
      </div>

      {/* TARJETAS DE DUEÑOS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {duenosFiltrados.map((dueno) => {
          const susMascotas = getMascotasDeDueno(dueno.id);
          
          return (
            <div key={dueno.id} className="bg-vet-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow flex flex-col">
              
              {/* Cabecera Verde */}
              <div className="bg-vet-green h-20 w-full flex items-center justify-between px-5 text-white">
                <div className="bg-white/20 p-2 rounded-full">
                  <User size={24} />
                </div>
                <span className="bg-white/20 text-sm font-bold px-3 py-1 rounded-full">
                  {susMascotas.length} mascota(s)
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <h3 className="text-xl font-bold text-vet-dark mb-3">{dueno.nombre}</h3>
                
                <div className="space-y-2 text-sm text-vet-gray mb-4 flex-1">
                  <p className="flex items-center gap-2"><Mail size={16} /> {dueno.correo || 'Sin correo'}</p>
                  <p className="flex items-center gap-2"><Phone size={16} /> {dueno.telefono}</p>
                  <p className="flex items-center gap-2"><MapPin size={16} /> {dueno.direccion || 'Sin dirección'}</p>
                </div>

                {/* Mascotas Vinculadas */}
                <div className="mb-4 pt-3 border-t border-gray-100">
                  <p className="text-xs font-bold text-vet-gray mb-2 uppercase tracking-wider">Sus mascotas:</p>
                  <div className="flex flex-wrap gap-2">
                    {susMascotas.length > 0 ? (
                      susMascotas.map(m => (
                        <span key={m.id} className="bg-gray-100 text-vet-dark px-2 py-1 rounded-md text-xs font-semibold flex items-center gap-1">
                          <Dog size={12} /> {m.nombre}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-gray-400 italic">No tiene mascotas vinculadas</span>
                    )}
                  </div>
                </div>

                {/* Botones de Acción */}
                <div className="flex gap-2 mt-auto">
                  <button 
                    onClick={() => abrirModalDueno(dueno)}
                    className="flex-1 bg-vet-yellow hover:bg-yellow-600 text-white py-2 rounded-md text-xs font-bold flex items-center justify-center gap-1 transition-colors"
                  >
                    <Edit2 size={14} /> Editar
                  </button>
                  <button 
                    onClick={() => abrirModalVincular(dueno)}
                    className="flex-1 bg-purple-500 hover:bg-purple-600 text-white py-2 rounded-md text-xs font-bold flex items-center justify-center gap-1 transition-colors"
                  >
                    <LinkIcon size={14} /> Vincular
                  </button>
                  <button 
                    onClick={() => desactivarDueno(dueno.id)}
                    className="flex-1 bg-vet-red hover:bg-red-600 text-white py-2 rounded-md text-xs font-bold flex items-center justify-center gap-1 transition-colors"
                  >
                    <Trash2 size={14} /> Eliminar
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        
        {duenosFiltrados.length === 0 && (
          <div className="col-span-full text-center py-12 bg-vet-white rounded-xl border border-gray-100">
            <User size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-bold text-vet-dark">No se encontraron dueños</h3>
            <p className="text-vet-gray">Intenta con otro nombre o registra uno nuevo.</p>
          </div>
        )}
      </div>

      {/* MODAL: CREAR/EDITAR DUEÑO */}
      {modalDuenoAbierto && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-vet-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="bg-vet-bg px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-bold text-vet-dark">
                {duenoEditando ? 'Editar Dueño' : 'Registrar Nuevo Dueño'}
              </h2>
              <button onClick={() => setModalDuenoAbierto(false)} className="text-gray-400 hover:text-red-500 font-bold text-xl">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={guardarDueno} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-vet-dark mb-1">Nombre completo *</label>
                <input 
                  type="text" 
                  value={formData.nombre}
                  onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-vet-dark mb-1">Teléfono *</label>
                <input 
                  type="text" 
                  value={formData.telefono}
                  onChange={(e) => setFormData({...formData, telefono: e.target.value})}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-vet-dark mb-1">Correo (Opcional)</label>
                <input 
                  type="email" 
                  value={formData.correo}
                  onChange={(e) => setFormData({...formData, correo: e.target.value})}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-vet-dark mb-1">Dirección (Opcional)</label>
                <input 
                  type="text" 
                  value={formData.direccion}
                  onChange={(e) => setFormData({...formData, direccion: e.target.value})}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
                />
              </div>

              <div className="flex gap-3 justify-end mt-6 pt-4 border-t border-gray-100">
                <button type="button" onClick={() => setModalDuenoAbierto(false)} className="px-5 py-2 text-vet-gray font-bold hover:bg-gray-100 rounded-lg">
                  Cancelar
                </button>
                <button type="submit" className="px-5 py-2 bg-vet-green hover:bg-green-700 text-white font-bold rounded-lg shadow-sm">
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: VINCULAR MASCOTA */}
      {modalVincularAbierto && duenoSeleccionadoParaVincular && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-vet-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="bg-vet-bg px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-bold text-vet-dark">Vincular Mascota</h2>
              <button onClick={() => setModalVincularAbierto(false)} className="text-gray-400 hover:text-red-500 font-bold">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={guardarVinculacion} className="p-6 space-y-4">
              <p className="text-sm text-vet-gray mb-4">
                Dueño seleccionado: <span className="font-bold text-vet-dark">{duenoSeleccionadoParaVincular.nombre}</span>
              </p>
              
              <div>
                <label className="block text-sm font-semibold text-vet-dark mb-1">Selecciona la mascota a vincular</label>
                <select 
                  value={mascotaSeleccionadaParaVincular}
                  onChange={(e) => setMascotaSeleccionadaParaVincular(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                >
                  <option value="">Selecciona una mascota...</option>
                  {mascotas.filter(m => m.estado === 1).map(m => (
                    <option key={m.id} value={m.id}>
                      {m.nombre} (Dueño actual: {duenos.find(d => d.id === m.id_dueno)?.nombre || 'Desconocido'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 justify-end mt-6 pt-4 border-t border-gray-100">
                <button type="button" onClick={() => setModalVincularAbierto(false)} className="px-5 py-2 text-vet-gray font-bold hover:bg-gray-100 rounded-lg">
                  Cancelar
                </button>
                <button type="submit" className="px-5 py-2 bg-purple-500 hover:bg-purple-600 text-white font-bold rounded-lg shadow-sm">
                  Vincular Mascota
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}