import React from "react";
import "./PainelDirigir.css";

function PainelDirigir({ unidade, setEstadoDeSelecao, caminhoTemporario, onCancelar, setDirigindo, onMoverNoMesmoLugar, trocarUnidade, hexOcupado}) {

  if (!unidade) return null;

  const tipoTexto = {
    aeronáutica: "Pilotando",
    marinha: "Navegando",
    exército: "Conduzindo"
  }[unidade.tipo] || "Controlando";

return (
  <div className="painel-dirigir">
    <div className="painel-dirigir-lateral">
      {/* Coluna esquerda: ícone */}
      <div className="painel-dirigir-icone">
        <img
          src="/img/icones/arrows.png"
          alt="Setas de Direção"
          width={50}
          height={50}
        />
      </div>

      {/* Coluna direita: título + botões */}
      <div className="painel-dirigir-conteudo">
        <div className="titulo">
          {tipoTexto} {unidade.nome}
        </div>

        <div className="botoes">
        {!hexOcupado && (
          <button
            type="button"
            onClick={() => {
              setDirigindo(false);
              if (!caminhoTemporario || caminhoTemporario.length === 0) {
                onMoverNoMesmoLugar();
              } else {
                const moveu = caminhoTemporario.length > 1;
                setEstadoDeSelecao(moveu ? 'moveuAndando' : 'moveuParado');
              }
            }}
          >
            Mover [Enter]
          </button>
)}

          <button
            type="button"
            onClick={(event) => {
              event.preventDefault();
              event.currentTarget.blur();
              if (!caminhoTemporario || caminhoTemporario.length <= 1) {
                trocarUnidade();
              } else {
                onCancelar();
              }
            }}
          >
            Cancelar [Esc]
          </button>
        </div>
      </div>
    </div>
  </div>
);

}

export default PainelDirigir;
