import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, Dog, Cat, PawPrint } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api'; 

export default function Mascotas() {
  const [mascotas, setMascotas] = useState([]); // <-- Ahora viene del backend
  const [duenos, setDuenos] = useState([]);      // <-- Ahora viene del backend
  const [busqueda, setBusqueda] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);

  // Estado para el formulario
  const [mascotaEditando, setMascotaEditando] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '', especie: 'Perro', raza: '', edad: '', peso: '', sexo: 'Macho', id_dueno: ''
  });

  // 0. CARGAR MASCOTAS Y DUENOS DESDE EL BACKEND
  const cargarDatos = async () => {
    try {
      const [resMascotas, resDuenos] = await Promise.all([
        api.get('/mascotas'),
        api.get('/duenos'),
      ]);
      setMascotas(resMascotas.data);
      setDuenos(resDuenos.data);
    } catch {
      toast.error('Error al cargar los datos');
    }
  };

  useEffect(() => {
      // eslint-disable-next-line react-hooks/set-state-in-effect
    cargarDatos();
  }, []);

  // 1. FILTRAR MASCOTAS (Solo activas y que coincidan con la busqueda)
  const mascotasFiltradas = mascotas.filter(m =>
    m.estado === 1 &&
    m.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  // 2. ABRIR MODAL (Nuevo o Editar)
  const abrirModal = (mascota = null) => {
    if (mascota) {
      setMascotaEditando(mascota);
      setFormData({
        nombre: mascota.nombre,
        especie: mascota.especie,
        raza: mascota.raza,
        edad: mascota.edad,
        peso: mascota.peso,
        sexo: mascota.sexo,
        id_dueno: mascota.id_dueno
      });
    } else {
      setMascotaEditando(null);
      setFormData({ nombre: '', especie: 'Perro', raza: '', edad: '', peso: '', sexo: 'Macho', id_dueno: '' });
    }
    setModalAbierto(true);
  };

  // 3. GUARDAR (Crear o Editar) - AHORA CONTRA EL BACKEND
  const guardarMascota = async (e) => {
    e.preventDefault();

    // Validaciones basicas
    if (!formData.nombre || !formData.raza || !formData.id_dueno) {
      toast.error('Por favor, completa los campos obligatorios (*)');
      return;
    }

    try {
      // Convertimos los tipos que el backend espera (numero)
      const payload = {
        nombre: formData.nombre,
        especie: formData.especie,
        raza: formData.raza,
        edad: formData.edad,
        peso: formData.peso ? Number(formData.peso) : null,
        sexo: formData.sexo,
        id_dueno: Number(formData.id_dueno),
      };

      if (mascotaEditando) {
        await api.put(`/mascotas/${mascotaEditando.id}`, payload);
        toast.success('Mascota actualizada correctamente');
      } else {
        await api.post('/mascotas', payload);
        toast.success('Mascota registrada correctamente');
      }
      setModalAbierto(false);
      cargarDatos(); // Recargamos la lista desde la BD
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al guardar la mascota');
    }
  };

  // 4. ELIMINACION LOGICA 
  const desactivarMascota = async (id) => {
    if (window.confirm('¿Seguro que deseas eliminar esta mascota?')) {
      try {
        await api.delete(`/mascotas/${id}`);
        toast.success('Mascota desactivada');
        cargarDatos(); // Recargamos la lista
      } catch {
        toast.error('Error al desactivar la mascota');
      }
    }
  };

  // Funcion auxiliar para obtener el nombre del dueno (desde la lista de duenos del backend)
  const getNombreDueno = (id) => {
    const dueno = duenos.find(d => d.id === id);
    return dueno ? dueno.nombre : 'Desconocido';
  };

  return (
    <div className="p-8 max-w-7xl mx-auto relative">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-vet-dark">Mascotas</h1>
          <p className="text-vet-gray mt-1">Gestión completa de mascotas ({mascotasFiltradas.length} activas)</p>
        </div>
        <button 
          onClick={() => abrirModal()}
          className="bg-vet-blue hover:bg-blue-600 text-white px-5 py-2.5 rounded-lg font-bold flex items-center gap-2 transition-colors shadow-sm"
        >
          <Plus size={20} />
          Nueva Mascota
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
            placeholder="Buscar mascota por nombre..."
          />
        </div>
      </div>

      {/* TARJETAS DE MASCOTAS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {mascotasFiltradas.map((mascota) => (
          <div key={mascota.id} className="bg-vet-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
            
            {/* Cabecera de la tarjeta (Color según especie) */}
            <div className={`h-24 w-full flex items-center justify-center ${mascota.especie === 'Gato' ? 'bg-vet-green/20' : 'bg-vet-blue/20'}`}>
              {mascota.especie === 'Gato' ? (
                <Cat size={48} className="text-vet-green" />
              ) : mascota.especie === 'Perro' ? (
                <Dog size={48} className="text-vet-blue" />
              ) : (
                <PawPrint size={48} className="text-vet-yellow" />
              )}
            </div>

            <div className="p-5">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-bold text-vet-dark">{mascota.nombre}</h3>
                <span className="bg-gray-100 text-vet-gray text-xs font-bold px-2 py-1 rounded-full">
                  {mascota.especie}
                </span>
              </div>
              
              <div className="space-y-1 text-sm text-vet-gray mb-4">
                <p><span className="font-semibold text-vet-dark">Raza:</span> {mascota.raza}</p>
                <p><span className="font-semibold text-vet-dark">Edad:</span> {mascota.edad}</p>
                <p><span className="font-semibold text-vet-dark">Dueño:</span> {getNombreDueno(mascota.id_dueno)}</p>
              </div>

              <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                <button 
                  onClick={() => abrirModal(mascota)}
                  className="flex-1 bg-vet-yellow hover:bg-yellow-600 text-white py-2 rounded-md text-sm font-bold flex items-center justify-center gap-1 transition-colors"
                >
                  <Edit2 size={16} /> Editar
                </button>
                <button 
                  onClick={() => desactivarMascota(mascota.id)}
                  className="flex-1 bg-vet-red hover:bg-red-600 text-white py-2 rounded-md text-sm font-bold flex items-center justify-center gap-1 transition-colors"
                >
                  <Trash2 size={16} /> Eliminar
                </button>
              </div>
            </div>
          </div>
        ))}
        
        {mascotasFiltradas.length === 0 && (
          <div className="col-span-full text-center py-12 bg-vet-white rounded-xl border border-gray-100">
            <Dog size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-bold text-vet-dark">No se encontraron mascotas</h3>
            <p className="text-vet-gray">Intenta con otro nombre o registra una nueva mascota.</p>
          </div>
        )}
      </div>

      {/* MODAL (FORMULARIO) */}
      {modalAbierto && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-vet-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
            
            <div className="bg-vet-bg px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-bold text-vet-dark">
                {mascotaEditando ? 'Editar Mascota' : 'Registrar Nueva Mascota'}
              </h2>
              <button onClick={() => setModalAbierto(false)} className="text-gray-400 hover:text-red-500 font-bold text-xl">
                ✕
              </button>
            </div>

            <form onSubmit={guardarMascota} className="p-6 space-y-4">
              
              <div className="grid grid-cols-2 gap-4">
                {/* Nombre */}
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-vet-dark mb-1">Nombre de la mascota *</label>
                  <input 
                    type="text" 
                    value={formData.nombre}
                    onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
                    placeholder="Ej. Max"
                    required
                  />
                </div>

                {/* Especie */}
                <div>
                  <label className="block text-sm font-semibold text-vet-dark mb-1">Especie *</label>
                  <select 
                    value={formData.especie}
                    onChange={(e) => setFormData({...formData, especie: e.target.value})}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
                  >
                    <option value="Perro">Perro</option>
                    <option value="Gato">Gato</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>

                {/* Raza */}
                <div>
                  <label className="block text-sm font-semibold text-vet-dark mb-1">Raza</label>
                  <input 
                    type="text" 
                    value={formData.raza}
                    onChange={(e) => setFormData({...formData, raza: e.target.value})}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
                    placeholder="Ej. Labrador"
                  />
                </div>

                {/* Edad */}
                <div>
                  <label className="block text-sm font-semibold text-vet-dark mb-1">Edad</label>
                  <input 
                    type="text" 
                    value={formData.edad}
                    onChange={(e) => setFormData({...formData, edad: e.target.value})}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
                    placeholder="Ej. 2 años, 6 meses"
                  />
                </div>

                {/* Peso */}
                <div>
                  <label className="block text-sm font-semibold text-vet-dark mb-1">Peso (kg)</label>
                  <input 
                    type="number" 
                    step="0.1"
                    value={formData.peso}
                    onChange={(e) => setFormData({...formData, peso: e.target.value})}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
                    placeholder="Ej. 12.5"
                  />
                </div>

                {/* Sexo */}
                <div>
                  <label className="block text-sm font-semibold text-vet-dark mb-1">Sexo *</label>
                  <select 
                    value={formData.sexo}
                    onChange={(e) => setFormData({...formData, sexo: e.target.value})}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
                  >
                    <option value="Macho">Macho</option>
                    <option value="Hembra">Hembra</option>
                  </select>
                </div>

                {/* Dueño (Select) */}
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-vet-dark mb-1">Dueño de la mascota *</label>
                  <select 
                    value={formData.id_dueno}
                    onChange={(e) => setFormData({...formData, id_dueno: Number(e.target.value)})}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
                    required
                  >
                    <option value="">Selecciona un dueño...</option>
                    {duenos.map(dueno => (
                      <option key={dueno.id} value={dueno.id}>{dueno.nombre}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Botones del Modal */}
              <div className="flex gap-3 justify-end mt-6 pt-4 border-t border-gray-100">
                <button 
                  type="button"
                  onClick={() => setModalAbierto(false)}
                  className="px-5 py-2 text-vet-gray font-bold hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-vet-green hover:bg-green-700 text-white font-bold rounded-lg transition-colors shadow-sm"
                >
                  {mascotaEditando ? 'Guardar Cambios' : 'Registrar Mascota'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}