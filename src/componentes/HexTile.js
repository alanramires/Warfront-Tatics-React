import React from 'react';
import './HexTile.css';
import { corHexRGBA } from '../utils/funcoes';


function HexTile({linha, coluna, tipo, destacado, corExercito, onClick , corAmeaca, estadoDeSelecao }) {
 
  // Por enquanto só ícone fixo (teste)
  const x = coluna * 52 + (linha % 2 === 0 ? 0 : 26);
  const y = linha * 45;
  //console.log(`/img/tiles/${tipo}.png`);

  const cor = corHexRGBA(corExercito);



  return (
    <div
      className="hex"
      id={`hex-${linha}-${coluna}`}
      data-linha={linha}
      data-coluna={coluna}
      style={{
        left: `${x}px`,
        top: `${y}px`,
        backgroundImage: `url(/img/tiles/${tipo}.png)`,
        backgroundSize: 'cover',
        position: 'absolute',
        zIndex: 5,  // <-- AQUI: garante que a área pintada esteja abaixo da unidade
        ...(corAmeaca && {
      boxShadow: `inset 0 0 0 1000px ${corAmeaca}`
    }),
        ...(destacado && {
          boxShadow: `inset 0 0 0 1000px ${corHexRGBA(corExercito)}`
        }),
        cursor: 'pointer'
      }}
      onClick={() => onClick(linha, coluna)}
    >
     {/* */} {linha},{coluna} 
    </div>
  );
}

function areEqual(prev, next) {
  return (
    prev.linha === next.linha &&
    prev.coluna === next.coluna &&
    prev.tipo === next.tipo &&
    prev.destacado === next.destacado &&
    prev.corExercito === next.corExercito &&
    prev.corAmeaca === next.corAmeaca && 
    prev.estadoDeSelecao === next.estadoDeSelecao
  );
}


export default React.memo(HexTile, areEqual);

