document.querySelectorAll('.dropdown').forEach((dropdown) => {
  const button = dropdown.querySelector('.dropbtn');

  button.addEventListener('click', (event) => {
    event.preventDefault();

    document.querySelectorAll('.dropdown').forEach((other) => {
      if (other !== dropdown) {
        other.classList.remove('is-open');
        other.querySelector('.dropbtn')?.setAttribute('aria-expanded', 'false');
      }
    });

    dropdown.classList.toggle('is-open');
    button.setAttribute('aria-expanded', String(dropdown.classList.contains('is-open')));
  });
});

const themeToggle = document.querySelector('[data-theme-toggle]');
const themeToggleText = document.querySelector('[data-theme-toggle-text]');
const siteHeader = document.querySelector('.site-header');
const savedTheme = localStorage.getItem('rfd-theme');

function isLocalDaytime() {
  const hour = new Date().getHours();
  return hour >= 5 && hour < 18;
}

function parseRgb(value) {
  const match = String(value).match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);

  if (!match) {
    return null;
  }

  return {
    r: Number(match[1]),
    g: Number(match[2]),
    b: Number(match[3]),
    a: match[4] === undefined ? 1 : Number(match[4]),
  };
}

function backgroundAtPoint(x, y) {
  const elements = document.elementsFromPoint(x, y);

  for (const element of elements) {
    if (
      element === document.documentElement
      || element === document.body
      || element.closest('.site-header')
    ) {
      continue;
    }

    const color = parseRgb(window.getComputedStyle(element).backgroundColor);

    if (color && color.a > 0.35) {
      return color;
    }
  }

  return document.body.classList.contains('theme-day')
    ? { r: 238, g: 247, b: 255, a: 1 }
    : { r: 8, g: 9, b: 11, a: 1 };
}

function updateDropdownContrast() {
  if (!siteHeader) {
    return;
  }

  const headerBounds = siteHeader.getBoundingClientRect();
  const activeDropdown = document.querySelector('.dropdown:hover, .dropdown:focus-within, .dropdown.is-open');
  const activeBounds = activeDropdown ? activeDropdown.getBoundingClientRect() : null;
  const sampleX = activeBounds
    ? activeBounds.left + (activeBounds.width / 2)
    : Math.min(window.innerWidth - 24, Math.max(24, headerBounds.right - 160));
  const sampleY = Math.min(window.innerHeight - 24, Math.max(24, headerBounds.bottom + 76));
  const color = backgroundAtPoint(sampleX, sampleY);
  const luminance = (color.r * 0.299) + (color.g * 0.587) + (color.b * 0.114);

  siteHeader.classList.toggle('is-over-light', luminance > 160);
  siteHeader.classList.toggle('is-over-dark', luminance <= 160);
}

function updateThemeImages(isDay, animate = false) {
  document.querySelectorAll('[data-theme-image]').forEach((image) => {
    const nextSrc = isDay ? image.dataset.daySrc : image.dataset.nightSrc;

    if (!animate) {
      image.src = nextSrc;
      return;
    }

    image.classList.add('theme-image-fading');
    window.setTimeout(() => {
      image.addEventListener('load', () => {
        image.classList.remove('theme-image-fading');
      }, { once: true });
      image.src = nextSrc;
      window.setTimeout(() => {
        image.classList.remove('theme-image-fading');
      }, 600);
    }, 280);
  });
}

function setTheme(theme, animate = false) {
  const isDay = theme === 'day';
  document.documentElement.classList.toggle('theme-day', isDay);
  document.body.classList.toggle('theme-day', isDay);
  updateThemeImages(isDay, animate);

  if (themeToggle) {
    themeToggle.setAttribute('aria-pressed', String(isDay));
    themeToggle.setAttribute('aria-label', isDay ? 'Switch to night theme' : 'Switch to day theme');
  }

  if (themeToggleText) {
    themeToggleText.textContent = isDay ? 'Day' : 'Night';
  }

  localStorage.setItem('rfd-theme', isDay ? 'day' : 'night');
  updateDropdownContrast();
}

const defaultTheme = savedTheme === 'day' || savedTheme === 'night'
  ? savedTheme
  : isLocalDaytime() ? 'day' : 'night';

setTheme(defaultTheme);

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    setTheme(document.body.classList.contains('theme-day') ? 'night' : 'day', true);
  });
}

window.addEventListener('scroll', updateDropdownContrast, { passive: true });
window.addEventListener('resize', updateDropdownContrast);
updateDropdownContrast();

document.querySelectorAll('[data-flip-text]').forEach((element) => {
  const text = element.dataset.flipText || element.textContent.trim();
  element.textContent = '';

  Array.from(text).forEach((character, index) => {
    const span = document.createElement('span');
    span.className = character === ' ' ? 'flip-letter space' : 'flip-letter';
    span.textContent = character === ' ' ? '\u00a0' : character;
    span.style.animationDelay = `${Math.min(index * 0.045, 1.15)}s`;
    element.appendChild(span);
  });
});

document.querySelectorAll('[data-flip-lines]').forEach((element) => {
  const lines = (element.dataset.flipLines || element.textContent.trim()).split('|');
  const narrowWord = element.dataset.narrowWord;
  element.textContent = '';

  lines.forEach((line, lineIndex) => {
    const lineElement = document.createElement('span');
    lineElement.className = 'flip-line';
    const narrowStart = narrowWord ? line.indexOf(narrowWord) : -1;
    const narrowEnd = narrowStart + (narrowWord ? narrowWord.length : 0);

    Array.from(line).forEach((character, characterIndex) => {
      const span = document.createElement('span');
      const delayIndex = lineIndex * 12 + characterIndex;
      span.className = character === ' ' ? 'flip-letter space' : 'flip-letter';
      if (narrowStart !== -1 && characterIndex >= narrowStart && characterIndex < narrowEnd) {
        span.classList.add('narrow-word-letter');
      }
      span.textContent = character === ' ' ? '\u00a0' : character;
      span.style.animationDelay = `${Math.min(delayIndex * 0.045, 1.15)}s`;
      lineElement.appendChild(span);
    });

    element.appendChild(lineElement);
  });
});

const boardingForm = document.querySelector('[data-boarding-form]');

if (boardingForm) {
  const passengerInput = document.querySelector('[data-passenger-input]');
  const fromInput = document.querySelector('[data-from-input]');
  const toInput = document.querySelector('[data-to-input]');
  const boardingPass = document.querySelector('[data-boarding-pass]');
  const passNumber = document.querySelector('[data-pass-number]');
  const printPassButton = document.querySelector('[data-print-pass]');
  const claimNote = document.querySelector('[data-claim-note]');
  const dateOutput = document.querySelector('[data-date-output]');
  const timeOutput = document.querySelector('[data-time-output]');
  let claimedNumber = '';
  const dateFormatter = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'America/New_York',
  });
  const timeFormatter = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/New_York',
    timeZoneName: 'short',
  });

  function setOutputs(selector, value) {
    document.querySelectorAll(selector).forEach((element) => {
      element.textContent = value;
    });
  }

  function updateBoardingPass() {
    const now = new Date();
    setOutputs('[data-passenger-output]', passengerInput.value.trim() || 'Rui\'s Flight Deck Guest');
    setOutputs('[data-from-output]', fromInput.value.trim() || 'Cockpit');
    setOutputs('[data-to-output]', toInput.value.trim() || 'Flight Deck');

    if (dateOutput) {
      dateOutput.textContent = dateFormatter.format(now);
    }

    if (timeOutput) {
      timeOutput.textContent = timeFormatter.format(now);
    }
  }

  function createPassNumber() {
    const year = new Date().getFullYear();
    const randomPart = Math.random().toString(36).slice(2, 7).toUpperCase();
    return `RFD-${year}-${randomPart}`;
  }

  boardingForm.addEventListener('submit', (event) => {
    event.preventDefault();
    updateBoardingPass();

    if (!claimedNumber) {
      claimedNumber = createPassNumber();
    }

    if (passNumber) {
      passNumber.textContent = claimedNumber;
    }

    if (boardingPass) {
      boardingPass.classList.add('is-claimed');
    }

    if (printPassButton) {
      printPassButton.hidden = false;
    }

    if (claimNote) {
      claimNote.textContent = `Flight Deck # assigned: ${claimedNumber}`;
    }
  });

  if (printPassButton) {
    printPassButton.addEventListener('click', () => {
      window.print();
    });
  }

  boardingForm.addEventListener('input', updateBoardingPass);
  updateBoardingPass();
}

document.addEventListener('click', (event) => {
  if (!event.target.closest('.dropdown')) {
    document.querySelectorAll('.dropdown').forEach((dropdown) => {
      dropdown.classList.remove('is-open');
      dropdown.querySelector('.dropbtn')?.setAttribute('aria-expanded', 'false');
    });
  }
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal, .scroll-pop').forEach((element) => {
  observer.observe(element);
});

const signupModal = document.querySelector('[data-signup-modal]');
const openSignupButtons = document.querySelectorAll('[data-open-signup]');
const closeSignupButton = document.querySelector('[data-close-signup]');
const episodeModal = document.querySelector('[data-episode-modal]');
const episodeModalTitle = document.querySelector('[data-episode-modal-title]');
const episodeModalBio = document.querySelector('[data-episode-modal-bio]');
const closeEpisodeButton = document.querySelector('[data-close-episode]');
const formModal = document.querySelector('[data-form-modal]');
const formModalMessage = document.querySelector('[data-form-modal-message]');
const closeFormModalButton = document.querySelector('[data-close-form-modal]');

function openModal(modal) {
  if (modal) {
    modal.hidden = false;
  }
}

function closeModal(modal) {
  if (modal) {
    modal.hidden = true;
  }
}

openSignupButtons.forEach((button) => {
  button.addEventListener('click', () => {
    openModal(signupModal);
  });
});

if (closeSignupButton) {
  closeSignupButton.addEventListener('click', () => {
    closeModal(signupModal);
  });
}

if (signupModal) {
  signupModal.addEventListener('click', (event) => {
    if (event.target === signupModal) {
      closeModal(signupModal);
    }
  });
}

document.querySelectorAll('.episode-card').forEach((card) => {
  const openEpisode = () => {
    if (!episodeModal || !episodeModalTitle || !episodeModalBio) {
      return;
    }

    episodeModalTitle.textContent = card.dataset.episodeTitle || 'Episode Guest';
    episodeModalBio.textContent = card.dataset.episodeBio || 'More information is coming soon.';
    openModal(episodeModal);
  };

  card.addEventListener('click', openEpisode);
  card.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openEpisode();
    }
  });
});

if (closeEpisodeButton) {
  closeEpisodeButton.addEventListener('click', () => {
    closeModal(episodeModal);
  });
}

if (episodeModal) {
  episodeModal.addEventListener('click', (event) => {
    if (event.target === episodeModal) {
      closeModal(episodeModal);
    }
  });
}

if (closeFormModalButton) {
  closeFormModalButton.addEventListener('click', () => {
    closeModal(formModal);
  });
}

if (formModal) {
  formModal.addEventListener('click', (event) => {
    if (event.target === formModal) {
      closeModal(formModal);
    }
  });
}

document.querySelectorAll('[data-enhanced-form]').forEach((form) => {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const submitButton = form.querySelector('[type="submit"]');
    const originalLabel = submitButton ? submitButton.textContent : '';

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Sending...';
    }

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Form submission failed');
      }

      form.reset();
      if (formModalMessage) {
        formModalMessage.textContent = form.dataset.successMessage || 'We have received your message!!';
      }
      openModal(formModal);
    } catch (error) {
      if (formModalMessage) {
        formModalMessage.textContent = 'Something went wrong. Please try again.';
      }
      openModal(formModal);
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = originalLabel;
      }
    }
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeModal(signupModal);
    closeModal(episodeModal);
    closeModal(formModal);
  }
});

const newsGrid = document.querySelector('[data-news-grid]');
const homeHeader = document.querySelector('.home-header');
const featuredSection = document.querySelector('#featured');

function updateHomeHeader() {
  if (!homeHeader || !featuredSection) {
    return;
  }

  const fadePoint = featuredSection.offsetTop - 180;
  homeHeader.classList.toggle('is-fading', window.scrollY >= fadePoint);
}

window.addEventListener('scroll', updateHomeHeader, { passive: true });
window.addEventListener('resize', updateHomeHeader);
updateHomeHeader();

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Recent';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

function renderArticles(articles) {
  if (!articles.length) {
    newsGrid.innerHTML = '<article class="news-card loading-card">No aviation news loaded yet. Try refreshing in a moment.</article>';
    return;
  }

  newsGrid.innerHTML = articles.map((article) => `
    <article class="news-card">
      ${article.image
        ? `<img src="${escapeHtml(article.image)}" alt="" data-source="${escapeHtml(article.source)}">`
        : `<div class="news-image">${escapeHtml(article.source)}</div>`}
      <div class="news-card-body">
        <div class="news-meta">
          <span>${escapeHtml(article.source)}</span>
          <span>${escapeHtml(formatDate(article.date))}</span>
        </div>
        <h3>${escapeHtml(article.title)}</h3>
        <p>${escapeHtml(article.description || 'Read the full story from the original source.')}</p>
        <a class="read-more" href="${escapeHtml(article.link)}" target="_blank" rel="noopener noreferrer">Read More</a>
      </div>
    </article>
  `).join('');

  newsGrid.querySelectorAll('img[data-source]').forEach((image) => {
    image.addEventListener('error', () => {
      const fallback = document.createElement('div');
      fallback.className = 'news-image';
      fallback.textContent = image.dataset.source || 'Aviation News';
      image.replaceWith(fallback);
    }, { once: true });
  });
}

async function loadNews() {
  if (!newsGrid) {
    return;
  }

  try {
    const response = await fetch('/api/news');

    if (!response.ok) {
      throw new Error('News request failed');
    }

    const data = await response.json();
    renderArticles(data.articles || []);
  } catch (error) {
    newsGrid.innerHTML = '<article class="news-card loading-card">Aviation news could not load right now. Please try again later.</article>';
  }
}

loadNews();
