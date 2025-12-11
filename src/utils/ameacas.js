import { calcularDistanciaHexagonal } from './funcoes.js';
import { calcularHexesComCustoOtimizado } from './calcularHexesComCustoReal';
import { armaPodeAtingirTerreno, linhaDeTiroValida } from './validacoesTerreno.js';
import { obterUnidadeCompleta } from './funcoes.js';

// Função que retorna os hexes sob ameaça da unidade
export function calcularAreaDeAmeaca(
  unidade,
  mapa,
  terrenos,
  unidadesEmCampo,
  unidades,
  construcoes,
  construcoesEmCampo,
  mapaCompleto,
  armas
) {
  const resultado = new Map();

  // 🛡️ Proteção 1: função chamada sem unidade selecionada
  if (!unidade || !unidade.id) {
    console.warn('calcularAreaDeAmeaca chamado sem unidade válida:', unidade);
    return resultado;
  }

  const unidadeCompleta = obterUnidadeCompleta(
    unidade.id,
    unidades,
    unidadesEmCampo,
    armas
  );

  // 🛡️ Proteção 2: blueprint/modelo não encontrado
  if (!unidadeCompleta) {
    console.warn(
      '❌ obterUnidadeCompleta retornou null em calcularAreaDeAmeaca. id:',
      unidade.id,
      'unidade:',
      unidade
    );
    return resultado;
  }

  const movimento = unidadeCompleta.movimento ?? unidade.movimento ?? 0;

  console.log('📌 Início cálculo de ameaça:', unidadeCompleta.nome);
  console.log('🧩 Armas processadas (modelos):', armas);

  // Verifica armas
  const armasInstanciadas = unidadeCompleta.armasEmbarcadas ?? [];
  console.log('🧩 Armas instanciadas:', armasInstanciadas);

  if (armasInstanciadas.length === 0) return resultado;

  const temApenasAdjacente = armasInstanciadas.every(
    (a) => a.alcanceMin === 1 && a.alcanceMax === 1
  );
  const temApenasLongoAlcance = armasInstanciadas.every(
    (a) => a.alcanceMin > 1
  );
  const ehHibrido = !temApenasAdjacente && !temApenasLongoAlcance;

  const armasCompletas = armasInstanciadas
    .map((instancia) => {
      const modelo = armas.find((a) => a.id === instancia.idArma);
      return modelo ? { ...modelo, ...instancia } : null;
    })
    .filter(Boolean);

  const alcancesMinimos = armasCompletas
    .map((a) => a.alcanceMin)
    .filter((n) => Number.isFinite(n));

  const alcanceMin = alcancesMinimos.length > 0 ? Math.min(...alcancesMinimos) : 1;
  const alcanceMax = Math.max(...armasInstanciadas.map((a) => a.alcanceMax));

  console.log(
    '📌 Alcance Min:',
    alcanceMin,
    '/ Alcance Max:',
    alcanceMax,
    'com Armas adjacentes:',
    temApenasAdjacente,
    '🧩 Armas hibridas:',
    ehHibrido,
    'ou longo alcance:',
    temApenasLongoAlcance
  );

  // Pré-cálculo dos caminhos com custo otimizado (para linha de tiro)
  const resultadoCaminhos = calcularHexesComCustoOtimizado(
    unidade.posicao,
    movimento,
    mapa,
    mapaCompleto,
    construcoes,
    construcoesEmCampo,
    terrenos,
    unidade,
    unidadesEmCampo,
    unidades,
    armas
  );

  const caminhos = resultadoCaminhos.caminhos;
  const caminhoHexes = new Map();

  for (const [key, caminho] of caminhos.entries()) {
    const destino = caminho.at(-1);
    caminhoHexes.set(
      `${unidade.posicao.linha},${unidade.posicao.coluna}→${destino.linha},${destino.coluna}`,
      caminho
    );
  }

  // Caso 1 e 3: Calcular ameaças baseadas em movimento
  if (temApenasAdjacente || ehHibrido) {
    const { caminhos } = calcularHexesComCustoOtimizado(
      unidade.posicao,
      movimento,
      mapa,
      mapaCompleto,
      construcoes,
      construcoesEmCampo,
      terrenos,
      unidade,
      unidadesEmCampo,
      unidades,
      armas
    );

    for (const [key, caminho] of caminhos.entries()) {
      const ultima = caminho.at(-1);
      resultado.set(
        `${ultima.linha},${ultima.coluna}`,
        ehHibrido ? 'combinado' : 'movimento'
      );

      // 🔕 Vizinho adjacente para armas 1–1 está desativado (como você já tinha)
    }
  }

  // Caso 2 e 3: Calcular ameaça por alcance fixo a partir da posição
  if (temApenasLongoAlcance || ehHibrido) {
    // aqui tanto faz usar unidadeCompleta ou unidade, mas mantive sua lógica
    const armasInst = unidade.armasEmbarcadas ?? [];
    const armasComp = armasInst
      .map((arma) => {
        const modelo = armas.find((a) => a.id === arma.idArma);
        return modelo ? { ...modelo, ...arma } : null;
      })
      .filter(Boolean);

    for (let i = 0; i < mapa.length; i++) {
      for (let j = 0; j < mapa[i].length; j++) {
        const destino = { linha: i, coluna: j };
        const distancia = calcularDistanciaHexagonal(unidade.posicao, destino);

        if (distancia < alcanceMin || distancia > alcanceMax) continue;

        const tipoTerreno = mapa[i]?.[j];
        const terreno = terrenos.find((t) => t.tipo === tipoTerreno);
        if (!terreno) continue;

        const algumaArmaPode = armasComp.some((arma) =>
          armaPodeAtingirTerreno(arma, terreno)
        );
        if (!algumaArmaPode) continue;

        const algumaArmaTemLinhaValida = armasComp.some((arma) =>
          linhaDeTiroValida({
            origem: unidade.posicao,
            destino,
            arma,
            mapa,
            terrenos,
            caminhoHexes
          })
        );

        if (!algumaArmaTemLinhaValida) {
          console.log(
            '❌ Linha de tiro inválida para',
            destino,
            'com armas',
            armasComp
          );
          continue;
        }

        const chave = `${i},${j}`;
        const tipo = resultado.get(chave);
        resultado.set(chave, tipo === 'movimento' ? 'combinado' : 'alcance');
      }
    }
  }

  return resultado;
}
