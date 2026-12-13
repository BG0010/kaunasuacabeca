/*
 * CONFIGURAÇÃO DO SITE: é o único arquivo que precisa ser editado no dia a dia.
 * Campo vazio ("") = o site mostra um aviso ou esconde aquela parte até ser preenchido.
 */
window.KAU = {
  // Cal.com: usuário da Kau (o que vem depois de cal.com/ no link da agenda dela)
  calUsuario: "",

  // WhatsApp com DDI + DDD + número, só dígitos. Ex.: "5511912345678"
  whatsapp: "",

  instagram: "kau_nasuacabeca",

  // Endereço e região de atendimento (aparece no rodapé)
  endereco: "",

  // Estilos de trança.
  // calEvento = o "slug" do tipo de evento no Cal.com (cal.com/usuario/<slug>)
  // duracao em horas; preco em reais (número), ou null para "consulte"
  estilos: [
    {
      id: "box-braids",
      nome: "Box Braids",
      icone: "assets/icones/box-braids.svg",
      descricao: "Tranças soltas, com divisões quadradas e no comprimento que você quiser.",
      duracao: "5 a 6h",
      preco: null,
      calEvento: "box-braids",
    },
    {
      id: "nago",
      nome: "Nagô",
      icone: "assets/icones/nago.svg",
      descricao: "Tranças rentes ao couro cabeludo, retas ou com desenho.",
      duracao: "2 a 4h",
      preco: null,
      calEvento: "nago",
    },
    {
      id: "trancas-tiara",
      nome: "Tranças Tiara",
      icone: "assets/icones/trancas-tiara.svg",
      descricao: "Trança em arco contornando a cabeça, como uma coroa.",
      duracao: "2 a 3h",
      preco: null,
      calEvento: "trancas-tiara",
    },
    {
      id: "crochet-braids",
      nome: "Crochet Braids",
      icone: "assets/icones/crochet-braids.svg",
      descricao: "Cachos e volume aplicados com agulha, sem puxar o fio.",
      duracao: "3 a 4h",
      preco: null,
      calEvento: "crochet-braids",
    },
  ],

  // Galeria: só use fotos com autorização da cliente.
  // Ex.: { src: "assets/galeria/box-01.jpg", alt: "Box braids longas com risca no meio", estilo: "Box Braids" }
  galeria: [],
};
