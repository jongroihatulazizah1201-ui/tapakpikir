'use client';

import React from 'react';
import PopUpP01Terkunci from './PopUpP01Terkunci';

interface ModalTerkunciProps {
  isOpen: boolean;
  judul: string;
  pesanSyarat: string;
  targetHref?: string;
  targetLabel?: string;
  onClose: () => void;
}

/**
 * Wrapper ModalTerkunci mengarah ke implementasi standar PopUpP01Terkunci (P-01).
 */
export default function ModalTerkunci(props: ModalTerkunciProps) {
  return <PopUpP01Terkunci {...props} />;
}
