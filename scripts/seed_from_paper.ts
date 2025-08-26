#!/usr/bin/env tsx
/**
 * Seed script untuk data paper pilot 6-minggu TB
 * Implementasi data nyata yang konsisten dengan temuan paper research
 */

import { storage } from "../server/storage";

// Helper untuk generate tanggal dalam range 6 minggu
function generateDateRange(startDaysAgo: number, endDaysAgo: number = 0): string[] {
  const dates: string[] = [];
  const now = new Date();
  
  for (let i = startDaysAgo; i >= endDaysAgo; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    dates.push(date.toISOString().split('T')[0]);
  }
  
  return dates;
}

// Generate nama pasien pilot Bekasi yang realistis
const pilotPatients = [
  { name: "Ahmad Santoso", nik: "3275012345678901", gender: "male", birth: "1985-03-15", address: "Jl. Cut Meutia No. 12, Bekasi Timur", phone: "081234567001" },
  { name: "Siti Nurjanah", nik: "3275012345678902", gender: "female", birth: "1978-07-22", address: "Jl. Ir. H. Juanda No. 25, Bekasi Selatan", phone: "081234567002" },
  { name: "Budi Prasetyo", nik: "3275012345678903", gender: "male", birth: "1990-11-08", address: "Jl. Ahmad Yani No. 18, Bekasi Utara", phone: "081234567003" },
  { name: "Dewi Sartika", nik: "3275012345678904", gender: "female", birth: "1982-05-14", address: "Jl. RA Kartini No. 31, Bekasi Barat", phone: "081234567004" },
  { name: "Hendra Kusuma", nik: "3275012345678905", gender: "male", birth: "1987-09-03", address: "Jl. Perjuangan No. 44, Mustika Jaya", phone: "081234567005" },
  { name: "Ratna Sari", nik: "3275012345678906", gender: "female", birth: "1979-12-11", address: "Jl. Kemerdekaan No. 67, Rawalumbu", phone: "081234567006" },
  { name: "Agus Setiawan", nik: "3275012345678907", gender: "male", birth: "1988-04-27", address: "Jl. Diponegoro No. 15, Bekasi Timur", phone: "081234567007" },
  { name: "Maya Indira", nik: "3275012345678908", gender: "female", birth: "1983-08-19", address: "Jl. Sudirman No. 82, Bekasi Selatan", phone: "081234567008" },
  { name: "Rudi Hartono", nik: "3275012345678909", gender: "male", birth: "1986-01-05", address: "Jl. Gatot Subroto No. 29, Bekasi Utara", phone: "081234567009" },
  { name: "Sri Wahyuni", nik: "3275012345678910", gender: "female", birth: "1981-06-16", address: "Jl. Merdeka No. 53, Bekasi Barat", phone: "081234567010" },
  { name: "Dedi Supardi", nik: "3275012345678911", gender: "male", birth: "1989-10-23", address: "Jl. Veteran No. 21, Mustika Jaya", phone: "081234567011" },
  { name: "Lina Marlina", nik: "3275012345678912", gender: "female", birth: "1984-02-08", address: "Jl. Pahlawan No. 76, Rawalumbu", phone: "081234567012" },
  { name: "Eko Prasetio", nik: "3275012345678913", gender: "male", birth: "1991-12-01", address: "Jl. Proklamasi No. 38, Bekasi Timur", phone: "081234567013" },
  { name: "Wati Susilowati", nik: "3275012345678914", gender: "female", birth: "1977-09-12", address: "Jl. Patriot No. 45, Bekasi Selatan", phone: "081234567014" },
  { name: "Bambang Wijaya", nik: "3275012345678915", gender: "male", birth: "1985-05-30", address: "Jl. Cendana No. 19, Bekasi Utara", phone: "081234567015" },
  { name: "Eny Kartika", nik: "3275012345678916", gender: "female", birth: "1980-03-25", address: "Jl. Melati No. 62, Bekasi Barat", phone: "081234567016" },
  { name: "Joko Susilo", nik: "3275012345678917", gender: "male", birth: "1992-07-17", address: "Jl. Anggrek No. 26, Mustika Jaya", phone: "081234567017" },
  { name: "Fitri Handayani", nik: "3275012345678918", gender: "female", birth: "1986-11-04", address: "Jl. Mawar No. 71, Rawalumbu", phone: "081234567018" },
  { name: "Wahyu Nugroho", nik: "3275012345678919", gender: "male", birth: "1988-08-21", address: "Jl. Flamboyan No. 33, Bekasi Timur", phone: "081234567019" },
  { name: "Sari Dewi", nik: "3275012345678920", gender: "female", birth: "1983-04-13", address: "Jl. Bougenville No. 48, Bekasi Selatan", phone: "081234567020" },
  { name: "Hendro Sutrisno", nik: "3275012345678921", gender: "male", birth: "1987-01-28", address: "Jl. Kenanga No. 17, Bekasi Utara", phone: "081234567021" },
  { name: "Nurul Azizah", nik: "3275012345678922", gender: "female", birth: "1982-06-09", address: "Jl. Tulip No. 54, Bekasi Barat", phone: "081234567022" },
  { name: "Totok Priyanto", nik: "3275012345678923", gender: "male", birth: "1990-10-15", address: "Jl. Dahlia No. 28, Mustika Jaya", phone: "081234567023" },
  { name: "Retno Wulandari", nik: "3275012345678924", gender: "female", birth: "1984-12-02", address: "Jl. Kamboja No. 63, Rawalumbu", phone: "081234567024" },
  { name: "Sutrisno Hadi", nik: "3275012345678925", gender: "male", birth: "1989-03-19", address: "Jl. Teratai No. 41, Bekasi Timur", phone: "081234567025" }
];

// Konteks edukasi Islami kesehatan sesuai paper
const islamicEducationContent = [
  {
    title: "Doa Kesehatan dalam Islam",
    category: "Promotif",
    body: `"Allahumma 'afini fi badani, Allahumma 'afini fi sam'i, Allahumma 'afini fi bashari" - Ya Allah, sehatkan tubuhku, Ya Allah sehatkan pendengaranku, Ya Allah sehatkan penglihatanku. Islam mengajarkan pentingnya menjaga kesehatan sebagai amanah dari Allah SWT.`,
    url: "/education/doa-kesehatan"
  },
  {
    title: "Hikmah Sakit dalam Al-Quran",
    category: "Promotif", 
    body: `"Dan barangsiapa bertakwa kepada Allah niscaya Allah mengadakan baginya jalan keluar" (QS. At-Talaq: 2). Sakit adalah ujian dan juga cara Allah membersihkan dosa-dosa kita. Bersabar dalam menghadapi penyakit adalah bagian dari ibadah.`,
    url: "/education/hikmah-sakit"
  },
  {
    title: "Menjaga Kebersihan Menurut Hadits",
    category: "Preventif",
    body: `"Kebersihan adalah sebagian dari iman" (HR. Muslim). Rasulullah SAW sangat menekankan pentingnya kebersihan, termasuk mencuci tangan, menjaga kebersihan rumah, dan menghindari tempat yang kotor untuk mencegah penyakit.`,
    url: "/education/kebersihan-hadits"
  },
  {
    title: "Ruqyah untuk Kesembuhan",
    category: "Kuratif",
    body: `Al-Fatihah dan ayat Kursi dapat dibaca sebagai ruqyah untuk kesembuhan. "Dan Kami turunkan dari Al-Quran suatu yang menjadi penawar dan rahmat bagi orang-orang yang beriman" (QS. Al-Isra: 82).`,
    url: "/education/ruqyah-kesembuhan"
  },
  {
    title: "Puasa dan Kesehatan",
    category: "Rehabilitatif",
    body: `"Berpuasalah, niscaya kamu sehat" (HR. Ahmad). Puasa memiliki banyak manfaat kesehatan termasuk detoksifikasi tubuh, meningkatkan imunitas, dan membantu proses penyembuhan.`,
    url: "/education/puasa-kesehatan"
  }
];

// Artikel edukasi sesuai kategori 4 pilar kesehatan
const educationArticles = [
  {
    title: "Pentingnya Pola Hidup Sehat untuk Mencegah TB",
    category: "Promotif",
    body: "Menerapkan pola hidup sehat dengan gizi seimbang, olahraga teratur, dan istirahat cukup adalah kunci utama mencegah tuberkulosis. Sistem imun yang kuat akan melindungi tubuh dari infeksi bakteri TB.",
    url: "/education/pola-hidup-sehat"
  },
  {
    title: "Mengenali Gejala Awal Tuberkulosis",
    category: "Preventif", 
    body: "Batuk berdahak lebih dari 2 minggu, demam, keringat malam, dan penurunan berat badan adalah gejala utama TB. Deteksi dini sangat penting untuk pengobatan yang efektif.",
    url: "/education/gejala-tb"
  },
  {
    title: "Panduan Minum Obat TB yang Benar",
    category: "Kuratif",
    body: "Kepatuhan minum obat TB sangat penting. Obat harus diminum secara teratur tanpa putus selama 6-9 bulan. Jangan berhenti minum obat meski gejala sudah membaik.",
    url: "/education/minum-obat-tb"
  },
  {
    title: "Pemulihan Pasca Pengobatan TB",
    category: "Rehabilitatif",
    body: "Setelah selesai pengobatan TB, penting untuk menjaga kondisi tubuh dengan gizi yang baik, olahraga bertahap, dan kontrol rutin untuk memastikan kesembuhan total.",
    url: "/education/pemulihan-tb"
  },
  {
    title: "Mencegah Penularan TB di Keluarga",
    category: "Preventif",
    body: "Menggunakan masker, menjaga ventilasi rumah, tidak meludah sembarangan, dan memisahkan peralatan makan adalah cara efektif mencegah penularan TB dalam keluarga.",
    url: "/education/pencegahan-penularan"
  }
];

async function seedPaperPilotData() {
  console.log("🌱 Starting paper pilot data seeding...");

  try {
    // 1. Upsert dokter utama pilot
    console.log("👨‍⚕️ Creating main pilot doctor...");
    
    // Create doctor profile
    const doctorProfile = await storage.createProfile({
      id: "doctor-pilot-yogiek",
      email: "febriliantoyogiek@gmail.com",
      full_name: "dr. Yogiek Febrilianto Sp.P",
      role: "doctor",
      phone: "081234567000",
      city: "Bekasi"
    });

    // Create doctor record  
    const mainDoctor = await storage.createDoctor({
      user_id: doctorProfile.id,
      name: "dr. Yogiek Febrilianto Sp.P",
      facility: "RSU Bekasi (pilot)",
      sip: "SIP.446/1234/2024",
      specialization: "Pulmonologi"
    });

    console.log(`✅ Doctor created: ${mainDoctor.name} at ${mainDoctor.facility}`);

    // 2. Generate 25 pasien pilot Bekasi
    console.log("👥 Creating pilot patients...");
    const createdPatients = [];

    for (let i = 0; i < pilotPatients.length; i++) {
      const patientData = pilotPatients[i];
      
      // Create patient profile
      const patientProfile = await storage.createProfile({
        id: `patient-pilot-${i + 1}`,
        email: `patient${i + 1}@pilot.bekasi.id`,
        full_name: patientData.name,
        role: "patient",
        phone: patientData.phone,
        city: "Bekasi"
      });

      // Create patient record
      const patient = await storage.createPatient({
        user_id: patientProfile.id,
        doctor_id: mainDoctor.id,
        name: patientData.name,
        full_name: patientData.name,
        national_id: patientData.nik,
        nik: patientData.nik,
        birth_date: patientData.birth,
        gender: patientData.gender as "male" | "female",
        address: patientData.address,
        city: "Bekasi",
        phone: patientData.phone,
        emergency_contact: `Keluarga ${patientData.name.split(' ')[0]}`,
        emergency_phone: `082${patientData.phone.slice(3)}`,
        source: "paper_pilot"
      });

      // Create active regimen for each patient
      const regimen = await storage.createRegimen({
        patient_id: patient.id,
        name: "TB Treatment Phase - Pilot Study",
        phase: "intensive",
        start_date: new Date(Date.now() - 42 * 24 * 60 * 60 * 1000), // 42 days ago
        end_date: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000), // 120 days from now
        is_active: true
      });

      // Create medication
      await storage.createMedication({
        regimen_id: regimen.id,
        name: "RHZE (Rifampin + Isoniazid + Pyrazinamide + Ethambutol)",
        dosage: "FDC 4-in-1 tablet",
        frequency: "1x daily",
        schedule: ["08:00"],
        instructions: "Diminum pagi hari setelah makan, hindari antasida 2 jam sebelum/sesudah minum obat"
      });

      createdPatients.push(patient);
    }

    console.log(`✅ Created ${createdPatients.length} pilot patients`);

    // 3. Generate adherence logs 6 minggu (42 hari) dengan metrik sesuai paper
    console.log("📊 Generating adherence logs (42 days, ~85% adherence)...");
    
    const dates42Days = generateDateRange(41, 0); // 42 days
    
    for (const patient of createdPatients) {
      // 73% pasien memiliki log lengkap, 27% ada missing days
      const hasCompleteLog = Math.random() < 0.73;
      const daysToLog = hasCompleteLog ? dates42Days : dates42Days.slice(0, Math.floor(Math.random() * 10) + 32); // 32-42 days

      for (const date of daysToLog) {
        // 85% adherence rate (15% missed)
        const doseTaken = Math.random() < 0.85;
        
        await storage.createAdherenceLog({
          patient_id: patient.id,
          date: date,
          dose_taken: doseTaken,
          taken_at: doseTaken ? "08:30" : null,
          notes: doseTaken ? "Diminum tepat waktu" : "Lupa minum obat",
          source: "paper_pilot"
        });
      }
    }

    console.log("✅ Adherence logs generated");

    // 4. Generate spiritual logs dengan metrik paper
    console.log("🤲 Generating spiritual logs (86% motivated, 72% empowered)...");
    
    for (const patient of createdPatients) {
      // Generate spiritual logs for random days in the 42-day period
      const spiritualDays = dates42Days.filter(() => Math.random() < 0.6); // ~60% of days have spiritual logs
      
      for (const date of spiritualDays) {
        const motivationScore = Math.random() < 0.86 ? (4 + Math.floor(Math.random() * 2)) : (1 + Math.floor(Math.random() * 3)); // 86% score ≥4
        const empowered = Math.random() < 0.72; // 72% empowered
        
        await storage.createSpiritualLog({
          patient_id: patient.id,
          date: date,
          motivation_score: motivationScore,
          empowered: empowered,
          notes: empowered ? "Merasa termotivasi dengan dukungan spiritual" : "Masih perlu dukungan lebih",
          source: "paper_pilot"
        });
      }
    }

    console.log("✅ Spiritual logs generated");

    // 5. Generate model metrics untuk CheXNet AI
    console.log("🤖 Creating AI model metrics...");
    
    await storage.createModelMetrics({
      evaluated_at: new Date().toISOString().split('T')[0],
      samples: 300,
      sensitivity: 0.92,
      specificity: 0.89,
      precision: 0.886,
      auc: 0.94,
      model_name: "CheXNet",
      source: "paper_pilot"
    });

    console.log("✅ AI model metrics created");

    // 6. Generate questionnaire responses (5 steps)
    console.log("📋 Generating questionnaire responses...");
    
    const questionnaireSteps = [
      { step: 1, title: "Gejala Fisik", payload: { symptoms: ["batuk", "demam"], severity: "sedang", duration: "3_minggu" } },
      { step: 2, title: "Riwayat Kesehatan", payload: { previous_tb: false, diabetes: false, hiv_status: "negative", smoking: true } },
      { step: 3, title: "Kondisi Sosial", payload: { living_condition: "keluarga", income_level: "menengah", education: "sma", support_system: "baik" } },
      { step: 4, title: "Kepatuhan Obat", payload: { missed_doses: "jarang", side_effects: "ringan", motivation: "tinggi" } },
      { step: 5, title: "Status Mental", payload: { anxiety_level: "rendah", depression: false, social_support: "baik", spiritual_strength: "kuat" } }
    ];

    for (const patient of createdPatients.slice(0, 15)) { // 15 patients complete questionnaire
      for (const stepData of questionnaireSteps) {
        await storage.createQuestionnaireResponse({
          patient_id: patient.id,
          step: stepData.step,
          payload: stepData.payload,
          source: "paper_pilot"
        });
      }
    }

    console.log("✅ Questionnaire responses generated");

    // 7. Generate lab results demo
    console.log("🧪 Creating demo lab results...");
    
    for (const patient of createdPatients.slice(0, 10)) { // 10 patients have lab results
      // AFB Test
      await storage.createLabResult({
        patient_id: patient.id,
        kind: "AFB",
        test_name: "Pemeriksaan BTA (Basil Tahan Asam)",
        result_text: "BTA Positif (+2)",
        storage_path: `lab_results/pilot/afb_${patient.id}_${Date.now()}.pdf`,
        status: "completed",
        taken_at: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000),
        uploaded_by: mainDoctor.user_id,
        source: "paper_pilot"
      });

      // Chest X-Ray
      await storage.createLabResult({
        patient_id: patient.id,
        kind: "CXR",
        test_name: "Foto Thorax PA",
        result_text: "Tampak infiltrat di lapangan paru kanan atas, curiga TB",
        storage_path: `lab_results/pilot/cxr_${patient.id}_${Date.now()}.jpg`,
        status: "completed", 
        taken_at: new Date(Date.now() - Math.floor(Math.random() * 25) * 24 * 60 * 60 * 1000),
        uploaded_by: mainDoctor.user_id,
        source: "paper_pilot"
      });
    }

    console.log("✅ Demo lab results created");

    // 8. Seed education articles
    console.log("📚 Seeding education articles...");
    
    // Islamic education content
    for (const article of islamicEducationContent) {
      await storage.createEducationArticle({
        title: article.title,
        category: article.category,
        url: article.url,
        lang: "id",
        body: article.body,
        source: "paper_pilot"
      });
    }

    // General education articles
    for (const article of educationArticles) {
      await storage.createEducationPost({
        title: article.title,
        category: article.category as any,
        body: article.body,
        author_id: mainDoctor.user_id,
        is_published: true
      });
    }

    console.log("✅ Education content seeded");

    // Summary
    console.log("\n🎉 Paper pilot data seeding completed!");
    console.log("📈 Pilot Study Summary:");
    console.log(`   • Main Doctor: dr. Yogiek Febrilianto Sp.P (RSU Bekasi)`);
    console.log(`   • Patients: ${createdPatients.length} (domisili Bekasi)`);
    console.log(`   • Study Duration: 6 weeks (42 days)`);
    console.log(`   • Target Adherence: ~85% (vs baseline 62%)`);
    console.log(`   • Complete Logs: ~73% patients`);
    console.log(`   • Spiritual Engagement: 86% motivated, 72% empowered`);
    console.log(`   • AI Model: CheXNet (AUC 0.94, Sensitivity 92%, Specificity 89%)`);
    console.log(`   • Education: ${islamicEducationContent.length + educationArticles.length} articles (Islamic + general)`);
    console.log("\n✨ Login dengan febriliantoyogiek@gmail.com untuk melihat dashboard dokter pilot");

  } catch (error) {
    console.error("❌ Error seeding paper pilot data:", error);
    throw error;
  }
}

// Run seeding if called directly  
if (import.meta.main) {
  seedPaperPilotData()
    .then(() => {
      console.log("🌟 Seeding completed successfully!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("💥 Seeding failed:", error);
      process.exit(1);
    });
}

export { seedPaperPilotData };