import React from 'react';

function offsetToCube(linha, coluna) {
  const x = coluna - Math.floor(linha / 2);
  const z = linha;
  const y = -x - z;
  return { x, y, z };
}


function SetaDeAtaque({ origem, destino, zoom, modo }) {
  if (!origem || !destino) return null;
  //console.log("Origem; ", origem, " -> Destino: ", destino, " com Zoom: ", zoom, " e modo: ", modo);

  const getCentroDoHex = (linha, coluna) => {
    const x = (coluna * 52 + (linha % 2 === 0 ? 0 : 26) + 40) * zoom;
    const y = (linha * 45 + 40) * zoom; // 45 é espaçamento, 60 é altura real
    return { x, y };
  };

  // De cabeça pra baixo funcionou
  const ponto1 = getCentroDoHex(destino.linha, destino.coluna);
  const ponto2 = getCentroDoHex(origem.linha, origem.coluna);

  // Inverter a curva
const isEsquerda = ponto2.x > ponto1.x;
const invert = isEsquerda ? -1 : 1;

  // Curva baseada na distância (ponto de controle de bezier)
    const curva = {
      x1: ponto1.x + (ponto2.x - ponto1.x) / 2,
      y1: ponto1.y + (isEsquerda ? -80 : -40),
      x2: ponto1.x + (ponto2.x - ponto1.x) / 2,
      y2: ponto2.y + (isEsquerda ? 80 : 40)
    };
    
// Ponto médio entre os dois
const midX = (ponto1.x + ponto2.x) / 2;
const midY = (ponto1.y + ponto2.y) / 2;

// Cálculo de ângulo perpendicular ao vetor origem → destino
const dx = ponto2.x - ponto1.x;
const dy = ponto2.y - ponto1.y;
const dist = Math.sqrt(dx * dx + dy * dy);

// normaliza o vetor perpendicular
const normalX = -dy / dist;
const normalY = dx / dist;

// Aplica deslocamento perpendicular para criar a curva
const magnitude =  Math.min(100, dist / 3); // ou dist / 2 pra voar mais alto: base 60
const ctrlX = midX + normalX * magnitude * invert;
const ctrlY = midY + normalY * magnitude * invert;

// Substituir pathData:
// Backup do modo reto: :  modo === 'curva'? <curva> : `M ${ponto1.x},${ponto1.y} L ${ponto2.x},${ponto2.y}`;
const pathData =
  modo === 'parábola'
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
        //zIndex: 1
      }}
    >
      <path
        d={pathData}
        stroke="red"
        strokeWidth="10"
        fill="none"
        strokeDasharray="300"
        strokeDashoffset="300"
      >
        <animate
          attributeName="stroke-dashoffset"
          values="0;600"
          dur="2s"
          repeatCount="indefinite"
        />
      </path>
      
    </svg>
  );
}

export default SetaDeAtaque;
