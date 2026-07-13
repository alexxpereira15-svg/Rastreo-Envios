'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';

interface Pedido {
  folio: string;
  nombre_cliente: string;
  producto: string;
  estatus: 'recibido' | 'en_camino' | 'listo_entrega';
  updated_at: string;
}

export default function RastreoPage() {
  const [folio, setFolio] = useState('');
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const buscarPedido = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!folio.trim()) return;

    setLoading(true);
    setError('');
    setPedido(null);

    try {
      const { data, error: dbError } = await supabase
        .from('pedidos')
        .select('folio, nombre_cliente, producto, estatus, updated_at')
        .eq('folio', folio.trim().toUpperCase())
        .single();

      if (dbError || !data) {
        setError('No se encontró ningún pedido con ese folio. Verifica que esté bien escrito.');
      } else {
        setPedido(data as Pedido);
      }
    } catch (err) {
      setError('Hubo un error al consultar el sistema. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const getEstatusPaso = (currentEstatus: string, paso: string) => {
    const niveles = { recibido: 1, en_camino: 2, listo_entrega: 3 };
    const nivelActual = niveles[currentEstatus as keyof typeof niveles] || 1;
    const nivelPaso = niveles[paso as keyof typeof niveles];

    if (nivelActual >= nivelPaso) return 'completado';
    return 'pendiente';
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <h1 className="text-2xl font-bold text-center bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent mb-2">
          Rastreo de Pedido
        </h1>
        <p className="text-sm text-slate-400 text-center mb-6">
          Ingresa tu folio de apartado para verificar el estado de tu gadget en tiempo real.
        </p>

        <form onSubmit={buscarPedido} className="space-y-4 mb-6">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Ej: FOL-024"
              value={folio}
              onChange={(e) => setFolio(e.target.value)}
              className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors uppercase font-mono tracking-wider"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:bg-indigo-800 text-white font-medium rounded-xl px-5 transition-colors"
            >
              {loading ? 'Buscando...' : 'Buscar'}
            </button>
          </div>
          {error && <p className="text-sm text-red-400 font-medium text-center">{error}</p>}
        </form>

        <hr className="border-slate-800 mb-6" />

        {pedido && (
          <div className="space-y-6">
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/60">
              <p className="text-xs text-slate-500 font-mono">CLIENTE: {pedido.nombre_cliente}</p>
              <p className="text-base font-semibold text-slate-200 mt-1">{pedido.producto}</p>
            </div>

            <div className="relative pl-6 border-l-2 border-slate-800 space-y-8 py-2">
              
              {/* Paso 1: Recibido */}
              <div className="relative">
                <div className={`absolute -left-[31px] top-1 w-4 h-4 rounded-full border-4 border-slate-900 ${
                  getEstatusPaso(pedido.estatus, 'recibido') === 'completado' ? 'bg-emerald-500 ring-4 ring-emerald-500/20' : 'bg-slate-700'
                }`} />
                <div>
                  <h3 className="font-semibold text-sm text-slate-200">Pedido Recibido y Confirmado</h3>
                  <p className="text-xs text-slate-400">Tu apartado del 50% fue registrado con éxito en nuestro sistema.</p>
                </div>
              </div>

              {/* Paso 2: En Camino */}
              <div className="relative">
                <div className={`absolute -left-[31px] top-1 w-4 h-4 rounded-full border-4 border-slate-900 ${
                  getEstatusPaso(pedido.estatus, 'en_camino') === 'completado' ? 'bg-amber-500 ring-4 ring-amber-500/20' : 'bg-slate-700'
                }`} />
                <div>
                  <h3 className="font-semibold text-sm text-slate-200">En Tránsito a Almacén Central</h3>
                  <p className="text-xs text-slate-400">La orden ya fue procesada con el distribuidor mayorista y viene en camino.</p>
                </div>
              </div>

              {/* Paso 3: Listo para Entrega */}
              <div className="relative">
                <div className={`absolute -left-[31px] top-1 w-4 h-4 rounded-full border-4 border-slate-900 ${
                  getEstatusPaso(pedido.estatus, 'listo_entrega') === 'completado' ? 'bg-blue-500 ring-4 ring-blue-500/20' : 'bg-slate-700'
                }`} />
                <div>
                  <h3 className="font-semibold text-sm text-slate-200">Listo para Entrega</h3>
                  <p className="text-xs text-slate-400">El producto ya está en nuestras manos. Nos vemos en el punto seguro para liquidar y entregar.</p>
                </div>
              </div>

            </div>

            <p className="text-[10px] text-slate-600 font-mono text-center pt-2">
              Última actualización: {new Date(pedido.updated_at).toLocaleString()}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
