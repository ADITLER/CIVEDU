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
});
