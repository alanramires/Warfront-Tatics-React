import { calcularDistanciaHexagonal } from "./funcoes";
import { obterUnidadeCompleta } from "./funcoes";
import { deduzirSetup, escolherArma } from "./resolverCombate";
import { linhaDeTiroValida } from './validacoesTerreno';
import { resolverCombate } from "./resolverCombate";

export function escanearOponentesParaCombate({
  atacante,                // unidade que está atacando (completo)
  unidadesEmCampo,        // save_partida
  unidadesBlueprint,      // unidades.json
  armasDisponiveis,       // armas.json
  checarMunicao = false,  // as vezes você só quer saber se pode atirar nele
  apenasPrimeiro = false, // as vezes ter 1 na lista é o bastante para uma verificação rapida
  mapa,                   // necessário para linha de tiro válida
  mapaCompleto,
  construcoes,
  construcoesEmCampo,
  terrenos,               // necessário para validar dominio
  terrenosPrecisao,
  setupCombate,            // setup.json
  modoCurtoAlcance  
}) {
  if (!atacante || !unidadesEmCampo) return [];
 // console.log("Apenas Curto Alcance: ", modoCurtoAlcance);
 // console.log("Atacante Recebido: ", atacante);
  const posicaoAtacante = atacante.posicao;
  const oponentesValidos = [];

  // Calcular alcance real da unidade com base nas armas disponíveis
    
  unidadesEmCampo.forEach(oponente => {
    if (oponente.id === atacante.id) return;
    if (oponente.cor === atacante.cor) return;

    const defensor = obterUnidadeCompleta(oponente.id, unidadesBlueprint, unidadesEmCampo, armasDisponiveis);
    if (!defensor) return;    

    const distancia = calcularDistanciaHexagonal(posicaoAtacante, defensor.posicao);
  //  console.log("Oponente: ", defensor, " está a: ", distancia, " hexes de distancia");

// ✅ Checa se pelo menos uma arma tem alcance compatível
const dentroDoAlcanceDeAlgumaArma = atacante.armasEmbarcadas?.some(arma => {
  
  const min = arma.alcanceMin ?? 1;
  const max = arma.alcanceMax ?? 1;

 // console.log("Arma Investigada: ", arma, "Alcance: ", min, " / ", max, " distância: ", distancia);
  if (modoCurtoAlcance) {
    // Só permite armas com alcance mínimo igual ou menor que 1
    return min <= 1 && distancia <= 1;
  }

  return distancia >= min && distancia <= max;
});


if (!dentroDoAlcanceDeAlgumaArma) return;


    const armaAtacante = escolherArma({
      atacante,
      armas: armasDisponiveis,
      defensor,
      checarMunicao
    });

    if (!armaAtacante) {
      console.warn("⚠️ Arma inválida ou ausente do ", atacante.nome, " para atacar", defensor.nome);
      return;
    }
 //   console.log("Arma do Atacante: ", armaAtacante);

    const armaDefensor = escolherArma({
      atacante: defensor,
      armas: armasDisponiveis,
      defensor: atacante,
      checarMunicao
    });

    if (!armaDefensor) {
      console.warn("❌ Nenhuma arma encontrada do ", defensor.nome , " para se defender contra", atacante.nome);
    }

  //  console.log("Arma do Defensor: ", armaDefensor);
    // Avalia linha de tiro válida entre atacante e defensor (especial para evitar torpedo bumerangue passando debaixo da península)
    const linhaValida = linhaDeTiroValida({
      origem: atacante.posicao,
      destino: defensor.posicao,
      arma: armaAtacante,
      mapa,
      terrenos,
      alvo: defensor
    });

    if (!linhaValida) {
      console.warn("❌ Linha de tiro inválida de : ", atacante.nome, " mirando em: ", defensor.nome, "com arma", armaAtacante?.arma ?? armaAtacante?.nome ?? '[arma indefinida]');

      return;
    }

    const setupAtacante = deduzirSetup(atacante, armaAtacante, defensor, setupCombate);
   //console.log("setup do Atacante: ", setupAtacante);
    const setupDefensor = deduzirSetup(defensor, armaDefensor, atacante, setupCombate);
   //console.log("setup do Defensor: ", setupDefensor);

   const AlvoSelecionado = {
      id: defensor.id,
      nome: defensor.nome,
      cor: defensor.cor,
      imagem: defensor.imagem,
      posicao: defensor.posicao,
      tropasAtual: defensor.tropasAtual,
      alcanceMin: armaAtacante.alcanceMin,
      alcanceMax: armaAtacante.alcanceMax,
      distancia,
      modeloAtacante: atacante,
      modeloDefensor: defensor,
      setupAtacante: {
        arma: armaAtacante,
        fa_setup: setupAtacante.fa_setup,
        fd_setup: setupDefensor.fd_setup
      },
      setupDefensor: {
        arma: armaDefensor,
        fa_setup: setupDefensor?.fa_setup,
        fd_setup: setupAtacante?.fd_setup
      }
    }

   const resultadoCombate =  resolverCombate({
  atacante,
  defensor,
  alvoSelecionado: AlvoSelecionado,
  terrenos,
  terrenosPrecisao,
  mapa,
  mapaCompleto,
  construcoes,
  construcoesEmCampo,
  setup: setupCombate
})

    oponentesValidos.push({
      id: defensor.id,
      nome: defensor.nome,
      cor: defensor.cor,
      imagem: defensor.imagem,
      posicao: defensor.posicao,
      tropasAtual: defensor.tropasAtual,
      alcanceMin: armaAtacante.alcanceMin,
      alcanceMax: armaAtacante.alcanceMax,
      distancia,
      modeloAtacante: atacante,
      modeloDefensor: defensor,
      setupAtacante:{
        arma: armaAtacante,
        fa_setup: setupAtacante.fa_setup,
        fd_setup: setupDefensor.fd_setup
      },
      setupDefensor: {
        arma: armaDefensor,
        fa_setup: setupDefensor?.fa_setup,
        fd_setup: setupAtacante?.fd_setup
      },
      // Novo bloco: resultados do combate
      resultadoCombate: {
        posicaoAtacante: resultadoCombate.posicaoAtacante,
        posicaoDefensor: resultadoCombate.posicaoDefensor,
        defesaTerrenoOuConstrucaoAtacante: resultadoCombate.defesaTerrenoOuConstrucaoAtacante,
        defesaTerrenoOuConstrucaoDefensor: resultadoCombate.defesaTerrenoOuConstrucaoDefensor,
        tropasAnteriorAtacante: resultadoCombate.tropasAnteriorAtacante,
        tropasAnteriorDefensor: resultadoCombate.tropasAnteriorAtacante,
        tropasPerdidasDefensor: resultadoCombate.tropasPerdidasDefensor,
        tropasPerdidasAtacante: resultadoCombate.tropasPerdidasAtacante,
        tropasAtual_A: resultadoCombate.tropasAtual_A,
        tropasAtual_D: resultadoCombate.tropasAtual_D,
        modPrecisao_A: resultadoCombate.modPrecisao_A,
        modPrecisao_D: resultadoCombate.modPrecisao_D,
        atacanteGastaMunição: resultadoCombate.atacanteGastaMunição,
        defensorGastaMunição: resultadoCombate.defensorGastaMunição,
        log: resultadoCombate.log,
        arredondamento_A: resultadoCombate.modPrecisao_A,
        arredondamento_D: resultadoCombate.modPrecisao_D,
      },
    });

    if (apenasPrimeiro) return oponentesValidos;
  });

  console.log("Oponentes Válidos: ", oponentesValidos);
  return oponentesValidos;
}
