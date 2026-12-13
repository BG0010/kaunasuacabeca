# Kau na sua cabeça

Site da [@kaunasuacabeca](https://www.instagram.com/kaunasuacabeca/), com tranças, estilos, preços e agendamento online.

Site estático e responsivo (HTML, CSS e JS puros, sem build), feito para o GitHub Pages.

## Estrutura

```
index.html              página única: início, estilos, resultados, antes de vir, agendamento, dúvidas
css/estilo.css          estilos (mobile first)
admin.html              área de Kau: login e edição da agenda
js/config.js            ← EDITAR AQUI: Firebase, WhatsApp, preços, durações, fotos
js/site.js              comportamento do site (menu, carrossel, agendamento)
js/admin.js             comportamento do admin
js/dados.js             leitura e gravação da agenda (Firebase ou demonstração)
js/calendario.js        calendário mensal (site e admin)
firestore.rules         regras de segurança do banco
assets/icones/          ícones dos estilos e ilustração do topo (SVG)
ferramentas/            gerar_icones.py, que gera os SVGs de novo
```

## Agenda (dias e horários de Kau)

- **Clientes** veem no site um calendário com os dias e horários livres, escolhem um e enviam o pedido pelo WhatsApp com tudo preenchido.
- **Kau** entra em https://bg0010.github.io/kaunasuacabeca/admin.html com usuário e senha, toca nos dias e coloca os horários disponíveis. Quando confirma uma cliente, marca o horário como **Reservado** e ele some para as outras.
- O banco guarda **só** dias e horários. Nenhum dado de cliente fica salvo.

Para testar sem configurar nada, use o modo demonstração no computador (`localhost`): `index.html?demo` e `admin.html?demo`
(login `admin@demo.com` / `demo123`). Os dados ficam só no navegador, e no site publicado o modo demonstração não existe.

### Configurar a agenda (Firebase, grátis, uma vez só)

1. Acesse https://console.firebase.google.com, faça login com a conta Google de Kau e clique em **Criar projeto** (ex.: `kaunasuacabeca`). O Google Analytics pode ficar desligado.
2. **Authentication** › Começar › **E-mail/senha** › Ativar. Em **Usuários** › Adicionar usuário, crie o login de Kau e copie o **UID** que aparece.
   - O admin entra com **usuário** (não precisa ser e-mail). Como o Firebase só aceita e-mail, o usuário vira um e-mail interno: os bytes do usuário em hexadecimal + `@bg0010.github.io`. Para descobrir qual e-mail cadastrar:
     `node -e "const u=process.argv[1];console.log(Buffer.from(u,'utf8').toString('hex')+'@bg0010.github.io')" "SEU_USUARIO"`
   - A senha é digitada só no painel do Firebase. **Nunca coloque usuário ou senha em arquivos do projeto**, porque o repositório é público.
   - Se digitar um e-mail de verdade no login, ele é usado como está (e aí "Esqueci minha senha" funciona por e-mail).
3. **Firestore Database** › Criar banco de dados › modo de **produção** › região `southamerica-east1` (São Paulo).
4. Em Firestore › **Regras**, cole o conteúdo de `firestore.rules`, troque `COLE_AQUI_O_UID_DO_ADMIN` (na função `ehAdmin`) pelo UID do passo 2 e clique em **Publicar**.
5. Em ⚙️ Configurações do projeto › Seus apps › ícone **Web** (`</>`), registre o app e copie o objeto `firebaseConfig`.
6. Cole os valores no bloco `firebase` de `js/config.js` (apiKey, authDomain, projectId, appId).
7. Quando o site estiver no ar, em Authentication › Configurações › **Domínios autorizados**, adicione `bg0010.github.io`.

> A `apiKey` do Firebase não é secreta: ela só identifica o projeto. Quem protege a agenda são as regras do passo 4, que só deixam a conta de Kau editar.

### Segurança (fazer junto com a configuração)

**No painel do Firebase** (não dá para fazer pelo código):

1. Em Authentication › Configurações › **Ações do usuário**, desmarque **"Ativar criação (inscrição)"**. Assim ninguém cria conta pela API, só você no painel.
2. Em Authentication › Configurações › **Política de senha**, exija no mínimo 12 caracteres. Use uma senha forte e única para Kau, que não seja usada em outro lugar.
3. Em Authentication › Configurações, confira se a **proteção contra enumeração de e-mail** está ativada.
4. Em Authentication › Configurações › **Domínios autorizados**, deixe só `localhost` e `bg0010.github.io`. Remova os outros que não usar.
5. No Google Cloud Console › APIs e serviços › **Credenciais**, abra a chave de API do projeto:
   - Em Restrições de aplicativo, escolha **Referenciadores HTTP** e adicione `https://bg0010.github.io/*` e `http://localhost:*/*`.
   - Em Restrições de API, permita só **Identity Toolkit API**, **Token Service API** e **Cloud Firestore API**.
6. Em ⚙️ › Uso e faturamento, mantenha o plano **Spark (grátis)**. Sem cartão cadastrado, não existe risco de cobrança.

**Na conta do GitHub:** ative a **verificação em duas etapas** (Settings › Password and authentication). Quem entra nessa conta consegue mudar o site.

**O que o código já faz:**
- **Regras do banco:** só a conta de Kau grava, e cada horário é validado (formato `HH:MM`, máximo de 12 por dia, sem campos extras). O teste de ataques está em `ferramentas/testes-seguranca` (19/19).
- **Nenhum dado de cliente é salvo:** nome e observações vão só no texto do WhatsApp.
- **Validação dupla:** o que vem do banco é validado de novo antes de aparecer na tela, e o que vem da configuração é escapado antes de virar HTML.
- **Política de Segurança de Conteúdo (CSP):** a página só carrega código do próprio site e do Firebase, então scripts injetados não rodam.
- **Proteção contra clickjacking:** o admin fica invisível se outro site tentar abri-lo dentro de uma moldura (iframe).
- **Login do admin:** a sessão acaba ao fechar o navegador, a não ser que Kau marque "Manter conectado". A página não aparece no Google (`noindex`).
- **Fotos:** publicadas sem metadados (EXIF/GPS). As originais (`Clientes/`, `IMG/`) e a identidade visual (`Visual/`) ficam fora do repositório.

## Testar no computador

```
python -m http.server 8000
```
Depois abra http://localhost:8000.

## Identidade

| Cor | Hex | Uso no site |
|---|---|---|
| Laranja Kau | `#FF7C00` | ações (botões) |
| Pêssego | `#FDBC7C` | formas e áreas de respiro |
| Marrom Café | `#441400` | texto |
| Ferrugem | `#A34700` | links |
| Cacau | `#6C472C` | ilustrações |
| Creme | `#FFF4E8` | fundo |

As fontes são Anton (títulos) e League Spartan (textos). A identidade completa (PDFs) fica só na máquina local.
