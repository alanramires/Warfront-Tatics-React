import { calcularDistanciaHexagonal } from "./funcoes";
import { vizinhosDoHex, unidadeNoHex, obterUnidadeCompleta } from "./funcoes";

export function escanearTransportadoresProximos({
  unidade,
  unidadesEmCampo,
  unidadesBlueprint,
  movimentoRestante,
  mapa,
  construcoesEmCampo,
  construcoesBlueprint,
  terrenos,
  armas
}) {
  const resultados = [];

  const posicao = unidade.posicao;

  const unidadesVisiveis = unidadesEmCampo.filter(
    u => u.id !== unidade.id && u.cor === unidade.cor
  );

  unidadesVisiveis.forEach(transporte => {
    const transporteCompleto = obterUnidadeCompleta(transporte.id, unidadesBlueprint, unidadesEmCampo, armas);
    if (!transporteCompleto.transportador) return;

    const distancia = calcularDistanciaHexagonal(posicao, transporteCompleto.posicao);
    if (distancia !== 1) return;

    const { linha, coluna } = transporteCompleto.posicao;
    const nomeTerreno = mapa[linha]?.[coluna];
    const modeloTerreno = terrenos.find(t => t.tipo.toLowerCase() === nomeTerreno?.toLowerCase());
    const categoriaDoTerreno = modeloTerreno?.categoria?.nome;
    const dominio = modeloTerreno?.dominio;

    const construcao = construcoesEmCampo?.find(c =>
      c.posicao.linha === linha && c.posicao.coluna === coluna
    );
    const nomeConstrucao = construcao?.construcao;

    const regrasEmbarque = transporteCompleto?.embarqueLiberadoSeTransportadorEm;

    const podePorConstrucao =
      nomeConstrucao &&
      (regrasEmbarque?.construcoes?.includes(nomeConstrucao) ||
        regrasEmbarque?.construcoes?.includes('qualquer'));

    const podePorTerreno =
      regrasEmbarque?.terrenos_categoria?.includes(categoriaDoTerreno) &&
      regrasEmbarque?.dominios?.includes(dominio);

    if (!podePorConstrucao && !podePorTerreno) return;

    const vagasTipo = transporteCompleto?.vagasTipo ?? [];
    const vagasMaximas = transporteCompleto?.vagasMaximas ?? 0;

    const podeEmbarcar = vagasTipo.some(vaga => {
      return (
        (!vaga.categoria || vaga.categoria === unidade.categoria) &&
        (!vaga.blindagem || vaga.blindagem === unidade.blindagem) &&
        (!vaga.função || vaga.função === unidade.função)
      );
    });

    const estaRestrito = transporteCompleto?.vagasRestrições?.some(restricao => {
      return (
        (!restricao.categoria || restricao.categoria === unidade.categoria) &&
        (!restricao.blindagem || restricao.blindagem === unidade.blindagem) &&
        (!restricao.função || restricao.função === unidade.função)
      );
    });

    if (!podeEmbarcar || estaRestrito) {
      //console.log("❌ Não pode embarcar:", unidade.nome, "em", transporteCompleto.nome);
      return;
    }

    const embarcados = (transporteCompleto.unidadesTransportadas || []).filter(idEmb => {
      const uEmb = unidadesEmCampo.find(u => u.id === idEmb);
      const unidadeEmbarcada = obterUnidadeCompleta(uEmb.id, unidadesBlueprint, unidadesEmCampo, armas);
      if (!uEmb) return false;

      const categoriaEmb = unidadeEmbarcada?.categoria ?? unidadeEmbarcada.categoria;

      return vagasTipo.some(vaga => vaga.categoria === categoriaEmb);
    });

    if (embarcados.length >= vagasMaximas) return;

    const modeloConstrucao = construcao
      ? construcoesBlueprint.find(c => c.nome === construcao.construcao)
      : null;

    const custoEntrada = modeloConstrucao?.movimento ?? modeloTerreno?.movimento ?? 0;

    if (movimentoRestante >= custoEntrada) {
      //console.log("✅ Pode embarcar:", unidade.nome, "em", transporteCompleto.nome);
      resultados.push({
        passageiro: unidade,
        transportador: transporteCompleto,
        id: transporteCompleto.id,
        nome: transporteCompleto.nome,
        posicao: transporteCompleto.posicao,
        cor: transporteCompleto.cor,
        imagem: transporteCompleto.imagem
      });
      //console.log("✅ Passageiro: ", unidade);
      //console.log("✅ Transportador Completo: ", transporteCompleto);
    }
  });

  return resultados;
}

// ----------------------------------------------------------------------------------------------------------------
//                                        DESEMBARQUE
//-----------------------------------------------------------------------------------------------------------------
export function listarLocaisDeDesembarqueValidos({
  transportador,
  unidadesEmCampo,
  unidadeTemporaria,
  mapa,
  terrenos,
  construcoesEmCampo,
  construcoesBlueprint,
  unidadesBlueprint
}) {
  if (!transportador || !transportador.unidadesTransportadas?.length) return [];

  const resultados = [];
  const { linha, coluna } = transportador.posicao;

  const modeloTransportador = unidadesBlueprint.find(u => u.id === transportador.idUnidade);
  if (!modeloTransportador) return [];

  const idPassageiro = transportador.unidadesTransportadas?.[0];
  const unidadeEmb = unidadesEmCampo.find(u => u.id === idPassageiro);
  if (!unidadeEmb) return [];

  const modeloPassageiro = unidadesBlueprint.find(u => u.id === unidadeEmb.idUnidade);
  if (!modeloPassageiro) return [];

  const nomePassageiro = modeloPassageiro.nome?.toLowerCase();
  const tipoPassageiro = modeloPassageiro.tipo?.toLowerCase();

  const idTemporario = unidadeTemporaria?.id;
  const posicaoTemporaria = unidadeTemporaria?.posicao;
  const posicaoAtual = transportador?.posicao;

  const vizinhos = vizinhosDoHex(posicaoAtual);

// Adiciona a posição anterior do transportador, **somente se ele se moveu**
const posicoesParaVerificar = (
  posicaoTemporaria &&
  (posicaoTemporaria.linha !== posicaoAtual.linha || posicaoTemporaria.coluna !== posicaoAtual.coluna)
)
  ? [posicaoAtual, ...vizinhos]
  : [...vizinhos];

  for (const { linha: novaLinha, coluna: novaColuna } of posicoesParaVerificar) {
    if (!mapa[novaLinha] || !mapa[novaLinha][novaColuna]) continue;

    const tipoTerreno = mapa[novaLinha][novaColuna];
    const modeloTerreno = terrenos.find(t => t.tipo === tipoTerreno);
    if (!modeloTerreno) continue;

    const categoriaDoTerreno = modeloTerreno?.categoria?.nome;
    const dominioDestino = modeloTerreno?.dominio;
    const unidadesPermitidasTerreno = modeloTerreno?.unidades_permitidas ?? [];

    const idsParaIgnorar = (transportador.unidadesTransportadas ?? []);
    const ocupante = unidadeNoHex(novaLinha, novaColuna, unidadesEmCampo, {
      ignorarId: unidadeTemporaria?.id
    });

    if (ocupante && !idsParaIgnorar.includes(ocupante.id)) continue;




    const construcao = construcoesEmCampo.find(
      c => c.posicao.linha === novaLinha && c.posicao.coluna === novaColuna
    );
    const modeloConstrucao = construcao
      ? construcoesBlueprint.find(c => c.nome === construcao.construcao)
      : null;

    const unidadesPermitidasConstrucao = modeloConstrucao?.unidades_permitidas ?? [];
    let custoEntrada = modeloConstrucao?.movimento ?? modeloTerreno?.movimento ?? 0;
    let podeEntrar = false;

    // ✅ Construção tem prioridade
    if (modeloConstrucao) {
      podeEntrar =
        unidadesPermitidasConstrucao.includes(modeloPassageiro.tipo) ||
        unidadesPermitidasConstrucao.includes(modeloPassageiro.categoria) ||
        unidadesPermitidasConstrucao.includes(nomePassageiro);
    }

    // ✅ Se construção não permite ou não existe, avalia o terreno
    if (!podeEntrar) {
      const nomeLower = nomePassageiro;
      const tipoLower = tipoPassageiro;

      const aceitaTipoOuNome =
        unidadesPermitidasTerreno.includes(nomeLower) ||
        unidadesPermitidasTerreno.includes(tipoLower);

      if (modeloPassageiro.tipo === 'aeronáutica') {
        podeEntrar = aceitaTipoOuNome;
      } else {
        podeEntrar = (
          dominioDestino === 'superfície' &&
          aceitaTipoOuNome &&
          custoEntrada <= 0
        );
      }
    }

    if (!podeEntrar) continue;

    resultados.push({
      linha: novaLinha,
      coluna: novaColuna,
      terreno: tipoTerreno,
      categoria: categoriaDoTerreno,
      dominio: dominioDestino
    });
  }

  return resultados;
}


// Atualiza posição e tropas restantes para embarcados
export function propagarPosicaoParaEmbarcados({
  unidadesEmCampo,
  transportadoraId,
  novaPosicao,
  taxaDePerda = null,
  tropasTransportadora = null
}) {
  const atualizadas = [...unidadesEmCampo];

  function estaDentroDe(paiId, idAlvo) {
    const pai = atualizadas.find(u => u.id === paiId);
    if (!pai?.unidadesTransportadas?.length) return false;
    if (pai.unidadesTransportadas.includes(idAlvo)) return true;

    return pai.unidadesTransportadas.some(idFilho =>
      estaDentroDe(idFilho, idAlvo)
    );
  }

  return atualizadas.map(u => {
    if (!estaDentroDe(transportadoraId, u.id)) return u;

    // Base da unidade afetada
    let unidadeAtualizada = { ...u };

    // ✅ Atualiza posição (só se invisível, como sempre foi)
    if (u.visivel === false) {
      unidadeAtualizada.posicao = { ...novaPosicao };
    }

    // ✅ Se tropasTransportadora chegou a zero, mata os filhos/netos
    if (typeof tropasTransportadora === 'number' && tropasTransportadora <= 0) {
      unidadeAtualizada.tropasAtual = 0;
    }

    // ✅ Se há taxa de perda, aplica proporcional
    if (taxaDePerda !== null && tropasTransportadora > 0) {
      unidadeAtualizada.tropasAtual = Math.floor(
        (unidadeAtualizada.tropasAtual ?? 0) * taxaDePerda
      );
    }

    return unidadeAtualizada;
  });
}
