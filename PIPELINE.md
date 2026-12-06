# Pipeline diário — "Juro Que É Verdade"

Canal: YouTube **@juroqueeverdade.brasil** + Instagram **@juroqueeverdade.brasil**. 1 vídeo por dia, 55–65 s (ver ESTILO.md, Duração e retenção), vertical 1080x1920.
LEIA ANTES: `ESTILO.md` (roteiro, câmera, luz, legenda e APRENDIZADOS — obrigatórios) e `historias.md` (o que já saiu + ideias).

## Tarefa A — Produção (madrugada) — **2 Shorts por noite** (repetir os passos 1–13 para a 2ª história; seguir as "Regras de alcance" do ESTILO.md: `work/gancho.txt` + final em loop)
1. **Escolher a história**: a próxima do backlog em `historias.md` (ou uma nova melhor, inspirada nas métricas em `metricas.md`). Nunca repetir. Fatos conferidos com busca na web; lenda é avisada ("diz a lenda"). Nada político, nada gráfico, nada de pessoas vivas.
2. **Roteiro** no formato do `ESTILO.md` (conferir a "Régua de qualidade" e o exemplo completo; a história 1 do backlog JÁ TEM roteiro pronto lá — use-o), 150–170 palavras, com pontuação expressiva ("...", "!", MAIÚSCULA para ênfase) porque é ela que dá emoção à voz. Salvar em `projetos/AAAA-MM-DD-slug/script.txt` (uma frase por linha).
3. **Projeto**: `cp -r template projetos/AAAA-MM-DD-slug` ; `cd` nele ; `npm i --silent --no-audit --no-fund playwright-core@1.49.1` só se `import('playwright')` falhar (Chromium já vem instalado no container).
4. **Voz**: `python3 gemini_tts.py script.txt voice.wav` (Charon, +8%). Timing por palavra: `HF_HUB_DISABLE_XET=1 python3 -I words.py voice.wav script.txt work/words.json` (precisa `pip install faster-whisper`; na 1ª vez baixa o modelo `small` do Hugging Face). TOTAL de quadros = round(duração × 30).
5. **Cena** (`web/main.js`, seção `// ---------- world ----------` até `// ---------- cards ----------`): construir o cenário da história no estilo semi-realista do template (MeshStandardMaterial, sem contorno, grama 3D instanciada, árvores com folhas instanciadas, nuvens suaves). O exemplo da fazenda mostra todas as técnicas. Personagens novos: `web/toon.js` OUTFITS (tronco único, sem saia). Objetos-chave na forma ICÔNICA de desenho (ver aprendizados).
6. **Plano** (`web/story.js`): 30–45 planos de 1–2 s, ângulos variados (close de rosto, close de objeto, POV, drone, contra-plongée, câmera seguindo objeto), luz progredindo (dia → entardecer → noite/chuva no clímax → amanhecer). Exemplo pronto: `template/web/story.js`.
7. **Prévia obrigatória**: `node render.mjs stills/a "<meio de cada plano>"` + `python3 sheet.py stills/a stills/sheet.jpg 8`. OLHAR a folha e corrigir: objeto reconhecível em 1 s? algo atravessando algo? telhado/janela coerentes? rosto cortado? Repetir até ficar limpo.
8. **Render** em blocos: `RESUME=1 node render.mjs frames "0-299"`, `"300-599"`... até o fim (~4–9 s/quadro). Nunca terminar a sessão com render rodando.
9. **Som**: ajustar a tabela de deixas em `audio.py` (DUR, MUSIC_END na virada, efeitos nos eventos) → `python3 audio.py && python3 mix.py voice.wav music.wav sfx.wav`.
9a. **ENQUADRAMENTO AUTOMÁTICO + checagem (pedido do dono, 27/11)**: o `main.js` mais recente (copiar do último projeto) centraliza sozinho o personagem principal de cada plano (`actor.main`, senão o 1º personagem), abre a câmera se ele não couber e mantém a cabeça abaixo do selo. Closes de propósito: marque o plano com `close: true` (só centraliza). Plano livre: `noAuto`/`noFrame`. Antes do render final rode `node render.mjs stills/qa qa` (início, meio e fim de cada plano) e corrija todo `AVISO`. O cartão de cada personagem tem folga em cima/embaixo (VPAD) e a checagem avisa "desenho encostou na borda do cartão" se alguma parte do corpo for cortada. O `main.js` também dá um "pop" de entrada nos personagens a cada corte e uma respiração leve.
9c. **Abertura rápida**: o 1º segundo e meio tem 3 cortes (close do absurdo → detalhe → plano geral), cada um de ~0,5 s.
9b. **Boca sincronizada (pedido do dono, 26/11)**: `python3 mouth.py voice.wav <TOTAL>` gera `web/mouth.json`; no `story.js` passe `talk: talkAt(f)` nas poses do Tonico quando ele está explicando (não quando a narração fala dele em 3ª pessoa). Piscadas: deixe o `blinkAt` do `base()` agir (não fixe `blink`).
10. **Legenda + MP4** (legenda de FRASE INTEIRA com a palavra falada em amarelo — pedido do dono; conferir e corrigir erros do Whisper em work/words.json antes): `python3 captions.py && FRAMES=frames_cap bash finish.sh "Titulo"`. Conferir `out/qa_sheet.jpg`.
11. **Versão YouTube** (Make grátis aceita ≤5 MB): `ffmpeg -i out/X.mp4 -c:v libx264 -preset slow -b:v 520k -maxrate 600k -bufsize 1200k -vf scale=720:1280 -c:a aac -b:a 96k -movflags +faststart videos/AAAA-MM-DD-slug-yt.mp4` (conferir < 5 MB; se passar, baixar o bitrate). Alta: `cp out/X.mp4 videos/AAAA-MM-DD-slug.mp4`.
11b. **Thumbnail + capa**: escolher o quadro com personagem em close + expressão exagerada + objeto-chave na metade de baixo (ver ESTILO.md "Capa") e rodar `python3 thumb.py frames/fNNNN.jpg "TEXTO DE 2-3 PALAVRAS" ../../videos/AAAA-MM-DD-slug-thumb.jpg` (vertical 1080x1920). `cover_ms` = NNNN/30*1000. Fazer ANTES de apagar frames/.
12. **Fila de publicação**: acrescentar em `fila.json` um item `{data, slug, titulo, descricao, legenda_instagram, video, video_yt, thumb, cover_ms, publicado:false}`. Título YouTube ≤ 70 caracteres terminando em `#shorts`. Atualizar `historias.md`.
13. `git add -A && git commit` (fim da mensagem com as linhas de atribuição) `&& git push`. Apagar `frames/`, `frames_cap/`, `stills/` antes do commit (não versionar quadros).

## Tarefa B — Publicação + métricas (11h47 e 19h BRT; métricas só na rodada das 11h47)
1. `git pull`. Pegar em `fila.json` o item mais antigo com `publicado:false`. Item com `nao_antes` (data/hora ISO) só pode sair a partir desse momento — pular e pegar o próximo até lá (o dono escolhe o dia da prévia). Item com `pausado:true` nunca sai até o dono pedir (tirar o campo).
2. Make (conector), cenário **7068350**, `scenarios_run` com `responsive:true` e data:
   `video_url` = `https://raw.githubusercontent.com/barriosmarcorogerio-rgb/juroqueeverdade-videos/main/<video>`,
   `yt_url` = idem com `<video_yt>`, `thumb_url` = idem com `<thumb>`, `cover_ms`, `title`, `description`, `caption`, `yt_privacy:"public"`, `instagram:"sim"`. **E também** `yt_snippet` = `json.dumps({"title":titulo,"description":descricao,"categoryId":"1","defaultLanguage":"pt-BR","defaultAudioLanguage":"pt-BR"})` (string JSON; sem ela o YouTube marca o idioma como pt-PT). Chamada: `curl -X POST https://us2.make.com/api/v2/scenarios/7068350/run -H 'Content-Type: application/json' -d '{"responsive":true,"data":{...}}'` (token injetado pelo ambiente). Item antigo sem `thumb`: usar `thumb_url` = a URL do vídeo yt (o passo da thumbnail falha e é ignorado).
   Se o MCP der erro de rede, ANTES de repetir confira `executions_list` (não publicar 2 vezes).
3. Marcar `publicado:true` + data/hora em `fila.json`, commit e push.
4. **Métricas**: `curl -sS -m 120 -X POST https://hook.us2.make.com/eyu8l7uumr8uiv2yyp6lrjir03vhyn6e -H 'Content-Type: application/json' -d '{}'` devolve JSON com `youtube` (últimos 15 vídeos: snippet + statistics: views, likes, comentários) e `instagram` (últimos 15 posts: likes, comentários). Registrar uma tabela em `metricas.md` e 3 linhas de conclusão: que tipo de história/gancho rendeu mais → ajustar a ordem do backlog em `historias.md`.
4b. **Capa de vídeo já publicado** (ex.: depois que o canal foi verificado por telefone): rodar o mesmo cenário com `canal:"thumb"`, `video_id`, `thumb_url`, `yt_snippet` (+ os campos obrigatórios `video_url`, `yt_url`, `title`, e `instagram:"nao"`). Erro 403 "permissions to ... set custom video thumbnails" = canal ainda não verificado em youtube.com/verify.
- **Reel falhou com 'Maximum number of repeats exceeded' (04/12)**: o MP4 de 35 MB demorou demais no Instagram. Se o vídeo alta passar de ~25 MB, gerar `videos/<slug>-ig.mp4` (~2,2 Mbps, ~18 MB) e usar como `video_url`. Se o YouTube já saiu e só o Reel falhou: repetir só a rota `canal:"insta"` (com `thumb_url` obrigatório) — nunca o cenário inteiro.
5. Se a fila estiver vazia: não publicar nada e registrar o motivo em `metricas.md`.

## Prévia (Short) de vídeo longo
Para cada vídeo longo pronto (`projetos/entrega/<slug>-ALTA.mp4`):
1. `python3 projetos/_teaser/teaser.py projetos/<slug> projetos/entrega/<slug>-ALTA.mp4 "<TÍTULO DO LONGO>" videos/prev-<slug>.mp4` → vertical 1080x1920, primeiros ~55 s (corta no fim de frase) + cartela "QUER CONTINUAR?" com a narração `_teaser/fim.wav` (55–65 s no total).
   Versão YouTube: `ffmpeg -i videos/prev-<slug>.mp4 -c:v libx264 -b:v 520k -maxrate 600k -bufsize 1200k -vf scale=720:1280 -c:a aac -b:a 96k videos/prev-<slug>-yt.mp4`; capa: `thumb.py` de um quadro do trecho.
2. Item em `fila.json` com `publicado:false` e **`requer_longo:"<título exato do longo no YouTube>"`**.
3. Na Tarefa B, item com `requer_longo`: antes de publicar, chamar o webhook de métricas, achar no `youtube` o vídeo cujo título contém `requer_longo`, e montar o link `https://youtu.be/<id>`.
   Descrição do YouTube: 1ª linha "▶ Vídeo completo: https://youtu.be/<id>". Legenda do Instagram: "Vídeo completo no YouTube (link na bio)".
   Se o longo ainda não estiver no canal: **não publicar** a prévia, publicar o próximo item da fila e tentar de novo no dia seguinte.

## Abertura "TITANS ATTACKING" (vídeos de titãs)
Para os longos de titãs (gigantes e muralha): `bash projetos/_abertura/com_abertura.sh projetos/entrega/<x>-ALTA.mp4 projetos/entrega/<x>-ALTA-abertura.mp4` → 9 s de abertura (titã correndo, agarra e devora um soldado, título com estrondo) + o vídeo. Enviar ao dono a versão `-ALTA-abertura`. Prévia e recortes continuam usando o `-ALTA` sem abertura (os tempos da timeline batem com ele).

## Recortes de Instagram de vídeo longo (divulgação)
Para cada longo pronto em `projetos/entrega/`, além da prévia: `bash projetos/_teaser/gerar_recortes.sh <projeto_longo>`.
- Usa `projetos/_teaser/recortes.json` (capítulos que se entendem sozinhos + gancho + legenda) e `recorte.py`: o capítulo inteiro em vertical, gancho em cima, selo "TRECHO" e cartela final "QUER VER O RESTO? Vídeo completo no YouTube — link na bio" (narração `fim_insta.wav`).
- Põe na fila itens `canal:"insta"` com `requer_longo`. Para um longo novo, escolher 2–3 capítulos com começo-meio-fim próprios (fato curioso, piada ou ação) e acrescentar em `recortes.json`.
- **Publicação (Tarefa B)**: além do Short do dia, publicar **1 recorte por dia** (o mais antigo com `canal:"insta"`, `publicado:false`) cujo longo já esteja no YouTube (mesma checagem de `requer_longo` da prévia). Cenário 7068350 com `canal:"insta"` → rota "Só Instagram" (não sobe no YouTube). Campos: `video_url`, `caption` = `legenda_instagram`, `cover_ms`, `instagram:"sim"` e, por serem obrigatórios, `yt_url` = `video_url` e `title` = `titulo`.
- Bio do Instagram deve ter o link do canal do YouTube (o dono configura uma vez).

## Tarefa C — Melhoria contínua (domingo)
1. `git pull`; ler `metricas.md` da semana, `historias.md`, `ESTILO.md` e os erros anotados pelas tarefas A/B.
2. Ler as métricas atuais (webhook acima). Comparar: quais ganchos, temas, épocas e durações tiveram mais views/likes por hora desde a publicação.
3. Pesquisar na web vídeos/canais do mesmo estilo (desenho "cabeça de feijão", histórias reais curiosas, shorts virais de história) e anotar 3 padrões novos que funcionam.
4. Atualizar `ESTILO.md` (seção Aprendizados) com o que funcionou/não funcionou, e o `PIPELINE.md` se algum passo deu erro na semana.
5. Repor o backlog de `historias.md` com 10 histórias novas com fatos conferidos, ordenadas pelo que as métricas indicam.
6. Corrigir no `template/` qualquer problema técnico recorrente (render lento, objetos mal reconhecíveis, falhas de voz).
7. Commit + push com um resumo da semana no topo de `metricas.md`.

## Contêiner ligado durante renders longos (aprendizado 19/11)
- O contêiner é desligado quando a sessão fica ociosa; o render para e só volta na próxima vigia (perdemos ~5 h assim em 19/11).
- Enquanto houver render longo: manter um laço em segundo plano no harness de 30 min (pedido do dono) e religá-lo assim que ele terminar, até sair o MP4.
- Os scripts madrugada* não refazem o áudio se mix_raw.wav existe e voltam direto em 4 blocos de render (RESUME=1 pula quadros prontos).

## Correções do processo (06/12)
- Render longo: usar `template/cadeia.sh` (cria `out/`, render em 4 blocos, legenda, MP4, YT < 5 MB, versão `-ig.mp4` se passar de 25 MB, thumb). Rodar com `nohup … &` e esperar com um laço em segundo plano. NUNCA editar o script enquanto ele roda (o bash lê o arquivo aos pedaços).
- Conferir a folha final ANTES de pôr na fila: legenda cobrindo texto de painel = refazer só os quadros do painel (apagar `frames/` e `frames_cap/` desses quadros e `RESUME=1`).
- Voz: se o Gemini responder 403 "free tier is not available", parar a produção, registrar em `metricas.md` e pedir decisão ao dono (cobrança/outra chave/outra voz). Não trocar de chave sozinho.
