export function calcularInverterComBaseEmUltimoPasso(inverterAtual, caminhoArray) {
    if (!Array.isArray(caminhoArray) || caminhoArray.length < 2) return inverterAtual;
  
    let inverter = inverterAtual;
  
    for (let i = 0; i < caminhoArray.length - 1; i++) {
      const origem = caminhoArray[i];
      const destino = caminhoArray[i + 1];
  
      const dl = destino.linha - origem.linha;
      const dc = destino.coluna - origem.coluna;
      const par = origem.linha % 2 === 0;
  
      if (par) { // exemplo 4,8
        if (dl === -1 && dc === 0) return false; // acima a direita ex: 3,8
        if (dl === 0 && dc === 1) return false;  // direita ex: 4,9
        if (dl === 1 && dc === 0) return false;  // baixo-direita ex: 5,8
        if (dl === -1 && dc === -1) return true; // acima a esquerda ex: 3,7
        if (dl === 0 && dc === -1) return true;  // esquerda ex: 4,7
        if (dl === 1 && dc === -1) return true; // baixo-esquerda ex: 5,7
        
        
        
      } else { // exemplo 3,8
        if (dl === -1 && dc === 1) return false; // acima a direita ex: 2,9
        if (dl === 0 && dc === 1) return false;  // direita ex: 3,9
        if (dl === 1 && dc === 1) return false;  // baixo-direita ex: 4,9
        if (dl === -1 && dc === 0) return true; // acima a esquerda ex: 2,8
        if (dl === 0 && dc === -1) return true;  // esquerda ex: 3,7
        if (dl === 1 && dc === 0) return true; // baixo-esquerda ex: 4,8
      }
  
      // vetor desconhecido? mantém o inverterAtual
      return inverterAtual;
    }
  }
  