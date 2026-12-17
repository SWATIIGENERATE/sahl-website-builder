import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Offcanvas } from 'react-bootstrap';

interface DrawerOptions {
  title: string;
  content: ReactNode;
  placement?: 'start' | 'end' | 'top' | 'bottom';
}

interface DrawerContextType {
  openDrawer: (options: DrawerOptions) => void;
  closeDrawer: () => void;
}

const DrawerContext = createContext<DrawerContextType>({ openDrawer: () => {}, closeDrawer: () => {} });

export const useDrawer = () => useContext(DrawerContext);

export const DrawerProvider = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<DrawerOptions | null>(null);

  const openDrawer = (opts: DrawerOptions) => {
    setOptions(opts);
    setIsOpen(true);
  };

  const closeDrawer = () => setIsOpen(false);

  return (
    <DrawerContext.Provider value={{ openDrawer, closeDrawer }}>
      {children}
      <Offcanvas show={isOpen} onHide={closeDrawer} placement={options?.placement || 'end'}>
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>{options?.title}</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          {options?.content}
        </Offcanvas.Body>
      </Offcanvas>
    </DrawerContext.Provider>
  );
};
