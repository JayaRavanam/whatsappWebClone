import React from "react";

export default function Header({ title, subtitle, onBack }) {
  return (
    <header className="flex items-center justify-between border-b border-gray-300 p-4 bg-white">
      {onBack && (
        <button
          onClick={onBack}
          className="mr-4 p-2 rounded hover:bg-gray-200 focus:outline-none"
          aria-label="Back"
        >
          ←
        </button>
      )}
      <div>
        <h1 className="text-lg font-semibold">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
      </div>
    </header>
  );
}
