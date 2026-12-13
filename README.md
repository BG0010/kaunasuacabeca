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
- **Kau** entra em `admin.html` com e-mail e senha, toca nos dias e coloca os horários disponíveis. Quando confirma uma cliente, marca o horário como **Reservado** e ele some para as outras.
- O banco guarda **só** dias e horários. Nenhum dado de cliente fica salvo.

Para testar sem configurar nada, use o modo demonstração: `index.html?demo` e `admin.html?demo`
(login `admin@demo.com` / `demo123`). Os dados de demonstração ficam só no navegador.

### Configurar a agenda (Firebase, grátis, uma vez só)

1. Acesse https://console.firebase.google.com, faça login com a conta Google de Kau e clique em **Criar projeto** (ex.: `kaunasuacabeca`). O Google Analytics pode ficar desligado.
2. **Authentication** › Começar › **E-mail/senha** › Ativar. Em **Usuários** › Adicionar usuário, crie o login de Kau (e-mail e senha) e copie o **UID** que aparece.
3. **Firestore Database** › Criar banco de dados › modo de **produção** › região `southamerica-east1` (São Paulo).
4. Em Firestore › **Regras**, cole o conteúdo de `firestore.rules`, troque `COLE_AQUI_O_UID_DO_ADMIN` pelo UID do passo 2 e clique em **Publicar**.
5. Em ⚙️ Configurações do projeto › Seus apps › ícone **Web** (`</>`), registre o app e copie o objeto `firebaseConfig`.
6. Cole os valores no bloco `firebase` de `js/config.js` (apiKey, authDomain, projectId, appId).
7. Quando o site estiver no ar, em Authentication › Configurações › **Domínios autorizados**, adicione `bg0010.github.io`.

> A `apiKey` do Firebase não é secreta: ela só identifica o projeto. Quem protege a agenda são as regras do passo 4, que só deixam a conta de Kau editar.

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
