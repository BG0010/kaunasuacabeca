/*
 * CONFIGURAÇÃO DO SITE: é o único arquivo que precisa ser editado no dia a dia.
 * Campo vazio ("") = o site mostra um aviso ou esconde aquela parte até ser preenchido.
 */
window.KAU = {
  // Firebase: guarda a agenda e o login do admin (veja o README, "Configurar a agenda").
  // Cole aqui o objeto firebaseConfig do console do Firebase. Vazio = agenda desligada (site mostra o WhatsApp).
  firebase: {
    apiKey: "",
    authDomain: "",
    projectId: "",
    appId: "",
  },

  agenda: {
    diasAFrente: 90, // até quantos dias à frente a cliente pode ver
  },

  // WhatsApp com DDI + DDD + número, só dígitos. Ex.: "5511912345678"
  whatsapp: "5511925238567",

  instagram: "kaunasuacabeca",

  // Endereço e região de atendimento (aparece no rodapé)
  endereco: "",

  // Estilos de trança.
  // duracao em horas (texto)
  // preco em reais: { min, max } = faixa · { min } = valor fixo · { min, aPartir: true } = "a partir de"
  estilos: [
    {
      id: "box-braids",
      nome: "Box Braids",
      icone: "assets/icones/box-braids.svg",
      descricao: "Tranças soltas, com divisões quadradas e no comprimento que você quiser.",
      duracao: "6 a 8h",
      preco: { min: 260, max: 300 },
    },
    {
      id: "nago",
      nome: "Nagô",
      icone: "assets/icones/nago.svg",
      descricao: "Tranças rentes ao couro cabeludo, retas ou com desenho.",
      duracao: "4 a 6h",
      preco: { min: 170, max: 210 },
    },
    {
      id: "trancas-tiara",
      nome: "Tranças Tiara",
      icone: "assets/icones/trancas-tiara.svg",
      descricao: "Trança em arco contornando a cabeça, como uma coroa.",
      duracao: "1 a 2h",
      preco: { min: 100 },
    },
    {
      id: "crochet-braids",
      nome: "Crochet Braids",
      icone: "assets/icones/crochet-braids.svg",
      descricao: "Cachos e volume aplicados com agulha, sem puxar o fio.",
      duracao: "4 a 6h",
      preco: { min: 220, aPartir: true },
    },
  ],

  // Texto sobre orçamento (aparece em Estilos e preços e no agendamento)
  avisoOrcamento:
    "Orçamento calculado com base no material e na mão de obra. Caso já tenha o material para a trança " +
    "(jumbo ou outros cabelos), escolha o modelo e alinhe comigo pelo WhatsApp a precificação apenas da mão de obra.",

  // Resultados dos clientes (carrossel): só use fotos com autorização.
  // Para adicionar: salve a foto em assets/resultados/ (900x1200, sem EXIF; veja ferramentas/otimizar_fotos.py)
  // e acrescente uma linha. A ordem aqui é a ordem do carrossel.
  galeria: [
    { src: "assets/resultados/resultado-01.jpg", estilo: "Box Braids", alt: "Box braids longas com risca no meio" },
    { src: "assets/resultados/resultado-02.jpg", estilo: "Nagô", alt: "Nagô lateral com as pontas soltas" },
    { src: "assets/resultados/resultado-03.jpg", estilo: "Box Braids", alt: "Box braids com pontas cacheadas em azul" },
    { src: "assets/resultados/resultado-04.jpg", estilo: "Tranças Tiara", alt: "Tranças tiara vistas de cima, contornando a cabeça" },
    { src: "assets/resultados/resultado-05.jpg", estilo: "Crochet Braids", alt: "Crochet com cachos em espiral até os ombros" },
    { src: "assets/resultados/resultado-06.jpg", estilo: "Nagô", alt: "Nagô masculino em diagonal, visto de cima" },
    { src: "assets/resultados/resultado-07.jpg", estilo: "Box Braids", alt: "Box braids loiras com pontas cacheadas" },
    { src: "assets/resultados/resultado-08.jpg", estilo: "Nagô", alt: "Nagô com miçangas nas pontas" },
    { src: "assets/resultados/resultado-09.jpg", estilo: "Crochet Braids", alt: "Locs longas e onduladas" },
    { src: "assets/resultados/resultado-10.jpg", estilo: "Box Braids", alt: "Box braids acobreadas com pontas cacheadas" },
    { src: "assets/resultados/resultado-11.jpg", estilo: "Box Braids", alt: "Box braids masculinas presas no alto" },
  ],
};
