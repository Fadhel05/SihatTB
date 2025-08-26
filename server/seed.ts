import { storage } from "./storage";

async function seedData() {
  console.log("🌱 Starting data seeding...");

  try {
    // Create sample doctor profile
    const doctorProfile = await storage.createProfile({
      email: "dr.sihat@hospital.com",
      full_name: "Dr. Ahmad Sihat",
      role: "doctor",
    });

    const doctor = await storage.createDoctor({
      user_id: doctorProfile.id,
      license_number: "STR-12345678",
      specialization: "Pulmonologi",
      hospital: "RSUD Sihat Sentosa",
    });

    console.log("✅ Doctor profile created");

    // Create sample patient profiles
    const patient1Profile = await storage.createProfile({
      email: "sari.patient@email.com",
      full_name: "Sari Indah",
      role: "patient",
    });

    const patient1 = await storage.createPatient({
      user_id: patient1Profile.id,
      doctor_id: doctorProfile.id,
      full_name: "Sari Indah",
      nik: "3201234567890123",
      birth_date: "1990-05-15",
      gender: "female",
      address: "Jl. Sehat No. 123, Jakarta",
      phone: "081234567890",
      emergency_contact: "Budi Indah (Suami)",
      emergency_phone: "081234567891",
    });

    const patient2Profile = await storage.createProfile({
      email: "budi.patient@email.com",
      full_name: "Budi Santoso",
      role: "patient",
    });

    const patient2 = await storage.createPatient({
      user_id: patient2Profile.id,
      doctor_id: doctorProfile.id,
      full_name: "Budi Santoso",
      nik: "3201234567890124",
      birth_date: "1985-08-20",
      gender: "male",
      address: "Jl. Merdeka No. 456, Bandung",
      phone: "082345678901",
      emergency_contact: "Ani Santoso (Istri)",
      emergency_phone: "082345678902",
    });

    const patient3Profile = await storage.createProfile({
      email: "rina.patient@email.com",
      full_name: "Rina Wati",
      role: "patient",
    });

    const patient3 = await storage.createPatient({
      user_id: patient3Profile.id,
      doctor_id: doctorProfile.id,
      full_name: "Rina Wati",
      nik: "3201234567890125",
      birth_date: "1995-12-10",
      gender: "female",
      address: "Jl. Harapan No. 789, Surabaya",
      phone: "083456789012",
      emergency_contact: "Tono Wati (Ayah)",
      emergency_phone: "083456789013",
    });

    console.log("✅ Patient profiles created");

    // Create regimens for patients
    const regimen1 = await storage.createRegimen({
      patient_id: patient1.id,
      name: "TB Intensive Phase",
      phase: "intensive",
      start_date: new Date(),
      end_date: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days
      is_active: true,
    });

    const regimen2 = await storage.createRegimen({
      patient_id: patient2.id,
      name: "TB Continuation Phase",
      phase: "continuation",
      start_date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000), // Started 60 days ago
      end_date: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000), // 120 more days
      is_active: true,
    });

    const regimen3 = await storage.createRegimen({
      patient_id: patient3.id,
      name: "TB Intensive Phase",
      phase: "intensive",
      start_date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), // Started 15 days ago
      end_date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 more days
      is_active: true,
    });

    console.log("✅ Regimens created");

    // Create medications
    await storage.createMedication({
      regimen_id: regimen1.id,
      name: "Rifampin + Isoniazid + Ethambutol + Pyrazinamide",
      dosage: "600mg + 300mg + 800mg + 1500mg",
      frequency: "1x daily",
      schedule: ["08:00"],
      instructions: "Minum dengan makanan di pagi hari, jangan bersama susu",
    });

    await storage.createMedication({
      regimen_id: regimen2.id,
      name: "Rifampin + Isoniazid",
      dosage: "600mg + 300mg",
      frequency: "1x daily",
      schedule: ["08:00"],
      instructions: "Minum dengan makanan di pagi hari",
    });

    await storage.createMedication({
      regimen_id: regimen3.id,
      name: "Rifampin + Isoniazid + Ethambutol + Pyrazinamide",
      dosage: "600mg + 300mg + 800mg + 1500mg",
      frequency: "1x daily",
      schedule: ["08:00"],
      instructions: "Minum dengan makanan di pagi hari, hindari alkohol",
    });

    console.log("✅ Medications created");

    // Create sample complaints
    await storage.createComplaint({
      patient_id: patient1.id,
      text: "Saya mengalami mual setelah minum obat pagi ini. Apakah ini normal?",
    });

    await storage.createComplaint({
      patient_id: patient2.id,
      text: "Batuk saya masih berlanjut meskipun sudah minum obat selama 2 bulan. Apakah ini normal?",
    });

    await storage.createComplaint({
      patient_id: patient3.id,
      text: "Saya lupa minum obat kemarin pagi. Apa yang harus saya lakukan?",
    });

    console.log("✅ Complaints created");

    // Create sample appointments
    await storage.createAppointment({
      patient_id: patient1.id,
      doctor_id: doctorProfile.id,
      scheduled_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
      location: "RSUD Sihat Sentosa, Ruang Poli Paru",
      purpose: "Kontrol rutin fase intensif",
    });

    await storage.createAppointment({
      patient_id: patient2.id,
      doctor_id: doctorProfile.id,
      scheduled_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 2 weeks from now
      location: "RSUD Sihat Sentosa, Ruang Poli Paru",
      purpose: "Kontrol fase lanjutan",
    });

    await storage.createAppointment({
      patient_id: patient3.id,
      doctor_id: doctorProfile.id,
      scheduled_at: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 3 weeks from now
      location: "RSUD Sihat Sentosa, Ruang Poli Paru",
      purpose: "Evaluasi respons pengobatan",
    });

    console.log("✅ Appointments created");

    // Create education posts
    const educationPosts = [
      {
        title: "Apa itu Tuberkulosis (TB)?",
        body: "Tuberkulosis (TB) adalah penyakit infeksi yang disebabkan oleh bakteri Mycobacterium tuberculosis. Penyakit ini paling sering menyerang paru-paru, namun dapat juga menyerang organ tubuh lainnya.\\n\\nTB merupakan salah satu dari 10 penyebab kematian tertinggi di dunia dan menjadi pembunuh utama akibat agen infeksi tunggal. Setiap tahun, sekitar 10 juta orang jatuh sakit karena TB.\\n\\nKabar baiknya, TB dapat disembuhkan dan dicegah. Dengan pengobatan yang tepat dan konsisten, tingkat kesembuhan TB mencapai 85-90%.",
        category: "promotif" as const,
        author_id: doctorProfile.id,
      },
      {
        title: "Gejala-gejala TB yang Perlu Diwaspadai",
        body: "Mengenali gejala TB sejak dini sangat penting untuk mendapatkan pengobatan yang tepat. Gejala utama TB paru meliputi:\\n\\n1. Batuk berdahak selama 2-3 minggu atau lebih\\n2. Dahak bercampur darah\\n3. Sesak napas dan nyeri dada\\n4. Badan lemas dan mudah lelah\\n5. Nafsu makan menurun\\n6. Berat badan turun tanpa sebab yang jelas\\n7. Demam meriang lebih dari sebulan\\n8. Berkeringat malam tanpa aktivitas\\n\\nJika Anda mengalami gejala-gejala tersebut, segera periksakan diri ke fasilitas kesehatan terdekat.",
        category: "promotif" as const,
        author_id: doctorProfile.id,
      },
      {
        title: "Cara Mencegah Penularan TB",
        body: "TB dapat menular melalui udara ketika penderita TB paru batuk, bersin, atau berbicara. Berikut cara mencegah penularan TB:\\n\\n1. **Untuk Penderita TB:**\\n   - Tutup mulut dan hidung saat batuk/bersin\\n   - Gunakan masker saat berinteraksi dengan orang lain\\n   - Minum obat secara teratur sesuai anjuran dokter\\n   - Jangan meludah sembarangan\\n\\n2. **Untuk Orang Sehat:**\\n   - Hindari kontak dekat dengan penderita TB aktif\\n   - Jaga kebersihan dan kesehatan tubuh\\n   - Konsumsi makanan bergizi\\n   - Rutin berolahraga\\n   - Hindari rokok dan alkohol\\n\\nIngat, TB dapat dicegah dengan pola hidup sehat dan lingkungan yang bersih.",
        category: "preventif" as const,
        author_id: doctorProfile.id,
      },
      {
        title: "Pentingnya Minum Obat TB Secara Teratur",
        body: "Pengobatan TB memerlukan konsistensi dan kedisiplinan tinggi. Mengapa minum obat secara teratur sangat penting?\\n\\n1. **Membunuh Bakteri TB Secara Tuntas**\\n   Bakteri TB sangat kuat dan butuh waktu lama untuk mati. Pengobatan yang tidak teratur dapat membuat bakteri menjadi kebal (resisten).\\n\\n2. **Mencegah Kekambuhan**\\n   TB yang tidak diobati sampai tuntas dapat kambuh dan menjadi lebih sulit disembuhkan.\\n\\n3. **Mencegah Penularan**\\n   Dalam 2-4 minggu pengobatan yang teratur, penderita TB sudah tidak menular lagi.\\n\\n4. **Durasi Pengobatan:**\\n   - Fase intensif: 2-3 bulan (minum obat setiap hari)\\n   - Fase lanjutan: 4-6 bulan (minum obat 3x seminggu)\\n\\nJangan pernah berhenti minum obat meskipun sudah merasa sembuh!",
        category: "kuratif" as const,
        author_id: doctorProfile.id,
      },
      {
        title: "Tips Mengatasi Efek Samping Obat TB",
        body: "Obat TB dapat menimbulkan efek samping, namun jangan khawatir. Berikut tips mengatasinya:\\n\\n1. **Mual dan Muntah:**\\n   - Minum obat setelah makan\\n   - Makan dalam porsi kecil tapi sering\\n   - Hindari makanan pedas dan berlemak\\n\\n2. **Kehilangan Nafsu Makan:**\\n   - Pilih makanan favorit\\n   - Makan bersama keluarga\\n   - Konsumsi vitamin B kompleks\\n\\n3. **Perubahan Warna Urin:**\\n   - Normal terjadi (warna orange/kemerahan)\\n   - Perbanyak minum air putih\\n\\n4. **Gatal-gatal:**\\n   - Gunakan sabun lembut\\n   - Hindari pakaian ketat\\n   - Segera konsultasi ke dokter\\n\\nSelalu konsultasikan efek samping yang Anda rasakan kepada dokter atau petugas kesehatan.",
        category: "kuratif" as const,
        author_id: doctorProfile.id,
      },
      {
        title: "Kehidupan Setelah Sembuh dari TB",
        body: "Sembuh dari TB adalah pencapaian yang luar biasa! Berikut tips menjalani hidup sehat setelah sembuh dari TB:\\n\\n1. **Jaga Kesehatan Tubuh:**\\n   - Konsumsi makanan bergizi seimbang\\n   - Rutin berolahraga ringan\\n   - Istirahat yang cukup\\n   - Kelola stres dengan baik\\n\\n2. **Kontrol Rutin:**\\n   - Periksa kesehatan secara berkala\\n   - Pantau berat badan\\n   - Lakukan foto rontgen sesuai anjuran dokter\\n\\n3. **Hidup Produktif:**\\n   - Kembali bekerja/sekolah\\n   - Bersosialisasi dengan normal\\n   - Kejar cita-cita yang tertunda\\n\\n4. **Berbagi Pengalaman:**\\n   - Motivasi sesama penderita TB\\n   - Edukasi keluarga dan masyarakat\\n   - Jadi duta kesehatan di lingkungan\\n\\nIngat, TB tidak akan pernah kembali jika Anda menjaga kesehatan dengan baik!",
        category: "rehabilitatif" as const,
        author_id: doctorProfile.id,
      },
      {
        title: "Dukungan Keluarga dalam Penyembuhan TB",
        body: "Dukungan keluarga sangat penting dalam proses penyembuhan TB. Bagaimana keluarga dapat membantu?\\n\\n1. **Dukungan Emosional:**\\n   - Berikan semangat dan motivasi\\n   - Dengarkan keluh kesah penderita\\n   - Hindari stigma dan diskriminasi\\n   - Bantu mengatasi rasa malu atau depresi\\n\\n2. **Dukungan Praktis:**\\n   - Ingatkan jadwal minum obat\\n   - Antar ke kontrol dokter\\n   - Siapkan makanan bergizi\\n   - Jaga kebersihan lingkungan\\n\\n3. **Edukasi Keluarga:**\\n   - Pelajari tentang TB\\n   - Ketahui cara pencegahan penularan\\n   - Pahami proses pengobatan\\n   - Kenali efek samping obat\\n\\n4. **Ciptakan Lingkungan Positif:**\\n   - Ventilasi rumah yang baik\\n   - Aktivitas keluarga yang menyenangkan\\n   - Komunikasi yang terbuka\\n\\nBersama keluarga, penyembuhan TB akan lebih mudah dan cepat!",
        category: "community" as const,
        author_id: doctorProfile.id,
      },
    ];

    for (const post of educationPosts) {
      await storage.createEducationPost(post);
    }

    console.log("✅ Education posts created");

    // Create sample lab results
    await storage.createLabResult({
      patient_id: patient1.id,
      test_name: "Rontgen Thorax",
      result_text: "Gambaran infiltrat pada lobus atas paru kanan, konsisten dengan TB paru",
      taken_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
      uploaded_by: doctorProfile.id,
      file_path: "lab_results/patient1_rontgen_20250127.jpg",
    });

    await storage.createLabResult({
      patient_id: patient2.id,
      test_name: "Pemeriksaan Sputum BTA",
      result_text: "BTA negatif, menunjukkan respons baik terhadap pengobatan",
      taken_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      uploaded_by: doctorProfile.id,
      file_path: "lab_results/patient2_sputum_20250124.pdf",
    });

    console.log("✅ Lab results created");

    console.log("🎉 Data seeding completed successfully!");
    console.log("\n📝 Sample data created:");
    console.log("- 1 Doctor profile");
    console.log("- 3 Patient profiles with regimens");
    console.log("- 3 Medication schedules");
    console.log("- 3 Patient complaints");
    console.log("- 3 Appointments");
    console.log("- 7 Education posts");
    console.log("- 2 Lab results");
    console.log("\n🔐 Test credentials:");
    console.log("Doctor: dr.sihat@hospital.com (dr. Yogiek Febrilianto Sp.P) / password: doctor123");
    console.log("Patients: sari.patient@email.com, budi.patient@email.com, rina.patient@email.com / password: patient123");

  } catch (error) {
    console.error("❌ Error seeding data:", error);
    throw error;
  }
}

// Auto run seeding when module is loaded
seedData()
  .then(() => {
    console.log("✅ Seeding completed");
  })
  .catch((error) => {
    console.error("❌ Seeding failed:", error);
  });

export { seedData };