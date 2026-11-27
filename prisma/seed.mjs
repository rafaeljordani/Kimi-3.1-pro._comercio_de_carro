import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const categories = [
  ["SUVs", "Espaço, presença e versatilidade."],
  ["Sedãs", "Conforto e elegância em cada trajeto."],
  ["Esportivos", "Performance para quem gosta de dirigir."],
  ["Picapes", "Força para o trabalho e para a estrada."],
  ["Compactos", "Praticidade inteligente para a cidade."],
  ["Elétricos", "Uma nova forma de experimentar a condução."],
];
const vehicles = [
  { brand:"Porsche", model:"Panamera", version:"Turbo", yearFab:2021, yearModel:2022, mileage:28500, transmission:"Automático", fuel:"Gasolina", color:"Preto", priceCents:78990000, category:"Sedãs", image:"porsche.jpg", featured:true, engine:"4.0 V8 biturbo", power:"550 cv", optionals:"Teto solar\nBancos em couro com memória\nHead-up display\nSistema de som Bose\nCâmera 360°" },
  { brand:"BMW", model:"M5", version:"Competition", yearFab:2021, yearModel:2021, mileage:31200, transmission:"Automático", fuel:"Gasolina", color:"Branco", priceCents:82990000, category:"Sedãs", image:"bmw.jpg", featured:true, engine:"4.4 V8 biturbo", power:"625 cv", optionals:"Pacote M Driver\nTeto solar\nBancos M multifuncionais\nHarman Kardon\nHead-up display" },
  { brand:"Mercedes-AMG", model:"GT", version:"R", yearFab:2020, yearModel:2020, mileage:18900, transmission:"Automático", fuel:"Gasolina", color:"Cinza", priceCents:119990000, category:"Esportivos", image:"mercedes.jpg", featured:true, engine:"4.0 V8 biturbo", power:"585 cv", doors:2, optionals:"Pacote aerodinâmico AMG\nEscape Performance\nBancos esportivos\nCâmera de ré\nCarPlay" },
  { brand:"Ford", model:"Mustang", version:"GT Premium", yearFab:2019, yearModel:2019, mileage:36700, transmission:"Automático", fuel:"Gasolina", color:"Cinza", priceCents:43990000, category:"Esportivos", image:"mustang.jpg", engine:"5.0 V8", power:"466 cv", doors:2, optionals:"Painel digital\nBancos em couro\nModos de condução\nSistema de som premium\nCâmera de ré" },
  { brand:"Fiat", model:"500", version:"Cult Cabrio", yearFab:2016, yearModel:2017, mileage:52400, transmission:"Manual", fuel:"Gasolina", color:"Azul", priceCents:8990000, category:"Compactos", image:"suv.jpg", engine:"1.4 8V", power:"88 cv", doors:3, optionals:"Capota conversível\nAr-condicionado\nDireção elétrica\nBluetooth\nRodas de liga leve" },
  { brand:"Chevrolet", model:"Camaro", version:"SS", yearFab:2018, yearModel:2018, mileage:42300, transmission:"Automático", fuel:"Gasolina", color:"Azul", priceCents:45990000, category:"Esportivos", image:"corvette.jpg", status:"SOLD", engine:"6.2 V8", power:"461 cv", doors:2, optionals:"Head-up display\nBancos ventilados\nModo Track\nBose\nCâmera de ré" },
  { brand:"Ford", model:"Expedition", version:"Limited Max", yearFab:2020, yearModel:2021, mileage:47800, transmission:"Automático", fuel:"Gasolina", color:"Branco", priceCents:48990000, category:"SUVs", image:"range-rover.jpg", featured:true, engine:"3.5 V6 EcoBoost", power:"380 cv", optionals:"Sete lugares\nTeto solar panorâmico\nBancos em couro\nCâmera 360°\nPiloto automático adaptativo" },
  { brand:"Tesla", model:"Roadster", version:"Founders Series", yearFab:2022, yearModel:2023, mileage:3200, transmission:"Automático", fuel:"Elétrico", color:"Branco", priceCents:169990000, category:"Elétricos", image:"tesla.jpg", engine:"Dual motor", power:"1.000 cv", doors:2, optionals:"Teto removível\nPiloto automático\nInterior em couro vegano\nCarregamento rápido\nRodas aerodinâmicas" },
  { brand:"McLaren", model:"720S", version:"Performance", yearFab:2019, yearModel:2020, mileage:15600, transmission:"Automático", fuel:"Gasolina", color:"Prata", priceCents:279990000, category:"Esportivos", image:"mazda.jpg", featured:true, engine:"4.0 V8 biturbo", power:"720 cv", doors:2, optionals:"Portas diédricas\nInterior em Alcântara\nSuspensão adaptativa\nTelemetria\nCâmera de ré" },
  { brand:"Ford", model:"F-150", version:"XLT SuperCrew", yearFab:2020, yearModel:2020, mileage:59200, transmission:"Automático", fuel:"Gasolina", color:"Azul", priceCents:39990000, category:"Picapes", image:"jeep.jpg", engine:"3.5 V6 EcoBoost", power:"380 cv", optionals:"Cabine dupla\nTração 4x4\nCâmera de ré\nSYNC 3\nEstribos laterais" },
];

async function main() {
  const categoryMap = new Map();
  for (const [name, description] of categories) {
    const slug = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const category = await prisma.category.upsert({ where:{ slug }, update:{ name, description }, create:{ name, slug, description } });
    categoryMap.set(name, category.id);
  }

  if (await prisma.vehicle.count() === 0) {
    for (const [index, item] of vehicles.entries()) {
      const { category, image, ...data } = item;
      const slug = `${item.brand}-${item.model}-${item.version}`.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      await prisma.vehicle.create({ data: {
        ...data,
        slug,
        location:"São Paulo/SP",
        description:`Exemplar selecionado para compor o catálogo fictício da Vértice Motors. ${item.brand} ${item.model} ${item.version}, com procedência e conjunto de opcionais apresentados apenas para demonstrar a experiência da plataforma. Consulte disponibilidade e condições comerciais.`,
        categoryId:categoryMap.get(category),
        views: 184 - index * 13,
        createdAt:new Date(Date.now() - index * 86400000),
        images:{ create:{ url:`/images/vehicles/${image}`, alt:`${item.brand} ${item.model} — imagem de demonstração`, isPrimary:true } },
      } });
    }
  }

  await prisma.companySetting.upsert({ where:{ id:1 }, update:{}, create:{
    id:1, companyName:"Vértice Motors — Demonstração", whatsapp:process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "", email:"contato@exemplo.com", phone:"(11) 99999-0000", address:"Av. das Nações, 1000", city:"São Paulo/SP", about:"Concessionária fictícia criada exclusivamente para demonstrar esta plataforma.",
  } });

  const email = (process.env.ADMIN_EMAIL || "admin@vertice.demo").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "Demo@123";
  await prisma.user.upsert({ where:{ email }, update:{}, create:{
    name:process.env.ADMIN_NAME || "Administrador Demo", email, passwordHash:await bcrypt.hash(password, 12), role:"ADMIN",
  } });
  console.log("Seed concluído: dados fictícios e administrador configurados.");
}

main().catch((error) => { console.error(error); process.exit(1); }).finally(() => prisma.$disconnect());
