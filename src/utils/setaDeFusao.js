import React from 'react';

function SetaDeFusao({ origem, destino, zoom, modo = 'reto' }) {
  if (!origem || !destino) return null;

  const getCentroDoHex = (linha, coluna) => {
    const x = (coluna * 52 + (linha % 2 === 0 ? 0 : 26) + 40) * zoom;
    const y = (linha * 45 + 40) * zoom;
    return { x, y };
  };

  const ponto1 = getCentroDoHex(destino.linha, destino.coluna);
  const ponto2 = getCentroDoHex(origem.linha, origem.coluna);

  // Cálculo para curva opcional
  const isEsquerda = ponto2.x > ponto1.x;
  const invert = isEsquerda ? -1 : 1;

  const midX = (ponto1.x + ponto2.x) / 2;
  const midY = (ponto1.y + ponto2.y) / 2;
  const dx = ponto2.x - ponto1.x;
  const dy = ponto2.y - ponto1.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const normalX = -dy / dist;
  const normalY = dx / dist;
  const magnitude = Math.min(100, dist / 3);
  const ctrlX = midX + normalX * magnitude * invert;
  const ctrlY = midY + normalY * magnitude * invert;

  const pathData =
    modo === 'parabola'
      ? `M ${ponto1.x},${ponto1.y} Q ${ctrlX},${ctrlY} ${ponto2.x},${ponto2.y}`
      : `M ${ponto1.x},${ponto1.y} L ${ponto2.x},${ponto2.y}`;

  return (
    <svg
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1
      }}
    >
      <path
        d={pathData}
        stroke="cyan"
        strokeWidth="6"
        fill="none"
        strokeDasharray="200"
        strokeDashoffset="200"
      >
        <animate
          attributeName="stroke-dashoffset"
          values="0;400"
          dur="1.6s"
          repeatCount="indefinite"
        />
      </path>
    </svg>
  );
}

export default SetaDeFusao;
