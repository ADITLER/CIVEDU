document.addEventListener('DOMContentLoaded', () => {
  const app = document.getElementById('app');

  // App Header & Tab Bar
  const header = document.createElement('header');
  header.className = 'app-header';
  header.innerHTML = `
    <div class="top-bar">
      <h1>دراسة شاملة حول <span>النازية</span></h1>
    </div>
    <div class="tabs-container" id="tabs"></div>
  `;
  app.appendChild(header);

  // Main scrollable content wrapper
  const main = document.createElement('main');
  main.className = 'main-wrapper';
  app.appendChild(main);

  // Hero Section
  const hero = document.createElement('div');
  hero.className = 'mobile-hero';
  hero.innerHTML = `
    <h2>مشروع التربية المدنية</h2>
    <p>قراءة تحليلية معمقة في الجذور، الخصائص، الإيديولوجية، الآثار العالمية للنازية، وسقوط النظام وصولاً للعدالة الدولية.</p>
  `;
  main.appendChild(hero);

  const tabsContainer = document.getElementById('tabs');

  // Render Topics into App-Style Cards
  topics.forEach((topic, index) => {
    // Generate short tab name for the horizontal menu
    const titleParts = topic.title.replace(/[0-9]- /, '').split(' ');
    // Take the first one or two words to keep tabs highly readable on mobile
    let shortName = titleParts[0];
    if (titleParts.length > 1 && titleParts[0].length < 6) {
      shortName += ' ' + titleParts[1];
    }

    // Create Scrollable Tab Link
    const tab = document.createElement('a');
    tab.className = 'tab-btn';
    tab.textContent = shortName;
    tab.href = `#${topic.id}`;
    if (index === 0) tab.classList.add('active'); // Default active on load
    tabsContainer.appendChild(tab);

    // Create the Topic Card
    const card = document.createElement('article');
    card.id = topic.id;
    card.className = 'topic-card';

    // Card Header
    let cardHTML = `
      <div class="topic-header">
        <h3>${topic.title}</h3>
      </div>
    `;

    // Main Card Image
    if (topic.image) {
      cardHTML += `
        <div class="img-container">
          <img src="${topic.image}" alt="${topic.title}" loading="lazy">
        </div>
      `;
    }

    // Grid Images (e.g. for multiple images in a section)
    if (topic.images && topic.images.length > 0) {
      cardHTML += `<div class="multi-img-grid">`;
      topic.images.forEach(img => {
        cardHTML += `<img src="${img}" alt="${topic.title}" loading="lazy">`;
      });
      cardHTML += `</div>`;
    }

    // Card Body (Bulleted Items)
    cardHTML += `<div class="topic-body">`;
    if (topic.items) {
      cardHTML += `<ul class="card-list">`;
      topic.items.forEach(item => {
        cardHTML += `<li>${item}</li>`;
      });
      cardHTML += `</ul>`;
    }

    // Card Subsections
    if (topic.subsections) {
      topic.subsections.forEach(sub => {
        cardHTML += `
          <div class="mobile-subsection">
            <h4>${sub.subtitle}</h4>
            ${sub.image ? `<div class="img-container" style="margin-bottom:1.5rem; border-radius:8px; overflow:hidden;"><img src="${sub.image}" alt="${sub.subtitle}" loading="lazy"></div>` : ''}
            <ul class="card-list">
              ${sub.items.map(item => `<li>${item}</li>`).join('')}
            </ul>
          </div>
        `;
      });
    }

    cardHTML += `</div>`; // Close .topic-body
    card.innerHTML = cardHTML;
    main.appendChild(card);
  });

  // Footer
  const footer = document.createElement('footer');
  footer.innerHTML = '<p>مشروع التربية المدنية &copy; 2026</p>';
  main.appendChild(footer);

  // Intersection Observer for Active Tab Updating during scroll
  const observerOptions = {
    root: null,
    rootMargin: '-140px 0px -40% 0px', // Offset to account for the fixed header
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        document.querySelectorAll('.tab-btn').forEach(tab => {
          tab.classList.remove('active');
          if (tab.getAttribute('href') === `#${entry.target.id}`) {
            tab.classList.add('active');
            // Removed tab.scrollIntoView() here because calling it on an element 
            // inside a position:fixed header causes Android browsers to aggressively 
            // snap the entire page back to the top!
          }
        });
      }
    });
  }, observerOptions);

  document.querySelectorAll('.topic-card').forEach(card => observer.observe(card));

  // Smooth Scroll offset for Tabs
  document.querySelectorAll('.tab-btn').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      const targetEl = document.querySelector(targetId);

      // Calculate top scroll position, subtracting ~130px for the sticky header + tabs
      const y = targetEl.getBoundingClientRect().top + window.scrollY - 130;
      window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });

  // --- QUIZ LOGIC ---
  if (typeof quizData !== 'undefined' && quizData.length > 0) {
    // 1. Floating Action Button
    const quizFab = document.createElement('button');
    quizFab.className = 'quiz-fab';
    quizFab.innerHTML = 'اختبر معلوماتك 📝';
    document.body.appendChild(quizFab);

    // 2. Quiz Modal Container
    const quizModal = document.createElement('div');
    quizModal.className = 'quiz-modal';
    quizModal.innerHTML = `
      <div class="quiz-container">
        <button class="close-quiz-btn">&times;</button>
        <div id="quiz-content"></div>
      </div>
    `;
    document.body.appendChild(quizModal);

    // 3. Quiz State
    let currentQuestionIndex = 0;
    let score = 0;
    const contentEl = document.getElementById('quiz-content');
    const closeBtn = quizModal.querySelector('.close-quiz-btn');

    function openQuiz() {
      currentQuestionIndex = 0;
      score = 0;
      quizModal.classList.add('active');
      document.body.style.overflow = 'hidden'; // prevent background scrolling
      loadQuestion();
    }

    function closeQuiz() {
      quizModal.classList.remove('active');
      document.body.style.overflow = '';
    }

    function loadQuestion() {
      contentEl.innerHTML = `
          <div class="quiz-header">
            <h3>اختبار النازية</h3>
            <p>أجب عن الأسئلة التالية لاختبار ما تعلمته</p>
          </div>
          <div class="quiz-body">
            <div class="quiz-question" id="quiz-question-text"></div>
            <div class="quiz-options" id="quiz-options-container"></div>
            <div class="quiz-footer">
              <span class="quiz-score-text" id="quiz-progress-text"></span>
              <button class="quiz-next-btn" id="quiz-next-btn">التالي</button>
            </div>
          </div>
      `;

      const qEl = document.getElementById('quiz-question-text');
      const optsEl = document.getElementById('quiz-options-container');
      const progEl = document.getElementById('quiz-progress-text');
      const nxtBtn = document.getElementById('quiz-next-btn');
      
      const q = quizData[currentQuestionIndex];
      qEl.textContent = q.question;
      progEl.textContent = `السؤال ${currentQuestionIndex + 1} / ${quizData.length}`;
      
      let answered = false;

      q.options.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.className = 'quiz-btn';
        btn.textContent = opt;
        btn.onclick = () => {
          if (answered) return;
          answered = true;
          const allBtns = optsEl.querySelectorAll('.quiz-btn');
          allBtns.forEach(b => b.disabled = true);
          
          if (index === q.answer) {
            btn.classList.add('correct');
            score++;
          } else {
            btn.classList.add('wrong');
            allBtns[q.answer].classList.add('correct');
          }
          nxtBtn.classList.add('visible');
        };
        optsEl.appendChild(btn);
      });

      nxtBtn.addEventListener('click', () => {
        currentQuestionIndex++;
        if (currentQuestionIndex < quizData.length) {
          loadQuestion();
        } else {
          showResults();
        }
      });
    }

    function showResults() {
      let resultIcon = score === quizData.length ? '🏆' : (score > quizData.length / 2 ? '⭐' : '📚');
      let resultMessage = score === quizData.length ? 'ممتاز! لقد استوعبت كل التفاصيل بعناية.' : 
                         (score > quizData.length / 2 ? 'جيد جداً! لديك معرفة قوية بالتاريخ.' : 'حاول مرة أخرى لتحسين معلوماتك التاريخية.');

      contentEl.innerHTML = `
        <div class="quiz-result-container">
          <div class="quiz-result-icon">${resultIcon}</div>
          <h3 class="quiz-result-title">النتيجة النهائية</h3>
          <p class="quiz-result-desc">${resultMessage}</p>
          <div style="font-size: 3rem; color: var(--accent-gold); font-weight: bold; font-family: var(--font-heading); margin-bottom: 1.5rem;">
            ${score} / ${quizData.length}
          </div>
          <button class="quiz-restart-btn" id="quiz-restart-btn">إعادة الاختبار</button>
        </div>
      `;

      document.getElementById('quiz-restart-btn').addEventListener('click', () => {
        currentQuestionIndex = 0;
        score = 0;
        loadQuestion();
      });
    }

    quizFab.addEventListener('click', openQuiz);
    closeBtn.addEventListener('click', closeQuiz);
    quizModal.addEventListener('click', (e) => {
      if (e.target === quizModal) closeQuiz();
    });
  }
});