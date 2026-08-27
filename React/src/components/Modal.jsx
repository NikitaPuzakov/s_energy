/* Шаблон модального окна */
import React from 'react';
import './styles/Modal.css';

const Modal = ({ isOpen, onClose, children }) => {
  // Не отображаем компонент, если isOpen = false
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-body">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
