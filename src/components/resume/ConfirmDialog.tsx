import React from 'react';
import { AlertTriangle } from 'lucide-react';
import {
  Button,
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from '../ui';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  confirmVariant?: 'primary' | 'danger';
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  description,
  confirmLabel,
  confirmVariant = 'primary',
  onConfirm,
  onCancel,
}) => {
  return (
    <Modal
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
    >
      <ModalContent size="md" closeLabel="Close confirmation dialog">
        <div className="flex items-start gap-3.5">
          <div
            aria-hidden="true"
            className={`p-2 rounded-xl shrink-0 ${
              confirmVariant === 'danger'
                ? 'bg-red-50 dark:bg-red-950/50 text-[#E03131] dark:text-[#FF6B6B]'
                : 'bg-indigo-50 dark:bg-indigo-950/50 text-[#3B5BDB] dark:text-[#748FFC]'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>

          <ModalHeader className="flex-1 min-w-0">
            <ModalTitle>{title}</ModalTitle>
            <ModalDescription>{description}</ModalDescription>
          </ModalHeader>
        </div>

        <ModalFooter>
          <Button variant="secondary" size="sm" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            variant={confirmVariant === 'danger' ? 'danger' : 'primary'}
            size="sm"
            onClick={() => {
              onConfirm();
              onCancel();
            }}
          >
            {confirmLabel}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};
