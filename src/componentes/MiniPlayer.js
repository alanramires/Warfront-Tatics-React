// src/componentes/MiniPlayer.js
import React, { useState, useRef, useEffect } from 'react';
import './MiniPlayer.css';

const musicas = [
  '/music/001.mp3',
  '/music/002.mp3',
  '/music/003.mp3',
  '/music/004.mp3',
  '/music/005.mp3',
  '/music/006.mp3',
  '/music/007.mp3',
  '/music/008.mp3',  
  '/music/009.mp3'
];

function MiniPlayer() {
  const [indice, setIndice] = useState(0);
  const [tocando, setTocando] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const audioRef = useRef(new Audio(musicas[0]));

  // Play/Pause
  const playPause = () => {
    if (tocando) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setTocando(!tocando);
  };

  // Trocar faixa e continuar tocando se estava tocando
  const trocarMusica = (novoIndice) => {
    audioRef.current.pause();
    const nova = new Audio(musicas[novoIndice]);
    nova.volume = volume;
    audioRef.current = nova;
    setIndice(novoIndice);

    if (tocando) {
      nova.play();
    }

    // ⏩ Quando acabar, avança automaticamente
    nova.addEventListener('ended', () => {
      const proxima = (novoIndice + 1) % musicas.length;
      trocarMusica(proxima);
    });
  };

  const anterior = () => {
    const novo = (indice - 1 + musicas.length) % musicas.length;
    trocarMusica(novo);
  };

  const proxima = () => {
    const novo = (indice + 1) % musicas.length;
    trocarMusica(novo);
  };

  const atualizarVolume = (valor) => {
    const novoVolume = Math.max(0, Math.min(1, parseFloat(valor)));
    audioRef.current.volume = novoVolume;
    setVolume(novoVolume);
  };

  // Atualiza o listener de fim de faixa no carregamento inicial
  useEffect(() => {
    const audio = audioRef.current;
    audio.volume = volume;

    const handleEnd = () => {
      const proxima = (indice + 1) % musicas.length;
      trocarMusica(proxima);
    };

    audio.addEventListener('ended', handleEnd);

    return () => {
      audio.removeEventListener('ended', handleEnd);
    };
  }, [indice, tocando]);

  return (
    <div className="mini-player">
      🎵 <strong>{musicas[indice].split('/').pop()}</strong>
      <button onClick={anterior}>{'<<'}</button>
      <button onClick={playPause}>{tocando ? 'Pause' : 'Play'}</button>
      <button onClick={proxima}>{'>>'}</button>
      <span>Vol:</span>
      <input
        type="number"
        step="0.1"
        min="0"
        max="1"
        value={volume.toFixed(2)}
        onChange={(e) => atualizarVolume(e.target.value)}
      />
      <button onClick={() => atualizarVolume(volume + 0.1)}>+</button>
      <button onClick={() => atualizarVolume(volume - 0.1)}>-</button>
    </div>
  );
}

export default MiniPlayer;
