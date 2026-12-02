(function () {
  var data = window.MERIDIAN_DATA;
  var PAGE_SIZE = 24; // 4 rows x 6 columns per page

  var state = {
    topic: 'All',
    search: '',
    deskFilter: '',
    page: 1,
    followedDesks: loadFollowedDesks()
  };

  // DOM References
  var trendingCarousel = document.getElementById('trendingCarousel');
  var topPicksGrid = document.getElementById('topPicksGrid');
  var latestCarousel = document.getElementById('latestCarousel');
  var exploreGrid = document.getElementById('exploreGrid');
  var paginationEl = document.getElementById('pagination');
  var desksGrid = document.getElementById('desksGrid');
  var topicsCloud = document.getElementById('topicsCloud');

  var searchInput = document.getElementById('searchInput');
  var clearSearchBtn = document.getElementById('clearSearchBtn');
  var heroTitle = document.getElementById('heroTitle');
  var heroBreadcrumbCurrent = document.getElementById('heroBreadcrumbCurrent');
  var heroStoryCount = document.getElementById('heroStoryCount');

  var activeFilterBar = document.getElementById('activeFilterBar');
  var activeFilterLabel = document.getElementById('activeFilterLabel');
  var resetFiltersBtn = document.getElementById('resetFiltersBtn');
  var emptyResetBtn = document.getElementById('emptyResetBtn');
  var emptyState = document.getElementById('emptyState');
  var exploreResultMeta = document.getElementById('exploreResultMeta');

  var themeToggle = document.getElementById('themeToggle');
  var mobileMenuBtn = document.getElementById('mobileMenuBtn');
  var mobileDrawer = document.getElementById('mobileDrawer');

  var articleModal = document.getElementById('articleModal');
  var closeArticleModal = document.getElementById('closeArticleModal');
  var formatModal = document.getElementById('formatModal');
  var closeFormatModal = document.getElementById('closeFormatModal');

  function loadFollowedDesks() {
    try {
      var raw = localStorage.getItem('meridian-followed-desks');
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveFollowedDesks() {
    try {
      localStorage.setItem('meridian-followed-desks', JSON.stringify(state.followedDesks));
    } catch (e) {}
  }

  // ==================== Card Builders ====================
  function buildPortraitCard(story) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'news-card';
    btn.setAttribute('aria-label', story.title + ' — ' + story.desk);

    var frame = document.createElement('div');
    frame.className = 'cover-frame';
    frame.innerHTML = data.createCoverSVG(story);

    var title = document.createElement('h3');
    title.className = 'card-title';
    title.textContent = story.title;

    var date = document.createElement('p');
    date.className = 'card-date';
    date.textContent = story.date;

    var desk = document.createElement('span');
    desk.className = 'card-desk';
    desk.textContent = story.desk;
    desk.addEventListener('click', function (e) {
      e.stopPropagation();
      applyDeskFilter(story.desk);
    });

    btn.appendChild(frame);
    btn.appendChild(title);
    btn.appendChild(date);
    btn.appendChild(desk);
    btn.addEventListener('click', function () {
      openArticle(story);
    });
    return btn;
  }

  function buildHorizontalCard(story) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'top-pick-card';
    btn.setAttribute('aria-label', story.title + ' — ' + story.desk);

    var frame = document.createElement('div');
    frame.className = 'cover-frame';
    frame.innerHTML = data.createCoverSVG(story);

    var meta = document.createElement('div');
    meta.className = 'top-pick-meta';

    var title = document.createElement('h3');
    title.className = 'card-title';
    title.textContent = story.title;

    var date = document.createElement('p');
    date.className = 'card-date';
    date.textContent = story.date;

    var desk = document.createElement('span');
    desk.className = 'card-desk';
    desk.textContent = story.desk;
    desk.addEventListener('click', function (e) {
      e.stopPropagation();
      applyDeskFilter(story.desk);
    });

    meta.appendChild(title);
    meta.appendChild(date);
    meta.appendChild(desk);

    btn.appendChild(frame);
    btn.appendChild(meta);
    btn.addEventListener('click', function () {
      openArticle(story);
    });
    return btn;
  }

  // ==================== Static Editorial Strips ====================
  function renderStaticSections() {
    var trending = data.STORIES.slice(0, 12);
    var topPicks = data.STORIES.slice(12, 20);
    var latest = data.STORIES.slice(20, 32);

    trending.forEach(function (story) {
      trendingCarousel.appendChild(buildPortraitCard(story));
    });

    topPicks.forEach(function (story) {
      topPicksGrid.appendChild(buildHorizontalCard(story));
    });

    latest.forEach(function (story) {
      latestCarousel.appendChild(buildPortraitCard(story));
    });
  }

  // ==================== Explore Grid & Filtering ====================
  function getFilteredStories() {
    var q = state.search.trim().toLowerCase();
    return data.STORIES.filter(function (story) {
      var matchesTopic = state.topic === 'All' || story.topic === state.topic;
      var matchesDesk = !state.deskFilter || story.desk.toLowerCase().indexOf(state.deskFilter.toLowerCase()) !== -1;
      var matchesSearch =
        !q ||
        story.title.toLowerCase().indexOf(q) !== -1 ||
        story.desk.toLowerCase().indexOf(q) !== -1 ||
        story.reporter.toLowerCase().indexOf(q) !== -1 ||
        story.topic.toLowerCase().indexOf(q) !== -1;
      return matchesTopic && matchesDesk && matchesSearch;
    });
  }

  function renderExplore() {
    var filtered = getFilteredStories();
    var total = filtered.length;
    var totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (state.page > totalPages) state.page = totalPages;

    var startIdx = (state.page - 1) * PAGE_SIZE;
    var pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

    exploreGrid.innerHTML = '';
    pageItems.forEach(function (story) {
      exploreGrid.appendChild(buildPortraitCard(story));
    });

    emptyState.classList.toggle('hidden', total > 0);
    exploreGrid.classList.toggle('hidden', total === 0);

    heroStoryCount.textContent = String(total);
    if (total > 0) {
      var endIdx = Math.min(startIdx + pageItems.length, total);
      exploreResultMeta.textContent = 'Showing ' + (startIdx + 1) + '–' + endIdx + ' of ' + total + ' stories';
    } else {
      exploreResultMeta.textContent = '0 stories';
    }

    updateFilterUI();
    renderPagination(totalPages);
  }

  function updateFilterUI() {
    var activeParts = [];
    if (state.topic !== 'All') activeParts.push('Topic: ' + state.topic);
    if (state.deskFilter) activeParts.push('Desk: ' + state.deskFilter);
    if (state.search.trim()) activeParts.push('Search: "' + state.search.trim() + '"');

    if (activeParts.length > 0) {
      activeFilterLabel.textContent = activeParts.join(' · ');
      activeFilterBar.classList.remove('hidden');
    } else {
      activeFilterBar.classList.add('hidden');
    }

    if (state.topic !== 'All') {
      heroTitle.textContent = state.topic + ' news editions';
      heroBreadcrumbCurrent.textContent = state.topic;
    } else {
      heroTitle.textContent = 'Daily news editions';
      heroBreadcrumbCurrent.textContent = 'Daily editions';
    }

    // Highlight active topic pills & header nav
    document.querySelectorAll('.topic-pill').forEach(function (pill) {
      pill.classList.toggle('active', pill.dataset.topic === state.topic);
    });
    document.querySelectorAll('.nav-link').forEach(function (link) {
      link.classList.toggle('active', link.dataset.topicShortcut === state.topic);
    });
  }

  function renderPagination(totalPages) {
    paginationEl.innerHTML = '';
    if (totalPages <= 1) return;

    var prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'page-btn';
    prevBtn.textContent = '‹ Previous';
    prevBtn.disabled = state.page === 1;
    prevBtn.addEventListener('click', function () {
      goToPage(state.page - 1);
    });
    paginationEl.appendChild(prevBtn);

    for (var p = 1; p <= totalPages; p++) {
      (function (pageNum) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'page-btn' + (pageNum === state.page ? ' active' : '');
        btn.textContent = String(pageNum);
        btn.setAttribute('aria-current', pageNum === state.page ? 'page' : 'false');
        btn.addEventListener('click', function () {
          goToPage(pageNum);
        });
        paginationEl.appendChild(btn);
      })(p);
    }

    var nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'page-btn';
    nextBtn.textContent = 'Next ›';
    nextBtn.disabled = state.page === totalPages;
    nextBtn.addEventListener('click', function () {
      goToPage(state.page + 1);
    });
    paginationEl.appendChild(nextBtn);
  }

  function goToPage(pageNum) {
    state.page = pageNum;
    renderExplore();
    document.getElementById('exploreSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ==================== Desks & Topics ====================
  function renderDesks() {
    desksGrid.innerHTML = '';
    data.DESKS.forEach(function (desk) {
      var card = document.createElement('div');
      card.className = 'desk-card';

      var avatar = document.createElement('div');
      avatar.className = 'desk-avatar';
      avatar.innerHTML = data.createAvatarSVG(desk);

      var nameBtn = document.createElement('button');
      nameBtn.type = 'button';
      nameBtn.className = 'desk-name-btn';
      nameBtn.textContent = desk.name;
      nameBtn.addEventListener('click', function () {
        applyDeskFilter(desk.name.split(' · ')[0]);
      });

      var stats = document.createElement('div');
      stats.className = 'desk-stats';
      stats.innerHTML =
        '<span class="desk-stat" title="Published stories">' +
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>' +
        desk.storiesCount +
        '</span>' +
        '<span class="desk-stat" title="Readers following">' +
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>' +
        desk.followersCount +
        '</span>';

      var isFollowing = Boolean(state.followedDesks[desk.id]);
      var followBtn = document.createElement('button');
      followBtn.type = 'button';
      followBtn.className = 'follow-btn' + (isFollowing ? ' following' : '');
      followBtn.textContent = isFollowing ? 'Following ✓' : 'Follow';
      followBtn.setAttribute('aria-pressed', isFollowing ? 'true' : 'false');

      followBtn.addEventListener('click', function () {
        state.followedDesks[desk.id] = !state.followedDesks[desk.id];
        saveFollowedDesks();
        var active = Boolean(state.followedDesks[desk.id]);
        followBtn.classList.toggle('following', active);
        followBtn.textContent = active ? 'Following ✓' : 'Follow';
        followBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      card.appendChild(avatar);
      card.appendChild(nameBtn);
      card.appendChild(stats);
      card.appendChild(followBtn);
      desksGrid.appendChild(card);
    });
  }

  function renderTopics() {
    topicsCloud.innerHTML = '';
    data.TOPICS.forEach(function (topic) {
      var pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'topic-pill';
      pill.dataset.topic = topic;
      pill.textContent = topic;
      pill.addEventListener('click', function () {
        state.topic = state.topic === topic ? 'All' : topic;
        state.deskFilter = '';
        state.page = 1;
        renderExplore();
        document.getElementById('exploreSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      topicsCloud.appendChild(pill);
    });
  }

  function applyDeskFilter(deskName) {
    state.deskFilter = deskName;
    state.topic = 'All';
    state.page = 1;
    renderExplore();
    document.getElementById('exploreSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function resetAllFilters() {
    state.topic = 'All';
    state.deskFilter = '';
    state.search = '';
    state.page = 1;
    searchInput.value = '';
    clearSearchBtn.classList.add('hidden');
    renderExplore();
  }

  // ==================== Carousels ====================
  function initCarousels() {
    document.querySelectorAll('[data-carousel-prev]').forEach(function (prevBtn) {
      var targetId = prevBtn.getAttribute('data-carousel-prev');
      var nextBtn = document.querySelector('[data-carousel-next="' + targetId + '"]');
      var track = document.getElementById(targetId);

      function updateCarouselButtons() {
        var maxScroll = track.scrollWidth - track.clientWidth;
        prevBtn.disabled = track.scrollLeft <= 4;
        nextBtn.disabled = track.scrollLeft >= maxScroll - 4;
      }

      prevBtn.addEventListener('click', function () {
        track.scrollBy({ left: -Math.max(320, track.clientWidth * 0.72), behavior: 'smooth' });
      });

      nextBtn.addEventListener('click', function () {
        track.scrollBy({ left: Math.max(320, track.clientWidth * 0.72), behavior: 'smooth' });
      });

      track.addEventListener('scroll', updateCarouselButtons, { passive: true });
      window.addEventListener('resize', updateCarouselButtons);
      setTimeout(updateCarouselButtons, 50);
    });
  }

  // ==================== Theme Toggle ====================
  function syncThemeUI() {
    var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    themeToggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    themeToggle.querySelector('.theme-label').textContent = isDark ? 'Light' : 'Dark';
  }

  themeToggle.addEventListener('click', function () {
    var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      try {
        localStorage.setItem('meridian-theme', 'light');
      } catch (e) {}
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      try {
        localStorage.setItem('meridian-theme', 'dark');
      } catch (e) {}
    }
    syncThemeUI();
  });

  // ==================== Modals ====================
  function openArticle(story) {
    document.getElementById('modalCoverSlot').innerHTML = '<div class="cover-frame">' + data.createCoverSVG(story) + '</div>';
    document.getElementById('modalTopicPill').textContent = story.topic;
    document.getElementById('modalDate').textContent = story.date;
    document.getElementById('modalReadTime').textContent = '· ' + story.readTime;
    document.getElementById('modalHeadline').textContent = story.title;
    document.getElementById('modalByline').textContent = 'By ' + story.reporter + ' · ' + story.desk;
    document.getElementById('modalContent').innerHTML =
      '<p>' +
      story.summary +
      '</p>' +
      '<p>In interviews conducted across regional offices this week, engineers and policy planners noted that practical coordination—rather than headline pledges—determined whether projects stayed on schedule. Field logs reviewed by Meridian indicate steady adoption among mid-sized municipalities seeking predictable operating costs.</p>' +
      '<p>Additional technical appendices and public-record filings for Edition #' +
      story.issueNo +
      ' are scheduled for update in Friday’s weekend digest. All Meridian dispatches are open to read and share directly.</p>';

    articleModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModals() {
    articleModal.classList.add('hidden');
    formatModal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function openFormatModal(kind) {
    var badge = document.getElementById('formatModalBadge');
    var title = document.getElementById('formatModalTitle');
    var subtitle = document.getElementById('formatModalSubtitle');
    var body = document.getElementById('formatModalBody');

    if (kind === 'newsletter') {
      badge.textContent = 'DAILY DIGEST';
      title.textContent = 'Morning Newsletter · Nov 25, 2026';
      subtitle.textContent = 'Open web edition — read directly without signing up';
      body.innerHTML =
        '<div class="format-item"><h4>1. North Sea Grid Goes Live</h4><p>Five-nation subsea power link begins balancing peak evening wind surpluses across Western Europe.</p></div>' +
        '<div class="format-item"><h4>2. Instant Settlement Corridors</h4><p>Twelve clearinghouses wrap 48-hour cross-border ledger trials between Frankfurt, Singapore, and Toronto.</p></div>' +
        '<div class="format-item"><h4>3. Sleeper Rail Returns</h4><p>Six Alpine night train routes open for winter travel with modernized double-deck coaches.</p></div>';
    } else {
      badge.textContent = 'AUDIO BRIEFINGS';
      title.textContent = 'Meridian 7-Minute Audio Dispatch';
      subtitle.textContent = 'Bureau voice summaries · Transcript preview';
      body.innerHTML =
        '<div class="format-item"><h4>00:00 — Global Bureau Briefing</h4><p>Geneva delegates finalize orbital debris escrow draft while port automation pact settles dockworker talks.</p></div>' +
        '<div class="format-item"><h4>02:45 — Silicon &amp; AI Desk</h4><p>How regional clinics deploy local open-weight models to streamline intake notes safely on-premises.</p></div>' +
        '<div class="format-item"><h4>05:10 — Climate &amp; Cities</h4><p>Thermal street audits in Seville and coral resilience surveys off Palau.</p></div>';
    }

    formatModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  // ==================== Event Bindings ====================
  searchInput.addEventListener('input', function () {
    state.search = searchInput.value;
    state.page = 1;
    clearSearchBtn.classList.toggle('hidden', !state.search);
    renderExplore();
  });

  clearSearchBtn.addEventListener('click', function () {
    state.search = '';
    searchInput.value = '';
    clearSearchBtn.classList.add('hidden');
    state.page = 1;
    renderExplore();
    searchInput.focus();
  });

  resetFiltersBtn.addEventListener('click', resetAllFilters);
  emptyResetBtn.addEventListener('click', resetAllFilters);

  document.querySelectorAll('[data-topic-shortcut]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      if (el.tagName === 'A') e.preventDefault();
      state.topic = el.getAttribute('data-topic-shortcut');
      state.deskFilter = '';
      state.page = 1;
      mobileDrawer.classList.add('hidden');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
      renderExplore();
      if (state.topic !== 'All') {
        document.getElementById('exploreSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  });

  document.querySelectorAll('[data-format], [data-format-link]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var kind = btn.getAttribute('data-format') || btn.getAttribute('data-format-link');
      openFormatModal(kind);
    });
  });

  mobileMenuBtn.addEventListener('click', function () {
    var hidden = mobileDrawer.classList.toggle('hidden');
    mobileMenuBtn.setAttribute('aria-expanded', hidden ? 'false' : 'true');
  });

  closeArticleModal.addEventListener('click', closeModals);
  closeFormatModal.addEventListener('click', closeModals);

  [articleModal, formatModal].forEach(function (backdrop) {
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closeModals();
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModals();
  });

  // Initialize
  syncThemeUI();
  renderStaticSections();
  renderDesks();
  renderTopics();
  renderExplore();
  initCarousels();
})();
