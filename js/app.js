/**
 * ============================================================================
 * LOGIC TƯƠNG TÁC WEBSITE IJC START! (KHÔNG CẦN BACKEND)
 * Hỗ trợ:
 * - Điều hướng trang chủ <-> chi tiết 6 thư mục
 * - Xoay carousel 4 thư mục hiển thị cùng lúc (nút mũi tên < và >)
 * - Phân trang danh sách mục con bên gáy trái (nút mũi tên tròn dưới cột trái)
 * - Chế độ phóng to / thu nhỏ khung đọc (Ảnh 4 <-> Ảnh 5)
 * - Tìm kiếm trực tiếp toàn bộ bài viết & điều hướng nhanh từ bảng Nổi bật
 * ============================================================================
 */

(function () {
  // Trạng thái ứng dụng
  const state = {
    carouselOffset: 0, // Vị trí bắt đầu hiển thị 4 thư mục trên màn hình chính
    activeFolderId: 'trang-chu',
    activeSubtopicId: 'gioi-thieu-chung',
    subtopicPage: 0, // Mỗi trang hiển thị tối đa 4 mục con ở cột trái
    isExpanded: false // Trạng thái phóng to toàn khung trắng (giống Ảnh 5)
  };

  const ITEMS_PER_CAROUSEL = 4;
  const SUBTOPICS_PER_PAGE = 4;

  // DOM Elements
  const homeView = document.getElementById('home-view');
  const folderView = document.getElementById('folder-view');
  const logoHomeBtn = document.getElementById('logo-home-btn');
  const backToHomeBtn = document.getElementById('back-to-home-btn');

  // Carousel trang chủ
  const folderCardsGrid = document.getElementById('folder-cards-grid');
  const folderPrevBtn = document.getElementById('folder-prev-btn');
  const folderNextBtn = document.getElementById('folder-next-btn');

  // Tìm kiếm
  const searchInput = document.getElementById('global-search-input');
  const clearSearchBtn = document.getElementById('clear-search-btn');
  const searchDropdown = document.getElementById('search-results-dropdown');

  // Cửa sổ chi tiết thư mục
  const folderWindow = document.getElementById('folder-window');
  const folderSidebarTitle = document.getElementById('folder-sidebar-title');
  const subtopicList = document.getElementById('subtopic-list');
  const subtopicPrevPageBtn = document.getElementById('subtopic-prev-page');
  const subtopicNextPageBtn = document.getElementById('subtopic-next-page');
  const articleRenderArea = document.getElementById('article-render-area');
  const toggleExpandBtn = document.getElementById('toggle-expand-btn');
  const iconExpand = document.getElementById('icon-expand');
  const iconCollapse = document.getElementById('icon-collapse');

  // ==========================================================================
  // 1. RENDER 4 THƯ MỤC TRÊN MÀN HÌNH CHÍNH (CAROUSEL)
  // ==========================================================================
  function renderFolderCarousel() {
    folderCardsGrid.innerHTML = '';
    const total = IJC_FOLDERS.length;

    for (let i = 0; i < ITEMS_PER_CAROUSEL; i++) {
      const idx = (state.carouselOffset + i) % total;
      const folder = IJC_FOLDERS[idx];

      const btn = document.createElement('button');
      btn.className = `folder-card ${folder.themeClass}`;
      btn.setAttribute('aria-label', folder.sidebarTitle);
      btn.innerHTML = `
        <div class="folder-card-body">
          <div class="folder-card-icon">${folder.iconSvg}</div>
          <div class="folder-card-title">${folder.cardTitle}</div>
        </div>
      `;

      btn.addEventListener('click', () => {
        openFolder(folder.id);
      });

      folderCardsGrid.appendChild(btn);
    }
  }

  folderPrevBtn.addEventListener('click', () => {
    const total = IJC_FOLDERS.length;
    state.carouselOffset = (state.carouselOffset - 1 + total) % total;
    renderFolderCarousel();
  });

  folderNextBtn.addEventListener('click', () => {
    const total = IJC_FOLDERS.length;
    state.carouselOffset = (state.carouselOffset + 1) % total;
    renderFolderCarousel();
  });

  // ==========================================================================
  // 2. CHUYỂN ĐỔI GIỮA MÀN HÌNH CHÍNH & CỬA SỔ THƯ MỤC
  // ==========================================================================
  function goHome() {
    state.isExpanded = false;
    updateExpandUI();
    folderView.classList.add('hidden');
    homeView.classList.remove('hidden');
    backToHomeBtn.classList.add('hidden');
  }

  function openFolder(folderId, targetSubtopicId = null) {
    const folder = IJC_FOLDERS.find((f) => f.id === folderId) || IJC_FOLDERS[0];
    state.activeFolderId = folder.id;

    // Xác định mục con cần mở
    let subIndex = 0;
    if (targetSubtopicId) {
      const foundIdx = folder.subtopics.findIndex((s) => s.id === targetSubtopicId);
      if (foundIdx !== -1) subIndex = foundIdx;
    }

    state.activeSubtopicId = folder.subtopics[subIndex].id;
    state.subtopicPage = Math.floor(subIndex / SUBTOPICS_PER_PAGE);
    state.isExpanded = false;
    updateExpandUI();

    // Cập nhật class màu cho cửa sổ thư mục
    folderWindow.className = `folder-window ${folder.windowTheme}`;
    folderSidebarTitle.textContent = folder.sidebarTitle;

    renderSubtopicsSidebar(folder);
    renderArticleContent(folder, folder.subtopics[subIndex]);

    homeView.classList.add('hidden');
    folderView.classList.remove('hidden');
    backToHomeBtn.classList.remove('hidden');
  }

  // ==========================================================================
  // 3. RENDER CỘT MỤC CON BÊN TRÁI & PHÂN TRANG
  // ==========================================================================
  function renderSubtopicsSidebar(folder) {
    subtopicList.innerHTML = '';
    const start = state.subtopicPage * SUBTOPICS_PER_PAGE;
    const end = start + SUBTOPICS_PER_PAGE;
    const pageItems = folder.subtopics.slice(start, end);

    pageItems.forEach((sub) => {
      const btn = document.createElement('button');
      btn.className = `subtopic-btn ${sub.id === state.activeSubtopicId ? 'active' : ''}`;
      btn.innerHTML = `
        <span class="subtopic-btn-label">${sub.title}</span>
        <span class="subtopic-chevron">&gt;</span>
      `;
      btn.addEventListener('click', () => {
        state.activeSubtopicId = sub.id;
        renderSubtopicsSidebar(folder);
        renderArticleContent(folder, sub);
      });
      subtopicList.appendChild(btn);
    });

    const totalPages = Math.ceil(folder.subtopics.length / SUBTOPICS_PER_PAGE);
    subtopicPrevPageBtn.disabled = state.subtopicPage <= 0;
    subtopicNextPageBtn.disabled = state.subtopicPage >= totalPages - 1;
  }

  subtopicPrevPageBtn.addEventListener('click', () => {
    if (state.subtopicPage > 0) {
      state.subtopicPage -= 1;
      const folder = IJC_FOLDERS.find((f) => f.id === state.activeFolderId);
      renderSubtopicsSidebar(folder);
    }
  });

  subtopicNextPageBtn.addEventListener('click', () => {
    const folder = IJC_FOLDERS.find((f) => f.id === state.activeFolderId);
    const totalPages = Math.ceil(folder.subtopics.length / SUBTOPICS_PER_PAGE);
    if (state.subtopicPage < totalPages - 1) {
      state.subtopicPage += 1;
      renderSubtopicsSidebar(folder);
    }
  });

  // ==========================================================================
  // 4. RENDER NỘI DUNG CHI TIẾT TRONG KHUNG TRẮNG
  // ==========================================================================
  function renderArticleContent(folder, subtopic) {
    const cardsHtml = (subtopic.cards || [])
      .map(
        (card) => `
        <div class="info-pixel-card">
          <h3>${card.title}</h3>
          <p>${card.body}</p>
        </div>
      `
      )
      .join('');

    const calloutHtml = subtopic.callout
      ? `<div class="pixel-callout">${subtopic.callout}</div>`
      : '';

    articleRenderArea.innerHTML = `
      <span class="article-badge">${subtopic.badge || folder.sidebarTitle}</span>
      <h2 class="article-title">${subtopic.title}</h2>
      <p class="article-lead">${subtopic.lead}</p>
      <div class="article-grid-cards">
        ${cardsHtml}
      </div>
      ${calloutHtml}
    `;

    // Cuộn lên đầu khung đọc khi chuyển bài
    const whiteCard = articleRenderArea.closest('.folder-white-card');
    if (whiteCard) whiteCard.scrollTop = 0;
  }

  // ==========================================================================
  // 5. CHẾ ĐỘ PHÓNG TO / THU NHỎ KHUNG ĐỌC (ẢNH 4 <-> ẢNH 5)
  // ==========================================================================
  function updateExpandUI() {
    if (state.isExpanded) {
      folderWindow.classList.add('is-expanded');
      iconExpand.classList.add('hidden');
      iconCollapse.classList.remove('hidden');
      toggleExpandBtn.setAttribute('title', 'Thu nhỏ khung đọc');
    } else {
      folderWindow.classList.remove('is-expanded');
      iconExpand.classList.remove('hidden');
      iconCollapse.classList.add('hidden');
      toggleExpandBtn.setAttribute('title', 'Phóng to khung đọc');
    }
  }

  toggleExpandBtn.addEventListener('click', () => {
    state.isExpanded = !state.isExpanded;
    updateExpandUI();
  });

  // ==========================================================================
  // 6. TÌM KIẾM NHANH TRÊN TRANG CHỦ
  // ==========================================================================
  searchInput.addEventListener('focus', () => {
    searchInput.placeholder = searchInput.dataset.focusPlaceholder;
    if (searchInput.value.trim()) {
      performSearch(searchInput.value.trim());
    }
  });

  searchInput.addEventListener('blur', () => {
    if (!searchInput.value.trim()) {
      searchInput.placeholder = searchInput.dataset.defaultPlaceholder;
    }
    setTimeout(() => {
      searchDropdown.classList.add('hidden');
    }, 180);
  });

  searchInput.addEventListener('input', (e) => {
    const q = e.target.value.trim();
    clearSearchBtn.classList.toggle('hidden', q.length === 0);
    if (!q) {
      searchDropdown.classList.add('hidden');
      return;
    }
    performSearch(q);
  });

  clearSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    clearSearchBtn.classList.add('hidden');
    searchDropdown.classList.add('hidden');
    searchInput.placeholder = searchInput.dataset.defaultPlaceholder;
  });

  function performSearch(query) {
    const keyword = query.toLowerCase();
    const matches = [];

    IJC_FOLDERS.forEach((folder) => {
      folder.subtopics.forEach((sub) => {
        const haystack = `${folder.sidebarTitle} ${sub.title} ${sub.lead} ${(sub.cards || [])
          .map((c) => `${c.title} ${c.body}`)
          .join(' ')}`.toLowerCase();

        if (haystack.includes(keyword)) {
          matches.push({ folder, sub });
        }
      });
    });

    if (matches.length === 0) {
      searchDropdown.innerHTML = `
        <div class="search-result-item" style="cursor: default;">
          <span class="search-result-title">Không tìm thấy kết quả cho "${query}"</span>
          <span class="search-result-tag">Thử từ khóa khác: tuyển sinh, K47, tín chỉ, CLB, xe buýt...</span>
        </div>
      `;
    } else {
      searchDropdown.innerHTML = matches
        .slice(0, 6)
        .map(
          ({ folder, sub }) => `
          <button class="search-result-item" data-f="${folder.id}" data-s="${sub.id}">
            <span class="search-result-tag">${folder.sidebarTitle}</span>
            <span class="search-result-title">${sub.title}</span>
          </button>
        `
        )
        .join('');

      searchDropdown.querySelectorAll('.search-result-item[data-f]').forEach((el) => {
        el.addEventListener('mousedown', () => {
          openFolder(el.dataset.f, el.dataset.s);
          searchDropdown.classList.add('hidden');
        });
      });
    }

    searchDropdown.classList.remove('hidden');
  }

  // ==========================================================================
  // 7. GẮN SỰ KIỆN CHO CÁC NÚT ĐIỀU HƯỚNG NHANH & PHÍM TẮT
  // ==========================================================================
  logoHomeBtn.addEventListener('click', goHome);
  backToHomeBtn.addEventListener('click', goHome);

  // Bảng "Nổi bật" góc trên trái
  document.querySelectorAll('[data-quick-open]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.quickOpen;
      openFolder('trang-chu', target);
    });
  });

  // Thanh phím tắt dưới cùng: Sự kiện và tin tức | Góc tân sinh viên
  document.querySelectorAll('[data-open-folder]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openFolder(btn.dataset.openFolder);
    });
  });

  // Phím ESC để thu nhỏ hoặc quay lại trang chủ
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !folderView.classList.contains('hidden')) {
      if (state.isExpanded) {
        state.isExpanded = false;
        updateExpandUI();
      } else {
        goHome();
      }
    }
  });

  // Khởi tạo giao diện ban đầu
  renderFolderCarousel();
})();
