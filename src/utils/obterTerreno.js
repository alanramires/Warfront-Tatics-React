export function obterTerreno(posicao, mapa, terrenos) {

/*  console.log("📍 Posição Atacante:", posicao);
console.log("📍 Valor no mapa:", mapa?.[posicao.linha]?.[posicao.coluna]);*/

    if (!posicao || !mapa || !terrenos) return null;
  
    const { linha, coluna } = posicao;
    if (linha == null || coluna == null || !mapa[linha]) return null;
  
    const nomeBruto = mapa[linha][coluna]; // ex: "floresta"
    const terreno = terrenos.find(t => t.tipo === nomeBruto);
   /* console.log("📦 Terreno encontrado:", terreno);*/
    return terreno ?? null;
  }