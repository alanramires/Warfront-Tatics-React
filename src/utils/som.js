// src/utils/som.js
export default function tocarSom(caminho) {
  const audio = new Audio(caminho);
  audio.volume = 0.7; // volume opcional
  audio.play().catch(err => {
    console.warn("🔇 Som não pôde ser tocado:", err);
  });
}
