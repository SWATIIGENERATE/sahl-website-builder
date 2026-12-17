import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Modal } from 'react-bootstrap';

interface ModalOptions {
  title: string;
  content: ReactNode;
  size?: 'sm' | 'lg' | 'xl';
}

interface ModalContextType {
  openModal: (options: ModalOptions) => void;
  closeModal: () => void;
}

const ModalContext = createContext<ModalContextType>({ openModal: () => {}, closeModal: () => {} });

export const useModal = () => useContext(ModalContext);

export const ModalProvider = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<ModalOptions | null>(null);

  const openModal = (opts: ModalOptions) => {
    setOptions(opts);
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
    setTimeout(() => setOptions(null), 300); // Wait for transition
  };

  return (
    <ModalContext.Provider value={{ openModal, closeModal }}>
      {children}
      <Modal show={isOpen} onHide={closeModal} size={options?.size}>
        <Modal.Header closeButton>
          <Modal.Title>{options?.title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {options?.content}
        </Modal.Body>
      </Modal>
    </ModalContext.Provider>
  );
};
