const GALLERY = {
  screens: {
    src: './assets/screens.webp',
    alt: 'Six screens: the gate, the student ID, the campus, the notebooks of Year 1, the places to hang out, and a professor in front of the blackboard',
    caption:
      '<strong>Campus &amp; ID:</strong> The university gate, custom 3D student ID, four-floor campus hub, Year 1 spiral notebooks, Tambay directory, and a professor at the blackboard.',
  },
  lessons: {
    src: './assets/lessons.webp',
    alt: 'Six lessons: an app with its server on two phones, a Linux terminal, an Express server that answers, a processor step by step, a perspective to play with, and the commits of Git',
    caption:
      '<strong>Labs &amp; Machines:</strong> Dual-phone app + server lab, Linux terminal, live Express server, step-by-step Assembly CPU, interactive perspective diagram, and Git merge commits.',
  },
  places: {
    src: './assets/places.webp',
    alt: 'Six moments: the canteen, Manang and her notebook, inside of the LRT, a penalty against the dog, a lady in white in the library, and the professors at their desks',
    caption:
      '<strong>3D Tambay:</strong> Walk around the canteen, talk to Manang about her debt notebook, ride the LRT, take a penalty against Inu, meet Ate Luz in the library, and visit the faculty room.',
  },
};

const LANGUAGES = {
  java: {
    file: 'CanteenTotal.java',
    code: `public class CanteenTotal {
  public static void main(String[] args) {
    int price = 55;
    int qty = 3;
    int total = price * qty;
    System.out.println("Total: " + total);
  }
}`,
  },
  python: {
    file: 'canteen_total.py',
    code: `price = 55
qty = 3
total = price * qty
print(f"Total: {total}")`,
  },
  ts: {
    file: 'canteenTotal.ts',
    code: `const price: number = 55;
const qty: number = 3;
const total: number = price * qty;
console.log(\`Total: \${total}\`);`,
  },
  csharp: {
    file: 'CanteenTotal.cs',
    code: `int price = 55;
int qty = 3;
int total = price * qty;
Console.WriteLine($"Total: {total}");`,
  },
  go: {
    file: 'canteen_total.go',
    code: `package main

import "fmt"

func main() {
  price := 55
  qty := 3
  total := price * qty
  fmt.Printf("Total: %d\\n", total)
}`,
  },
  php: {
    file: 'canteen_total.php',
    code: `<?php
$price = 55;
$qty = 3;
$total = $price * $qty;
echo "Total: {$total}\\n";`,
  },
  rust: {
    file: 'canteen_total.rs',
    code: `fn main() {
    let price = 55;
    let qty = 3;
    let total = price * qty;
    println!("Total: {}", total);
}`,
  },
};

const SUBJECTS = [
  { year: 1, name: 'Fundamentals of Programming', details: '12 classes, 4 labs, 3 quizzes, midterm, project, final', multi: true },
  { year: 1, name: 'Introduction to Computing', details: '11 classes, 2 labs, 2 quizzes, midterm, final' },
  { year: 1, name: 'Hardware, Software and Peripheral Installation', details: '11 classes, 2 labs, 2 quizzes, midterm, project, final' },
  { year: 1, name: 'Intermediate Programming', details: '12 classes, 2 labs, 2 quizzes, midterm, project, final', multi: true },
  { year: 1, name: 'Git and GitHub', details: '13 classes, 2 labs, 2 quizzes, midterm, project, final' },
  { year: 1, name: 'Discrete Structures 1', details: '13 classes, 2 labs, 2 quizzes, midterm, final' },
  { year: 1, name: 'Object-Oriented Programming', details: '13 classes, 2 labs, 2 quizzes, midterm, project, final', multi: true },

  { year: 2, name: 'Data Structures and Algorithms', details: '15 classes, 3 labs, 2 quizzes, midterm, project, final', multi: true },
  { year: 2, name: 'Platform Technologies', details: '12 classes, 2 labs, 2 quizzes, midterm, final' },
  { year: 2, name: 'Living in the IT Era', details: '10 classes, 1 lab, 2 quizzes, midterm, final' },
  { year: 2, name: 'Information Management', details: '12 classes, 2 labs, 2 quizzes, midterm, project, final' },
  { year: 2, name: 'Social and Professional Issues', details: '12 classes, 1 lab, 2 quizzes, midterm, final' },
  { year: 2, name: 'Applications Development and Emerging Technologies', details: '13 classes, 1 lab, 2 quizzes, midterm, project, final' },
  { year: 2, name: 'Computer Organization and Architecture', details: '12 classes, 2 labs, 2 quizzes, midterm, final' },
  { year: 2, name: 'Operating Systems', details: '13 classes, 2 labs, 2 quizzes, midterm, project, final' },
  { year: 2, name: 'Database Systems', details: '12 classes, 1 lab, 2 quizzes, midterm, project, final' },
  { year: 2, name: 'Basic Networking', details: '12 classes, 2 labs, 2 quizzes, midterm, final' },
  { year: 2, name: 'Web Systems and Technologies', details: '13 classes, 2 labs, 2 quizzes, midterm, project, final' },
  { year: 2, name: 'Quantitative Methods', details: '11 classes, 2 labs, 2 quizzes, midterm, final' },

  { year: 3, name: 'Multimedia Systems', details: '14 classes, 2 labs, 2 quizzes, midterm, project, final' },
  { year: 3, name: 'Advanced Networking', details: '14 classes, 2 labs, 2 quizzes, midterm, project, final' },
  { year: 3, name: 'Systems Integration and Architecture', details: '13 classes, 1 lab, 2 quizzes, midterm, project, final' },
  { year: 3, name: 'AI Prompt Engineering', details: '13 classes, 2 labs, 2 quizzes, midterm, project, final' },
  { year: 3, name: 'Integrative Programming and Technologies', details: '14 classes, 2 labs, 2 quizzes, midterm, project, final' },
  { year: 3, name: 'Project Management', details: '12 classes, 2 labs, 2 quizzes, midterm, project, final' },
  { year: 3, name: 'Systems Analysis and Design', details: '13 classes, 2 labs, 2 quizzes, midterm, project, final' },
  { year: 3, name: 'Information Assurance and Security', details: '14 classes, 2 labs, 2 quizzes, midterm, project, final' },
  { year: 3, name: 'Introduction to Human-Computer Interaction', details: '15 classes, 2 labs, 2 quizzes, midterm, project, final' },
  { year: 3, name: 'Advanced Multimedia Systems', details: '14 classes, 2 labs, 2 quizzes, midterm, project, final' },
  { year: 3, name: 'Mobile Programming', details: '14 classes, 2 labs, 2 quizzes, midterm, project, final' },

  { year: 4, name: 'Advanced Information Assurance and Security', details: '14 classes, 2 labs, 2 quizzes, midterm, project, final' },
  { year: 4, name: 'Web Programming', details: '16 classes, 2 labs, 2 quizzes, midterm, project, final' },
  { year: 4, name: 'Systems Administration and Maintenance', details: '15 classes, 2 labs, 2 quizzes, midterm, project, final' },
  { year: 4, name: 'Advanced Mobile Programming', details: '16 classes, 2 labs, 2 quizzes, midterm, project, final' },
  { year: 4, name: 'Advanced Web Programming', details: '16 classes, 2 labs, 2 quizzes, midterm, project, final' },
];

// Gallery tabs + lightbox
const galleryImg = document.getElementById('gallery-img');
const galleryCaption = document.getElementById('gallery-caption');
const galleryTabs = document.querySelectorAll('.tab-btn');
const zoomBtn = document.getElementById('gallery-zoom-btn');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxClose = document.getElementById('lightbox-close');
const lightboxBackdrop = document.getElementById('lightbox-backdrop');

let currentGalleryKey = 'screens';

galleryTabs.forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.gallery;
    const item = GALLERY[key];
    if (!item) return;
    currentGalleryKey = key;
    galleryTabs.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    galleryImg.src = item.src;
    galleryImg.alt = item.alt;
    galleryCaption.innerHTML = item.caption;
  });
});

function openLightbox() {
  const item = GALLERY[currentGalleryKey];
  lightboxImg.src = item.src;
  lightboxImg.alt = item.alt;
  lightboxCaption.innerHTML = item.caption;
  lightbox.hidden = false;
  document.body.style.overflow = 'hidden';
  lightboxClose.focus();
}

function closeLightbox() {
  lightbox.hidden = true;
  document.body.style.overflow = '';
}

zoomBtn.addEventListener('click', openLightbox);
lightboxClose.addEventListener('click', closeLightbox);
lightboxBackdrop.addEventListener('click', closeLightbox);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !lightbox.hidden) closeLightbox();
});

// 7-language switcher
const langBtns = document.querySelectorAll('.lang-btn');
const langFilename = document.getElementById('lang-filename');
const langCode = document.getElementById('lang-code');

function setLanguage(key) {
  const sample = LANGUAGES[key];
  if (!sample) return;
  langFilename.textContent = sample.file;
  langCode.textContent = sample.code;
  langBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.lang === key));
}

langBtns.forEach((btn) => {
  btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
});
setLanguage('java');

// 35-subject curriculum explorer
const subjectGrid = document.getElementById('subject-grid');
const subjectEmpty = document.getElementById('subject-empty');
const yearTabs = document.querySelectorAll('.year-tab');
const searchInput = document.getElementById('subject-search');

let activeYear = 'all';
let searchQuery = '';

function renderSubjects() {
  const q = searchQuery.trim().toLowerCase();
  const filtered = SUBJECTS.filter((s) => {
    const yearMatch = activeYear === 'all' || String(s.year) === activeYear;
    const textMatch = !q || s.name.toLowerCase().includes(q) || s.details.toLowerCase().includes(q);
    return yearMatch && textMatch;
  });

  subjectGrid.innerHTML = filtered
    .map(
      (s) => `
      <article class="subject-card" data-year="${s.year}">
        <div class="subject-meta">
          <span>YEAR ${s.year}</span>
          ${s.multi ? '<span class="subject-badge">7 languages</span>' : ''}
        </div>
        <h3>${s.name}</h3>
        <p>${s.details}</p>
      </article>`
    )
    .join('');

  subjectEmpty.hidden = filtered.length > 0;
}

yearTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    activeYear = tab.dataset.year;
    yearTabs.forEach((t) => t.classList.toggle('is-active', t === tab));
    renderSubjects();
  });
});

searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderSubjects();
});

renderSubjects();
