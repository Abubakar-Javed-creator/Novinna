import React from 'react';

export const GameGrid = ({ children, emptyMessage = 'No games found.' }) => {
  if (!children || (Array.isArray(children) && children.length === 0)) {
    return (
      <div className="text-center py-5">
        <p className="text-muted">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="row g-4">
      {React.Children.map(children, (child, idx) => (
        <div key={idx} className="col-12 col-md-6 col-lg-4">
          {child}
        </div>
      ))}
    </div>
  );
};
