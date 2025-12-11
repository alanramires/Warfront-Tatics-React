import React from 'react';
import './Unidade.css';
import { corHex, obterUnidadeCompleta } from '../utils/funcoes';
import { useEffect, useState } from 'react';

function Unidade({ unidade, unidadeBlueprint, unidadesEmCampo, armas, posicao, cor, inverter, onClick, clicado, jogadorDaVez, estadoDeSelecao, unidadeConsultadaId  }) {
  const [combustivelAnimado, setCombustivelAnimado] = useState(unidade.combustivelAtual ?? unidade.combustivel ?? 0);
   //console.log("Unidade.js :", unidade);

  // Anima enchendo o tanque
    useEffect(() => {
      const real = unidade.combustivelAtual ?? unidadeBlueprint.combustivel ?? 0;
      const delay = 30; // tempo entre steps
      const step = 1;

      if (real > combustivelAnimado) {
        const intervalo = setInterval(() => {
          setCombustivelAnimado(prev => {
            if (prev + step >= real) {
              clearInterval(intervalo);
              return real;
            }
            return prev + step;
          });
        }, delay);
        return () => clearInterval(intervalo);
      } else {
        setCombustivelAnimado(real); // atualiza direto se não é animação de recarga
      }
    }, [unidade.combustivelAtual]);

    
     const modelo = unidadeBlueprint ?? {};
    // console.log("Classificacao: ",modelo.classificacao);
     const estoque = unidade.suprimentosDisponiveis ?? modelo.suprimentosDisponiveis ?? {};

      const transformFlip = inverter ? 'scaleX(-1)' : 'scaleX(1)';
      // console.log(`Render Unidade: ${unidade.nome} em ${JSON.stringify(posicao)} com o inverter:`, inverter);
     
       const { linha, coluna } = posicao;    
       const imagem = unidadeBlueprint?.imagem || unidade.imagem || 'default.png';
     
       const x = coluna * 52 + (linha % 2 === 0 ? 0 : 26);
       const y = linha * 45;
   
       // Para barra de gasolina
       const combustivelAtual = unidade.combustivelAtual ?? unidade.combustivel;
       const combustivelMaximo = unidadeBlueprint?.combustivel ?? unidade.combustivel ?? 0;

//       const porcentagemCombustivel = (combustivelAtual / combustivelMaximo) * 100;
       const porcentagemCombustivel = (combustivelAnimado / combustivelMaximo) * 100;
       const corBarrinha = porcentagemCombustivel <= 15 ? 'red' : 'limegreen';
   
       //FALSE: olhando pra direita
       //TRUE: olhando pra esquerda
        
       return (

           <div onClick={onClick}
         style={{
           position: 'absolute',
           top: `${y + 4}px`,
           left: `${x}px`,
           width: '52px',
           height: '52px',
           zIndex: 10,
           transition: 'top 0.3s ease, left 0.3s ease',
           pointerEvents: 'auto',
         }}
       >
   
         {/* Camada colorida mascarada */}
         <div
           style={{
             backgroundColor: corHex(cor) || cor || 'white',
             width: '100%',
             height: '100%',
             WebkitMaskImage: `url(/img/unidades/${imagem})`,
             WebkitMaskRepeat: 'no-repeat',
             WebkitMaskSize: 'contain',
             maskImage: `url(/img/unidades/${imagem})`,
             maskRepeat: 'no-repeat',
             maskSize: 'contain',
             transform: transformFlip
           }}
         />
   
         {/* Camada de arte original por cima (contorno preto, cockpit, etc.) */}
         <img
           src={`/img/unidades/${imagem}`}
           alt={unidade.nome}
           style={{
             position: 'absolute',
             top: 0,
             left: 0,
             width: '100%',
             height: '100%',
             zIndex: 10,
             opacity: 0.6, // pode usar 0.6~0.8 se quiser misturar mais
             transform: transformFlip
           }}
         />
   
         {/* 🔥 Destaque de mira se a unidade foi clicada e ainda pode agir */}
         {clicado && !unidade.jaAgiu && (
           <div
             style={{
               position: 'absolute',
               top: 0,
               left: 0,
               width: '100%',
               height: '100%',
               border: '4px solid black',
               borderRadius: '8px',
               boxSizing: 'border-box',
               animation: 'pulse 1s infinite alternate',
               pointerEvents: 'none',
               zIndex: 20,
             }}
           />
         )}
    {/* Número de Tropas no canto superior esquerdo */}
   {unidade.cor && (
     <div
       style={{
         position: 'absolute',
         top: '2px',
         left: '2px',
         width: '14px',
         height: '10px',
         backgroundColor: corHex(unidade.cor) || 'white', // fundo colorido da cor do exército
         color: unidade.cor === 'vermelho' ? 'white' : 'black',
         fontSize: '8px',
         fontWeight: 'bold',
         borderRadius: '3px',
         display: 'flex',
         justifyContent: 'center',
         alignItems: 'center',
         zIndex: 12,
         textShadow: '0 0 1px white', // ajuda leitura em fundos escuros
       }}
     >
       {unidade.tropasAtual ?? unidade.tropasMaximo}
     </div>
   )}
   
   
     {/*🛢️ Barrinha de Gasolina */}        
     <div
       style={{
         position: 'absolute',
         bottom: '2px',
         left: '2px',
         width: '44px', // Ajustado para emoji + barra
         height: '8px',
         display: 'flex',
         alignItems: 'center',
         zIndex: 12,
       }}
     >
     
       {/* Emoji de combustível 🛢️ */}
       <div
         style={{
           width: '8px',
           height: '8px',
           display: 'flex',
           justifyContent: 'center',
           alignItems: 'center',
           fontSize: '7px',
           textShadow: '0 0 2px black', // 🔥 sombra sutil no texto
         }}
       >
         🛢️
       </div>
   
       {/* Área da barrinha */}
       <div
         style={{
           flexGrow: 1,
           height: '6px',
           backgroundColor: 'black',
           borderRadius: '3px',
           marginLeft: '2px',
           overflow: 'hidden',
         }}
       >
         <div
           style={{
             width: `${Math.max(0, Math.min(100, porcentagemCombustivel))}%`,
             height: '100%',
             backgroundColor: corBarrinha,
             opacity: unidade.cor === jogadorDaVez ? 1 : 0.5, // 🔥 transparente para inimigos
             transition: 'width 0.3s ease',
           }}
         />
       </div>
     </div>
   
      {/* Linhas de munição */}
      {unidade.classificacao !== 'apoio' && unidade.armasEmbarcadas && unidade.armasEmbarcadas.length > 0 && (
        <div
          style={{
            position: 'absolute',
            bottom: '12px', // Ajuste para aparecer logo acima da gasolina
            left: '2px',
            width: '54px',
            height: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '7px',
            zIndex: 12,
          }}
        >
          {unidade.armasEmbarcadas.map((arma, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                alignItems: 'center',
                color: arma.municaoAtual === 0 ? 'red' : 'black', // 🔥 Vermelho se sem munição
                fontWeight: 'bold',
                textShadow: '0 0 2px white',
              }}
            >
              {index === 0 ? '🎯' : '🚀'}: {arma.municaoAtual}
            </div>
          ))}
        </div>
      )}


         {/* Linhas de suprimento para unidades de apoio */}
          {unidade.função === 'apoio' && (
          <div
            style={{
              position: 'absolute',
              bottom: '12px',
              left: '2px',
              width: '40px',
              height: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '7px',
              zIndex: 12,
            }}
          >
            {(() => {
            
              const estoque = unidade.suprimentosDisponiveis ?? {};

              const municaoMax = estoque.caixasMaximo ?? 0;
              const municaoAtual = estoque.caixas ?? (municaoMax > 0 ? municaoMax : 0);

              const combMax = estoque.galoesMaximo ?? 0;
              const combAtual = estoque.galoes ?? (combMax > 0 ? combMax : 0);

              const pecasMax = estoque.pecasMaximo ?? 0;
              const pecasAtual = estoque.pecas ?? (pecasMax > 0 ? pecasAtual : 0);

              return (
                <>
                  {municaoMax > 0 && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        color: municaoAtual === 0 ? 'red' : 'black',
                        fontWeight: 'bold',
                        textShadow: '0 0 2px white',
                      }}
                    >
                      📦: {municaoAtual}
                    </div>
                  )}
                  {combMax > 0 && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        color: combAtual === 0 ? 'red' : 'black',
                        fontWeight: 'bold',
                        textShadow: '0 0 2px white',
                      }}
                    >
                      ⛽: {combAtual}
                    </div>
                  )}
                  {pecasMax > 0 && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        color: pecasAtual === 0 ? 'red' : 'black',
                        fontWeight: 'bold',
                        textShadow: '0 0 2px white',
                      }}
                    >
                      🔧: {pecasAtual}
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        )}

        {/* 🔒 Camada do cadeado, SE a unidade já agiu */}
        {unidade.jaAgiu && (
     <div  id={`unidade-${unidade.id}`} style={{ position: 'absolute', top: '2px', right: '2px', width: '12px', height: '12px', zIndex: 15 }}>
       {/* Camada colorida mascarada */}
       <div
         style={{
           backgroundColor: corHex(cor) || cor || 'white',
           width: '100%',
           height: '100%',
           WebkitMaskImage: 'url(/img/icones/cadeado.png)',
           WebkitMaskRepeat: 'no-repeat',
           WebkitMaskSize: 'contain',
           maskImage: 'url(/img/icones/cadeado.png)',
           maskRepeat: 'no-repeat',
           maskSize: 'contain',
         }}
       />
   
         {/* Camada de arte original por cima */}
         <img
           src="/img/icones/cadeado.png"
           alt="Cadeado"
           style={{
             position: 'absolute',
             top: 0,
             left: 0,
             width: '100%',
             height: '100%',
             opacity: 0.6,
           }}
         />
       </div>
     )}
       {/* Uniade Explodindo */}
       {unidade.explodindo && (
       <span
         style={{
           position: 'absolute',
           top: '-10px',
           left: '10px',
           fontSize: '24px',
           animation: 'boomFade 0.6s ease-out forwards',
           pointerEvents: 'none'
         }}
       >
         💥
       </span>
     )}      
   
         {/* 🚛 Indicador de transporte ativo */}
        {unidadeBlueprint.transportador && unidade.unidadesTransportadas && unidade.unidadesTransportadas.length > 0 && (
          <div
            style={{
              position: 'absolute',
              bottom: '10px',
              right: '2px',
              width: '12px',
              height: '12px',
              zIndex: 15,
            }}
          >
            {/* Camada colorida mascarada */}
            <div
              style={{
                backgroundColor: corHex(cor) || cor || 'white',
                width: '100%',
                height: '100%',
                WebkitMaskImage: 'url(/img/icones/transportando.png)',
                WebkitMaskRepeat: 'no-repeat',
                WebkitMaskSize: 'contain',
                maskImage: 'url(/img/icones/transportando.png)',
                maskRepeat: 'no-repeat',
                maskSize: 'contain',
              }}
            />
            {/* Camada de arte original por cima */}
            <img
              src="/img/icones/transportando.png"
              alt="Transportando"
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                opacity: 0.6,
              }}
            />
          </div>
        )}
       </div> 
       );
     }
     

export default Unidade;

     
   
     //transition: 'top 0.3s ease, left 0.3s ease',
     /* FD: Blindagem (Unidade, varia de 8 a 17)
     leve: 8 a 11
     media: 12 a 14
     pesada:  15 a 17 */