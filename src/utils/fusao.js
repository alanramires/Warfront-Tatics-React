import {
  calcularDistanciaHexagonal,
  obterUnidadeCompleta
} from "./funcoes";

export function listarCandidatosAFusaoProximos({
  unidadeParaFundir,
  unidadesEmCampo,
  unidadesBlueprint,
  armas,
  setCandidatosSelecionados
}) {
  //console.log("🧪 Unidade que quer se fundir:", unidadeParaFundir);
  setCandidatosSelecionados([]);
  const candidatosProximos = [];

  for (const u of unidadesEmCampo) {
    if (u.id === unidadeParaFundir.id) continue; // ignora a si mesmo
    if (!u.visivel) continue; // ignora quem não está visível

    const unidadeCandidata = obterUnidadeCompleta(u.id, unidadesBlueprint, unidadesEmCampo, armas);
    if (!unidadeCandidata) continue;

    const distancia = calcularDistanciaHexagonal(
      unidadeCandidata.posicao,
      unidadeParaFundir.posicao
    );
    //console.log("👀 Candidato:", unidadeCandidata.nome, "Distância:", distancia);

    if (distancia > 1) continue;
    if (unidadeCandidata.idUnidade !== unidadeParaFundir.idUnidade) continue;

    const tropasSomadas = unidadeCandidata.tropasAtual + unidadeParaFundir.tropasAtual;
    if (tropasSomadas > 10) continue;

    candidatosProximos.push(unidadeCandidata);
  }

  return candidatosProximos;
}




export function estimarNovaTropa(unidadeAlvo, unidadesParaFundir, gastoPai = null) {
  if (!unidadeAlvo || !Array.isArray(unidadesParaFundir)) return null;

  const armasOriginais = unidadeAlvo.armas ?? unidadeAlvo.armasEmbarcadas;
  if (!Array.isArray(armasOriginais)) return null;

  const novasTropas = unidadesParaFundir.reduce(
    (sum, u) => sum + u.tropasAtual,
    unidadeAlvo.tropasAtual
  );

  const armas = armasOriginais.map((armaBase, idx) => {
    // Total bruto de projéteis daquela arma
    let totalProjeteis = armaBase.municaoAtual * unidadeAlvo.tropasAtual;

    for (const u of unidadesParaFundir) {
      const arma = (u.armas ?? u.armasEmbarcadas)?.find(a => a.idArma === armaBase.idArma);
      if (arma) {
        totalProjeteis += arma.municaoAtual * u.tropasAtual;
      }
    }

    const estimado = totalProjeteis / novasTropas;
    const arredondado = Math.ceil(estimado);

    return {
      idArma: armaBase.idArma,
      nome: armaBase.arma,
      totalProjeteis,
      quantidadeEstimada: estimado,
      quantidadeFinal: arredondado
    };
  });

  const totalProjeteisGlobal = armas.reduce((sum, a) => sum + a.totalProjeteis, 0);

  // Passos (combustível bruto)
  //console.log("combustivel atual: ", unidadeAlvo.combustivelAtual);
  //console.log("com gasto: ", gastoPai);
  const combustivelBase =  (unidadeAlvo.combustivelAtual - gastoPai) * unidadeAlvo.tropasAtual;

  let passosEstimados = [
    combustivelBase,
    ...unidadesParaFundir.map(u => u.combustivelAtual * u.tropasAtual)
  ];
  const totalPassos = passosEstimados.reduce((a, b) => a + b, 0);
  const combustivelEstimado = totalPassos / novasTropas;
  const combustivelFinal = Math.ceil(combustivelEstimado);

  return {
    tropasAtual: novasTropas,
    armas,
    totalProjeteis: totalProjeteisGlobal,
    passosEstimados,
    totalPassos,
    combustivelEstimado,
    combustivelFinal,
    armaBase: armasOriginais.map(a => ({
      nome: a.arma,
      porTropa: a.municaoAtual,
      total: a.municaoAtual * unidadeAlvo.tropasAtual
    })),
    combustivelBase: combustivelBase
  };
}


