'use client';

import React, { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronUp, ChevronDown, GripVertical } from 'lucide-react';
import { PenandaItem } from './PenandaItem';

interface ButirUrutan {
  id: string;
  teks: string;
}

interface SusunUrutanProps {
  instruksi?: string;
  butir: ButirUrutan[];
  urutanTerpilih: string[];
  onChange: (val: { urutan: string[] }) => void;
  disabled?: boolean;
  detailItem?: Record<string, boolean> | null;
}

function SortableItem({
  id,
  teks,
  index,
  total,
  onMoveUp,
  onMoveDown,
  isDipilih,
  onTogglePilih,
  disabled,
  tepat,
}: {
  id: string;
  teks: string;
  index: number;
  total: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
  isDipilih: boolean;
  onTogglePilih: () => void;
  disabled?: boolean;
  tepat?: boolean;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`p-3.5 rounded-xl border transition-all bg-white flex items-center justify-between gap-2.5 ${
        isDragging
          ? 'opacity-60 border-neutral-300 ring-2 ring-neutral-400 shadow-md'
          : isDipilih
          ? 'border-neutral-300 bg-neutral-100 ring-1 ring-neutral-400'
          : 'border-neutral-300 shadow-2xs hover:border-neutral-300'
      }`}
    >
      {/* Handle Drag & Nomor Urut */}
      <div className="flex items-center gap-2.5 flex-1 min-w-0">
        <button
          type="button"
          {...attributes}
          {...listeners}
          disabled={disabled}
          aria-label="Tahan dan geser butir"
          className="p-1 -ml-1 text-neutral-400 hover:text-neutral-600 cursor-grab active:cursor-grabbing touch-none min-h-[44px] min-w-[32px] flex items-center justify-center"
        >
          <GripVertical className="w-4 h-4" />
        </button>

        {/* Indikator Urutan Angka */}
        <span className="w-6 h-6 rounded-full bg-neutral-100 text-neutral-900 font-bold text-xs flex items-center justify-center flex-shrink-0 border border-neutral-300">
          {index + 1}
        </span>

        {/* Teks Butir / Tap untuk pilih-lalu-tempatkan */}
        <button
          type="button"
          disabled={disabled}
          onClick={onTogglePilih}
          className="text-left text-xs sm:text-sm font-medium text-neutral-900 leading-relaxed flex-1 focus:outline-hidden"
          title={isDipilih ? 'Batalkan pilihan' : 'Pilih butir ini untuk ditempatkan ke posisi lain'}
        >
          {teks}
        </button>
      </div>

      {/* Kontrol Penanda & Tombol Aksesibilitas Naik/Turun */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        {tepat !== undefined && (
          <div className="mr-1">
            <PenandaItem tepat={tepat} size="sm" />
          </div>
        )}

        {!disabled && (
          <div className="flex items-center gap-1 bg-neutral-100 p-0.5 rounded-lg border border-neutral-300">
            <button
              type="button"
              disabled={index === 0}
              onClick={onMoveUp}
              aria-label="Pindahkan langkah naik"
              className="p-1 text-neutral-600 hover:text-neutral-900 disabled:opacity-30 disabled:cursor-not-allowed min-w-[36px] min-h-[44px] flex items-center justify-center rounded-md active:bg-neutral-200 transition-colors"
            >
              <ChevronUp className="w-4 h-4 stroke-[2.5]" />
            </button>
            <div className="w-[1px] h-4 bg-neutral-200" />
            <button
              type="button"
              disabled={index === total - 1}
              onClick={onMoveDown}
              aria-label="Pindahkan langkah turun"
              className="p-1 text-neutral-600 hover:text-neutral-900 disabled:opacity-30 disabled:cursor-not-allowed min-w-[36px] min-h-[44px] flex items-center justify-center rounded-md active:bg-neutral-200 transition-colors"
            >
              <ChevronDown className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function SusunUrutan({
  instruksi,
  butir,
  urutanTerpilih,
  onChange,
  disabled = false,
  detailItem,
}: SusunUrutanProps) {
  const [itemDipilihIndex, setItemDipilihIndex] = useState<number | null>(null);

  // Buat daftar id saat ini sesuai urutan
  const idList =
    urutanTerpilih && urutanTerpilih.length === butir.length
      ? urutanTerpilih
      : butir.map((b) => b.id);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = idList.indexOf(active.id as string);
      const newIndex = idList.indexOf(over.id as string);
      const newIds = arrayMove(idList, oldIndex, newIndex);
      onChange({ urutan: newIds });
      setItemDipilihIndex(null);
    }
  }

  function handlePindah(fromIdx: number, toIdx: number) {
    if (toIdx < 0 || toIdx >= idList.length) return;
    const newIds = arrayMove(idList, fromIdx, toIdx);
    onChange({ urutan: newIds });
    setItemDipilihIndex(null);
  }

  function handleTogglePilih(idx: number) {
    if (disabled) return;
    if (itemDipilihIndex === null) {
      setItemDipilihIndex(idx);
    } else if (itemDipilihIndex === idx) {
      setItemDipilihIndex(null);
    } else {
      // Tempatkan ke posisi baru (pilih-lalu-tempatkan)
      handlePindah(itemDipilihIndex, idx);
    }
  }

  // Buat map id ke butir
  const butirMap = new Map<string, ButirUrutan>();
  butir.forEach((b) => butirMap.set(b.id, b));

  return (
    <div className="space-y-3.5">
      {instruksi && (
        <p className="text-xs text-neutral-600 font-medium leading-relaxed">
          {instruksi}
        </p>
      )}

      {/* Petunjuk Interaksi Ramah HP */}
      <div className="flex items-center justify-between text-[11px] text-neutral-600 bg-neutral-100 p-2 rounded-lg border border-neutral-300">
        <span>Gunakan tombol panah, geser kartu, atau sentuh untuk menukar posisi.</span>
        {itemDipilihIndex !== null && (
          <span className="font-bold text-neutral-900">Pilih posisi target...</span>
        )}
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={idList} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {idList.map((id, idx) => {
              const b = butirMap.get(id);
              if (!b) return null;
              const tepat = detailItem ? detailItem[id] : undefined;

              return (
                <SortableItem
                  key={id}
                  id={id}
                  teks={b.teks}
                  index={idx}
                  total={idList.length}
                  onMoveUp={() => handlePindah(idx, idx - 1)}
                  onMoveDown={() => handlePindah(idx, idx + 1)}
                  isDipilih={itemDipilihIndex === idx}
                  onTogglePilih={() => handleTogglePilih(idx)}
                  disabled={disabled}
                  tepat={tepat}
                />
              );
            })}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
