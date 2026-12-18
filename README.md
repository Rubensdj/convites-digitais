# Convites Digitais Premium 💌

Página de convites digitais de casamento **personalizados e editáveis**, com painel adm e acabamento premium. Site estático, sem build: é só abrir o `index.html` ou publicar em qualquer hospedagem estática (GitHub Pages, Netlify, Vercel etc.).

Casal padrão: **Zaya Souza & Rubens** — data e local ficam como "a definir" até serem preenchidos no painel adm.

## Modelos

1. **Envelope Azul Royal** — envelope em tela cheia com relevo floral azul sobre azul, abas em X e selo de cera com o monograma do casal, que abre ao toque.
2. **Modelo Livro** — capa elegante com foto de casamento ao ar livre, iniciais e nomes em caligrafia, páginas que viram, manual do convidado e dress code.
3. **Luxo com Laço** — fundo branco, laço de cetim enorme, iniciais douradas, dress code e confirmação de presença.
4. **Igreja em Relevo** — fachada de igreja branca esculpida com flores, nome de cada convidado no topo, sino que abre as portas, contagem regressiva, dress code, confirmação de presença e QR Code do local.
5. **Elegante Tela Cheia** — foto ocupando a tela, nomes em caligrafia, data e contagem regressiva, sem exagero.
6. **Jardim Encantado — Portões Dourados** — portões dourados de ferro forjado entre rosas e lanternas num jardim esmeralda; toque no medalhão com as iniciais e os portões se abrem com luz dourada e borboletas.
7. **Veludo Carmesim — Cortinas do Salão** — cortinas de veludo bordô com moldura barroca dourada, lustre de cristal e pétalas de rosa; toque no medalhão com as iniciais e as cortinas se abrem com luz dourada, como a estreia de um espetáculo.
8. **Estojo Esmeralda — Anel de Luz** — estojo de veludo esmeralda com fecho dourado, rosas brancas e luz de vela sobre mármore negro; toque no fecho com as iniciais, o anel de luz aparece e a câmera entra no estojo.
9. **Polaroid Dourada — Foto que se Revela** — câmera instantânea vintage creme e dourada sobre mármore negro, rosas, alianças e pérolas à luz de vela; toque no obturador com as iniciais, o flash dispara e a foto sai da câmera se revelando.
10. **Caixa de Música — Valsa dos Noivos** — caixa de música antiga de madeira escura com filigranas douradas e manivela de latão, rosas, alianças e pérolas à luz de vela; toque na manivela com as iniciais para dar corda, a tampa se levanta com luz dourada, notas sobem e os noivos giram dançando valsa.

## Recursos

- Galeria com os 10 modelos e prévia completa em tela cheia, como nos reels de referência
- Abertura fiel a cada modelo: toque no selo (envelope abre em duas metades), puxe o canto da página (livro), toque no laço (luxo), toque no sino (igreja abre as portas com luz), foto tela cheia, toque no medalhão (portões dourados do jardim se abrem) toque nas cortinas de veludo carmesim (abrem como um espetáculo) e toque no fecho do estojo esmeralda (anel de luz e câmera entrando no estojo) toque no obturador da câmera instantânea (flash e foto que se revela) e toque na manivela da caixa de música (dá corda, a tampa se levanta e os noivos giram dançando valsa)
- Música ambiente gerada no navegador ao abrir, com botão para pausar
- Efeitos: pétalas, brilhos dourados, corações, estrelas, confete, borboletas, neve dourada, fogos de artifício, bolhas, luzes bokeh e raios de luz — com segundo efeito combinável e intensidade (leve, normal, intenso)
- **Painel adm editável**: modelo, nomes, data, horário, local, cidade, mensagem, nome do convidado, efeitos e intensidade, dress code e manual do convidado
- **Enviar o convite**: botão de WhatsApp, compartilhamento nativo do celular e copiar link, com mensagem pronta (nomes, data, local e código de entrada). O link leva o convite embutido, então abre personalizado no aparelho do convidado
- **Baixar em PDF**: PDF de 2 páginas (capa + detalhes com código de entrada e QR Code) gerado no navegador, sem servidor
- **Códigos de entrada**: cada convite tem um código único (editável/regenerável no painel) e cada convidado cadastrado ganha o seu, exibido no convite com QR Code escaneável
- **Portaria**: tela de conferência para digitar ou escanear o QR Code do convidado, validar, marcar a entrada e ver o registro de entradas (salvo no navegador)
- Adicionar, duplicar e excluir convites
- Contagem regressiva ao vivo, QR Code do local e confirmação de presença (RSVP)
- Tudo salvo no navegador (`localStorage`) — sem servidor e sem banco de dados

## Arquivos

| Arquivo | Descrição |
| --- | --- |
| `index.html` | Estrutura da página, galeria, visualizador e painel adm |
| `styles.css` | Visual premium (preto & ouro), cenas dos modelos e efeitos |
| `app.js` | Modelos, estado, painel adm, RSVP, contagem e efeitos |
| `assets.js` | Capas fotorrealistas dos 10 modelos embutidas (WebP em base64) |

## Como usar

1. Abra `index.html` no navegador (ou publique a pasta).
2. Toque em um modelo da galeria para ver a prévia, ou em **Painel adm** para editar.
3. Preencha data, local e os textos — as alterações salvam automaticamente neste navegador.
4. No painel adm, cadastre os convidados para gerar um código de entrada para cada um e envie pelo WhatsApp.
5. No dia, abra **Portaria** no aparelho da entrada para conferir os códigos.

> Observação: como é um site estático, os convites editados, as confirmações e as entradas da portaria ficam salvos apenas no navegador de quem editou/conferiu. O link enviado ao convidado leva os dados do convite embutidos, mas a conferência de códigos na portaria precisa ser feita no mesmo aparelho/navegador onde os convidados foram cadastrados.
