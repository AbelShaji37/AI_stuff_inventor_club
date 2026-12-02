(function () {
  var data = window.MERIDIAN_DATA;
  var PAGE_SIZE = 24;
  var pageKey = document.body.getAttribute('data-page') || 'read';
  var sectionConfig = data.SECTION_PAGES[pageKey] || data.SECTION_PAGES.read;

  var urlParams = new URLSearchParams(window.location.search);
  var initialTopic = urlParams.get('topic') || 'All';
  var initialQuery = urlParams.get('q') || '';

  var state = {
    topic: initialTopic,
    search: initialQuery,
    deskFilter: '',
    page: 1,
    followedDesks: loadFollowedDesks(),
    stories: data.STORIES.slice(),
    desks: data.DESKS.slice(),
    aboutFacts: data.ABOUT_DATA.randomFacts.slice(),
    backendConnected: false
  };

  // DOM References (may be null on About page)
  var trendingCarousel = document.getElementById('trendingCarousel');
  var topPicksGrid = document.getElementById('topPicksGrid');
  var latestCarousel = document.getElementById('latestCarousel');
  var exploreGrid = document.getElementById('exploreGrid');
  var paginationEl = document.getElementById('pagination');
  var desksGrid = document.getElementById('desksGrid');
  var topicsCloud = document.getElementById('topicsCloud');
  var sectionSubtopics = document.getElementById('sectionSubtopics');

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

  function getPageStories() {
    if (!sectionConfig || !sectionConfig.topics) {
      return state.stories;
    }
    return state.stories.filter(function (story) {
      return sectionConfig.topics.indexOf(story.topic) !== -1;
    });
  }

  function getTopicTargetUrl(topic) {
    if (topic === 'World' || topic === 'Politics' || topic === 'Defense') return 'world.html';
    if (topic === 'Technology' || topic === 'AI & Science' || topic === 'Cybersecurity' || topic === 'Space') {
      return 'tech-ai.html';
    }
    if (topic === 'Markets' || topic === 'Trade') return 'markets.html';
    if (topic === 'Climate' || topic === 'Energy' || topic === 'Cities') return 'climate.html';
    return 'index.html?topic=' + encodeURIComponent(topic);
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
    var pageStories = getPageStories();

    if (trendingCarousel) {
      trendingCarousel.innerHTML = '';
      var trending = pageStories.slice(0, 12);
      trending.forEach(function (story) {
        trendingCarousel.appendChild(buildPortraitCard(story));
      });
    }

    if (topPicksGrid) {
      topPicksGrid.innerHTML = '';
      var topPicks = pageStories.slice(12, 20);
      topPicks.forEach(function (story) {
        topPicksGrid.appendChild(buildHorizontalCard(story));
      });
    }

    if (latestCarousel) {
      latestCarousel.innerHTML = '';
      var latest = pageStories.slice(20, 32);
      latest.forEach(function (story) {
        latestCarousel.appendChild(buildPortraitCard(story));
      });
    }
  }

  // ==================== Section Sub-topics ====================
  function renderSectionSubtopics() {
    if (!sectionSubtopics || !sectionConfig || !sectionConfig.topics) return;
    sectionSubtopics.innerHTML = '';

    var allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = 'subtopic-pill' + (state.topic === 'All' ? ' active' : '');
    allBtn.textContent = 'All ' + sectionConfig.breadcrumb;
    allBtn.addEventListener('click', function () {
      state.topic = 'All';
      state.deskFilter = '';
      state.page = 1;
      renderSectionSubtopics();
      renderExplore();
    });
    sectionSubtopics.appendChild(allBtn);

    sectionConfig.topics.forEach(function (topic) {
      var pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'subtopic-pill' + (state.topic === topic ? ' active' : '');
      pill.textContent = topic;
      pill.addEventListener('click', function () {
        state.topic = state.topic === topic ? 'All' : topic;
        state.deskFilter = '';
        state.page = 1;
        renderSectionSubtopics();
        renderExplore();
      });
      sectionSubtopics.appendChild(pill);
    });
  }

  // ==================== Explore Grid & Filtering ====================
  function getFilteredStories() {
    var q = state.search.trim().toLowerCase();
    var baseStories = getPageStories();

    return baseStories.filter(function (story) {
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
    if (!exploreGrid) return;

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

    if (emptyState) emptyState.classList.toggle('hidden', total > 0);
    exploreGrid.classList.toggle('hidden', total === 0);

    if (heroStoryCount) heroStoryCount.textContent = String(total);
    if (exploreResultMeta) {
      if (total > 0) {
        var endIdx = Math.min(startIdx + pageItems.length, total);
        exploreResultMeta.textContent = 'Showing ' + (startIdx + 1) + '–' + endIdx + ' of ' + total + ' stories';
      } else {
        exploreResultMeta.textContent = '0 stories';
      }
    }

    updateFilterUI();
    renderPagination(totalPages);
  }

  function updateFilterUI() {
    if (!activeFilterBar || !activeFilterLabel) return;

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

    if (pageKey === 'read' && heroTitle && heroBreadcrumbCurrent) {
      if (state.topic !== 'All') {
        heroTitle.textContent = state.topic + ' news editions';
        heroBreadcrumbCurrent.textContent = state.topic;
      } else {
        heroTitle.textContent = sectionConfig.title;
        heroBreadcrumbCurrent.textContent = sectionConfig.breadcrumb;
      }
    }

    document.querySelectorAll('.topic-pill').forEach(function (pill) {
      pill.classList.toggle('active', pill.dataset.topic === state.topic);
    });
  }

  function renderPagination(totalPages) {
    if (!paginationEl) return;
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
    var target = document.getElementById('exploreSection');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ==================== Desks & Topics ====================
  function renderDesks() {
    if (!desksGrid) return;
    desksGrid.innerHTML = '';
    state.desks.forEach(function (desk) {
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
        '<span class="desk-stat desk-followers-stat" title="Readers following">' +
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>' +
        '<span class="desk-followers-value">' +
        desk.followersCount +
        '</span>' +
        '</span>';

      var isFollowing = Boolean(state.followedDesks[desk.id]);
      var followBtn = document.createElement('button');
      followBtn.type = 'button';
      followBtn.className = 'follow-btn' + (isFollowing ? ' following' : '');
      followBtn.textContent = isFollowing ? 'Following ✓' : 'Follow';
      followBtn.setAttribute('aria-pressed', isFollowing ? 'true' : 'false');

      followBtn.addEventListener('click', function () {
        var nextActive = !state.followedDesks[desk.id];
        state.followedDesks[desk.id] = nextActive;
        saveFollowedDesks();
        followBtn.classList.toggle('following', nextActive);
        followBtn.textContent = nextActive ? 'Following ✓' : 'Follow';
        followBtn.setAttribute('aria-pressed', nextActive ? 'true' : 'false');

        if (state.backendConnected) {
          fetch('/api/desks/' + encodeURIComponent(desk.id) + '/follow', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: nextActive ? 'follow' : 'unfollow' })
          })
            .then(function (res) {
              return res.ok ? res.json() : null;
            })
            .then(function (payload) {
              if (payload && payload.desk) {
                desk.followersCount = payload.desk.followersCount;
                var valEl = stats.querySelector('.desk-followers-value');
                if (valEl) valEl.textContent = payload.desk.followersCount;
              }
            })
            .catch(function () {});
        }
      });

      card.appendChild(avatar);
      card.appendChild(nameBtn);
      card.appendChild(stats);
      card.appendChild(followBtn);
      desksGrid.appendChild(card);
    });
  }

  function renderTopics() {
    if (!topicsCloud) return;
    topicsCloud.innerHTML = '';
    data.TOPICS.forEach(function (topic) {
      var pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'topic-pill';
      pill.dataset.topic = topic;
      pill.textContent = topic;
      pill.addEventListener('click', function () {
        if (pageKey === 'read') {
          state.topic = state.topic === topic ? 'All' : topic;
          state.deskFilter = '';
          state.page = 1;
          renderExplore();
          var target = document.getElementById('exploreSection');
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.location.href = getTopicTargetUrl(topic);
        }
      });
      topicsCloud.appendChild(pill);
    });
  }

  function applyDeskFilter(deskName) {
    if (!exploreGrid) {
      window.location.href = 'index.html?q=' + encodeURIComponent(deskName);
      return;
    }
    state.deskFilter = deskName;
    state.topic = 'All';
    state.page = 1;
    renderSectionSubtopics();
    renderExplore();
    var target = document.getElementById('exploreSection');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function resetAllFilters() {
    state.topic = 'All';
    state.deskFilter = '';
    state.search = '';
    state.page = 1;
    if (searchInput) searchInput.value = '';
    if (clearSearchBtn) clearSearchBtn.classList.add('hidden');
    renderSectionSubtopics();
    renderExplore();
  }

  // ==================== Carousels & Auto-Rotate ====================
  function initCarousels() {
    document.querySelectorAll('[data-carousel-prev]').forEach(function (prevBtn) {
      var targetId = prevBtn.getAttribute('data-carousel-prev');
      var nextBtn = document.querySelector('[data-carousel-next="' + targetId + '"]');
      var track = document.getElementById(targetId);
      if (!track || !nextBtn) return;

      var isTrending = targetId === 'trendingCarousel';
      var autoBtn = isTrending ? document.getElementById('trendingAutoBtn') : null;
      var isAutoPlaying = isTrending;
      var isHoverPaused = false;
      var autoTimer = null;

      function updateCarouselButtons() {
        var maxScroll = track.scrollWidth - track.clientWidth;
        if (maxScroll <= 4) {
          prevBtn.disabled = true;
          nextBtn.disabled = true;
          return;
        }
        prevBtn.disabled = !isTrending && track.scrollLeft <= 4;
        nextBtn.disabled = !isTrending && track.scrollLeft >= maxScroll - 4;
      }

      function stepForward(stepSize) {
        var maxScroll = track.scrollWidth - track.clientWidth;
        if (maxScroll <= 4) return;
        if (track.scrollLeft >= maxScroll - 8) {
          track.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          var nextLeft = Math.min(maxScroll, track.scrollLeft + stepSize);
          track.scrollTo({ left: nextLeft, behavior: 'smooth' });
        }
      }

      function stepBackward(stepSize) {
        var maxScroll = track.scrollWidth - track.clientWidth;
        if (maxScroll <= 4) return;
        if (track.scrollLeft <= 8 && isTrending) {
          track.scrollTo({ left: maxScroll, behavior: 'smooth' });
        } else {
          var prevLeft = Math.max(0, track.scrollLeft - stepSize);
          track.scrollTo({ left: prevLeft, behavior: 'smooth' });
        }
      }

      function syncAutoBtn() {
        if (!autoBtn) return;
        autoBtn.classList.toggle('is-paused', !isAutoPlaying);
        autoBtn.setAttribute('aria-pressed', isAutoPlaying ? 'true' : 'false');
        var label = autoBtn.querySelector('.auto-label');
        if (label) label.textContent = isAutoPlaying ? 'Auto-rotating' : 'Paused';
      }

      function startAutoRotate() {
        if (!isTrending) return;
        stopAutoRotate();
        if (!isAutoPlaying || isHoverPaused) return;
        autoTimer = setInterval(function () {
          stepForward(176);
        }, 2800);
      }

      function stopAutoRotate() {
        if (autoTimer) {
          clearInterval(autoTimer);
          autoTimer = null;
        }
      }

      prevBtn.addEventListener('click', function () {
        stepBackward(Math.max(320, track.clientWidth * 0.72));
        startAutoRotate();
      });

      nextBtn.addEventListener('click', function () {
        stepForward(Math.max(320, track.clientWidth * 0.72));
        startAutoRotate();
      });

      if (isTrending) {
        var wrapper = track.closest('.carousel-wrapper');
        if (wrapper) {
          wrapper.addEventListener('mouseenter', function () {
            isHoverPaused = true;
            stopAutoRotate();
          });
          wrapper.addEventListener('mouseleave', function () {
            isHoverPaused = false;
            startAutoRotate();
          });
          wrapper.addEventListener('focusin', function () {
            isHoverPaused = true;
            stopAutoRotate();
          });
          wrapper.addEventListener('focusout', function () {
            isHoverPaused = false;
            startAutoRotate();
          });
        }

        if (autoBtn) {
          autoBtn.addEventListener('click', function () {
            isAutoPlaying = !isAutoPlaying;
            syncAutoBtn();
            if (isAutoPlaying) {
              startAutoRotate();
            } else {
              stopAutoRotate();
            }
          });
          syncAutoBtn();
        }

        startAutoRotate();
      }

      track.addEventListener('scroll', updateCarouselButtons, { passive: true });
      window.addEventListener('resize', updateCarouselButtons);
      setTimeout(updateCarouselButtons, 50);
    });
  }

  // ==================== About Us Page ====================
  var triviaInitialized = false;
  function renderAboutPage(storyCountOverride) {
    if (pageKey !== 'about') return;
    var about = data.ABOUT_DATA;

    var statsGrid = document.getElementById('aboutStatsGrid');
    if (statsGrid) {
      statsGrid.innerHTML = '';
      about.stats.forEach(function (stat, idx) {
        var card = document.createElement('div');
        card.className = 'about-stat-card';
        var val = idx === 0 ? String(storyCountOverride || state.stories.length) : stat.value;
        card.innerHTML =
          '<p class="about-stat-value">' +
          val +
          '</p>' +
          '<p class="about-stat-label">' +
          stat.label +
          '</p>';
        statsGrid.appendChild(card);
      });
    }

    var bureausGrid = document.getElementById('aboutBureausGrid');
    if (bureausGrid) {
      bureausGrid.innerHTML = '';
      about.bureaus.forEach(function (bureau) {
        var card = document.createElement('article');
        card.className = 'bureau-card';
        card.innerHTML =
          '<span class="bureau-tag">' +
          bureau.region +
          '</span>' +
          '<h3>' +
          bureau.name +
          '</h3>' +
          '<p>' +
          bureau.description +
          '</p>';
        bureausGrid.appendChild(card);
      });
    }

    var mastheadGrid = document.getElementById('aboutMastheadGrid');
    if (mastheadGrid) {
      mastheadGrid.innerHTML = '';
      about.masthead.forEach(function (person) {
        var card = document.createElement('article');
        card.className = 'masthead-card';

        var avatar = document.createElement('div');
        avatar.className = 'desk-avatar';
        avatar.innerHTML = data.createAvatarSVG(person);

        var info = document.createElement('div');
        info.className = 'masthead-info';
        info.innerHTML =
          '<h3>' +
          person.name +
          '</h3>' +
          '<p class="masthead-role">' +
          person.role +
          '</p>' +
          '<p class="masthead-bio">' +
          person.bio +
          '</p>';

        card.appendChild(avatar);
        card.appendChild(info);
        mastheadGrid.appendChild(card);
      });
    }

    var triviaText = document.getElementById('triviaFactText');
    var nextTriviaBtn = document.getElementById('nextTriviaBtn');
    if (!triviaInitialized && triviaText && nextTriviaBtn && state.aboutFacts.length > 0) {
      triviaInitialized = true;
      var factIdx = Math.floor(Math.random() * state.aboutFacts.length);
      triviaText.textContent = state.aboutFacts[factIdx];
      nextTriviaBtn.addEventListener('click', function () {
        factIdx = (factIdx + 1) % state.aboutFacts.length;
        triviaText.textContent = state.aboutFacts[factIdx];
      });
    }
  }

  // ==================== Backend Hydration (Cloudflare Worker + D1) ====================
  function hydrateFromBackend() {
    if (window.location.protocol === 'file:') return;

    if (pageKey === 'about') {
      fetch('/api/about')
        .then(function (res) {
          return res.ok ? res.json() : null;
        })
        .then(function (payload) {
          if (!payload) return;
          state.backendConnected = true;
          if (Array.isArray(payload.facts) && payload.facts.length > 0) {
            state.aboutFacts = payload.facts;
          }
          renderAboutPage(payload.storyCount);
        })
        .catch(function () {});
      return;
    }

    var storiesReq = fetch('/api/stories?section=' + encodeURIComponent(pageKey))
      .then(function (res) {
        return res.ok ? res.json() : null;
      })
      .catch(function () {
        return null;
      });

    var desksReq = fetch('/api/desks')
      .then(function (res) {
        return res.ok ? res.json() : null;
      })
      .catch(function () {
        return null;
      });

    Promise.all([storiesReq, desksReq]).then(function (results) {
      var storiesPayload = results[0];
      var desksPayload = results[1];
      if (storiesPayload && Array.isArray(storiesPayload.stories) && storiesPayload.stories.length > 0) {
        state.backendConnected = true;
        state.stories = storiesPayload.stories;
        renderStaticSections();
        renderExplore();
      }
      if (desksPayload && Array.isArray(desksPayload.desks) && desksPayload.desks.length > 0) {
        state.backendConnected = true;
        state.desks = desksPayload.desks;
        renderDesks();
      }
    });
  }

  // ==================== Theme Toggle ====================
  function syncThemeUI() {
    if (!themeToggle) return;
    var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    themeToggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    var label = themeToggle.querySelector('.theme-label');
    if (label) label.textContent = isDark ? 'Light' : 'Dark';
  }

  if (themeToggle) {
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
  }

  // ==================== Modals ====================
  function openArticle(story) {
    if (!articleModal) return;
    document.getElementById('modalCoverSlot').innerHTML = '<div class="cover-frame">' + data.createCoverSVG(story) + '</div>';
    document.getElementById('modalTopicPill').textContent = story.topic;
    document.getElementById('modalDate').textContent = story.date;
    var readTimeEl = document.getElementById('modalReadTime');
    readTimeEl.textContent = '· ' + story.readTime + (typeof story.views === 'number' ? ' · ' + story.views + ' reads' : '');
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

    if (state.backendConnected) {
      fetch('/api/stories/' + encodeURIComponent(story.id) + '/view', { method: 'POST' })
        .then(function (res) {
          return res.ok ? res.json() : null;
        })
        .then(function (payload) {
          if (payload && typeof payload.views === 'number') {
            story.views = payload.views;
            readTimeEl.textContent = '· ' + story.readTime + ' · ' + payload.views + ' reads';
          }
        })
        .catch(function () {});
    }
  }

  function closeModals() {
    if (articleModal) articleModal.classList.add('hidden');
    if (formatModal) formatModal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function openFormatModal(kind) {
    if (!formatModal) return;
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
  if (searchInput) {
    if (state.search) {
      searchInput.value = state.search;
      if (clearSearchBtn) clearSearchBtn.classList.remove('hidden');
    }

    searchInput.addEventListener('input', function () {
      state.search = searchInput.value;
      state.page = 1;
      if (clearSearchBtn) clearSearchBtn.classList.toggle('hidden', !state.search);
      if (exploreGrid) renderExplore();
    });

    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !exploreGrid && searchInput.value.trim()) {
        e.preventDefault();
        window.location.href = 'index.html?q=' + encodeURIComponent(searchInput.value.trim());
      }
    });
  }

  if (clearSearchBtn) {
    clearSearchBtn.addEventListener('click', function () {
      state.search = '';
      if (searchInput) searchInput.value = '';
      clearSearchBtn.classList.add('hidden');
      state.page = 1;
      if (exploreGrid) renderExplore();
      if (searchInput) searchInput.focus();
    });
  }

  if (resetFiltersBtn) resetFiltersBtn.addEventListener('click', resetAllFilters);
  if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetAllFilters);

  document.querySelectorAll('[data-format], [data-format-link]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      if (!formatModal) return;
      e.preventDefault();
      var kind = btn.getAttribute('data-format') || btn.getAttribute('data-format-link');
      openFormatModal(kind);
    });
  });

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', function () {
      var hidden = mobileDrawer.classList.toggle('hidden');
      mobileMenuBtn.setAttribute('aria-expanded', hidden ? 'false' : 'true');
    });
  }

  if (closeArticleModal) closeArticleModal.addEventListener('click', closeModals);
  if (closeFormatModal) closeFormatModal.addEventListener('click', closeModals);

  [articleModal, formatModal].forEach(function (backdrop) {
    if (!backdrop) return;
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closeModals();
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModals();
  });

  // Initialize immediately from local data, then hydrate live counts & records from D1 API
  syncThemeUI();
  renderStaticSections();
  renderSectionSubtopics();
  renderDesks();
  renderTopics();
  renderExplore();
  renderAboutPage();
  initCarousels();
  hydrateFromBackend();
})();
