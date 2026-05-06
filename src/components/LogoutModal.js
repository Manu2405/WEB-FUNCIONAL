import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, X, AlertTriangle } from 'lucide-react';

const LogoutModal = ({ isOpen, onClose, onConfirm, userName }) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden"
          >
            <div className="bg-gradient-to-r from-red-500 to-pink-500 p-5 text-center">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-3">
                <LogOut className="text-red-500" size={32} />
              </div>
              <h3 className="text-xl font-bold text-white">Cerrar Sesión</h3>
            </div>
            
            <div className="p-6 text-center">
              <p className="text-gray-700 mb-2">
                ¿Estás seguro de que deseas cerrar sesión?
              </p>
              <div className="bg-gray-50 rounded-xl p-3 mb-4">
                <p className="font-semibold text-gray-800">{userName}</p>
                <p className="text-sm text-gray-500">Tu sesión se cerrará y deberás iniciar sesión nuevamente</p>
              </div>
              <p className="text-sm text-orange-600 mb-5">
                ⚠️ Asegúrate de guardar cualquier cambio antes de salir.
              </p>
              
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                >
                  <X size={16} />
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={onConfirm}
                  className="flex-1 bg-gradient-to-r from-red-500 to-pink-500 text-white px-4 py-2 rounded-xl hover:shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <LogOut size={16} />
                  Cerrar Sesión
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default LogoutModal;