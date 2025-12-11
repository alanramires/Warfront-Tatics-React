// componentes/HexMiniTile.js
import React from 'react';

function HexMiniTile({ linha, coluna, tipo, onClick }) {
  const x = coluna * 5 + (linha % 2 === 0 ? 0 : 2.5); // escala reduzida
  const y = linha * 4.5;

  return (
    <div
      onClick={() => onClick(linha, coluna)}
      style={{
        position: 'absolute',
        left: `${x}px`,
        top: `${y}px`,
        width: '5px',
        height: '5px',
        backgroundColor:
          tipo === 'mar' ? '#3399ff' :
          tipo === 'areia' ? '#f4d7b4' :
          tipo === 'floresta' ? '#228b22' :
          tipo === 'montanha' ? '#555' :
          tipo === 'planicie' ? '#88cc44' : '#ccc',
        borderRadius: '1px',
        cursor: 'pointer'
      }}
    />
  );
}

function areEqual(prev, next) {
  return (
    prev.tipo === next.tipo
  );
}

export default React.memo(HexMiniTile, areEqual);


