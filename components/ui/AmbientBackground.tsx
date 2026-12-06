import React from 'react';

export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none bg-ambient-glow"
    />
  );
}
