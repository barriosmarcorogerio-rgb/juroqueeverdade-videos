# Métricas e aprendizados de audiência

> ## RESUMO DA SEMANA 30/11–06/12
> - Publicados 6 Shorts: tubarão-da-Groenlândia, dedo enrugado, pisca-pisca SOS, Yellowstone, batatinha/robô (+ polvo no fim da semana anterior). Todos ~1.150–1.300 views no YouTube; o diferencial está nos likes.
> - **Melhor**: pisca-pisca (Natal) = 90 likes no Instagram (recorde); dedo enrugado e tubarão = melhores taxas de like no YouTube (~2,7%). **Pior**: batatinha/robô (1,1%).
> - **Problemas**: (1) voz Gemini bloqueada desde 04/12 (403, projeto sem nível gratuito) → produção parada; precisa de decisão do dono. (2) Reel de 35 MB falhou → criada versão `-ig.mp4`. (3) legenda cobria painéis → câmera dos painéis subiu (refeito em 2 vídeos).
> - **Processo**: `template/` atualizado com o motor atual e `template/cadeia.sh` (render+finalização num comando, com pasta `out/` e versão IG automática). Testado com prévia de 2 quadros.
> - **Próximas 3 histórias**: B1 rena do nariz vermelho (Natal), B4 tardígrado (roteiro pronto), B3 mito do chiclete.

## 2026-11-17 (leitura logo após publicar "Choveu carne do céu")
| Data | Plataforma | Título | Views | Likes | Coment. |
|---|---|---|---|---|---|
| 2026-11-17 16:06 | YouTube | Choveu carne do céu… e a culpa era de quem? #shorts | 0 | 0 | 0 |
| 2026-11-17 02:58 | YouTube | Choveu carne numa fazenda (teste) | 0 | 0 | 0 |
| 2026-11-17 16:07 | Instagram | Choveu CARNE do céu numa fazenda do Kentucky… | — | 0 | 0 |

Conclusões:
- Canal recém-criado: ainda sem dados de audiência (tudo em 0, leitura feita minutos após a publicação). Nada para ajustar no backlog ainda.
- Próxima leitura (Tarefa B de amanhã) já vai mostrar as primeiras 24 h deste vídeo; comparar gancho "Choveu carne" contra o próximo tema (camelos no Ceará).
- Publicação via Make funcionou nos dois (execução f5a55bcd…, SUCCESS); o vídeo de teste só existe no YouTube.


## 2026-11-17 — tarefa agendada de publicação (disparada 14:47 UTC, atendida 16:08 UTC)
Fila vazia: o único item pendente ("Choveu carne do céu") já foi publicado às 16:06 UTC pela recuperação manual, nos dois canais. Nada publicado de novo, para não duplicar. As métricas lidas às 16:07 estão na tabela acima (todas em 0).

## 2026-11-17 — ajustes no YouTube
- Idioma do Short estava `pt-PT` (padrão do upload). Cenário do Make ganhou o passo "Idioma pt-BR" (API videos.update) e o vídeo lgyRq-Q2C9Y já foi corrigido para pt-BR.
- Capa personalizada recusada (403): o canal precisa de verificação por telefone (youtube.com/verify). Depois de verificado, reaplicar com `canal:"thumb"` (PIPELINE.md, 4b).

## 2026-11-17 — aprendizado principal
- Teste de 10 s: ~1k views (dono apagou o vídeo depois). Versão de 58 s: 1 view em ~6 h. Dono decidiu manter vídeos longos (55–65 s); foco em retenção (gancho no quadro 0, surpresa a cada 5–8 s, final em loop). Acompanhar "visualizado vs. deslizado" no Studio.

## 2026-11-18 (leitura logo após publicar "Camelos de Dom Pedro II")
| Data | Plataforma | Título | Views | Likes | Coment. |
|---|---|---|---|---|---|
| 2026-11-18 15:26 | YouTube | Dom Pedro II trouxe CAMELOS pro sertão?! #shorts (j9vrGbPrAUM) | 0 | 0 | 0 |
| 2026-11-17 16:06 | YouTube | Choveu carne do céu… e a culpa era de quem? #shorts | 4 | 0 | 0 |
| 2026-11-17 02:58 | YouTube | Choveu carne numa fazenda (teste) | 0 | 0 | 0 |
| 2026-11-18 15:26 | Instagram | Em 1859 o Brasil trouxe 14 CAMELOS… | — | 0 | 0 |
| 2026-11-17 16:07 | Instagram | Choveu CARNE do céu numa fazenda do Kentucky… | — | 45 | 2 |

Conclusões:
- Instagram rende muito mais que o YouTube por enquanto: "Choveu carne" fez 45 likes + 2 comentários no Reels contra 4 views no Short em 23 h. Manter as legendas do Instagram com pergunta/gancho forte ("O que deu errado?").
- YouTube ainda em fase de "teste" do algoritmo (canal novo): não dá para concluir sobre temas; comparar camelos (Brasil) × chuva de carne (EUA) na leitura de amanhã.
- Publicação atrasou 40 min (11h47 → 12h26 BRT): o render do Short foi perdido duas vezes (finish sem pasta `out/` e reinício do contêiner). Corrigido no madrugada.sh; o render de Shorts deve terminar bem antes das 11h47.
- Backlog de historias.md mantido na ordem (sem dados suficientes para reordenar).

Publicação: execução Make ded0d5a5… SUCCESS (YouTube j9vrGbPrAUM + Instagram).

## 2026-11-18 — publicação da noite (18h50 BRT)
Nada publicado: o único item pendente fora do Instagram é a prévia "E se você cavasse um buraco até o Japão? (parte 1)", que exige o longo já no canal — e o longo ainda não foi publicado pelo dono. Os Shorts novos (2 por dia) entram na fila a partir da produção desta madrugada.

## 2026-11-19 — produção da madrugada (01h07 BRT) adiada
Os 2 Shorts do dia não foram produzidos na madrugada: a cota grátis de voz do Gemini estava esgotada (troca da voz do canal para Fenrir + regravação dos 3 longos no mesmo dia) e a CPU está reservada para os longos (titãs → muralha → buraco). Os Shorts entram assim que a narração dos longos terminar; histórias já escolhidas no backlog novo (curiosidades: A1 fungo "zumbi", A3 garoto que ficou 11 dias sem dormir).
Lição: nunca regravar narrações longas e testar vozes no mesmo dia da produção — a cota diária do TTS acaba.

## 2026-11-19 — publicação das 11h47 BRT (nada publicado)
| Data | Plataforma | Título | Views | Likes | Coment. |
|---|---|---|---|---|---|
| 2026-11-18 15:26 | YouTube | Dom Pedro II trouxe CAMELOS pro sertão?! #shorts (j9vrGbPrAUM) | 1148 | 30 | 0 |
| 2026-11-17 16:06 | YouTube | Choveu carne do céu… e a culpa era de quem? #shorts | 4 | 0 | 0 |
| 2026-11-17 02:58 | YouTube | Choveu carne numa fazenda (teste) | 0 | 0 | 0 |
| 2026-11-18 15:26 | Instagram | Em 1859 o Brasil trouxe 14 CAMELOS… | — | 60 | 0 |
| 2026-11-17 16:07 | Instagram | Choveu CARNE do céu numa fazenda do Kentucky… | — | 44 | 2 |

Nada publicado: todos os itens pendentes (prévia + 3 recortes) exigem o longo "E se você cavasse um buraco até o Japão?" no canal, e ele ainda não foi publicado pelo dono. Não há Shorts novos (produção da madrugada adiada pela cota de voz; CPU ocupada com o render dos titãs).

Conclusões:
- Camelos virou o 1º Short a "pegar" no YouTube: 1148 views e 30 likes em ~23 h (2,6% de likes), contra 4 views do "Choveu carne". Gancho em pergunta com fato surpreendente ("…trouxe CAMELOS pro sertão?!") + tema brasileiro funcionou.
- Instagram segue firme (60 likes nos camelos), mas o YouTube passou na frente em alcance: priorizar o Short diário.
- A falta de Short ontem e hoje desperdiça o embalo do camelos: a fila precisa de pelo menos 2 Shorts independentes de longo. Backlog de historias.md mantido (curiosidades com pergunta no gancho já estão no topo).

## 2026-11-19 — publicação da noite (18h50 BRT)
Nada publicado: o único item fora do Instagram é a prévia "E se você cavasse um buraco até o Japão? (parte 1)", que exige o longo no canal — conferido pelo webhook às 18h50 e o longo ainda não foi publicado pelo dono. Sem Shorts novos na fila (CPU no render dos titãs, 71%).

## 2026-11-20 a 25 — sessão parada (contêiner reiniciado)
O contêiner ficou fora do ar de 20/11 a 25/11 (tarefas agendadas acumuladas sem execução). Nada publicado no período: a fila só tem a prévia do buraco (exige o longo no canal), a prévia/recortes dos titãs (pausados pelo dono) e itens de Instagram. Muralha retomada em 25/11 14h36 UTC com 2343/7008 quadros. Short "fungo zumbi" em produção.

## 2026-11-25 — publicação + métricas (rodada das 11h47 BRT)
| Vídeo | Rede | Data | Views | Likes | Coment. |
|---|---|---|---|---|---|
| Os titãs de Attack on Titan poderiam existir? (longo) | YT | 20/11 | 0 | 0 | 0 |
| E se você cavasse um buraco até o Japão? (longo) | YT | 19/11 | 0 | 0 | 0 |
| Dom Pedro II trouxe CAMELOS pro sertão?! | YT | 18/11 | 1420 | 38 | 0 |
| Choveu carne do céu… | YT | 17/11 | 0 | 0 | 0 |
| Camelos (reels) | IG | 18/11 | — | 60 | 0 |
| Chuva de carne (reels) | IG | 17/11 | — | 44 | 2 |

Nada publicado: os dois longos já foram enviados ao canal, mas seguem com 0 views há 5–6 dias (privados/agendados pelo dono), então as prévias com `requer_longo` continuam bloqueadas; titãs também estão pausados. Sem Short independente pronto (formiga zumbi em render, ~5 h).
- Camelos segue crescendo devagar (1148 → 1420 views em 6 dias sem postagem nova): o canal está parado há uma semana — o Short diário é a prioridade absoluta.
- Gancho em pergunta com personagem histórico (camelos) segue muito acima do "chuva de carne": manter perguntas diretas ("UMA FORMIGA ZUMBI DE VERDADE?!").
- Assim que o dono publicar um longo, liberar a prévia correspondente na mesma rodada.

## 2026-11-25 — publicação da noite (18h50 BRT)
Publicado: "Existe formiga ZUMBI de verdade?!" — YouTube 6xkFRbrNJM4 (21h51 UTC) + Reels (21h52 UTC). Primeiro Short com legenda de frase inteira. Prévias dos longos seguem bloqueadas (longos ainda privados; titãs pausados).

## 2026-11-26 — publicação + métricas (11h47 BRT)
| Vídeo | Rede | Publicado | Views | Likes | Coment. |
|---|---|---|---|---|---|
| Existe formiga ZUMBI de verdade?! | YT | 25/11 21h51 | 1148 (17 h) | 26 | 0 |
| Existe formiga zumbi (reels) | IG | 25/11 21h52 | — | 42 | 0 |
| Dom Pedro II trouxe CAMELOS pro sertão?! | YT | 18/11 | 1420 | 38 | 0 |
| Camelos (reels) | IG | 18/11 | — | 60 | 0 |
| Titãs / Buraco (longos) | YT | 19–20/11 | 0 | 0 | 0 (ainda privados) |

Publicado agora: "Você aguentaria 11 DIAS sem dormir?!" — YouTube -HTHtv7_KuQ (14h49 UTC) + Reels.
- A formiga zumbi (curiosidade de ciência + pergunta "de verdade?!" no gancho) fez em 17 h o que os camelos fizeram em 6 dias: o caminho "curiosidade/E SE" pedido pelo dono está funcionando — manter A-backlog na frente.
- Primeiro Short com legenda de frase inteira: retenção não caiu (likes/views ~2,3%, parecido com camelos 2,7%). Manter.
- Shorts independentes saindo todo dia é o que move o canal; os longos continuam privados — liberar as prévias assim que o dono publicar.

## 2026-11-26 — publicação da noite (18h50 BRT)
Publicado: "Um DRAGÃO de verdade conseguiria voar?!" — YouTube mtzYFmg56e4 (21h51 UTC) + Reels. "11 dias sem dormir" com 560 views em 7 h. Longos seguem privados (0 views), prévias bloqueadas. Fila de Shorts independentes agora vazia: produzir 2 novos na próxima madrugada.

## 2026-11-27 — publicação + métricas (11h47 BRT)
| Vídeo | Rede | Publicado | Views | Likes | Coment. |
|---|---|---|---|---|---|
| Um DRAGÃO de verdade conseguiria voar?! | YT | 26/11 21h51 | 1138 (17 h) | 16 | 0 |
| Você aguentaria 11 DIAS sem dormir?! | YT | 26/11 14h49 | 1076 (24 h) | 20 | 1 |
| Existe formiga ZUMBI de verdade?! | YT | 25/11 21h51 | 1259 (41 h) | 29 | 0 |
| Dom Pedro II trouxe CAMELOS pro sertão?! | YT | 18/11 | 1421 | 38 | 0 |
| Dragão (reels) | IG | 26/11 | — | 54 | 0 |
| 11 dias (reels) | IG | 26/11 | — | 30 | 0 |
| Formiga zumbi (reels) | IG | 25/11 | — | 42 | 0 |

Publicado agora: "E se você caísse num BURACO NEGRO?!" — YouTube I0ugDuAOwtI (14h49 UTC) + Reels. Primeiro Short com a boca do Tonico sincronizada.
- Os 3 Shorts de curiosidade bateram ~1.100 views no 1º dia e depois quase param (formiga: 1.157 → 1.259 no 2º dia). O teto atual é a distribuição inicial do YouTube; para passar dele precisa de retenção maior nos primeiros 3 s.
- Likes/views caíram de 2,7% (camelos) para 1,5–2,5%; o dragão teve mais likes no Instagram (54) que no YouTube (16) — tema "e se" com bicho fantástico rende mais no Reels.
- Próximos passos: manter 2 Shorts/dia, testar abertura ainda mais rápida (corte em 1 s) e comparar o buraco negro (boca sincronizada) com os anteriores na próxima rodada.

## 2026-12-02 — publicação + métricas (11h48 BRT)
O contêiner ficou parado de 28/11 a 02/12 (as rodadas agendadas desses dias não rodaram), então não houve Short novo nesse período.

| Vídeo | Rede | Publicado | Views | Likes | Coment. |
|---|---|---|---|---|---|
| Esse bicho tem 3 CORAÇÕES e sangue AZUL?! | YT | 27/11 21h52 | 1218 | 22 | 0 |
| E se você caísse num BURACO NEGRO?! | YT | 27/11 14h49 | 1216 | 26 | 0 |
| Um DRAGÃO de verdade conseguiria voar?! | YT | 26/11 21h51 | 1218 | 16 | 0 |
| Você aguentaria 11 DIAS sem dormir?! | YT | 26/11 14h49 | 1218 | 28 | 1 |
| Existe formiga ZUMBI de verdade?! | YT | 25/11 21h51 | 1264 | 29 | 0 |
| Dom Pedro II trouxe CAMELOS pro sertão?! | YT | 18/11 | 1421 | 38 | 0 |
| Polvo (reels) | IG | 27/11 | — | 49 | 0 |
| Buraco negro (reels) | IG | 27/11 | — | 42 | 0 |
| Titãs / Buraco (longos) | YT | 19–20/11 | 0 | 0 | 0 (ainda privados) |

Nada publicado: não há Short independente na fila. Só restam prévias/recortes de longos (bloqueados até o longo ficar público) e os itens dos titãs (pausados pelo dono).
- Todos os Shorts param em ~1.200 views, independente do tema (polvo, buraco negro, dragão, 11 dias): o teto é a distribuição inicial, não o assunto. Precisa subir a retenção dos primeiros segundos para sair dele.
- O polvo (primeiro roteiro em forma de história) teve o melhor resultado no Instagram desta leva (49 likes): manter o formato história.
- Prioridade: voltar a produzir 2 Shorts/dia; a fila vazia por 4 dias custa mais que qualquer ajuste fino.

## 2026-12-03 — publicação + métricas (11h48 BRT)
Publicado: **Dedo enrugado** ("Seu dedo enruga na água... e a culpa NÃO é da água!") — Make 36c53b56, SUCCESS. Longos (buraco, titãs, muralha) seguem privados → prévias/recortes ficam na fila.

| Short | Views YT | Likes YT | Likes IG |
|---|---|---|---|
| Tubarão 400 anos (02/12) | 1127 (1 dia) | 31 | 37 |
| Polvo | 1218 | 22 | 49 |
| Buraco negro | 1216 | 26 | 42 |
| Dragão | 1218 | 16 | 55 |
| 11 dias | 1218 | 28 | 30 |
| Formiga zumbi | 1264 | 29 | 42 |
| Camelos | 1421 | 38 | 60 |

Conclusões:
1. O tubarão chegou a 1127 views em 1 dia e já tem a MAIOR taxa de likes dos bichos (2,8%) — história com personagem animal + número absurdo no gancho ("400 ANOS?!") funciona.
2. O teto de ~1.200 views do YouTube continua para todos (inclusive os mais antigos): o alcance vem só do 1º empurrão; o que muda entre vídeos é like/engajamento, não views.
3. No Instagram, Camelos (60) e Dragão (55) lideram: "E se"/pergunta direta + algo histórico-curioso brasileiro rende mais likes → manter A10/A11 e voltar a usar fatos do Brasil quando houver.

## 2026-12-04 — produção: 2º vídeo bloqueado (voz)
- A voz Gemini (chave escolhida pelo dono em /root/.config/gemini_key2) passou a responder **403: "The Gemini API free tier is not available for this project. Please set up billing..."** nos 3 modelos de TTS. Não é limite temporário: o projeto da chave perdeu o nível gratuito.
- Resultado: o 1º vídeo do dia (batatinha frita 1-2-3, voz gerada antes) segue normal; o 2º (tardígrado no espaço, roteiro pronto em `projetos/2026-12-04-tardigrado/script.txt`, fatos conferidos) ficou sem narração.
- Para destravar, o dono precisa: ativar cobrança no projeto da chave no Google AI Studio, OU informar outra chave/voz. Não troquei de chave por conta própria.

## 2026-12-04 — publicação + métricas (11h47 BRT)
Publicado: **Yellowstone** ("E se o supervulcão do Yellowstone explodisse?!") — Make 719f6abc, SUCCESS. Longos seguem privados (0 views) → prévias/recortes continuam esperando.

| Short | Views YT | Likes YT | Likes IG |
|---|---|---|---|
| Pisca-pisca SOS (03/12, <1 dia) | 1178 | 18 | **88** |
| Dedo enrugado (03/12) | 1291 | 33 | 44 |
| Tubarão 400 anos (02/12) | 1228 | 34 | 63 |
| Polvo | 1220 | 22 | 49 |
| Buraco negro | 1217 | 26 | 42 |
| Dragão | 1218 | 16 | 55 |
| 11 dias | 1220 | 28 | 30 |
| Formiga zumbi | 1265 | 29 | 42 |

Conclusões:
1. **Pisca-pisca bateu o recorde do Instagram (88 likes em menos de 1 dia)** — tema de data comemorativa (Natal) + pergunta prática ("dá pra pedir socorro?") rende no Reels. Vale fazer mais 1–2 temas de Natal/fim de ano até 25/12.
2. No YouTube o dedo enrugado (corpo humano + "a culpa NÃO é da...") passou o tubarão em views (1291) e tem a melhor taxa de like (2,6%) — o gancho que desmente um mito funciona.
3. O teto de ~1.200–1.300 views continua; o que diferencia é like/engajamento. Prioridade no backlog: temas sazonais (Natal) e "mito desmentido" do corpo humano, antes de "E se" genéricos.

## 2026-12-05 — produção NÃO feita (voz bloqueada)
- Teste às 04h08 UTC: Gemini TTS continua com 403 "free tier is not available for this project" nos 3 modelos (chave do dono, /root/.config/gemini_key2).
- Sem a voz do canal (Fenrir) não há como produzir os 2 Shorts. Nada foi trocado por conta própria (outra chave/outra voz exigem decisão do dono).
- Fila: só restam itens de prévia/recorte de longos (esperando os longos ficarem públicos) → a partir da publicação de hoje (05/12) **não há Short independente para publicar**.
- Para destravar: ativar cobrança no projeto da chave no Google AI Studio, ou o dono indicar outra chave/voz. Roteiro pronto aguardando: A13 tardígrado.

## 2026-12-05 — publicação + métricas (11h47 BRT): NADA publicado
Motivo: fila só tem prévias/recortes de longos (`requer_longo`), e os longos (buraco-japão, titãs, muralha) seguem privados (0 views). Produção parada desde 04/12 por causa da voz Gemini (403 free tier).

| Short | Views YT | Likes YT | Likes IG |
|---|---|---|---|
| Batatinha/robô (04/12, <1 dia) | 1159 | 14 | 28 |
| Yellowstone (04/12) | 1149 | 30 | 43 |
| Pisca-pisca SOS (03/12) | 1208 | 19 | **90** |
| Dedo enrugado (03/12) | 1226 | 33 | 44 |
| Tubarão 400 anos (02/12) | 1228 | 34 | 63 |
| Polvo | 1220 | 22 | 49 |

Conclusões:
1. Batatinha teve a pior taxa de like (1,2% YT, 28 IG): "E se" com robô genérico não pegou — o público responde melhor a bicho real, corpo humano e Natal.
2. Pisca-pisca segue líder absoluto no Instagram (90): tema de Natal confirmado → A14 (rena) primeiro quando a voz voltar.
3. YouTube recontou views para baixo (dedo 1291→1226): o teto real é ~1.200; a meta passa a ser like/compartilhamento e Instagram, onde há variação.

## 2026-12-05 — publicação da noite: NADA publicado
Só restam prévias de longos (requer_longo) e os longos seguem privados; sem Short novo (voz Gemini bloqueada desde 04/12).

## 2026-12-06 — produção NÃO feita
Gemini TTS segue 403 (free tier indisponível no projeto da chave) às 04h08 UTC. Aguardando decisão do dono (cobrança/outra chave/outra voz).

## 2026-12-06 — publicação + métricas (11h47 BRT): NADA publicado
Motivo: fila só tem prévias/recortes de longos (privados, 0 views); produção parada (voz Gemini 403 desde 04/12).

| Short | Views YT | Likes YT | Likes IG |
|---|---|---|---|
| Batatinha/robô | 1202 | 13 | 28 |
| Yellowstone | 1215 | 32 | 43 |
| Pisca-pisca SOS | 1211 | 19 | 90 |
| Dedo enrugado | 1226 | 33 | 44 |
| Tubarão 400 anos | 1228 | 34 | 63 |
| Camelos (18/11) | 1422 | 38 | 60 |

Conclusões:
1. Todos os Shorts convergem para ~1.200 views em 2 dias e param — sem vídeo novo, o canal não cresce; a parada de produção é o maior risco agora.
2. Yellowstone recuperou (32 likes YT, 2,6%): vulcão/catástrofe com mecanismo visual funciona no YouTube; robô genérico (batatinha) continua o pior.
3. Camelos (Brasil + história curiosa) segue o mais visto do canal (1422): manter 1 tema brasileiro por semana quando a produção voltar.

## 2026-12-06 noite / 2026-12-07 madrugada
- Publicação da noite (06/12): nada publicado — só prévias de longos privados.
- Produção 07/12: Gemini TTS segue 403 (free tier) → nenhum Short produzido. 4º dia parado; aguardando decisão do dono.

## 2026-12-07 — publicação + métricas (11h47 BRT): NADA publicado
Motivo: fila só com prévias/recortes de longos privados; produção parada há 4 dias (voz Gemini 403).

| Short | Views YT | Likes YT | Likes IG |
|---|---|---|---|
| Batatinha/robô | 1204 | 13 | 28 |
| Yellowstone | 1221 | 32 | 43 |
| Pisca-pisca SOS | 1212 | 19 | 90 |
| Dedo enrugado | 1226 | 33 | 44 |
| Tubarão 400 anos | 1228 | 34 | 63 |

Conclusões:
1. Números praticamente congelados desde 05/12 (+0–20 views): sem Short novo, nada se move — o algoritmo só empurra vídeo novo.
2. Ranking estável: tubarão/dedo/Yellowstone no YouTube (likes), pisca-pisca no Instagram.
3. Prioridade única: destravar a voz (decisão do dono) e voltar com B1 rena (Natal) + B4 tardígrado.

## 2026-12-07 — publicação da noite: nada publicado (só prévias de longos privados; produção parada pela voz).

## 2026-12-08 — produção NÃO feita
Gemini TTS segue 403 (free tier) às 04h08 UTC. 5º dia sem Short novo; aguardando decisão do dono.

## 2026-12-08 / 2026-12-09 — 4 tarefas atendidas juntas (contêiner parado entre elas)
- Publicações de 08/12 (manhã e noite) e 09/12 (manhã): **nada publicado** — fila só tem prévias/recortes de longos (ainda privados).
- Produção 09/12: Gemini TTS segue 403 (free tier) → nenhum Short. 6º dia sem vídeo novo.
- Métricas 09/12: todos parados (tubarão 1228, dedo 1227, Yellowstone 1221, pisca 1217, batatinha 1204 views; IG pisca 90). Nada se move sem vídeo novo.
- Conclusões: (1) o canal está estagnado pela falta de produção; (2) ranking estável (dedo/tubarão/Yellowstone no YT, pisca no IG); (3) a única ação útil é destravar a voz — decisão do dono.

## 2026-12-09 — publicação da noite: nada publicado (só prévias de longos privados; produção parada pela voz).

## 2026-12-10 — produção NÃO feita
Gemini TTS segue 403 (free tier) às 04h07 UTC. 7º dia sem Short novo; aguardando decisão do dono.

## 2026-12-10 — publicação + métricas (11h47 BRT): NADA publicado
Fila só com prévias/recortes de longos privados; produção parada há 7 dias (voz Gemini 403).

| Short | Views YT | Likes YT | Likes IG |
|---|---|---|---|
| Batatinha/robô | 1204 | 13 | 28 |
| Yellowstone | 1222 | 32 | 43 |
| Pisca-pisca SOS | 1217 | 19 | 90 |
| Dedo enrugado | 1227 | 33 | 44 |
| Tubarão 400 anos | 1228 | 34 | 63 |
| Camelos | 1423 | 38 | 60 |

Conclusões:
1. Números congelados há 5 dias (variação ≤ 5 views): o canal só cresce com vídeo novo.
2. Ranking inalterado; Camelos (Brasil) segue o mais visto, pisca-pisca (Natal) o mais curtido no IG.
3. Faltam 15 dias para o Natal: cada dia parado perde a janela dos temas sazonais (B1 rena, B9 Papai Noel). Decisão sobre a voz é urgente.

## 2026-12-10 — publicação da noite: nada publicado (só prévias de longos privados; produção parada pela voz).

## 2026-12-11 — produção NÃO feita
Gemini TTS segue 403 (free tier) às 04h09 UTC. 8º dia sem Short novo; aguardando decisão do dono.

## 2026-12-11 — publicação + métricas (11h47 BRT): NADA publicado
Fila só com prévias/recortes de longos privados; produção parada há 8 dias (voz Gemini 403).
Métricas iguais a 10/12 (±1 view): batatinha 1204/13, Yellowstone 1222/32, pisca 1218/19 (IG 90), dedo 1227/33, tubarão 1228/34.
Conclusões: (1) canal totalmente parado sem vídeo novo; (2) ranking inalterado; (3) janela de Natal encurtando (14 dias) — decisão sobre a voz é a única ação que muda algo.

## 2026-12-11 — publicação da noite: nada publicado (só prévias de longos privados; produção parada pela voz).

## 2026-12-12 a 2026-12-16 — 14 tarefas atendidas juntas (sessão ficou parada; atendidas em 16/12 14h47 UTC)
- **Publicações (12–16/12, 9 rodadas): nada publicado** — fila só tem prévias/recortes de longos (ainda privados, 0 views).
- **Produção (13–16/12, 4 rodadas): nada produzido** — Gemini TTS segue 403 "free tier not available" (teste em 16/12). 13º dia sem Short novo.
- **Melhoria semanal (13/12): não executada** além deste registro — sem vídeo novo não há dado novo; backlog B1–B10 e template de 06/12 seguem válidos.
- Métricas 16/12: batatinha 1205/13, Yellowstone 1222/32, pisca 1221/19 (IG 90), dedo 1227/33, tubarão 1228/34 — congelados desde 05/12.
- Conclusão: o canal está parado há quase 2 semanas e a janela de Natal (9 dias) está acabando. Sem decisão do dono sobre a voz (cobrança na chave Gemini / outra chave / outra voz), as tarefas agendadas só conseguem registrar a parada.

## 2026-12-16 — publicação da noite: nada publicado (só prévias de longos privados; produção parada pela voz).
