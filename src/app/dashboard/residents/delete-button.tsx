"use client";

export default function DeleteButton({ name }: { name: string }) {
  return (
    <button
      className="text-red-600 underline"
      onClick={(e) => {
        if (!confirm(`Delete ${name}? This cannot be undone.`)) e.preventDefault();
      }}
    >
      Delete
    </button>
  );
}