import { vizinhosDoHex, obterUnidadeCompleta, calcularDistanciaHexagonal } from "./funcoes";

export function listarSupriveisProximos({
  supridor,
  unidadesEmCampo,
  unidadesBlueprint,
  armas
}) {
  if (!supridor?.posicao || !unidadesEmCampo || !unidadesBlueprint) return [];
    if (!supridor?.supridor) return [];

  const tiposAlvo = supridor.alvoSuprimento || [];
  const excecoes = supridor.excecoes || [];
  const alcance = supridor.alcanceSuprimento ?? 1;

  const { linha, coluna } = supridor.posicao;
  const vizinhos = vizinhosDoHex({ linha, coluna });
  console.log("vizinhos: ", vizinhos);
  
  // Filtra aliados visíveis na distância EXATA especificada
  const aliadosVisiveis = unidadesEmCampo
  .filter(u =>
    u.cor === supridor.cor &&
    (
      u.visivel !== false || 
      (alcance === 0 && u.embarcadoEm !== null) // ✅ exceção permitida apenas quando alcance 0 e embarcado
    ) &&
    calcularDistanciaHexagonal(u.posicao, supridor.posicao) === alcance
    )
  .map(u => obterUnidadeCompleta(u.id, unidadesBlueprint, unidadesEmCampo, armas))
  .filter(Boolean);
  console.log("Aliados: " ,aliadosVisiveis);

  const supriveis = aliadosVisiveis
    .filter(un => {
      if (un.id === supridor.id) return false;
      if (excecoes.includes(un.nome)) return false;
      if (!tiposAlvo.some(t => t.tipo === un.tipo)) return false;
      console.log("arma da unidade", un.armas);

    // Verifica se a unidade precisa de pelo menos UM dos serviços que o supridor oferece
    const precisaDeAlgo = supridor.fornece.some(servico => {
      if (servico === "reabastecimento") {
        return un.combustivelAtual < un.combustivel;
      }
      if (servico === "rearmamento") {
        return (un.armasEmbarcadas || []).some(a => a.municaoAtual < a.municao);
      }
      if (servico === "reparos") {
        return un.tropasAtual < un.tropas;
      }
      return false;
    });

  return precisaDeAlgo;

    })
    .map(un => ({
      ...un,
      custosSuprimento: calcularCustosUnitariosDeSuprimento(un, unidadesBlueprint)
    }));


  return supriveis;
}

// Calcula os custos unitários para reabastecimento de uma unidade
export function calcularCustosUnitariosDeSuprimento(unidade, unidadesBlueprint) {
  if (!unidade || !unidadesBlueprint) return null;

  const modelo = unidadesBlueprint.find(m => m.id === unidade.idUnidade);
  if (!modelo) {
    console.warn("⚠️ Blueprint não encontrado para unidade:", unidade);
    return null;
  }

  const custoBase = modelo.custo ?? 0;

  const porPeca = (custoBase * 0.65) / 10; // custo por 1 tropa
  const porCaixa = modelo.armas?.[0]?.municao
    ? (custoBase * 0.25) / modelo.armas[0].municao
    : 0;
  const porGalao = modelo.combustivel
    ? (custoBase * 0.10) / modelo.combustivel
    : 0;

  return {
    porPeca: Math.round(porPeca),
    porCaixa: Math.round(porCaixa),
    porGalao: Math.round(porGalao)
  };
}

export function estimarServicosPrestados({ supridor, selecionados }) {
  
  let galoes = supridor.suprimentosDisponiveis.galoes ?? 0;
  let caixas = supridor.suprimentosDisponiveis.caixas ?? 0;
  let pecas = supridor.suprimentosDisponiveis.pecas ?? 0;

  const fornece = supridor.fornece || [];

  let totalGaloes = 0;
  let galoesUsados = 0;
  let totalCaixas = 0;
  let caixasUsadas = 0;
  let totalPecas = 0;
  let pecasUsadas = 0;

 // console.log("Fornecedor: ", supridor);
for (const unidade of selecionados) {
    if (!unidade) continue;
     // console.log("Analisando selecionado: ", unidade);
      
      const modelo = unidade; // ← pois o `listarSupriveisProximos` já retorna unificação modelo + estado
      const custoBase = modelo.custo ?? 0;

    // Reparos
    if (fornece.includes('reparos')) {
      const falta = modelo.tropas - unidade.tropasAtual;
      const limitePorUnidade = supridor.limiteReparosPorUnidadePorRodada ?? Infinity;
      const podeOferecer = Math.min(falta, pecas, limitePorUnidade);
      const custoporPeca = Math.round((custoBase * 0.65) / (modelo.tropas ?? 10));
      
      totalPecas += podeOferecer * custoporPeca;
      pecas -= podeOferecer;
      pecasUsadas += podeOferecer;
    }


    // Combustível
    if (fornece.includes('reabastecimento')) {
    const falta = modelo.combustivel - unidade.combustivelAtual;
    const eficiencia =
      modelo.blindagem === 'leve' ? 3 :
      modelo.blindagem === 'media' ? 2 : 1;

    const galõesNecessarios = Math.ceil(falta / eficiencia);
    const podeOferecer = Math.min(galõesNecessarios, galoes);
    const passosRepostos = podeOferecer * eficiencia;

    const custoPorGalao = Math.round((custoBase * 0.15) / modelo.combustivel);
    totalGaloes += podeOferecer * custoPorGalao;
    galoes -= podeOferecer;
    galoesUsados += podeOferecer;

    }

  
    // Munição
    if (fornece.includes('rearmamento')) {        
      unidade.armasEmbarcadas?.forEach((arma, idx) => {
        const modeloArma = modelo.armasEmbarcadas?.[idx];
    //    console.log("Armas Embarcadas: ", modeloArma);
        if (!modeloArma) return;
        const falta = modeloArma.municao - arma.municaoAtual;
        const podeOferecer = Math.min(falta, caixas);
        const custoPorTiro = Math.round((custoBase * 0.25) / (modeloArma.municao || 1));
        totalCaixas += podeOferecer * custoPorTiro;
        caixas -= podeOferecer;
        caixasUsadas += podeOferecer;
      });
    }

  }

  return {
    galoes: totalGaloes,
    galoesPrevisto: galoesUsados,
    caixas: totalCaixas,
    caixasPrevista: caixasUsadas,
    pecas: totalPecas,
    pecasPrevista: pecasUsadas,
  };
}
