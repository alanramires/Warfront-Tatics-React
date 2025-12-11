import { obterInfoDoHex, obterUnidadeCompleta } from './funcoes'; // ajuste o path se necessário
import { centralizarCamera } from './funcoes';

export function custoCombustivelEmVoo(jogadorDaVez, unidadesEmCampo, unidades, construcoesEmCampo, construcoes, mapa, mapaCompleto, terrenos, armas) {
  
  const unidadesAtualizadas = unidadesEmCampo.map(unidade => {

      if (unidade.cor !== jogadorDaVez || !unidade.visivel) return unidade;

      const modelo = obterUnidadeCompleta(unidade.id, unidades, unidadesEmCampo, armas);
      console.log("Jogador da Vez: ", jogadorDaVez, " cor da unidade: ", unidade.cor, " estado visivel: ", unidade.visivel, " força militar: ", modelo.tipo);
      if (!modelo || modelo.tipo !== 'aeronáutica') return unidade;

      const infoHex = obterInfoDoHex(mapaCompleto, construcoes, construcoesEmCampo, terrenos, unidade.posicao.linha, unidade.posicao.coluna);
      console.log("onde está? ", infoHex);
      const estaEmAeroportoAliado =
        infoHex.tipo === 'construcao' &&
        infoHex.nome === 'Aeroporto' &&
        infoHex.controladoPor === jogadorDaVez;

      if (estaEmAeroportoAliado) return unidade;

      const custo = modelo.combustivelPorRodada ?? 5;
      const novoCombustivel = Math.max(0, (unidade.combustivelAtual ?? 0) - custo);
      console.log("Novo Combustivel? ", novoCombustivel);
      return {
        ...unidade,
        combustivelAtual: novoCombustivel,
        explodindo: novoCombustivel <= 0
      };
  }
);

  return unidadesAtualizadas;
}

export function sequenciaDeQueda({
  novasUnidades,
  setUnidadesEmCampo,
  aoFinal
}) {
  // 1️⃣ Aplica o estado de "explodindo"
  setUnidadesEmCampo(novasUnidades); // já virão com explodindo: true

  // 2️⃣ Câmera vai uma por uma
  const unidadesExplodindo = novasUnidades.filter(u => u.explodindo);
  unidadesExplodindo.forEach((u, i) => {
    setTimeout(() => {
      centralizarCamera(u.posicao.linha, u.posicao.coluna);
    }, i * 1200);
  });

  // 3️⃣ remove embarcados

  // 3️⃣ Após animação, remove explodidos
  const tempoTotal = unidadesExplodindo.length * 1200 + 600;
  setTimeout(() => {
     setUnidadesEmCampo(prev => {
  return prev.map(u => {
    // Transportador que explodiu → marca como morto
    if (u.explodindo) {
      return {
        ...u,
        tropasAtual: 0,
        visivel: false
      };
    }

    // Passageiro embarcado em transportador que explodiu
    if (u.embarcadoEm && prev.find(t => t.id === u.embarcadoEm)?.explodindo) {
      return {
        ...u,
        tropasAtual: 0,
        explodindo: true,
        visivel: false
      };
    }

    return u; // outros ficam iguais
  });
});

   // if (aoFinal) aoFinal(); // chama o próximo passo (ex: focar unidade)
  }, tempoTotal);

}


