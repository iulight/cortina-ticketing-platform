/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const connectionString =
  process.env.DATABASE_URL ??
  'postgresql://postgres:password@localhost:5432/directticketing';

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const rowLabels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

type DemoHallConfig = {
  name: string;
  address: string;
  rows: number;
  seatsPerRow: number;
  vipRows: number;
};

type DemoEventConfig = {
  hallId: string;
  title: string;
  description: string;
  posterUrl: string;
  daysFromNow: number;
  hour: number;
  minute: number;
  vipPrice: number;
  parterPrice: number;
};

type DemoBookingConfig = {
  eventTitle: string;
  rowLabel: string;
  seatNumber: number;
  status: 'paid' | 'pending';
  daysAgo: number;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
};

async function deleteTheaterDemoData(theaterId: string) {
  await prisma.hallRequestMessage.deleteMany({
    where: { request: { theaterId } },
  });
  await prisma.hallRequest.deleteMany({ where: { theaterId } });
  await prisma.ticket.deleteMany({
    where: { booking: { event: { theaterId } } },
  });
  await prisma.booking.deleteMany({ where: { event: { theaterId } } });
  await prisma.priceCategory.deleteMany({
    where: { event: { theaterId } },
  });
  await prisma.event.deleteMany({ where: { theaterId } });
  await prisma.seat.deleteMany({ where: { hall: { theaterId } } });
  await prisma.hall.deleteMany({ where: { theaterId } });
  await prisma.emailCampaign.deleteMany({ where: { theaterId } });
}

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    throw new Error(
      'Seteaza SEED_ADMIN_EMAIL si SEED_ADMIN_PASSWORD inainte de rularea seed-ului.',
    );
  }

  const theater = await prisma.theater.upsert({
    where: { slug: 'teatrul-national-chisinau' },
    update: {
      name: 'Teatrul National Chisinau',
      email: 'contact@teatru.md',
      websiteUrl: 'https://teatru.md',
    },
    create: {
      name: 'Teatrul National Chisinau',
      slug: 'teatrul-national-chisinau',
      email: 'contact@teatru.md',
      websiteUrl: 'https://teatru.md',
    },
  });

  const oldDemoTheaters = await prisma.theater.findMany({
    where: {
      id: { not: theater.id },
      OR: [{ name: 'Test Theater' }, { slug: 'test-theater' }],
    },
    select: { id: true },
  });

  for (const oldTheater of oldDemoTheaters) {
    await deleteTheaterDemoData(oldTheater.id);
    await prisma.admin.deleteMany({ where: { theaterId: oldTheater.id } });
    await prisma.theater.delete({ where: { id: oldTheater.id } });
  }

  const hashedPassword = await bcrypt.hash(adminPassword, 10);
  await prisma.admin.upsert({
    where: { email: adminEmail },
    update: {
      password: hashedPassword,
      theaterId: theater.id,
    },
    create: {
      email: adminEmail,
      password: hashedPassword,
      theaterId: theater.id,
    },
  });

  await deleteTheaterDemoData(theater.id);

  const createDemoHall = async (config: DemoHallConfig) => {
    const seatsData = Array.from({ length: config.rows }, (_, row) =>
      Array.from({ length: config.seatsPerRow }, (_, seat) => ({
        row,
        seat,
        zone: row < config.vipRows ? 'VIP' : 'Parter',
      })),
    ).flat();

    const hall = await prisma.hall.create({
      data: {
        theaterId: theater.id,
        name: config.name,
        address: config.address,
        rows: config.rows,
        seatsPerRow: config.seatsPerRow,
        canvasData: { seatsData },
      },
    });

    await prisma.seat.createMany({
      data: seatsData.map((seat) => {
        const rowLabel = rowLabels[seat.row];
        const seatNumber = seat.seat + 1;

        return {
          hallId: hall.id,
          rowLabel,
          seatNumber,
          zone: seat.zone,
          previewUrl: `/seats/${rowLabel}${seatNumber}.jpg`,
        };
      }),
    });

    return hall;
  };

  const mainHall = await createDemoHall({
    name: 'Sala Mare',
    address: 'bd. Stefan cel Mare si Sfant 79, Chisinau',
    rows: 4,
    seatsPerRow: 14,
    vipRows: 2,
  });

  const studioHall = await createDemoHall({
    name: 'Sala Studio',
    address: 'str. Mihai Eminescu 55, Chisinau',
    rows: 4,
    seatsPerRow: 14,
    vipRows: 1,
  });

  const eventDate = (daysFromNow: number, hour: number, minute = 0) => {
    const date = new Date();
    date.setDate(date.getDate() + daysFromNow);
    date.setHours(hour, minute, 0, 0);
    return date;
  };

  const events: DemoEventConfig[] = [
    {
      hallId: mainHall.id,
      title: 'Hamlet',
      description:
        'Printul Danemarcei, sfasiat intre indoiala si razbunare, infrunta tradarea, moartea si nebunia intr-o drama eterna despre putere si constiinta.',
      posterUrl: '/events/hamlet.jpg',
      daysFromNow: 5,
      hour: 18,
      minute: 30,
      vipPrice: 320,
      parterPrice: 190,
    },
    {
      hallId: mainHall.id,
      title: 'Faust',
      description:
        'Un savant care a epuizat limitele cunoasterii face un pact cu diavolul si descopera ca pretul intelepciunii poate fi sufletul insusi.',
      posterUrl: '/events/faust.jpg',
      daysFromNow: 9,
      hour: 19,
      minute: 0,
      vipPrice: 260,
      parterPrice: 160,
    },
    {
      hallId: studioHall.id,
      title: 'Așteptându-l pe Godot',
      description:
        'Doi oameni. O scena goala. O asteptare fara sfarsit. O capodopera a absurdului care pune intrebari despre sens, timp si conditia umana.',
      posterUrl: '/events/gogot.jpg',
      daysFromNow: 13,
      hour: 20,
      minute: 0,
      vipPrice: 220,
      parterPrice: 140,
    },
    {
      hallId: studioHall.id,
      title: 'Romeo și Julieta',
      description:
        'Cea mai celebra poveste de dragoste din toate timpurile: doi tineri uniti de iubire, despartiti de ura, intr-un final care a cutremurat lumea de secole.',
      posterUrl: '/events/romjuli.jpg',
      daysFromNow: 18,
      hour: 17,
      minute: 30,
      vipPrice: 180,
      parterPrice: 100,
    },
  ];

  const createdEvents = [] as Array<{
    id: string;
    hallId: string;
    title: string;
    eventDate: Date;
  }>;

  for (const event of events) {
    const createdEvent = await prisma.event.create({
      data: {
        theaterId: theater.id,
        hallId: event.hallId,
        title: event.title,
        description: event.description,
        posterUrl: event.posterUrl,
        eventDate: eventDate(event.daysFromNow, event.hour, event.minute),
        status: 'live',
        prices: {
          create: [
            { zone: 'VIP', price: event.vipPrice, currency: 'MDL' },
            { zone: 'Parter', price: event.parterPrice, currency: 'MDL' },
          ],
        },
      },
    });

    createdEvents.push(createdEvent);
  }

  const demoBookings: DemoBookingConfig[] = [
    { eventTitle: 'Hamlet', rowLabel: 'A', seatNumber: 3, status: 'paid', daysAgo: 1, buyerName: 'Andrei Popescu', buyerEmail: 'andrei.popescu@example.com', buyerPhone: '+373 681 24 390' },
    { eventTitle: 'Hamlet', rowLabel: 'A', seatNumber: 4, status: 'paid', daysAgo: 2, buyerName: 'Maria Ursu', buyerEmail: 'maria.ursu@example.md', buyerPhone: '+373 690 11 482' },
    { eventTitle: 'Hamlet', rowLabel: 'B', seatNumber: 8, status: 'paid', daysAgo: 3, buyerName: 'Cristina Rusu', buyerEmail: 'cristina.rusu@example.com', buyerPhone: '+373 602 45 781' },
    { eventTitle: 'Hamlet', rowLabel: 'C', seatNumber: 6, status: 'pending', daysAgo: 0, buyerName: 'Victor Lungu', buyerEmail: 'victor.lungu@example.md', buyerPhone: '+373 679 80 214' },
    { eventTitle: 'Faust', rowLabel: 'A', seatNumber: 6, status: 'pending', daysAgo: 1, buyerName: 'Elena Ceban', buyerEmail: 'elena.ceban@example.com', buyerPhone: '+373 605 33 902' },
    { eventTitle: 'Faust', rowLabel: 'B', seatNumber: 2, status: 'paid', daysAgo: 2, buyerName: 'Dumitru Munteanu', buyerEmail: 'dumitru.munteanu@example.md', buyerPhone: '+373 693 71 056' },
    { eventTitle: 'Faust', rowLabel: 'C', seatNumber: 9, status: 'paid', daysAgo: 4, buyerName: 'Irina Moraru', buyerEmail: 'irina.moraru@example.com', buyerPhone: '+373 676 42 118' },
    { eventTitle: 'Faust', rowLabel: 'D', seatNumber: 12, status: 'paid', daysAgo: 5, buyerName: 'Sergiu Plamadeala', buyerEmail: 'sergiu.plamadeala@example.md', buyerPhone: '+373 699 07 431' },
    { eventTitle: 'Hamlet', rowLabel: 'D', seatNumber: 2, status: 'paid', daysAgo: 6, buyerName: 'Natalia Cojocaru', buyerEmail: 'natalia.cojocaru@example.com', buyerPhone: '+373 601 90 553' },
    { eventTitle: 'Hamlet', rowLabel: 'B', seatNumber: 11, status: 'paid', daysAgo: 7, buyerName: 'Alexandru Rotaru', buyerEmail: 'alexandru.rotaru@example.md', buyerPhone: '+373 687 13 924' },
    { eventTitle: 'Faust', rowLabel: 'A', seatNumber: 13, status: 'paid', daysAgo: 8, buyerName: 'Olesea Ciobanu', buyerEmail: 'olesea.ciobanu@example.com', buyerPhone: '+373 604 66 287' },
    { eventTitle: 'Faust', rowLabel: 'C', seatNumber: 5, status: 'pending', daysAgo: 0, buyerName: 'Mihai Arama', buyerEmail: 'mihai.arama@example.md', buyerPhone: '+373 692 54 709' },
    { eventTitle: 'Hamlet', rowLabel: 'C', seatNumber: 12, status: 'paid', daysAgo: 9, buyerName: 'Ana Balan', buyerEmail: 'ana.balan@example.com', buyerPhone: '+373 608 37 110' },
    { eventTitle: 'Hamlet', rowLabel: 'D', seatNumber: 11, status: 'paid', daysAgo: 10, buyerName: 'Vlad Costin', buyerEmail: 'vlad.costin@example.md', buyerPhone: '+373 678 22 645' },
    { eventTitle: 'Faust', rowLabel: 'B', seatNumber: 14, status: 'paid', daysAgo: 11, buyerName: 'Alina Sandu', buyerEmail: 'alina.sandu@example.com', buyerPhone: '+373 686 41 300' },
    { eventTitle: 'Faust', rowLabel: 'D', seatNumber: 4, status: 'paid', daysAgo: 12, buyerName: 'Ion Nistor', buyerEmail: 'ion.nistor@example.md', buyerPhone: '+373 691 28 467' },
  ];
  for (const demoBooking of demoBookings) {
    const event = createdEvents.find((item) => item.title === demoBooking.eventTitle);
    if (!event) continue;

    const seat = await prisma.seat.findFirstOrThrow({
      where: {
        hallId: event.hallId,
        rowLabel: demoBooking.rowLabel,
        seatNumber: demoBooking.seatNumber,
      },
    });

    const createdAt = new Date();
    createdAt.setDate(createdAt.getDate() - demoBooking.daysAgo);

    await prisma.booking.create({
      data: {
        eventId: event.id,
        seatId: seat.id,
        buyerName: demoBooking.buyerName,
        buyerEmail: demoBooking.buyerEmail,
        buyerPhone: demoBooking.buyerPhone,
        status: demoBooking.status,
        createdAt,
        expiresAt: event.eventDate,
        ...(demoBooking.status === 'paid'
          ? {
              ticket: {
                create: {
                  qrCode: `DT-DEMO-${event.title}-${demoBooking.rowLabel}${demoBooking.seatNumber}`,
                },
              },
            }
          : {}),
      },
    });
  }

  await prisma.hallRequest.create({
    data: {
      theaterId: theater.id,
      title: 'Configurare sala mica',
      details:
        'Avem nevoie de o sala de 4 randuri, cu zona VIP in primul rand si imagini preview pentru cateva locuri.',
      messages: {
        create: [
          {
            sender: 'Cortina',
            body: 'Am primit cererea. Trimite schita salii si pozele disponibile pentru locuri.',
          },
          {
            sender: 'Teatrul National Chisinau',
            body: 'Vom pregati schita si imaginile pentru randurile principale.',
          },
        ],
      },
    },
  });

  await prisma.emailCampaign.create({
    data: {
      theaterId: theater.id,
      subject: 'Programul saptamanii',
      bodyHtml:
        '<p>Buna ziua! Va invitam sa descoperiti spectacolele publicate pe pagina institutiei.</p>',
      segmentFilter: 'spectatori activi',
      status: 'draft',
    },
  });

  console.log('Seed completed');
  console.log(`Theater ID: ${theater.id}`);
  console.log('Public page: /program or /t/teatrul-national-chisinau');
  console.log(`Admin login: ${adminEmail}`);
  console.log(`Halls: ${mainHall.name}, ${studioHall.name}`);
  console.log(`Live events: ${events.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
