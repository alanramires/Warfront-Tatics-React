import React from 'react';
import './Construcao.css';
import { corHex } from '../utils/funcoes';

// helper para transformar "Cidade" / "Base Aérea" em "cidade" / "base_aerea"
function normalizarNomeSprite(nome = '') {
  return nome
    .toString()
    .normalize('NFD')                     // separa acentos
    .replace(/[\u0300-\u036f]/g, '')      // remove acentos
    .replace(/\s+/g, '_')                 // espaços -> underline
    .toLowerCase();
}

function Construcao({ construcao, onClick }) {
  const { posicao, modelo, controladoPor } = construcao;

  const x = posicao.coluna * 52 + (posicao.linha % 2 === 0 ? 0 : 26);
  const y = posicao.linha * 45;

  // nome “bruto” da construção: tenta usar, nessa ordem:
  // 1) imagem vinda do save/blueprint
  // 2) modelo
  // 3) campo "construcao" (ex: "Cidade", "HQ")
  const nomeBruto =
    construcao.imagem ||
    modelo ||
    construcao.construcao ||
    construcao.nome ||
    '';

  // tira extensão, normaliza e faz lowercase
  const baseSemExt = nomeBruto.replace(/\.[^/.]+$/, '');
  const spriteBase = normalizarNomeSprite(baseSemExt);

  // se veio imagem explícita, respeita; senão monta `${spriteBase}.png`
  const imagem = construcao.imagem || `${spriteBase}.png`;

  const tipo = modelo || construcao.construcao || spriteBase; // usado no alt
  const cor = controladoPor;

  const estiloFogo = {
    position: 'absolute',
    top: '-10px',
    fontSize: '20px',
    animation: 'dancingFlames 0.6s ease-in-out infinite',
    textShadow: '0 0 6px orange',
    pointerEvents: 'none'
  };

  return (
    <div 
      className="construcao"
      id={`con-${posicao.linha}-${posicao.coluna}`}
      style={{
        position: 'absolute',
        top: `${y + 4}px`,
        left: `${x}px`,
        width: '52px',
        height: '52px',
        zIndex: 8,
        transition: 'top 0.3s ease, left 0.3s ease',
        pointerEvents: 'auto',
      }}
      onClick={() => onClick(posicao.linha, posicao.coluna)}
    >
      {/* Camada colorida mascarada */}
      <div
        style={{
          backgroundColor: corHex(cor) || cor || 'white',
          width: '100%',
          height: '100%',
          WebkitMaskImage: `url(/img/construcoes/${imagem})`,
          WebkitMaskRepeat: 'no-repeat',
          WebkitMaskSize: 'contain',
          maskImage: `url(/img/construcoes/${imagem})`,
          maskRepeat: 'no-repeat',
          maskSize: 'contain'
        }}
      />
      {/* Camada de arte original por cima (contorno, detalhes, etc.) */}
      <img
        src={`/img/construcoes/${imagem}`}
        alt={tipo}
        className={`construcao dono-${cor}`}
        style={{
          left: 0,
          top: 0,
          position: 'absolute',
          width: '100%',
          height: '100%',
          zIndex: 8,
          opacity: 0.6,
        }}
      />

      {/* Captura em progresso */}
      {construcao.capturaAtual < construcao.captura && (
        construcao.capturaAtual / construcao.captura < 0.5 ? (
          <>
            <span style={{ ...estiloFogo, left: '6px' }}>🔥</span>
            <span style={{ ...estiloFogo, left: '18px' }}>🔥</span>
          </>
        ) : (
          <span style={estiloFogo}>🔥</span>
        )
      )}
    </div>
  );
}

function areEqual(prev, next) {
  return (
    prev.construcao?.modelo === next.construcao?.modelo &&
    prev.construcao?.construcao === next.construcao?.construcao &&
    prev.construcao?.imagem === next.construcao?.imagem &&
    prev.construcao?.posicao?.linha === next.construcao?.posicao?.linha &&
    prev.construcao?.posicao?.coluna === next.construcao?.posicao?.coluna &&
    prev.construcao?.controladoPor === next.construcao?.controladoPor &&
    prev.construcao?.capturaAtual === next.construcao?.capturaAtual &&
    prev.construcao?.captura === next.construcao?.captura &&
    prev.onClick === next.onClick
  );
}

export default React.memo(Construcao, areEqual);
