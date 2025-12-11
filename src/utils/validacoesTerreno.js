import { calcularDistanciaHexagonal } from './funcoes.js';
  // Função pra ver se pode entrar no terreno
export function podeEntrarNoTerreno(unidade, unidades, infoHex) {
    if (!unidade || !infoHex) return false;

    const modelo = unidades.find(u => u.id === unidade.idUnidade);
    if (!modelo) return false;

    const tipo = modelo.tipo?.toLowerCase();
    const nome = unidade.nome?.toLowerCase();

    const permitidos = infoHex.permitido?.map(p => p.toLowerCase());

    return permitidos?.includes(tipo) || permitidos?.includes(nome);
}

 
 // Validar Hex de montanhas
 export function custoTerrenoReal(unidade, unidades, terreno, atualCusto = 0) {
  if (!unidade || !terreno) return Infinity;

   const modelo = unidades.find(m => m.id === unidade.idUnidade);

  const tipo = modelo.tipo?.toLowerCase();
  const nomeTerreno = terreno.nome?.toLowerCase();
  const movimento = unidade.movimento ?? modelo.movimento ?? 0;

  // Aeronáutica ignora todos os terrenos
  if (tipo === "aeronáutica") return 0;

  if (nomeTerreno === "montanha") {
    if (movimento <= 3) return 2;
    if (movimento > 3 && atualCusto === 0) return movimento;
    return Infinity;
  }

  return 1 + (terreno.movimento || 0);
}


// Valida se um tiro é possível entre origem e destino, com base no domínio e modo de visual
export function linhaDeTiroValida({ origem, destino, arma, mapa, terrenos, alvo = null }) {
  if (!origem || !destino || !arma || !mapa || !terrenos) return false;

  const dominios = Array.isArray(arma.dominio) ? arma.dominio : [arma.dominio ?? 'superfície'];
  const modoTiro = arma.visual?.modo ?? 'reta';
 // console.log("Arma analisada em linha de tiro: ", arma, " dominios: ", dominios, " modoTiro: ", modoTiro);
  const caminho = calcularHexesEntre(origem, destino);

  // ⚠️ Se o alcance é 1 (sem hexes intermediários), validar só o destino
  if (!caminho || caminho.length === 0 || modoTiro === 'parábola') {
    const tipo = mapa?.[destino.linha]?.[destino.coluna];
    const infoTerreno = terrenos.find(t => t.tipo === tipo);
   // console.log("info do terreno: ",tipo, " e ", infoTerreno);
    if (!infoTerreno) return false;

    // 🧠 NOVO: Verifica o domínio da unidade alvo, se fornecido
    if (alvo?.dominios?.some(d => dominios.includes(d))) return true;

    // Continua com a verificação do terreno se não há unidade
    return dominios.includes(infoTerreno.centroDoHex);
  }

  // 🔒 Para armas de tiro "reta", validamos todos os hexes intermediários
  for (const hex of caminho) {
    const tipo = mapa?.[hex.linha]?.[hex.coluna];
    const infoTerreno = terrenos.find(t => t.tipo === tipo);
   // console.log("info do terreno: ",tipo, " e ", infoTerreno);
    if (!infoTerreno) return false;

    // Se for o destino final e há unidade aérea, usa domínio do alvo
    if (hex.linha === destino.linha && hex.coluna === destino.coluna && alvo?.dominios) {
      if (!alvo.dominios.some(d => dominios.includes(d))) return false;
    } else {
      if (!dominios.includes(infoTerreno.centroDoHex)) return false;
    }

  }

  return true;
}



export function calcularHexesEntre(origem, destino) {
//  console.log("o caminho entre: ", origem , " e ", destino, " será inspecionado agora");
  if (!origem || !destino) return [];
  

  const resultado = [];
  const dx = destino.coluna - origem.coluna;
  const dy = destino.linha - origem.linha;
  const passos = Math.max(Math.abs(dx), Math.abs(dy));

  for (let i = 1; i < passos; i++) {
    const linha = Math.round(origem.linha + (dy * i) / passos);
    const coluna = Math.round(origem.coluna + (dx * i) / passos);
    resultado.push({ linha, coluna });
  }

 // console.log("o caminho entre: ", origem , " e ", destino, " passa por: ",resultado);
  return resultado;
}


function estaNaReta(origem, destino, ponto) {
  // Considera hex grid axial, verifica se o ponto está no alinhamento entre origem e destino
  const dx = destino.coluna - origem.coluna;
  const dy = destino.linha - origem.linha;
  const dz = -dx - dy;

  const px = ponto.coluna - origem.coluna;
  const py = ponto.linha - origem.linha;
  const pz = -px - py;

  return (
    (dx === 0 && px === 0) || // mesma coluna
    (dy === 0 && py === 0) || // mesma linha
    (dz === 0 && pz === 0)    // mesma "diagonal"
  );
}



export function armaPodeAtingirTerreno(arma, terreno) {
    //console.log("Arma:", arma, "Terreno: ", terreno, " domínio: ", terreno.dominio);
    // Se a arma é do tipo "ar", ignora o terreno — o alvo está voando
    if (arma?.dominio?.includes("ar")) return true;
   // console.log("Voador liberado");

    // Para os outros domínios, o terreno precisa estar definido corretamente
    if (!arma?.dominio || !terreno?.dominio) return false;
   // console.log("Arma:", arma, " Não atinge domínio: ", terreno.dominio);
  
     // Caso contrário, verifica se o terreno é compatível com os demais domínios
    // console.log("Arma:", arma, " Atinge domínio: ", terreno.dominio);
    return arma.dominio.includes(terreno.dominio);
    
  }




export function hexesTocadosPorLinhaReta(origem, destino) {
  const resultado = [];

  const N = calcularDistanciaHexagonal(origem, destino);
  if (N === 0) return resultado;

  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const ponto = interpolaHex(origem, destino, t);
    const arredondado = arredondarCoordenadasHex(ponto);
    resultado.push(arredondado);
  }

  return resultado;
}

function interpolaHex(a, b, t) {
  return {
    q: a.coluna * (1 - t) + b.coluna * t,
    r: a.linha * (1 - t) + b.linha * t
  };
}

function arredondarCoordenadasHex({ q, r }) {
  // Coordenadas cúbicas
  const x = q;
  const z = r;
  const y = -x - z;

  let rx = Math.round(x);
  let ry = Math.round(y);
  let rz = Math.round(z);

  const dx = Math.abs(rx - x);
  const dy = Math.abs(ry - y);
  const dz = Math.abs(rz - z);

  if (dx > dy && dx > dz) rx = -ry - rz;
  else if (dy > dz) ry = -rx - rz;
  else rz = -rx - ry;

  return { linha: rz, coluna: rx };
}
