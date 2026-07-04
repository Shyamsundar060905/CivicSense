const { MongoClient } = require("mongodb");

require("dotenv").config();

const MONGO_URI = `mongodb+srv://shyam-db_user:${process.env.DB_password}@smart-city.jpsjgvy.mongodb.net/`;
const DB_NAME = "smartcity";
// collection = 'issues'
const issues = [
  {
    title: "Massive pothole on Outer Ring Road near Marathahalli bridge",
    description:
      "A large pothole has developed on the ORR near Marathahalli bridge. Multiple vehicles have been damaged. The pothole is about 2 feet wide and very deep, especially dangerous at night.",
    category: "roads",
    status: "open",
    priority: "high",
    location: "Outer Ring Road, Marathahalli, Bengaluru",
    latitude: 12.9591,
    longitude: 77.6974,
    upvotes: 47,
    createdAt: new Date("2026-06-01"),
  },
  {
    title: "Sewage overflow on 100 Feet Road, Indiranagar",
    description:
      "Sewage has been overflowing onto the footpath and road near the Indiranagar 100 Feet Road for over a week. Foul smell and health hazard for residents.",
    category: "sanitation",
    status: "in-progress",
    priority: "high",
    location: "100 Feet Road, Indiranagar, Bengaluru",
    latitude: 12.9784,
    longitude: 77.6408,
    upvotes: 63,
    createdAt: new Date("2026-05-28"),
  },
  {
    title: "Street lights not working on Residency Road",
    description:
      "At least 6 consecutive street lights on Residency Road near Trinity Circle have been non-functional for 3 weeks. Very dangerous for pedestrians at night.",
    category: "electricity",
    status: "open",
    priority: "medium",
    location: "Residency Road, Trinity Circle, Bengaluru",
    latitude: 12.9716,
    longitude: 77.6196,
    upvotes: 29,
    createdAt: new Date("2026-06-05"),
  },
  {
    title: "Garbage not collected for 10 days in Koramangala 5th Block",
    description:
      "BBMP garbage collection has not happened in Koramangala 5th Block for nearly 10 days. Waste is piling up on the street and stray dogs are spreading it around.",
    category: "sanitation",
    status: "open",
    priority: "high",
    location: "5th Block, Koramangala, Bengaluru",
    latitude: 12.9352,
    longitude: 77.6245,
    upvotes: 82,
    createdAt: new Date("2026-06-08"),
  },
  {
    title: "Broken footpath tiles near Lalbagh West Gate",
    description:
      "Multiple footpath tiles are broken and uplifted near the Lalbagh West Gate entrance. Elderly visitors and joggers are tripping and falling.",
    category: "roads",
    status: "open",
    priority: "medium",
    location: "Lalbagh West Gate, Basavanagudi, Bengaluru",
    latitude: 12.9507,
    longitude: 77.5848,
    upvotes: 21,
    createdAt: new Date("2026-06-10"),
  },
  {
    title: "Water supply disruption in JP Nagar 6th Phase",
    description:
      "BWSSB water supply has been irregular for 2 weeks in JP Nagar 6th Phase. Residents are forced to buy private tankers at high cost.",
    category: "water",
    status: "in-progress",
    priority: "high",
    location: "6th Phase, JP Nagar, Bengaluru",
    latitude: 12.9063,
    longitude: 77.5857,
    upvotes: 94,
    createdAt: new Date("2026-05-25"),
  },
  {
    title: "Encroachment on footpath near Commercial Street",
    description:
      "Street vendors have permanently encroached on the entire footpath near Commercial Street forcing pedestrians to walk on the road.",
    category: "encroachment",
    status: "open",
    priority: "medium",
    location: "Commercial Street, Shivajinagar, Bengaluru",
    latitude: 12.9829,
    longitude: 77.6079,
    upvotes: 38,
    createdAt: new Date("2026-06-03"),
  },
  {
    title: "Stagnant water and mosquito breeding near Hebbal Lake",
    description:
      "Large pools of stagnant water near the Hebbal flyover service road are breeding mosquitoes. Dengue cases reported in surrounding apartments.",
    category: "health",
    status: "open",
    priority: "high",
    location: "Hebbal Lake Road, Hebbal, Bengaluru",
    latitude: 13.0352,
    longitude: 77.597,
    upvotes: 71,
    createdAt: new Date("2026-06-07"),
  },
  {
    title: "Road cave-in on Sarjapur Road near Wipro signal",
    description:
      "A section of road near the Wipro corporate office signal on Sarjapur Road has caved in, likely due to an underground drain collapse. Traffic is severely disrupted.",
    category: "roads",
    status: "in-progress",
    priority: "high",
    location: "Sarjapur Road, Wipro Signal, Bengaluru",
    latitude: 12.9166,
    longitude: 77.6812,
    upvotes: 113,
    createdAt: new Date("2026-06-02"),
  },
  {
    title: "Illegal dumping of construction waste near Bellandur",
    description:
      "A contractor has been illegally dumping construction debris on the roadside near Bellandur junction for over a month. Blocking the storm drain.",
    category: "sanitation",
    status: "open",
    priority: "medium",
    location: "Bellandur Junction, Bengaluru",
    latitude: 12.9257,
    longitude: 77.6761,
    upvotes: 44,
    createdAt: new Date("2026-05-30"),
  },
  {
    title: "Traffic signal malfunction at Silk Board junction",
    description:
      "The traffic signal at Silk Board junction has been stuck on red for eastbound traffic during peak hours, causing massive backups on Hosur Road.",
    category: "traffic",
    status: "open",
    priority: "high",
    location: "Silk Board Junction, Bengaluru",
    latitude: 12.9172,
    longitude: 77.6228,
    upvotes: 157,
    createdAt: new Date("2026-06-09"),
  },
  {
    title: "Fallen tree blocking road in Malleswaram",
    description:
      "A large tree fell during last night's rain and is blocking half the road on 8th Cross, Malleswaram. BBMP tree gang has not responded.",
    category: "environment",
    status: "closed",
    priority: "high",
    location: "8th Cross, Malleswaram, Bengaluru",
    latitude: 13.0035,
    longitude: 77.5673,
    upvotes: 33,
    createdAt: new Date("2026-06-11"),
  },
  {
    title: "Overflowing storm drain on MG Road",
    description:
      "The storm drain on MG Road near Brigade Road intersection overflows even during light rain, flooding the footpath and part of the road.",
    category: "drainage",
    status: "open",
    priority: "medium",
    location: "MG Road, Brigade Road Junction, Bengaluru",
    latitude: 12.9757,
    longitude: 77.6069,
    upvotes: 58,
    createdAt: new Date("2026-06-04"),
  },
  {
    title: "No street lights on entire stretch of Hennur Road",
    description:
      "The 2km stretch of Hennur Road between HBR Layout and Kalyananagar has zero functional street lights. Accidents have occurred here twice this month.",
    category: "electricity",
    status: "in-progress",
    priority: "high",
    location: "Hennur Road, HBR Layout, Bengaluru",
    latitude: 13.0256,
    longitude: 77.6401,
    upvotes: 67,
    createdAt: new Date("2026-05-27"),
  },
  {
    title: "Broken water main causing road flooding in HSR Layout",
    description:
      "A burst BWSSB water main on 27th Main, HSR Layout Sector 2 has been leaking for 4 days. The road is flooded and water is being wasted.",
    category: "water",
    status: "open",
    priority: "high",
    location: "27th Main, HSR Layout Sector 2, Bengaluru",
    latitude: 12.9116,
    longitude: 77.6473,
    upvotes: 89,
    createdAt: new Date("2026-06-06"),
  },
  {
    title: "Abandoned construction pit near Whitefield Main Road",
    description:
      "A construction pit dug for underground cabling has been left open and unfenced for 3 weeks near Whitefield Main Road. A child nearly fell in last week.",
    category: "safety",
    status: "open",
    priority: "high",
    location: "Whitefield Main Road, Whitefield, Bengaluru",
    latitude: 12.9698,
    longitude: 77.7499,
    upvotes: 76,
    createdAt: new Date("2026-06-01"),
  },
  {
    title: "Park benches vandalized in Cubbon Park",
    description:
      "Multiple benches near the children's play area in Cubbon Park have been vandalized — wood broken and metal frames bent. Unusable for elderly visitors.",
    category: "parks",
    status: "open",
    priority: "low",
    location: "Cubbon Park, Bengaluru",
    latitude: 12.9763,
    longitude: 77.5929,
    upvotes: 19,
    createdAt: new Date("2026-06-09"),
  },
  {
    title: "Pothole cluster on Bannerghatta Road near Jayadeva",
    description:
      "A cluster of 8–10 potholes on Bannerghatta Road near Jayadeva Hospital signal makes the stretch extremely dangerous for two-wheelers especially at night.",
    category: "roads",
    status: "open",
    priority: "high",
    location: "Bannerghatta Road, Jayadeva Hospital, Bengaluru",
    latitude: 12.925,
    longitude: 77.5938,
    upvotes: 102,
    createdAt: new Date("2026-05-29"),
  },
  {
    title: "Encroachment blocking fire exit in Rajajinagar",
    description:
      "A shop owner has built a permanent structure blocking the designated fire exit lane behind the complex on Dr Rajkumar Road, Rajajinagar.",
    category: "encroachment",
    status: "open",
    priority: "high",
    location: "Dr Rajkumar Road, Rajajinagar, Bengaluru",
    latitude: 12.9915,
    longitude: 77.5518,
    upvotes: 41,
    createdAt: new Date("2026-06-03"),
  },
  {
    title: "Dead dog carcass on road in BTM Layout",
    description:
      "A dead dog has been lying on the road near BTM Layout 2nd Stage main road for 2 days. BBMP has not responded to removal requests.",
    category: "sanitation",
    status: "closed",
    priority: "high",
    location: "BTM Layout 2nd Stage, Bengaluru",
    latitude: 12.9165,
    longitude: 77.6101,
    upvotes: 28,
    createdAt: new Date("2026-06-10"),
  },
  {
    title: "Speed breaker missing on school zone road in Jayanagar",
    description:
      "The speed breaker near Jayanagar 4th Block school zone was damaged and removed 2 months ago and never replaced. Vehicles speed through during school hours.",
    category: "roads",
    status: "in-progress",
    priority: "medium",
    location: "4th Block, Jayanagar, Bengaluru",
    latitude: 12.9277,
    longitude: 77.5832,
    upvotes: 55,
    createdAt: new Date("2026-05-20"),
  },
  {
    title: "Overflowing garbage bin near Electronic City Phase 1",
    description:
      "The community garbage bin near Electronic City Phase 1 gate overflows daily. Waste is scattered across 50 meters of road, attracting stray animals.",
    category: "sanitation",
    status: "open",
    priority: "medium",
    location: "Electronic City Phase 1, Bengaluru",
    latitude: 12.8445,
    longitude: 77.6602,
    upvotes: 36,
    createdAt: new Date("2026-06-07"),
  },
  {
    title: "No drinking water facility at KR Market bus stand",
    description:
      "The public drinking water tap at KR Market bus stand has been broken for over a month. Hundreds of daily commuters have no access to drinking water.",
    category: "water",
    status: "open",
    priority: "medium",
    location: "KR Market Bus Stand, Bengaluru",
    latitude: 12.9765,
    longitude: 77.5713,
    upvotes: 47,
    createdAt: new Date("2026-06-05"),
  },
  {
    title: "Waterlogging on Domlur flyover approach",
    description:
      "The road approaching the Domlur flyover from the Airport Road side gets heavily waterlogged even in light rain due to a blocked drain.",
    category: "drainage",
    status: "open",
    priority: "high",
    location: "Domlur Flyover, Airport Road, Bengaluru",
    latitude: 12.9607,
    longitude: 77.6389,
    upvotes: 79,
    createdAt: new Date("2026-06-08"),
  },
  {
    title: "Bus shelter collapsed near Yeshwanthpur circle",
    description:
      "The BMTC bus shelter near Yeshwanthpur circle has partially collapsed after the recent rains. Commuters waiting for buses are exposed to sun and rain.",
    category: "infrastructure",
    status: "in-progress",
    priority: "medium",
    location: "Yeshwanthpur Circle, Bengaluru",
    latitude: 13.0275,
    longitude: 77.5509,
    upvotes: 43,
    createdAt: new Date("2026-06-06"),
  },
];

async function seed() {
  const client = new MongoClient(MONGO_URI);
  try {
    await client.connect();
    console.log("Connected to MongoDB");
    const db = client.db(DB_NAME);
    const collection = db.collection("issues");
    const result = await collection.insertMany(issues);
    console.log(`✅ Inserted ${result.insertedCount} issues successfully`);
  } catch (err) {
    console.error("❌ Seed failed:", err);
  } finally {
    await client.close();
  }
}

seed();
