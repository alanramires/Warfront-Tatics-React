USE DB_WARFRONT

select 
	pkSetupCombate as id,
	ATK.nome+'|'+DEF.nome as chave,
	ATK.nome as Atacante,
	ATKARMA.arma as Atacante_Arma,
	isnull(ATKSETUPATK.modificador,'Normal') as Atacante_Setup_Ataque,
	isnull(ATKSETUPDEF.modificador,'Normal') as Atacante_Setup_Defesa,
	DEF.nome as Defensor,
	isnull(DEFARMA.arma,'Nenhuma') as Defensor_Arma,
	isnull(DEFSETUPATK.modificador,'Normal') as Defensor_Setup_Ataque,
	isnull(DEFSETUPDEF.modificador,'Normal') as Defensor_Setup_Defesa
from 
	WF_Unidade_Setup S
	left join WF_Unidade ATK on S.fkUnidade = ATK.pkUnidade
	LEFT JOIN WF_Arma AS ATKARMA on S.fkarma = ATKARMA.pkArma
	LEFT JOIN WF_SETUP as ATKSETUPATK ON S.fkSetup_ataque = ATKSETUPATK.pkSetup
	LEFT JOIN WF_SETUP as ATKSETUPDEF ON S.fkSetup_defesa = ATKSETUPDEF.pkSetup
	left join WF_Unidade DEF on S.fkUnidade_alvo = DEF.pkUnidade
	LEFT JOIN WF_Arma AS DEFARMA on S.fkArma_alvo = DEFARMA.pkArma
	LEFT JOIN WF_SETUP as DEFSETUPATK ON S.fkSetup_ataque_alvo = DEFSETUPATK.pkSetup
	LEFT JOIN WF_SETUP as DEFSETUPDEF ON S.fkSetup_defesa_alvo = DEFSETUPDEF.pkSetup
where
	ATKARMA.arma is not null
FOR JSON PATH