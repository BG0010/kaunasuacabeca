# Kau na sua cabeça

Site da [@kaunasuacabeca](https://www.instagram.com/kaunasuacabeca/), com tranças, estilos, preços e agendamento online.

Site estático e responsivo (HTML, CSS e JS puros, sem build), feito para o GitHub Pages.

## Estrutura

```
index.html              página única: início, estilos, galeria, antes de vir, agendamento, dúvidas
css/estilo.css          estilos (mobile first)
js/config.js            ← EDITAR AQUI: Cal.com, WhatsApp, preços, durações, galeria
js/site.js              comportamento (menu, etapas do agendamento, embed do Cal.com)
assets/icones/          ícones dos estilos e ilustração do topo (SVG)
ferramentas/            gerar_icones.py, que gera os SVGs de novo
```

## Agendamento (Cal.com)

1. Conta no Cal.com: https://cal.com/kaunasuacabeca, com a disponibilidade definida.
2. Cria um tipo de evento por estilo, com a duração de cada um, usando estes slugs:
   `box-braids`, `nago`, `trancas-tiara`, `crochet-braids`.
3. O usuário fica em `calUsuario`, no arquivo `js/config.js`.

Enquanto `calUsuario` estiver vazio, o site mostra um aviso e o botão do WhatsApp no lugar da agenda.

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
