import React from 'react';

export default function LoadingSpinner() {
  return (
    <div className="loading-container">
      <div className="spinner" aria-label="Loading" />
      <p>Loading...</p>
    </div>
  );
}
