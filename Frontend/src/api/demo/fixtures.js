// Fictional records for the static demo build. The names, national IDs,
// departments and notes below are invented; nothing here describes a real
// person. The demo build shows a "Demo data" badge so nobody mistakes it for a
// live system.

export const demoOfficers = [
  {
    id: 1,
    government_officer_id: "admin",
    full_name: "Karim El-Sayed",
    national_id: "29001011234561",
    rank: "Major",
    department: "Cyber Crime",
    email: "karim.elsayed@intelliguard.example",
    phone: "01001234567",
    status: "active",
    role_id: 1,
  },
  {
    id: 2,
    government_officer_id: "OF-2041",
    full_name: "Salma Fathy",
    national_id: "29302022345672",
    rank: "Colonel",
    department: "Data Analysis",
    email: "salma.fathy@intelliguard.example",
    phone: "01007654321",
    status: "active",
    role_id: 1,
  },
  {
    id: 3,
    government_officer_id: "OF-3118",
    full_name: "Omar Zaki",
    national_id: "29503033456783",
    rank: "Lieutenant",
    department: "Field Operations",
    email: "omar.zaki@intelliguard.example",
    phone: "01112223334",
    status: "active",
    role_id: 2,
  },
  {
    id: 4,
    government_officer_id: "OF-4055",
    full_name: "Hana Mostafa",
    national_id: "29704044567894",
    rank: "Captain",
    department: "Records",
    email: "hana.mostafa@intelliguard.example",
    phone: "01223334445",
    status: "inactive",
    role_id: 2,
  },
];

export const demoSuspects = [
  {
    id: 1,
    full_name: "Youssef Adel",
    national_id: "29805055678901",
    date_of_birth: "1998-05-12",
    address: "12 El-Geish Street, Mansoura",
    notes: "Questioned in a commercial break-in, released without charge.",
  },
  {
    id: 2,
    full_name: "Mariam Hosny",
    national_id: "29606066789012",
    date_of_birth: "1996-06-30",
    address: "5 Salah Salem Road, Tanta",
    notes: "Witness in a vehicle theft case.",
  },
  {
    id: 3,
    full_name: "Tarek Nabil",
    national_id: "29407077890123",
    date_of_birth: "1994-07-08",
    address: "88 Port Said Street, Alexandria",
    notes: "Repeat offender, two prior convictions for shoplifting.",
  },
  {
    id: 4,
    full_name: "Nourhan Sabry",
    national_id: "29908088901234",
    date_of_birth: "1999-08-19",
    address: "3 El-Horreya Street, Cairo",
    notes: "Reported missing in 2024, case closed.",
  },
  {
    id: 5,
    full_name: "Amr Fikry",
    national_id: "29109099012345",
    date_of_birth: "1991-09-02",
    address: "27 Ahmed Orabi Street, Giza",
    notes: "Suspected in a counterfeit documents case.",
  },
  {
    id: 6,
    full_name: "Dina Wahba",
    national_id: "29210100123456",
    date_of_birth: "1992-10-21",
    address: "14 El-Nasr Street, Zagazig",
    notes: "Cleared after a mistaken identification.",
  },
  {
    id: 7,
    full_name: "Hossam Ragab",
    national_id: "28911111234567",
    date_of_birth: "1989-11-14",
    address: "9 Sidi Gaber Street, Alexandria",
    notes: "Detained during a public order incident.",
  },
  {
    id: 8,
    full_name: "Rania Kamel",
    national_id: "29312122345678",
    date_of_birth: "1993-12-05",
    address: "41 El-Bahr Street, Damietta",
    notes: "Questioned about a forged insurance claim.",
  },
];

// What the demo answers for an uploaded photo: one face, one match.
export function demoDetectionResult() {
  return {
    faces_detected: 1,
    matches: [
      {
        suspect_id: 3,
        full_name: "Tarek Nabil",
        national_id: "29407077890123",
        notes: "Repeat offender, two prior convictions for shoplifting.",
        similarity: "87.4%",
        media: [],
      },
    ],
  };
}
