
"use strict";

/* =====================================
   1. DATA DAN PENYIMPANAN APLIKASI
===================================== */

const STORAGE_KEY = "jagaPremiumData";

const defaultData = {
  points: 0,
  postingDone: false,
  tabayyunDone: false,
  challengeChecked: [],
  challengeClaimed: []
};

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (!saved || typeof saved !== "object") {
      return { ...defaultData };
    }

    return {
      ...defaultData,
      ...saved,
      challengeChecked: Array.isArray(saved.challengeChecked)
        ? saved.challengeChecked : [],
      challengeClaimed: Array.isArray(saved.challengeClaimed)
        ? saved.challengeClaimed : []
    };
  } catch (error) {
    return { ...defaultData };
  }
}

let data = loadData();

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Penyimpanan tidak tersedia:", error);
  }

  updateDashboard();
}

/* =====================================
   2. SISTEM POIN
===================================== */

function addPoints(amount) {
  data.points += amount;
  saveData();
}

function updateDashboard() {
  document.getElementById("totalPoints").textContent = data.points;
  document.getElementById("achievementPoints").textContent =
    data.points + " poin";

  const badgeCount = [10, 40, 80].filter(
    threshold => data.points >= threshold
  ).length;

  document.getElementById("badgeCount").textContent = badgeCount;

  renderBadges();
}

/* =====================================
   3. FUNGSI MENAMPILKAN HASIL
===================================== */

function showResult(elementId, title, message, warning = false) {
  const container = document.getElementById(elementId);

  container.replaceChildren();

  const card = document.createElement("div");
  card.className = warning
    ? "result-card warning"
    : "result-card";

  const heading = document.createElement("strong");
  heading.textContent = title;

  const paragraph = document.createElement("p");
  paragraph.textContent = message;

  card.append(heading, paragraph);
  container.appendChild(card);
}

/* =====================================
   4. NAVIGASI HALAMAN
===================================== */

function navigate() {
  const pageId = location.hash.slice(1) || "beranda";

  const pages = document.querySelectorAll(".page");
  const navLinks = document.querySelectorAll(".nav-link");

  let pageFound = false;

  pages.forEach(page => {
    const active = page.id === pageId;
    page.classList.toggle("active", active);

    if (active) pageFound = true;
  });

  if (!pageFound) {
    location.hash = "beranda";
    return;
  }

  navLinks.forEach(link => {
    const active = link.getAttribute("href") === "#" + pageId;
    link.classList.toggle("active", active);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

window.addEventListener("hashchange", navigate);

/* =====================================
   5. FITUR CEK SEBELUM POSTING
===================================== */

document.getElementById("checkPosting").addEventListener("click", () => {
  const contentType = document.getElementById("contentType").value;

  const checks = [
    ...document.querySelectorAll("#postingChecks input")
  ];

  const completed = checks.filter(item => item.checked).length;

  if (!contentType) {
    showResult(
      "postingResult",
      "Pilih jenis konten terlebih dahulu",
      "Silakan pilih jenis konten yang ingin kamu periksa.",
      true
    );
    return;
  }

  if (completed < checks.length) {
    showResult(
      "postingResult",
      "Konten perlu diperiksa kembali",
      `Kamu baru memeriksa ${completed} dari 5 pertanyaan. Lengkapi pemeriksaan sebelum membagikan konten.`,
      true
    );
    return;
  }

  showResult(
    "postingResult",
    "✓ Pemeriksaan selesai",
    "Kamu telah memeriksa semua pertanyaan. Pastikan izin, privasi, konteks, dan dampak konten sebelum membagikannya."
  );

  if (!data.postingDone) {
    data.postingDone = true;
    addPoints(10);
  }
});

/* =====================================
   6. FITUR PANDUAN TABAYYUN
===================================== */

document.getElementById("checkTabayyun").addEventListener("click", () => {
  const checks = [
    ...document.querySelectorAll("#tabayyunChecks input")
  ];

  const completed = checks.filter(item => item.checked).length;

  if (completed < checks.length) {
    showResult(
      "tabayyunResult",
      "Pemeriksaan belum lengkap",
      `Kamu telah memeriksa ${completed} dari 5 aspek. Periksa sumber, bukti, konteks, dan dampak informasi terlebih dahulu.`,
      true
    );
    return;
  }

  showResult(
    "tabayyunResult",
    "✓ Panduan selesai diperiksa",
    "Kamu telah memeriksa lima aspek tabayyun. Tetap gunakan sumber tepercaya dan jangan menyebarkan informasi yang belum jelas."
  );

  if (!data.tabayyunDone) {
    data.tabayyunDone = true;
    addPoints(10);
  }
});

/* =====================================
   7. FITUR UBAH KOMENTAR
===================================== */

const commentAlternatives = {
  "1": "Mungkin ada hal yang bisa diperbaiki. Mari kita diskusikan dengan baik.",
  "2": "Terima kasih atas pendapatmu. Mari kita saling menghargai batasan pribadi.",
  "3": "Jika ada masalah, sebaiknya diselesaikan secara pribadi tanpa membuka aib."
};

document.getElementById("rewriteComment").addEventListener("click", () => {
  const selected = document.getElementById("commentChoice").value;

  if (!selected) {
    showResult(
      "commentResult",
      "Pilih komentar terlebih dahulu",
      "Silakan pilih salah satu contoh komentar untuk melihat alternatifnya.",
      true
    );
    return;
  }

  showResult(
    "commentResult",
    "✓ Alternatif komentar yang lebih santun",
    commentAlternatives[selected]
  );
});

/* =====================================
   8. PERIKSA KALIMAT SENDIRI
===================================== */

document.getElementById("reviewComment").addEventListener("click", () => {
  const comment = document.getElementById("ownComment").value.trim();

  if (!comment) {
    showResult(
      "ownCommentResult",
      "Kalimat masih kosong",
      "Silakan tuliskan kalimat yang ingin kamu periksa.",
      true
    );
    return;
  }

  showResult(
    "ownCommentResult",
    "Pengingat sebelum mengirim",
    "Pastikan kalimatmu tidak menghina, membuka privasi, menyebarkan tuduhan, atau mempermalukan orang lain. Jika ragu, ubah menjadi kalimat yang lebih santun."
  );
});

/* =====================================
   9. FITUR TANTANGAN 7 HARI
===================================== */

const missions = [
  "Tidak menyebarkan informasi pribadi orang lain.",
  "Memeriksa kebenaran informasi sebelum membagikannya.",
  "Menghindari komentar yang menghina atau merendahkan.",
  "Tidak menyebarkan screenshot percakapan pribadi.",
  "Menghargai privasi teman dan keluarga.",
  "Memberikan dukungan kepada orang yang dirugikan.",
  "Menerapkan kebiasaan bermedia sosial secara bijak."
];

function renderChallenges() {
  const container = document.getElementById("challengeList");

  container.innerHTML = missions.map((mission, index) => {
    const checked = data.challengeChecked.includes(index);

    return `
      <label class="challenge-item ${checked ? "done" : ""}">
        <input
          type="checkbox"
          data-day="${index}"
          ${checked ? "checked" : ""}
        >
        <div>
          <b>Hari ${index + 1}</b>
          <div>${mission}</div>
          <span>${checked ? "Selesai ✓" : "Belum diselesaikan"}</span>
        </div>
      </label>
    `;
  }).join("");

  const total = data.challengeChecked.length;

  document.getElementById("challengeProgress").textContent =
    `${total}/7 hari`;

  document.getElementById("progressBar").style.width =
    `${(total / 7) * 100}%`;
}

document.getElementById("challengeList").addEventListener("change", event => {
  if (event.target.type !== "checkbox") return;

  const day = Number(event.target.dataset.day);

  if (!Number.isInteger(day) || day < 0 || day > 6) return;

  if (event.target.checked) {
    if (!data.challengeChecked.includes(day)) {
      data.challengeChecked.push(day);
    }

    // Poin hanya diberikan sekali untuk setiap hari.
    if (!data.challengeClaimed.includes(day)) {
      data.challengeClaimed.push(day);
      data.points += 10;
    }
  } else {
    data.challengeChecked = data.challengeChecked.filter(
      item => item !== day
    );
  }

  saveData();
  renderChallenges();
});

/* =====================================
   10. FITUR LENCANA PENCAPAIAN
===================================== */

function renderBadges() {
  const badges = [
    {
      points: 10,
      name: "Langkah Pertama",
      icon: "🌱",
      description: "Raih 10 poin."
    },
    {
      points: 40,
      name: "Sahabat Privasi",
      icon: "🛡️",
      description: "Raih 40 poin."
    },
    {
      points: 80,
      name: "Penjaga Kehormatan",
      icon: "🏆",
      description: "Raih 80 poin."
    }
  ];

  const container = document.getElementById("badgeList");

  container.innerHTML = badges.map(badge => {
    const unlocked = data.points >= badge.points;

    return `
      <article class="badge-card ${unlocked ? "" : "locked"}">
        <span>${unlocked ? badge.icon : "🔒"}</span>
        <b>${badge.name}</b>
        <small>${unlocked ? "Berhasil dibuka!" : badge.description}</small>
      </article>
    `;
  }).join("");
}

/* =====================================
   11. MODE GELAP
===================================== */

const themeButton = document.getElementById("themeButton");

if (localStorage.getItem("jagaTheme") === "dark") {
  document.body.classList.add("dark");
}

themeButton.addEventListener("click", () => {
  document.body.classList.toggle("dark");

  const theme = document.body.classList.contains("dark")
    ? "dark"
    : "light";

  localStorage.setItem("jagaTheme", theme);
});

/* =====================================
   12. MENJALANKAN APLIKASI
===================================== */

function startApp() {
  navigate();
  renderChallenges();
  updateDashboard();
}

startApp();

/* =====================================
   13. PWA / SERVICE WORKER
===================================== */

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .catch(error => {
        console.error("Service worker gagal:", error);
      });
  });
}
