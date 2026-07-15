export type Question = {
  text: string;
  options: string[];
  correctIndex: number;
  photo: string;
};

export const QUESTIONS: Question[] = [
  {
    text: "Como contratar a cláusula de cancelamento “Any Reason” em seguros internacionais?",
    options: [
      "Contratando o seguro internacional em até 1 semana após a venda do pacote",
      "Contratando e pagando o seguro internacional junto com o pacote",
      "Contratando o seguro internacional a qualquer momento após a venda do pacote",
    ],
    correctIndex: 1,
    photo: "/assist-card/italia-1.jpg",
  },
  {
    text: "Quais dos planos abaixo dão acesso às Salas VIP?",
    options: [
      "Planos Internacionais com coberturas de até USD 150K",
      "Planos Internacionais com coberturas de USD 250K e 1MM",
      "Plano Internacional com cobertura de USD 500K",
    ],
    correctIndex: 1,
    photo: "/assist-card/ny-1.jpg",
  },
  {
    text: "O que consigo resolver no APP da Assist Card?",
    options: [
      "Acionar atendimento médico ou solicitar a visita de um médico ao seu hotel",
      "Solicitar reembolsos",
      "Todas as acima",
    ],
    correctIndex: 2,
    photo: "/assist-card/japao-1.jpg",
  },
  {
    text: "O que a telemedicina Assist Card oferece?",
    options: [
      "Atendimento em Português",
      "Atendimento 24h, 7 dias por semana",
      "Todas as acima",
    ],
    correctIndex: 2,
    photo: "/assist-card/marrocos-1.jpg",
  },
  {
    text: "Qual faixa etária não é coberta pelos planos Assist Card?",
    options: [
      "Crianças e recém-nascidos",
      "Adultos até 85 anos",
      "Idosos com mais de 100 anos",
    ],
    correctIndex: 2,
    photo: "/assist-card/portugal-1.jpg",
  },
];

export const HOME_PHOTOS = [
  "/assist-card/italia-1.jpg",
  "/assist-card/japao-2.jpg",
  "/assist-card/ny-2.jpg",
  "/assist-card/marrocos-2.jpg",
  "/assist-card/peru.jpg",
  "/assist-card/portugal-2.jpg",
  "/assist-card/turquia-1.jpg",
];
