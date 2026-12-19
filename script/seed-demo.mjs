import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  },
);

function check(result, label) {
  if (result.error) {
    throw new Error(`${label}: ${result.error.message}`);
  }
  return result.data;
}

const uid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

const profilesData = [
  ["Mohamed Ben Salem - محمد بن سالم", "goalkeeper", "advanced", true],
  ["Yassine Trabelsi - ياسين الطرابلسي", "defender", "intermediate", false],
  ["Ahmed Gharbi - أحمد الغربي", "midfielder", "competitive", false],
  ["Amine Jaziri - أمين الجزيري", "attacker", "advanced", true],
  ["Oussama Khelifi - أسامة الخليفي", "defender", "beginner", false],
  ["Fares Mansouri - فارس المنصوري", "midfielder", "intermediate", false],
  ["Seif Bouazizi - سيف بوعزيزي", "attacker", "competitive", false],
  ["Rayen Dridi - ريان الدريدي", "goalkeeper", "beginner", false],
];

const cities = [
  {
    name_fr: "Complexe El Amal",
    name_ar: "المركب الرياضي الأمل",
    address_fr: "Rue de l'Indépendance",
    address_ar: "شارع الاستقلال",
    city_fr: "Monastir",
    city_ar: "المنستير",
  },
  {
    name_fr: "Tunis Football Arena",
    name_ar: "ملعب تونس",
    address_fr: "Avenue de la Liberté",
    address_ar: "شارع الحرية",
    city_fr: "Tunis",
    city_ar: "تونس",
  },
  {
    name_fr: "Sousse Sports Club",
    name_ar: "النادي الرياضي بسوسة",
    address_fr: "Rue des Jasmins",
    address_ar: "نهج الياسمين",
    city_fr: "Sousse",
    city_ar: "سوسة",
  },
];

const matchesData = [
  ["Match amical du week-end - مباراة ودية", -10, "completed", 10, 10000, 0],
  ["Défi des champions - تحدي الأبطال", -5, "completed", 10, 12000, 1],
  [
    "Football entre amis - كرة القدم بين الأصدقاء",
    -2,
    "completed",
    10,
    8000,
    2,
  ],
  ["Match du samedi - مباراة السبت", 1, "published", 10, 10000, 0],
  ["Soirée football - سهرة كرة القدم", 2, "published", 12, 12000, 1],
  ["Rencontre sportive - لقاء رياضي", 3, "cancelled", 10, 9000, 2],
  ["Tournoi des amis - دورة الأصدقاء", 5, "draft", 14, 15000, 0],
  ["Match des étoiles - مباراة النجوم", 7, "published", 10, 12000, 1],
  ["Football nocturne - كرة القدم الليلية", 10, "published", 10, 10000, 2],
  ["Grand rendez-vous - الموعد الكبير", 14, "published", 16, 15000, 0],
];

function matchDate(days, hour = 19) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
}

async function createDemoProfiles() {
  const users = [];

  for (let i = 0; i < profilesData.length; i++) {
    const email = `demo.takwira.${String(i + 1).padStart(2, "0")}@example.com`;

    const { data: listData, error: listError } =
      await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });

    if (listError) throw listError;

    let user = listData.users.find((item) => item.email === email);

    if (!user) {
      const { data, error } = await supabase.auth.admin.createUser({
        email,
        password: `Demo-${crypto.randomUUID()}-Takwira!`,
        email_confirm: true,
        user_metadata: {
          demo: true,
          full_name: profilesData[i][0],
        },
      });

      if (error) throw error;
      user = data.user;
    }

    users.push(user);
  }

  const profiles = users.map((user, i) => ({
    id: user.id,
    full_name: profilesData[i][0],
    avatar_path: null,
    position: profilesData[i][1],
    skill_level: profilesData[i][2],
    is_player: true,
    is_coach: profilesData[i][3],
  }));

  check(
    await supabase.from("profiles").upsert(profiles, { onConflict: "id" }),
    "Création des profils",
  );

  console.log("8 profils créés ou déjà existants.");
  return users;
}

async function createVenuesAndPitches() {
  const venues = cities.map((venue, i) => ({
    id: uid(100 + i),
    ...venue,
  }));

  check(
    await supabase.from("venues").upsert(venues, { onConflict: "id" }),
    "Création des complexes",
  );

  const pitches = [];

  for (let i = 0; i < 3; i++) {
    pitches.push(
      {
        id: uid(200 + i * 2),
        venue_id: venues[i].id,
        name_fr: "Terrain principal",
        name_ar: "الملعب الرئيسي",
        is_homologated: true,
      },
      {
        id: uid(201 + i * 2),
        venue_id: venues[i].id,
        name_fr: "Terrain annexe",
        name_ar: "الملعب الفرعي",
        is_homologated: true,
      },
    );
  }

  check(
    await supabase.from("pitches").upsert(pitches, { onConflict: "id" }),
    "Création des terrains",
  );

  console.log("3 complexes et 6 terrains créés.");
  return pitches;
}

async function createMatches(users, pitches) {
  const matches = matchesData.map((item, i) => {
    const [title, days, status, capacity, price, pitchIndex] = item;
    const start = matchDate(days, 18 + (i % 3));
    const end = new Date(start.getTime() + 90 * 60 * 1000);
    const organizer = users[i % users.length];

    return {
      id: uid(300 + i),
      created_by: organizer.id,
      organizer_id: status === "draft" ? null : organizer.id,
      pitch_id: pitches[pitchIndex].id,
      title_fr: title.split(" - ")[0],
      title_ar: title.split(" - ")[1],
      starts_at: start.toISOString(),
      ends_at: end.toISOString(),
      format: `${capacity / 2}v${capacity / 2}`,
      capacity,
      price_millimes: price,
      payment_method: i % 2 === 0 ? "on_site" : "online",
      status,
    };
  });

  check(
    await supabase.from("matches").upsert(matches, { onConflict: "id" }),
    "Création des matchs",
  );

  console.log("10 matchs créés.");
  return matches;
}

async function createReservations(users, matches) {
  const reservations = [];
  const counts = [3, 3, 2, 3, 3, 2, 2, 3, 2, 2];

  matches.forEach((match, matchIndex) => {
    for (let j = 0; j < counts[matchIndex]; j++) {
      const user = users[(matchIndex + j) % users.length];

      let status = "confirmed";

      if (match.status === "cancelled") {
        status = "cancelled";
      } else if (match.status === "draft") {
        status = "waitlisted";
      } else if (j === 2) {
        status = "waitlisted";
      } else if (j === 1 && matchIndex % 2 === 0) {
        status = "cancelled";
      }

      reservations.push({
        id: uid(400 + reservations.length),
        match_id: match.id,
        player_id: user.id,
        status,
        reference: `DEMO-${String(matchIndex + 1).padStart(2, "0")}-${j + 1}`,
        price_millimes: match.price_millimes,
      });
    }
  });

  check(
    await supabase
      .from("reservations")
      .upsert(reservations, { onConflict: "reference" }),
    "Création des réservations",
  );

  console.log(`${reservations.length} réservations créées.`);
}

async function main() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error(
      "Variables SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY manquantes.",
    );
  }

  console.log("Démarrage du seed Takwira...");

  const users = await createDemoProfiles();
  const pitches = await createVenuesAndPitches();
  const matches = await createMatches(users, pitches);

  await createReservations(users, matches);

  console.log("Seed Takwira terminé avec succès !");
}

main().catch((error) => {
  console.error("Erreur pendant le seed :", error);
  process.exitCode = 1;
});
