// Run from the server directory: `npm run seed`
const path = require("path");
try {
  require(path.resolve(__dirname, "../server/node_modules/dotenv")).config({
    path: path.resolve(__dirname, "../.env"),
  });
} catch {
  // dotenv optional — DATABASE_URL may be passed via the environment
}

const { PrismaClient } = require(path.resolve(
  __dirname,
  "../server/node_modules/@prisma/client"
));
const bcrypt = require(path.resolve(
  __dirname,
  "../server/node_modules/bcryptjs"
));

const prisma = new PrismaClient();

const universities = [
  { name: "University of Peradeniya", shortName: "Pera", city: "Kandy", latitude: 7.2548, longitude: 80.5942 },
  { name: "University of Colombo", shortName: "UoC", city: "Colombo", latitude: 6.9022, longitude: 79.8612 },
  { name: "University of Moratuwa", shortName: "Mora", city: "Moratuwa", latitude: 6.7963, longitude: 79.9009 },
  { name: "University of Kelaniya", shortName: "Kelaniya", city: "Kelaniya", latitude: 7.0014, longitude: 79.9217 },
  { name: "University of Sri Jayewardenepura", shortName: "USJP", city: "Nugegoda", latitude: 6.8666, longitude: 79.8989 },
  { name: "University of Ruhuna", shortName: "Ruhuna", city: "Matara", latitude: 5.9549, longitude: 80.5550 },
  { name: "Eastern University", shortName: "EUSL", city: "Batticaloa", latitude: 7.8731, longitude: 81.5882 },
  { name: "University of Jaffna", shortName: "UniJaffna", city: "Jaffna", latitude: 9.6615, longitude: 80.0255 },
  { name: "Rajarata University", shortName: "Rajarata", city: "Anuradhapura", latitude: 8.3114, longitude: 80.4037 },
  { name: "Sabaragamuwa University", shortName: "SUSL", city: "Belihuloya", latitude: 6.7427, longitude: 80.7468 },
  { name: "Wayamba University", shortName: "WUSL", city: "Kuliyapitiya", latitude: 7.4673, longitude: 80.0421 },
  { name: "Uva Wellassa University", shortName: "UWU", city: "Badulla", latitude: 6.9934, longitude: 81.0550 },
  { name: "NSBM Green University", shortName: "NSBM", city: "Pitipana", latitude: 6.8215, longitude: 80.0414 },
  { name: "SLIIT", shortName: "SLIIT", city: "Malabe", latitude: 6.9147, longitude: 79.9729 },
  { name: "NIBM", shortName: "NIBM", city: "Colombo", latitude: 6.9068, longitude: 79.8546 },
  { name: "IIT Sri Lanka", shortName: "IIT", city: "Colombo", latitude: 6.9271, longitude: 79.8612 },
  { name: "APIIT Sri Lanka", shortName: "APIIT", city: "Colombo", latitude: 6.9012, longitude: 79.8534 },
  { name: "Sri Lanka Institute of Information Technology", shortName: "SLIT", city: "Colombo", latitude: 6.9200, longitude: 79.8700 },
  { name: "Open University of Sri Lanka", shortName: "OUSL", city: "Nawala", latitude: 6.8900, longitude: 79.8800 },
  { name: "University of the Visual & Performing Arts", shortName: "UVPA", city: "Colombo", latitude: 6.9100, longitude: 79.8600 },
];

async function main() {
  console.log("Seeding universities...");
  await prisma.university.deleteMany();
  await prisma.university.createMany({ data: universities });
  const unis = await prisma.university.findMany();
  const byShort = (s) => unis.find((u) => u.shortName === s);

  console.log("Seeding demo users...");
  const hash = (p) => bcrypt.hash(p, 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@boardinglk.lk" },
    update: {},
    create: {
      fullName: "BoardingLK Admin",
      email: "admin@boardinglk.lk",
      phone: "0770000000",
      passwordHash: await hash("admin1234"),
      userType: "ADMIN",
      status: "VERIFIED",
    },
  });

  const landlord = await prisma.user.upsert({
    where: { email: "landlord@demo.lk" },
    update: {},
    create: {
      fullName: "Sunil Perera",
      email: "landlord@demo.lk",
      phone: "0771234567",
      passwordHash: await hash("demo1234"),
      userType: "LANDLORD",
      status: "VERIFIED",
      landlordProfile: {
        create: {
          nicNumber: "853456789V",
          isVerified: true,
          verifiedAt: new Date(),
        },
      },
    },
  });

  await prisma.user.upsert({
    where: { email: "boarder@demo.lk" },
    update: {},
    create: {
      fullName: "Nimal Fernando",
      email: "boarder@demo.lk",
      phone: "0759876543",
      passwordHash: await hash("demo1234"),
      userType: "BOARDER",
      status: "VERIFIED",
      boarderProfile: {
        create: {
          boarderType: "UNIVERSITY_STUDENT",
          university: "University of Peradeniya",
          studentIdNumber: "S/19/123",
          emergencyName: "Kamala Fernando",
          emergencyPhone: "0712223334",
          emergencyRelation: "Mother",
        },
      },
    },
  });

  console.log("Seeding listings...");
  await prisma.listingPhoto.deleteMany();
  await prisma.listing.deleteMany({ where: { landlordId: landlord.id } });

  const sample = [
    {
      title: "Cozy single room near Peradeniya campus",
      description: "Quiet single room, 5 min walk to the main gate. Ideal for students. Includes study desk and wardrobe.",
      address: "23 Galaha Road, Peradeniya", district: "Kandy", city: "Kandy",
      latitude: 7.2560, longitude: 80.5950, uni: "Pera",
      roomType: "SINGLE", monthlyRent: 9000, genderPreference: "MALE",
      wifiIncluded: true, hotWater: true, attachedBathroom: false,
    },
    {
      title: "Shared room with meals - Peradeniya",
      description: "Two-person shared room with home-cooked meals included. Friendly family environment.",
      address: "12 Hantana Road, Kandy", district: "Kandy", city: "Kandy",
      latitude: 7.2600, longitude: 80.6000, uni: "Pera",
      roomType: "SHARED", monthlyRent: 12000, genderPreference: "FEMALE",
      mealsIncluded: true, wifiIncluded: true,
    },
    {
      title: "Modern annex near University of Moratuwa",
      description: "Self-contained annex with private entrance, kitchenette and attached bathroom.",
      address: "45 Katubedda Lane, Moratuwa", district: "Colombo", city: "Moratuwa",
      latitude: 6.7970, longitude: 79.9020, uni: "Mora",
      roomType: "ANNEX", monthlyRent: 22000, genderPreference: "ANY",
      wifiIncluded: true, acAvailable: true, hotWater: true,
      attachedBathroom: true, parkingAvailable: true,
    },
    {
      title: "Budget single room - Colombo University",
      description: "Affordable room close to UoC, walking distance to lecture halls and library.",
      address: "78 Thurstan Road, Colombo 03", district: "Colombo", city: "Colombo",
      latitude: 6.9030, longitude: 79.8620, uni: "UoC",
      roomType: "SINGLE", monthlyRent: 11000, genderPreference: "ANY",
      wifiIncluded: true,
    },
    {
      title: "Female-only boarding near SLIIT Malabe",
      description: "Secure female-only boarding, CCTV, 10 min to SLIIT. Meals optional.",
      address: "5 New Kandy Road, Malabe", district: "Colombo", city: "Malabe",
      latitude: 6.9150, longitude: 79.9735, uni: "SLIIT",
      roomType: "SHARED", monthlyRent: 14000, genderPreference: "FEMALE",
      wifiIncluded: true, hotWater: true, attachedBathroom: true,
    },
    {
      title: "Full house for group of students - Kelaniya",
      description: "3-bedroom house suitable for a group, near University of Kelaniya. Parking available.",
      address: "30 Dalugama, Kelaniya", district: "Gampaha", city: "Kelaniya",
      latitude: 7.0020, longitude: 79.9220, uni: "Kelaniya",
      roomType: "FULL_HOUSE", monthlyRent: 25000, genderPreference: "ANY",
      wifiIncluded: true, parkingAvailable: true, maxOccupants: 4,
    },
    {
      title: "AC single room - NSBM Green University",
      description: "Premium AC single room with hot water and attached bathroom near NSBM.",
      address: "Mahenwatte, Pitipana, Homagama", district: "Colombo", city: "Pitipana",
      latitude: 6.8220, longitude: 80.0420, uni: "NSBM",
      roomType: "SINGLE", monthlyRent: 18000, genderPreference: "MALE",
      wifiIncluded: true, acAvailable: true, hotWater: true, attachedBathroom: true,
    },
    {
      title: "Working professional annex - Nugegoda",
      description: "Quiet annex ideal for a working professional. Close to USJP and main bus route.",
      address: "60 High Level Road, Nugegoda", district: "Colombo", city: "Nugegoda",
      latitude: 6.8670, longitude: 79.8990, uni: "USJP",
      roomType: "ANNEX", monthlyRent: 20000, genderPreference: "ANY",
      wifiIncluded: true, hotWater: true, attachedBathroom: true, parkingAvailable: true,
    },
    {
      title: "Shared budget room - University of Ruhuna",
      description: "Economical shared room for two near University of Ruhuna, Matara.",
      address: "15 Wellamadama, Matara", district: "Matara", city: "Matara",
      latitude: 5.9555, longitude: 80.5560, uni: "Ruhuna",
      roomType: "SHARED", monthlyRent: 6000, genderPreference: "MALE",
    },
    {
      title: "Single room with meals - University of Jaffna",
      description: "Comfortable single room with full board near University of Jaffna.",
      address: "22 Thirunelveli, Jaffna", district: "Jaffna", city: "Jaffna",
      latitude: 9.6620, longitude: 80.0260, uni: "UniJaffna",
      roomType: "SINGLE", monthlyRent: 8500, genderPreference: "ANY",
      mealsIncluded: true, wifiIncluded: true,
    },
  ];

  for (const s of sample) {
    const uni = byShort(s.uni);
    await prisma.listing.create({
      data: {
        landlordId: landlord.id,
        universityId: uni ? uni.id : null,
        title: s.title,
        description: s.description,
        address: s.address,
        district: s.district,
        city: s.city,
        latitude: s.latitude,
        longitude: s.longitude,
        distanceToUni: 0.5 + Math.random() * 2,
        roomType: s.roomType,
        monthlyRent: s.monthlyRent,
        advanceMonths: 2,
        maxOccupants: s.maxOccupants || (s.roomType === "SHARED" ? 2 : 1),
        genderPreference: s.genderPreference,
        mealsIncluded: !!s.mealsIncluded,
        wifiIncluded: !!s.wifiIncluded,
        acAvailable: !!s.acAvailable,
        hotWater: !!s.hotWater,
        parkingAvailable: !!s.parkingAvailable,
        attachedBathroom: !!s.attachedBathroom,
        isFeatured: Math.random() > 0.6,
      },
    });
  }

  console.log("Seed complete.");
  console.log("Admin:    admin@boardinglk.lk / admin1234");
  console.log("Landlord: landlord@demo.lk / demo1234");
  console.log("Boarder:  boarder@demo.lk / demo1234");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
