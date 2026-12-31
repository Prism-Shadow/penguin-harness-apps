/**
 * Recall Lab - Modern Review Workbench Frontend
 * Features: Today Dashboard, Materials & Unit Preview, Review Map Analysis,
 * Multi-Mode Practice (Diagnostic, Chapter, Timed Mock, Flashcards, Retests),
 * and Embedded AI Tutor with Quick Actions.
 */

(function () {
  "use strict";

  // Application State
  const state = {
    activeCourseId: "",
    courses: {},
    todayTasks: [],
    currentRound: null,
    retests: [],
    daysLeft: null,
    nextExam: null,
    immediateNextStep: null,
    stats: {
      practicedPointsCount: 0,
      totalPointsCount: 0,
      completedTasksCount: 0,
      totalTasksCount: 0,
      pendingRetestCount: 0,
    },
    currentTab: "today", // "today" | "materials" | "analysis" | "practice"
    practiceSubtab: "modes", // "modes" | "flashcards" | "retests"
    retestTab: "pending", // "pending" | "passed"
    tutorOpen: false,
    tutorContext: null, // { fileId, unitLabel, kpId, qId, display }

    // Preview reader state
    activePreviewMat: null,
    activePreviewUnitId: 1,
    readerMode: "full", // "full" (连续全文/幻灯片流) | "paged" (分页精读)
    readerSearchQuery: "",

    // Quiz runtime
    currentQuizQIndex: 0,
    quizSelectedOption: null,
    quizShortText: "",
    quizTimerInterval: null,
    quizSecondsRemaining: 1200,

    // Practice generator configuration state
    practiceSelectedMaterialIds: [],
    practicePageRange: "",
    practiceType: "generated", // "original" | "generated" | "hybrid"
    practiceMode: "quick_diagnostic", // "quick_diagnostic" | "chapter_practice" | "timed_mock"
    practiceCount: 3,

    // Flashcard runtime
    currentCardIndex: 0,
    cardFlipped: false,

    // Retest modal runtime
    activeRetestItem: null,
    retestQuestion: null,
    retestSelectedOption: null,
  };

  const el = {};

  function initElements() {
    // Nav & Course select
    el.courseSelect = document.getElementById("course-select");
    el.btnTopbarMaterials = document.getElementById("btn-topbar-materials");
    el.btnCourseSettings = document.getElementById("btn-course-settings");
    el.btnToggleTheme = document.getElementById("btn-toggle-theme");
    el.themeToggleIcon = document.getElementById("theme-toggle-icon");
    el.themeToggleLabel = document.getElementById("theme-toggle-label");
    el.btnToggleTutor = document.getElementById("btn-toggle-tutor");
    el.navTabs = document.querySelectorAll(".nav-tab");

    // Views
    el.viewToday = document.getElementById("view-today");
    el.viewMaterials = document.getElementById("view-materials");
    el.viewAnalysis = document.getElementById("view-analysis");
    el.viewPractice = document.getElementById("view-practice");

    // Today Dashboard elements
    el.heroNextTitle = document.getElementById("hero-next-title");
    el.heroNextDesc = document.getElementById("hero-next-desc");
    el.btnHeroAction = document.getElementById("btn-hero-action");
    el.statCountdownCard = document.getElementById("stat-countdown-card");
    el.statCountdownDays = document.getElementById("stat-countdown-days");
    el.statCountdownSub = document.getElementById("stat-countdown-sub");
    el.statTasksCompleted = document.getElementById("stat-tasks-completed");
    el.statTasksTotal = document.getElementById("stat-tasks-total");
    el.statPointsPracticed = document.getElementById("stat-points-practiced");
    el.statPointsTotal = document.getElementById("stat-points-total");
    el.statRetestsPending = document.getElementById("stat-retests-pending");
    el.todayTasksContainer = document.getElementById("today-tasks-container");
    el.btnAddCustomTask = document.getElementById("btn-add-custom-task");
    el.recentCourseName = document.getElementById("recent-course-name");
    el.recentActionTitle = document.getElementById("recent-action-title");
    el.btnResumeRecent = document.getElementById("btn-resume-recent");
    el.homeMaterialsSummary = document.getElementById("home-materials-summary");
    el.btnQuickToMaterials = document.getElementById("btn-quick-to-materials");
    el.homeRetestsSummary = document.getElementById("home-retests-summary");
    el.btnQuickToPractice = document.getElementById("btn-quick-to-practice");

    // Materials View elements
    el.dropZone = document.getElementById("drop-zone");
    el.fileInput = document.getElementById("file-input");
    el.btnSelectFiles = document.getElementById("btn-select-files");
    el.btnOpenPasteModal = document.getElementById("btn-open-paste-modal");
    el.btnAnalyzeMaterials = document.getElementById("btn-analyze-materials");
    el.materialsTableContainer = document.getElementById(
      "materials-table-container",
    );

    // Analysis View elements
    el.analysisMetaText = document.getElementById("analysis-meta-text");
    el.btnReanalyzeCourse = document.getElementById("btn-reanalyze-course");
    el.analysisStaleBanner = document.getElementById("analysis-stale-banner");
    el.btnQuickReanalyze = document.getElementById("btn-quick-reanalyze");
    el.badgeCoveredCount = document.getElementById("badge-covered-count");
    el.badgeMissingCount = document.getElementById("badge-missing-count");
    el.scopeComparisonList = document.getElementById("scope-comparison-list");
    el.chaptersAccordion = document.getElementById("chapters-accordion");
    el.gapsListContainer = document.getElementById("gaps-list-container");

    // Practice View elements
    el.btnPracticeThisMaterial = document.getElementById(
      "btn-practice-this-material",
    );
    el.subnavBtns = document.querySelectorAll(".subnav-btn");
    el.practiceSubModes = document.getElementById("practice-sub-modes");
    el.practiceSubFlashcards = document.getElementById(
      "practice-sub-flashcards",
    );
    el.practiceSubRetests = document.getElementById("practice-sub-retests");
    el.flashcardBadgeCount = document.getElementById("flashcard-badge-count");
    el.retestBadgeCount = document.getElementById("retest-badge-count");
    el.btnStartDiag = document.getElementById("btn-start-diag");
    el.btnStartChapter = document.getElementById("btn-start-chapter");
    el.btnStartMock = document.getElementById("btn-start-mock");

    // Practice Scope & Generator Console elements
    el.practiceScopePanel = document.getElementById("practice-scope-panel");
    el.practiceConfigBadgeSummary = document.getElementById(
      "practice-config-badge-summary",
    );
    el.btnScopeSelectAll = document.getElementById("btn-scope-select-all");
    el.btnScopeSelectCourseware = document.getElementById(
      "btn-scope-select-courseware",
    );
    el.practiceMaterialsCheckboxList = document.getElementById(
      "practice-materials-checkbox-list",
    );
    el.inputPracticePageRange = document.getElementById(
      "input-practice-page-range",
    );
    el.btnClearPageRange = document.getElementById("btn-clear-page-range");
    el.practiceRangeAlert = document.getElementById("practice-range-alert");
    el.practiceRangeAlertIcon = document.getElementById(
      "practice-range-alert-icon",
    );
    el.practiceRangeAlertText = document.getElementById(
      "practice-range-alert-text",
    );
    el.typeCards = document.querySelectorAll(".type-card");
    el.practiceModeSelector = document.getElementById("practice-mode-selector");
    el.practiceCountSelector = document.getElementById(
      "practice-count-selector",
    );
    el.launchSummaryTitle = document.getElementById("launch-summary-title");
    el.launchSummaryDetail = document.getElementById("launch-summary-detail");
    el.btnLaunchPractice = document.getElementById("btn-launch-practice");

    // Active Quiz runner
    el.activeQuizContainer = document.getElementById("active-quiz-container");
    el.quizModeTag = document.getElementById("quiz-mode-tag");
    el.quizCounter = document.getElementById("quiz-counter");
    el.quizTimer = document.getElementById("quiz-timer");
    el.btnExitQuiz = document.getElementById("btn-exit-quiz");
    el.quizProgressLine = document.getElementById("quiz-progress-line");
    el.quizQType = document.getElementById("quiz-q-type");
    el.quizQPracticeType = document.getElementById("quiz-q-practice-type");
    el.quizQAnsType = document.getElementById("quiz-q-ans-type");
    el.quizQKp = document.getElementById("quiz-q-kp");
    el.quizQSourceBadge = document.getElementById("quiz-q-source-badge");
    el.quizQPrompt = document.getElementById("quiz-q-prompt");
    el.quizOptionsBox = document.getElementById("quiz-options-box");
    el.quizShortBox = document.getElementById("quiz-short-box");
    el.quizShortInput = document.getElementById("quiz-short-input");
    el.quizSubmitBar = document.getElementById("quiz-submit-bar");
    el.btnQuizSkip = document.getElementById("btn-quiz-skip");
    el.btnQuizSubmit = document.getElementById("btn-quiz-submit");
    el.quizGradingSpinner = document.getElementById("quiz-grading-spinner");
    el.quizFeedbackBox = document.getElementById("quiz-feedback-box");
    el.quizVerdictBanner = document.getElementById("quiz-verdict-banner");
    el.quizVerdictIcon = document.getElementById("quiz-verdict-icon");
    el.quizVerdictText = document.getElementById("quiz-verdict-text");
    el.quizRubricBox = document.getElementById("quiz-rubric-box");
    el.quizBoxGot = document.getElementById("quiz-box-got");
    el.quizListGot = document.getElementById("quiz-list-got");
    el.quizBoxMissed = document.getElementById("quiz-box-missed");
    el.quizListMissed = document.getElementById("quiz-list-missed");
    el.quizRefAns = document.getElementById("quiz-ref-ans");
    el.quizExplanation = document.getElementById("quiz-explanation");
    el.quizMisconceptionBox = document.getElementById("quiz-misconception-box");
    el.quizMisconception = document.getElementById("quiz-misconception");
    el.btnToggleQuizSource = document.getElementById("btn-toggle-quiz-source");
    el.quizSourceContent = document.getElementById("quiz-source-content");
    el.quizSourceText = document.getElementById("quiz-source-text");
    el.btnOpenInMaterialsPreview = document.getElementById(
      "btn-open-in-materials-preview",
    );
    el.btnQuizNext = document.getElementById("btn-quiz-next");

    // Practice Summary
    el.practiceSummaryCard = document.getElementById("practice-summary-card");
    el.psCorrect = document.getElementById("ps-correct");
    el.psPartial = document.getElementById("ps-partial");
    el.psWrong = document.getElementById("ps-wrong");
    el.psSkip = document.getElementById("ps-skip");
    el.psNextText = document.getElementById("ps-next-text");
    el.btnPsRetest = document.getElementById("btn-ps-retest");
    el.btnPsRestart = document.getElementById("btn-ps-restart");
    el.btnPsBack = document.getElementById("btn-ps-back");

    // Flashcards & Retests
    el.flashcardsBox = document.getElementById("flashcards-box");
    el.btnAddFlashcard = document.getElementById("btn-add-flashcard");
    el.tabRtPending = document.getElementById("tab-rt-pending");
    el.tabRtPassed = document.getElementById("tab-rt-passed");
    el.countRtPending = document.getElementById("count-rt-pending");
    el.countRtPassed = document.getElementById("count-rt-passed");
    el.retestsListBox = document.getElementById("retests-list-box");

    // AI Tutor Sidebar
    el.tutorSidebar = document.getElementById("tutor-sidebar");
    el.btnCloseTutor = document.getElementById("btn-close-tutor");
    el.tutorContextLabel = document.getElementById("tutor-context-label");
    el.btnClearTutorCtx = document.getElementById("btn-clear-tutor-ctx");
    el.tutorQuickChips = document.querySelectorAll(".quick-chip");
    el.tutorMessagesStream = document.getElementById("tutor-messages-stream");
    el.tutorInputText = document.getElementById("tutor-input-text");
    el.btnSendTutor = document.getElementById("btn-send-tutor");

    // Reader Toolbar & Containers
    el.previewFileStats = document.getElementById("preview-file-stats");
    el.btnModeFull = document.getElementById("btn-mode-full");
    el.btnModePaged = document.getElementById("btn-mode-paged");
    el.selectJumpUnit = document.getElementById("select-jump-unit");
    el.readerTocWrapper = document.getElementById("reader-toc-wrapper");
    el.readerPageFlipper = document.getElementById("reader-page-flipper");
    el.btnPagePrev = document.getElementById("btn-page-prev");
    el.btnPageNext = document.getElementById("btn-page-next");
    el.readerPageIndicator = document.getElementById("reader-page-indicator");
    el.inputReaderSearch = document.getElementById("input-reader-search");
    el.readerSearchCount = document.getElementById("reader-search-count");
    el.readerStreamContainer = document.getElementById(
      "reader-stream-container",
    );
    el.readerSingleContainer = document.getElementById(
      "reader-single-container",
    );
    el.btnAskTutorSingle = document.getElementById("btn-ask-tutor-single");

    // Modals
    el.modalPreview = document.getElementById("modal-preview");
    el.previewFileTag = document.getElementById("preview-file-tag");
    el.previewFileTitle = document.getElementById("preview-file-title");
    el.previewUnitsNav = document.getElementById("preview-units-nav");
    el.previewUnitTitle = document.getElementById("preview-unit-title");
    el.previewUnitText = document.getElementById("preview-unit-text");
    el.previewUnreadableSupplement = document.getElementById(
      "preview-unreadable-supplement",
    );
    el.inputSupplementText = document.getElementById("input-supplement-text");
    el.btnSaveSupplement = document.getElementById("btn-save-supplement");
    el.btnAskTutorThisPage = document.getElementById("btn-ask-tutor-this-page");
    el.btnClosePreview = document.getElementById("btn-close-preview");
    el.btnClosePreviewFooter = document.getElementById(
      "btn-close-preview-footer",
    );

    el.modalPaste = document.getElementById("modal-paste");
    el.formPasteMaterial = document.getElementById("form-paste-material");
    el.inputPasteTitle = document.getElementById("input-paste-title");
    el.selectPasteTag = document.getElementById("select-paste-tag");
    el.inputPasteContent = document.getElementById("input-paste-content");
    el.btnClosePaste = document.getElementById("btn-close-paste");
    el.btnCancelPaste = document.getElementById("btn-cancel-paste");

    el.modalCourseSettings = document.getElementById("modal-course-settings");
    el.formCourseSettings = document.getElementById("form-course-settings");
    el.setCourseName = document.getElementById("set-course-name");
    el.setExamDate = document.getElementById("set-exam-date");
    el.rbClosed = document.getElementById("rb-closed");
    el.rbOpen = document.getElementById("rb-open");
    el.setDailyBudget = document.getElementById("set-daily-budget");
    el.setSelfRating = document.getElementById("set-self-rating");
    el.btnCloseSettings = document.getElementById("btn-close-settings");
    el.btnCancelSettings = document.getElementById("btn-cancel-settings");

    el.modalRetest = document.getElementById("modal-retest");
    el.modalRtKp = document.getElementById("modal-rt-kp");
    el.modalRtContext = document.getElementById("modal-rt-context");
    el.modalRtType = document.getElementById("modal-rt-type");
    el.modalRtSource = document.getElementById("modal-rt-source");
    el.modalRtPrompt = document.getElementById("modal-rt-prompt");
    el.modalRtOptions = document.getElementById("modal-rt-options");
    el.modalRtSubmitBar = document.getElementById("modal-rt-submit-bar");
    el.btnModalSubmitRt = document.getElementById("btn-modal-submit-rt");
    el.modalRtFeedback = document.getElementById("modal-rt-feedback");
    el.modalRtVerdictBanner = document.getElementById(
      "modal-rt-verdict-banner",
    );
    el.modalRtVerdictIcon = document.getElementById("modal-rt-verdict-icon");
    el.modalRtVerdictTitle = document.getElementById("modal-rt-verdict-title");
    el.modalRtExplanation = document.getElementById("modal-rt-explanation");
    el.btnModalFinishRt = document.getElementById("btn-modal-finish-rt");
    el.btnCloseRt = document.getElementById("btn-close-rt");

    // Exam date elements
    el.btnEditExamDate = document.getElementById("btn-edit-exam-date");
    el.statCountdownUnit = document.getElementById("stat-countdown-unit");
    el.upcomingExamsCard = document.getElementById("upcoming-exams-card");
    el.upcomingExamsContainer = document.getElementById(
      "upcoming-exams-container",
    );
    el.modalExamDate = document.getElementById("modal-exam-date");
    el.modalExamDateTitle = document.getElementById("modal-exam-date-title");
    el.modalExamCourseName = document.getElementById("modal-exam-course-name");
    el.inputQuickExamDate = document.getElementById("input-quick-exam-date");
    el.btnCloseExamDate = document.getElementById("btn-close-exam-date");
    el.btnCancelExamDate = document.getElementById("btn-cancel-exam-date");
    el.btnSaveExamDate = document.getElementById("btn-save-exam-date");
    el.btnClearExamDate = document.getElementById("btn-clear-exam-date");
    el.btnQuickDateToday = document.getElementById("btn-quick-date-today");
    el.btnQuickDateTomorrow = document.getElementById(
      "btn-quick-date-tomorrow",
    );
    el.btnQuickDateDayafter = document.getElementById(
      "btn-quick-date-dayafter",
    );
    el.btnQuickDateWeek = document.getElementById("btn-quick-date-week");

    // Course management elements
    el.btnCreateCourse = document.getElementById("btn-create-course");
    el.btnHomeCreateCourse = document.getElementById("btn-home-create-course");
    el.homeCoursesCard = document.getElementById("home-courses-card");
    el.homeCoursesList = document.getElementById("home-courses-list");

    // Delete & Exit confirmation modals & Toast container
    el.modalConfirmDelete = document.getElementById("modal-confirm-delete");
    el.btnCloseConfirmDel = document.getElementById("btn-close-confirm-del");
    el.btnCancelConfirmDel = document.getElementById("btn-cancel-confirm-del");
    el.btnExecuteConfirmDel = document.getElementById(
      "btn-execute-confirm-del",
    );
    el.confirmDelFilename = document.getElementById("confirm-del-filename");
    el.confirmDelError = document.getElementById("confirm-del-error");

    el.modalConfirmExitQuiz = document.getElementById(
      "modal-confirm-exit-quiz",
    );
    el.btnCloseConfirmExitQuiz = document.getElementById(
      "btn-close-confirm-exit-quiz",
    );
    el.btnCancelConfirmExitQuiz = document.getElementById(
      "btn-cancel-confirm-exit-quiz",
    );
    el.btnExecuteConfirmExitQuiz = document.getElementById(
      "btn-execute-confirm-exit-quiz",
    );
    el.toastContainer = document.getElementById("toast-container");
  }

  // API Client
  async function api(path, options = {}) {
    const url = `../api/${path.replace(/^\/+/, "")}`;
    const opts = {
      headers: { "Content-Type": "application/json" },
      ...options,
    };
    const queryToken = new URLSearchParams(window.location.search).get("token");
    const authToken =
      window.__PENGUIN_TOKEN__ ||
      queryToken ||
      localStorage.getItem("penguin_token");
    if (authToken && !opts.headers["Authorization"]) {
      opts.headers["Authorization"] = `Bearer ${authToken}`;
    }
    if (opts.body && typeof opts.body !== "string") {
      opts.body = JSON.stringify(opts.body);
    }
    const res = await fetch(url, opts);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `请求失败 (${res.status})`);
    }
    return data;
  }

  // Lightweight Toast Notification System
  function showToast(message, type = "info") {
    const container =
      el.toastContainer || document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast-item toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      setTimeout(() => {
        if (toast.parentElement) toast.parentElement.removeChild(toast);
      }, 200);
    }, 2800);
  }

  // Polyfill window.alert to display non-blocking in-page toasts inside sandboxed iframes
  window.alert = function (msg) {
    showToast(String(msg), "info");
  };

  // Delete Material Modal Handlers
  let pendingDeleteTarget = null;

  function openDeleteConfirmModal(fileId, fileName) {
    pendingDeleteTarget = { fileId, fileName };
    if (el.confirmDelFilename) {
      el.confirmDelFilename.textContent = fileName || fileId;
    }
    if (el.confirmDelError) {
      el.confirmDelError.hidden = true;
      el.confirmDelError.textContent = "";
    }
    if (el.btnExecuteConfirmDel) {
      el.btnExecuteConfirmDel.disabled = false;
      el.btnExecuteConfirmDel.textContent = "确认删除";
    }
    if (el.modalConfirmDelete) {
      el.modalConfirmDelete.hidden = false;
    }
  }

  function closeDeleteConfirmModal() {
    pendingDeleteTarget = null;
    if (el.modalConfirmDelete) {
      el.modalConfirmDelete.hidden = true;
    }
  }

  async function executeDeleteMaterial() {
    if (!pendingDeleteTarget) return;
    const { fileId, fileName } = pendingDeleteTarget;
    const courseId = state.activeCourseId;

    if (!courseId || !fileId) {
      closeDeleteConfirmModal();
      return;
    }

    try {
      if (el.btnExecuteConfirmDel) {
        el.btnExecuteConfirmDel.disabled = true;
        el.btnExecuteConfirmDel.textContent = "删除中...";
      }

      await api(
        `materials?courseId=${encodeURIComponent(courseId)}&fileId=${encodeURIComponent(fileId)}`,
        {
          method: "DELETE",
          body: { courseId, fileId },
        },
      );

      if (state.activePreviewMat?.fileId === fileId) {
        state.activePreviewMat = null;
        state.activePreviewUnitId = 1;
      }

      closeDeleteConfirmModal();
      await loadData();
      showToast(`已成功删除资料「${fileName}」`, "success");
    } catch (err) {
      if (el.confirmDelError) {
        el.confirmDelError.hidden = false;
        el.confirmDelError.textContent = `删除失败：${err.message}`;
      }
      if (el.btnExecuteConfirmDel) {
        el.btnExecuteConfirmDel.disabled = false;
        el.btnExecuteConfirmDel.textContent = "重试删除";
      }
      showToast(`删除失败: ${err.message}`, "danger");
    }
  }

  // Exit Quiz Modal Handlers
  function openExitQuizModal() {
    if (el.modalConfirmExitQuiz) el.modalConfirmExitQuiz.hidden = false;
  }

  function closeExitQuizModal() {
    if (el.modalConfirmExitQuiz) el.modalConfirmExitQuiz.hidden = true;
  }

  function executeExitQuiz() {
    closeExitQuizModal();
    clearInterval(state.quizTimerInterval);
    el.activeQuizContainer.hidden = true;
    if (el.practiceScopePanel) el.practiceScopePanel.hidden = false;
    el.practiceSubModes
      .querySelectorAll(".modes-grid")
      .forEach((m) => (m.hidden = false));
  }

  // Hidden course whitelist & display cleaning helper
  const HIDDEN_COURSE_IDS = new Set([
    "course-9d2edddb-66d8-48f4-84f0-60500404bea7",
  ]);

  function cleanCourseName(name) {
    if (!name) return "";
    return String(name)
      .replace(/[（(【\[\s]*(?:示例资料|示例|example)[）)】\]\s]*/gi, "")
      .trim();
  }

  // Switch Course
  async function switchCourse(id) {
    if (!id || HIDDEN_COURSE_IDS.has(id)) return;
    try {
      await api("active-course", {
        method: "POST",
        body: { courseId: id },
      });
      await loadData();
    } catch (err) {
      console.error("切换课程失败:", err);
    }
  }

  // Load and refresh full state
  async function loadData() {
    try {
      const data = await api("data");
      state.courses = data.store.courses || {};
      const visibleCourses = Object.values(state.courses).filter(
        (c) => !HIDDEN_COURSE_IDS.has(c.id),
      );
      let targetActiveId = data.store.activeCourseId || state.activeCourseId;
      if (
        !targetActiveId ||
        HIDDEN_COURSE_IDS.has(targetActiveId) ||
        !state.courses[targetActiveId]
      ) {
        targetActiveId = visibleCourses[0] ? visibleCourses[0].id : "";
        if (targetActiveId && targetActiveId !== data.store.activeCourseId) {
          api("active-course", {
            method: "POST",
            body: { courseId: targetActiveId },
          }).catch(() => {});
        }
      }
      const changedCourse = state.activeCourseId !== targetActiveId;
      const materials = state.courses[targetActiveId]?.materials || [];
      const selected = changedCourse
        ? []
        : state.practiceSelectedMaterialIds.filter((id) =>
            materials.some((m) => m.fileId === id),
          );
      if (
        changedCourse ||
        selected.length !== state.practiceSelectedMaterialIds.length
      ) {
        clearTimeout(rangePreviewTimer);
        scopeRevision++;
        state.practiceSelectedMaterialIds = selected;
        if (!selected.length) state.practicePageRange = "";
        executeExitQuiz();
        el.practiceSummaryCard.hidden = true;
        state.quizSelectedOption = null;
        state.quizShortText = "";
      }
      if (
        changedCourse ||
        !materials.some((m) => m.fileId === state.activePreviewMat?.fileId)
      ) {
        state.activePreviewMat = null;
        state.activePreviewUnitId = 1;
      }
      state.activeCourseId = targetActiveId;
      state.currentRound = data.currentRound || null;
      state.retests = data.retests || [];
      state.daysLeft = data.daysLeft;
      state.nextExam = data.nextExam;
      state.todayTasks = (data.todayTasks || []).filter(
        (t) => !HIDDEN_COURSE_IDS.has(t.courseId),
      );
      state.immediateNextStep = data.immediateNextStep;
      state.stats = data.stats || state.stats;

      renderHeader();
      renderCurrentView();
      renderTutorMessages();
    } catch (err) {
      console.error("加载数据失败:", err);
    }
  }

  // Switch Topbar Tab
  function setTab(tabName) {
    state.currentTab = tabName;
    el.navTabs.forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-tab") === tabName);
    });

    el.viewToday.hidden = tabName !== "today";
    el.viewMaterials.hidden = tabName !== "materials";
    el.viewAnalysis.hidden = tabName !== "analysis";
    el.viewPractice.hidden = tabName !== "practice";

    window.scrollTo({ top: 0, behavior: "smooth" });
    renderCurrentView();
  }

  function renderCurrentView() {
    if (state.currentTab === "today") renderToday();
    else if (state.currentTab === "materials") renderMaterials();
    else if (state.currentTab === "analysis") renderAnalysis();
    else if (state.currentTab === "practice") renderPractice();
  }

  // Topbar Course Selector
  function renderHeader() {
    el.courseSelect.innerHTML = "";
    const visibleCourses = Object.values(state.courses).filter(
      (c) => !HIDDEN_COURSE_IDS.has(c.id),
    );

    if (visibleCourses.length === 0) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "-- 无可见课程 (点击新建) --";
      el.courseSelect.appendChild(opt);
      return;
    }

    for (const c of visibleCourses) {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = `《${cleanCourseName(c.name)}》`;
      if (c.id === state.activeCourseId) opt.selected = true;
      el.courseSelect.appendChild(opt);
    }
  }

  // ==========================================================================
  // 1. Today Dashboard
  // ==========================================================================

  // Pure local calendar day difference: target midnight - today local midnight
  function computeLocalExamDays(targetDateStr) {
    if (!targetDateStr || !targetDateStr.trim()) return null;
    const parts = targetDateStr.trim().split("-").map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return null;
    const [tY, tM, tD] = parts;
    const now = new Date();
    const todayLocal = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );
    const targetLocal = new Date(tY, tM - 1, tD);
    return Math.round(
      (targetLocal.getTime() - todayLocal.getTime()) / (1000 * 60 * 60 * 24),
    );
  }

  function renderToday() {
    const course = state.courses[state.activeCourseId];
    if (!course) {
      el.statCountdownCard.hidden = true;
      if (el.upcomingExamsCard) el.upcomingExamsCard.hidden = true;
      el.heroNextTitle.textContent = "暂无可见课程";
      el.heroNextDesc.textContent =
        "请点击上方「+ 新建」开始添加课程并开启复习。";
      el.todayTasksContainer.innerHTML = `
        <div style="text-align: center; padding: 25px;">
          <p class="muted" style="margin-bottom: 12px; font-size: 13px;">当前没有选择任何可见课程</p>
          <button id="btn-empty-page-new-course" class="btn btn-primary btn-sm" type="button">+ 新建课程</button>
        </div>
      `;
      const btn = document.getElementById("btn-empty-page-new-course");
      if (btn) btn.addEventListener("click", openCreateCourseModal);
      renderHomeCoursesList();
      return;
    }

    if (el.upcomingExamsCard) el.upcomingExamsCard.hidden = false;

    // Next step hero
    const mats = course.materials || [];
    if (el.btnHeroAction) {
      el.btnHeroAction.textContent =
        mats.length === 0 ? "导入课件" : "继续复习 ➔";
    }
    if (state.immediateNextStep) {
      el.heroNextTitle.textContent = `${cleanCourseName(state.immediateNextStep.courseName)} · ${state.immediateNextStep.duration} 分钟 · ${state.immediateNextStep.title}`;
    }

    // Countdown card logic
    el.statCountdownCard.hidden = false;
    el.statCountdownCard.classList.remove(
      "countdown-amber",
      "countdown-today",
      "countdown-muted",
    );
    const localDays = computeLocalExamDays(course.examDate);

    if (localDays === null) {
      el.statCountdownDays.textContent = "未设置";
      el.statCountdownDays.style.fontSize = "22px";
      el.statCountdownCard.classList.add("countdown-muted");
      if (el.statCountdownUnit) el.statCountdownUnit.hidden = true;
      el.statCountdownSub.textContent = "设置考试日期，开启倒计时";
      if (el.btnEditExamDate) el.btnEditExamDate.textContent = "设置考试日期";
    } else if (localDays > 3) {
      el.statCountdownDays.textContent = localDays;
      el.statCountdownDays.style.fontSize = "";
      if (el.statCountdownUnit) {
        el.statCountdownUnit.hidden = false;
        el.statCountdownUnit.textContent = "天";
      }
      el.statCountdownSub.textContent = `距考试还有 ${localDays} 天（${course.examDate}）`;
      if (el.btnEditExamDate) el.btnEditExamDate.textContent = "修改日期";
    } else if (localDays >= 1 && localDays <= 3) {
      el.statCountdownDays.textContent = localDays;
      el.statCountdownDays.style.fontSize = "";
      el.statCountdownCard.classList.add("countdown-amber");
      if (el.statCountdownUnit) {
        el.statCountdownUnit.hidden = false;
        el.statCountdownUnit.textContent = "天";
      }
      el.statCountdownSub.textContent = `距考试还有 ${localDays} 天（${course.examDate}）`;
      if (el.btnEditExamDate) el.btnEditExamDate.textContent = "修改日期";
    } else if (localDays === 0) {
      el.statCountdownDays.textContent = "今天考试";
      el.statCountdownDays.style.fontSize = "18px";
      el.statCountdownCard.classList.add("countdown-today");
      if (el.statCountdownUnit) el.statCountdownUnit.hidden = true;
      el.statCountdownSub.textContent = `今天考试（${course.examDate}）· 祝考试顺利！`;
      if (el.btnEditExamDate) el.btnEditExamDate.textContent = "修改日期";
    } else {
      el.statCountdownDays.textContent = "考试日期已过";
      el.statCountdownDays.style.fontSize = "18px";
      el.statCountdownCard.classList.add("countdown-muted");
      if (el.statCountdownUnit) el.statCountdownUnit.hidden = true;
      el.statCountdownSub.textContent = `考试日期已过（${course.examDate}）`;
      if (el.btnEditExamDate) el.btnEditExamDate.textContent = "修改日期";
    }

    // Render Home Courses List & Upcoming Exams
    renderHomeCoursesList();
    renderUpcomingExams();

    // Stats
    el.statTasksCompleted.textContent = state.stats.completedTasksCount;
    el.statTasksTotal.textContent = state.stats.totalTasksCount;
    el.statPointsPracticed.textContent = state.stats.practicedPointsCount;
    el.statPointsTotal.textContent = state.stats.totalPointsCount;
    el.statRetestsPending.textContent = state.stats.pendingRetestCount;

    // Render Today Tasks
    el.todayTasksContainer.innerHTML = "";
    if (state.todayTasks.length === 0) {
      el.todayTasksContainer.innerHTML = `<p class="muted font-normal" style="padding:10px 0;">今日暂无规划任务，点击右上角加任务或选择下方卡片开始练习。</p>`;
    } else {
      state.todayTasks.forEach((t) => {
        const item = document.createElement("div");
        item.className = `task-item ${t.completed ? "completed" : ""}`;
        item.innerHTML = `
          <div class="task-left">
            <input type="checkbox" class="task-checkbox" data-id="${t.id}" ${t.completed ? "checked" : ""} />
            <div class="task-info">
              <span class="task-title">${escapeHtml(t.title)}</span>
              <div class="task-meta muted">
                <span class="badge badge-purple">${escapeHtml(cleanCourseName(t.courseName))}</span>
                <span>⏱ ${t.durationMinutes} 分钟</span>
                <span>考点：${escapeHtml(t.knowledgePoint)}</span>
              </div>
            </div>
          </div>
          <div class="task-right">
            <button class="btn btn-outline btn-sm btn-task-go" data-view="${t.resourceTarget?.view || "practice"}" type="button">直达 ➔</button>
          </div>
        `;
        el.todayTasksContainer.appendChild(item);
      });

      // Bind task checkbox
      el.todayTasksContainer
        .querySelectorAll(".task-checkbox")
        .forEach((cb) => {
          cb.addEventListener("change", async (e) => {
            const taskId = e.target.getAttribute("data-id");
            await api("tasks/toggle", {
              method: "POST",
              body: {
                courseId: state.activeCourseId,
                taskId,
                completed: e.target.checked,
              },
            });
            await loadData();
          });
        });

      // Bind task go
      el.todayTasksContainer.querySelectorAll(".btn-task-go").forEach((btn) => {
        btn.addEventListener("click", () => {
          const targetView = btn.getAttribute("data-view") || "practice";
          setTab(targetView);
        });
      });
    }

    // Recent learning
    el.recentCourseName.textContent = cleanCourseName(course.name);
    const firstMat = course.materials?.[0];
    el.recentActionTitle.textContent = firstMat
      ? `《${firstMat.fileName}》 · 共 ${firstMat.pageCount} 页/张`
      : "暂无最近资料";

    // Home materials summary (show top 3)
    el.homeMaterialsSummary.innerHTML = "";
    if (mats.length === 0) {
      el.homeMaterialsSummary.innerHTML = `<p class="muted font-normal" style="font-size: 12px; padding: 4px 0;">尚未导入资料文件</p>`;
    } else {
      mats.slice(0, 3).forEach((m) => {
        const mEl = document.createElement("div");
        mEl.className = "mini-mat-item";
        mEl.innerHTML = `
          <span>${m.fileType.toUpperCase()} · ${escapeHtml(m.fileName)}</span>
          <span class="badge ${m.status === "completed" ? "badge-green" : m.status === "partial" ? "badge-warn" : "badge-gray"}">${m.status === "completed" ? "已解析" : m.status === "partial" ? "部分可读" : "解析中"}</span>
        `;
        mEl.addEventListener("click", () => {
          setTab("materials");
          openDocumentPreview(m.fileId, 1);
        });
        el.homeMaterialsSummary.appendChild(mEl);
      });
    }

    // Home retests summary (show top 3 pending)
    if (el.homeRetestsSummary) {
      el.homeRetestsSummary.innerHTML = "";
      const retests = course.retests || [];
      const pending = retests.filter((r) => r.status !== "passed");
      if (pending.length === 0) {
        el.homeRetestsSummary.innerHTML = `<p class="muted font-normal" style="font-size: 12px; padding: 4px 0;">暂无待复测错题</p>`;
      } else {
        pending.slice(0, 3).forEach((r) => {
          const rEl = document.createElement("div");
          rEl.className = "mini-retest-item";
          rEl.innerHTML = `
            <span>${escapeHtml(r.knowledgePoint || r.pointName || "核心考点")}</span>
            <span class="badge badge-warn">待复测</span>
          `;
          rEl.addEventListener("click", () => {
            setTab("practice");
            setPracticeSubTab("retests");
          });
          el.homeRetestsSummary.appendChild(rEl);
        });
      }
    }
  }

  function renderHomeCoursesList() {
    if (!el.homeCoursesList) return;
    el.homeCoursesList.innerHTML = "";

    const visibleCourses = Object.values(state.courses).filter(
      (c) => !HIDDEN_COURSE_IDS.has(c.id),
    );
    if (visibleCourses.length === 0) {
      el.homeCoursesList.innerHTML = `
        <div class="empty-state" style="padding: 12px; text-align: center; width: 100%;">
          <p class="muted" style="margin: 0 0 8px 0; font-size: 13px;">暂无可见课程，请新建课程开始使用</p>
          <button id="btn-empty-create-course-home" class="btn btn-primary btn-sm" type="button">+ 新建课程</button>
        </div>
      `;
      const emptyBtn = document.getElementById("btn-empty-create-course-home");
      if (emptyBtn) emptyBtn.addEventListener("click", openCreateCourseModal);
      return;
    }

    for (const c of visibleCourses) {
      const isActive = c.id === state.activeCourseId;
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `home-course-chip ${isActive ? "is-active" : ""}`;
      chip.innerHTML = `
        <span>《${escapeHtml(cleanCourseName(c.name))}》</span>
        ${isActive ? '<span class="tag-active-course">当前</span>' : ""}
      `;
      chip.addEventListener("click", () => {
        if (state.activeCourseId !== c.id) {
          switchCourse(c.id);
        }
      });
      el.homeCoursesList.appendChild(chip);
    }
  }

  function openExamDateModal() {
    const course = state.courses[state.activeCourseId];
    if (!course) return;
    if (el.modalExamCourseName)
      el.modalExamCourseName.textContent = cleanCourseName(course.name);
    if (el.inputQuickExamDate)
      el.inputQuickExamDate.value = course.examDate || "";
    if (el.modalExamDateTitle) {
      el.modalExamDateTitle.textContent = course.examDate
        ? "修改考试日期"
        : "设置考试日期";
    }
    if (el.modalExamDate) el.modalExamDate.hidden = false;
  }

  function closeExamDateModal() {
    if (el.modalExamDate) el.modalExamDate.hidden = true;
  }

  function renderUpcomingExams() {
    if (!el.upcomingExamsContainer) return;
    el.upcomingExamsContainer.innerHTML = "";

    const upcomingList = [];
    for (const c of Object.values(state.courses)) {
      if (HIDDEN_COURSE_IDS.has(c.id)) continue;
      if (c.examDate && c.examDate.trim()) {
        const d = computeLocalExamDays(c.examDate);
        if (d !== null && d >= 0) {
          upcomingList.push({ course: c, daysLeft: d });
        }
      }
    }

    // Sort: closest daysLeft first (0, 1, 2...); if equal, by name
    upcomingList.sort(
      (a, b) =>
        a.daysLeft - b.daysLeft || a.course.name.localeCompare(b.course.name),
    );
    const topThree = upcomingList.slice(0, 3);

    if (topThree.length === 0) {
      el.upcomingExamsContainer.innerHTML = `
        <div class="empty-state" style="padding: 16px; text-align: center;">
          <p class="muted" style="margin: 0 0 8px 0; font-size: 13px;">暂无即将考试的课程安排</p>
          <button id="btn-empty-set-exam" class="btn btn-outline btn-sm" type="button">为当前课程设置考试日期</button>
        </div>
      `;
      const emptyBtn = document.getElementById("btn-empty-set-exam");
      if (emptyBtn) emptyBtn.addEventListener("click", openExamDateModal);
      return;
    }

    topThree.forEach((item) => {
      const { course, daysLeft } = item;
      const isCurrent = course.id === state.activeCourseId;
      const row = document.createElement("div");
      row.className = `upcoming-exam-item ${isCurrent ? "is-active" : ""}`;
      row.dataset.courseId = course.id;

      let badgeHtml = "";
      if (daysLeft === 0) {
        badgeHtml = `<span class="upcoming-exam-badge badge-today">今天考试</span>`;
      } else if (daysLeft === 1) {
        badgeHtml = `<span class="upcoming-exam-badge badge-tomorrow">1 天</span>`;
      } else if (daysLeft <= 3) {
        badgeHtml = `<span class="upcoming-exam-badge badge-warn">${daysLeft} 天</span>`;
      } else {
        badgeHtml = `<span class="upcoming-exam-badge badge-soon">${daysLeft} 天</span>`;
      }

      row.innerHTML = `
        <div class="upcoming-exam-info">
          ${badgeHtml}
          <span class="upcoming-exam-name">《${escapeHtml(cleanCourseName(course.name))}》</span>
        </div>
        <div class="upcoming-exam-meta">
          <span class="muted" style="font-size: 12px;">${course.examDate}</span>
          <button class="btn btn-outline btn-xs btn-enter-exam" type="button">${isCurrent ? "当前在学" : "进入复习 ➔"}</button>
        </div>
      `;

      row.addEventListener("click", () => {
        if (state.activeCourseId !== course.id) {
          switchCourse(course.id);
        }
      });

      el.upcomingExamsContainer.appendChild(row);
    });
  }

  // ==========================================================================
  // 2. Materials View
  // ==========================================================================
  function renderMaterials() {
    const course = state.courses[state.activeCourseId];
    if (!course) return;

    el.materialsTableContainer.innerHTML = "";
    const mats = course.materials || [];

    if (mats.length === 0) {
      el.materialsTableContainer.innerHTML = `<p class="muted font-normal" style="padding:20px;text-align:center;">暂无课件文件，请在上方选择或拖拽文件上传。</p>`;
      el.previewFileTitle.textContent = "暂无资料文件";
      el.previewUnitsNav.innerHTML = "";
      el.previewUnitTitle.textContent = "";
      el.previewUnitText.textContent = "请先在左侧导入课件或粘贴复习资料。";
      return;
    }

    const tagNames = {
      exam_scope: "考试范围",
      courseware: "讲义课件",
      notes: "课堂笔记",
      exercises: "作业习题",
      past_exams: "往年真题",
      general: "课程资料",
    };

    // Ensure active preview material is selected
    const currentMat =
      state.activePreviewMat &&
      mats.some((m) => m.fileId === state.activePreviewMat.fileId)
        ? state.activePreviewMat
        : mats[0];

    mats.forEach((m) => {
      const card = document.createElement("div");
      const isSelected = currentMat && currentMat.fileId === m.fileId;
      card.className = `material-item-card ${isSelected ? "active" : ""}`;
      card.dataset.id = m.fileId;

      const statusBadge =
        m.status === "completed"
          ? `<span class="badge badge-green">已完整解析 (${m.pageCount} 页)</span>`
          : m.status === "partial"
            ? `<span class="badge badge-warn">部分可读 (${m.pageCount - m.unreadableCount}/${m.pageCount})</span>`
            : `<span class="badge badge-danger">解析失败：${escapeHtml(m.errorMessage || "文件格式异常")}</span>`;

      card.innerHTML = `
        <div class="material-header">
          <div class="mat-name-group">
            <span class="badge badge-gray" style="font-weight:700;font-size:10px;">${escapeHtml(m.fileType.toUpperCase())}</span>
            <span class="mat-file-name" title="${escapeHtml(m.fileName)}">${escapeHtml(m.fileName)}</span>
          </div>
          <div class="material-actions">
            <button class="btn btn-outline btn-xs btn-mat-preview" data-id="${m.fileId}" type="button">查看</button>
            <button class="btn btn-link btn-xs btn-mat-del text-danger" data-id="${m.fileId}" type="button">删除</button>
          </div>
        </div>
        <div class="material-meta-row">
          <span class="badge badge-purple">${tagNames[m.tag] || m.tag}</span>
          ${statusBadge}
        </div>
      `;

      card.addEventListener("click", (e) => {
        if (!e.target.closest(".btn-mat-del")) {
          openDocumentPreview(m.fileId, 1);
        }
      });

      el.materialsTableContainer.appendChild(card);
    });

    // Auto-display the currentMat in the handout reader
    if (currentMat) {
      openDocumentPreview(currentMat.fileId, state.activePreviewUnitId || 1);
    }

    // Bind delete buttons
    el.materialsTableContainer
      .querySelectorAll(".btn-mat-del")
      .forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const fId = btn.getAttribute("data-id");
          const mat = mats.find((x) => x.fileId === fId);
          openDeleteConfirmModal(fId, mat ? mat.fileName : "资料文件");
        });
      });
  }

  // Markdown & Document Text Formatting Helpers
  function formatInlineMarkdown(text, searchQuery = "") {
    if (!text) return "";
    let safe = escapeHtml(text);
    // Bold **text**
    safe = safe.replace(
      /\*\*(.+?)\*\*/g,
      '<strong class="reader-bold">$1</strong>',
    );
    // Code `code`
    safe = safe.replace(/`([^`]+)`/g, '<code class="reader-code">$1</code>');
    // Search query highlight
    if (searchQuery && searchQuery.trim()) {
      const q = escapeHtml(searchQuery.trim());
      const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
      safe = safe.replace(re, '<mark class="reader-highlight">$&</mark>');
    }
    return safe;
  }

  function formatTextContent(raw, searchQuery = "") {
    if (!raw) return "";
    const lines = raw.split(/\r?\n/);
    return lines
      .map((line) => {
        const trimmed = line.trim();
        if (!trimmed)
          return '<div class="reader-empty-line" style="height: 6px;"></div>';

        // Markdown Heading 2
        if (/^##\s+/.test(trimmed)) {
          const hText = trimmed.replace(/^##\s+/, "");
          return `<div class="reader-heading-2">${formatInlineMarkdown(hText, searchQuery)}</div>`;
        }
        // Markdown Heading 3
        if (/^###\s+/.test(trimmed)) {
          const hText = trimmed.replace(/^###\s+/, "");
          return `<div class="reader-heading-3">${formatInlineMarkdown(hText, searchQuery)}</div>`;
        }
        // Bullet list
        if (/^[-*•]\s+/.test(trimmed)) {
          const content = trimmed.replace(/^[-*•]\s+/, "");
          return `<div class="reader-bullet-line"><span class="reader-bullet-dot">•</span><span class="reader-bullet-text">${formatInlineMarkdown(content, searchQuery)}</span></div>`;
        }
        // Numbered list
        const numMatch = trimmed.match(/^(\d+[\.、\)])\s*(.*)/);
        if (numMatch) {
          const num = numMatch[1];
          const content = numMatch[2];
          return `<div class="reader-bullet-line"><span class="reader-num-badge">${escapeHtml(num)}</span><span class="reader-bullet-text">${formatInlineMarkdown(content, searchQuery)}</span></div>`;
        }
        // Normal text line
        return `<div class="reader-text-line">${formatInlineMarkdown(trimmed, searchQuery)}</div>`;
      })
      .join("");
  }

  // Open Document Preview
  function openDocumentPreview(fileId, targetUnitId = 1) {
    const course = state.courses[state.activeCourseId];
    if (!course) return;
    const mat = course.materials?.find((m) => m.fileId === fileId);
    if (!mat) return;

    state.activePreviewMat = mat;
    state.activePreviewUnitId = targetUnitId || 1;

    const tagDisplayNames = {
      exam_scope: "考试范围",
      courseware: "讲义课件",
      notes: "课堂笔记",
      exercises: "作业习题",
      past_exams: "往年真题",
      general: "课程资料",
    };

    if (el.previewFileTitle) el.previewFileTitle.textContent = mat.fileName;
    if (el.previewFileTag)
      el.previewFileTag.textContent = tagDisplayNames[mat.tag] || mat.tag;

    // 书卷便签状态更新
    const bookSub = document.getElementById("reader-book-title-sub");
    if (bookSub) {
      bookSub.textContent = mat.fileName || "课件讲义";
      bookSub.title = mat.fileName || "";
    }

    // Unit stats indicator
    const units = mat.units || [];
    const isPpt = mat.fileType === "pptx" || mat.fileType === "ppt";
    const isNotes =
      mat.fileType === "txt" ||
      mat.fileType === "md" ||
      mat.fileType === "paste";
    const unitWord = isPpt ? "张幻灯片" : isNotes ? "段笔记" : "页";

    if (el.previewFileStats) {
      el.previewFileStats.textContent = `(共 ${mat.pageCount || units.length} ${unitWord})`;
    }

    // Highlight active card in materials list
    if (el.materialsTableContainer) {
      el.materialsTableContainer
        .querySelectorAll(".material-item-card")
        .forEach((c) => {
          c.classList.toggle("active", c.dataset.id === fileId);
        });
    }

    // Populate Jump Select
    if (el.selectJumpUnit) {
      el.selectJumpUnit.innerHTML = `<option value="">跳转到指定${isPpt ? "幻灯片" : isNotes ? "段落" : "页码"}...</option>`;
      units.forEach((u) => {
        const opt = document.createElement("option");
        opt.value = u.unitId;
        const cleanTitle = u.title
          ? u.title.replace(/^#+\s*/, "").slice(0, 24)
          : "正文";
        opt.textContent = `${u.label} · ${cleanTitle}`;
        if (u.unitId === state.activePreviewUnitId) opt.selected = true;
        el.selectJumpUnit.appendChild(opt);
      });
    }

    // Maintain compatibility chips for legacy test scripts
    if (el.previewUnitsNav) {
      el.previewUnitsNav.innerHTML = "";
      units.forEach((u) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = `preview-unit-chip ${u.unitId === state.activePreviewUnitId ? "active" : ""}`;
        chip.textContent = u.label + (u.unreadable ? " (图/未读)" : "");
        chip.addEventListener("click", () => {
          state.activePreviewUnitId = u.unitId;
          renderActiveDocumentView(u.unitId);
        });
        el.previewUnitsNav.appendChild(chip);
      });
    }

    // Render the active document view (Continuous full stream or Single page)
    renderActiveDocumentView(targetUnitId);
    if (el.modalPreview) el.modalPreview.hidden = true;
  }

  function renderActiveDocumentView(scrollTargetUnitId) {
    const mat = state.activePreviewMat;
    if (!mat) return;
    const units = mat.units || [];
    const isPpt = mat.fileType === "pptx" || mat.fileType === "ppt";
    const isNotes =
      mat.fileType === "txt" ||
      mat.fileType === "md" ||
      mat.fileType === "paste";
    const unitWord = isPpt ? "张" : isNotes ? "段" : "页";

    // Mode tab toggle states
    if (el.btnModeFull)
      el.btnModeFull.classList.toggle("is-active", state.readerMode === "full");
    if (el.btnModePaged)
      el.btnModePaged.classList.toggle(
        "is-active",
        state.readerMode === "paged",
      );

    if (state.readerMode === "full") {
      // 1. 全文/幻灯片连续流模式
      if (el.readerStreamContainer) el.readerStreamContainer.hidden = false;
      if (el.readerSingleContainer) el.readerSingleContainer.hidden = true;
      if (el.readerTocWrapper) el.readerTocWrapper.hidden = false;
      if (el.readerPageFlipper) el.readerPageFlipper.hidden = true;

      if (el.readerStreamContainer) {
        el.readerStreamContainer.innerHTML = "";

        if (units.length === 0) {
          el.readerStreamContainer.innerHTML = `<p class="muted" style="padding: 24px; text-align: center;">该资料暂无可读文字内容。</p>`;
        } else if (isNotes) {
          // 渲染连贯笔记全文流
          const articleBox = document.createElement("div");
          articleBox.className = "reader-article-stream";

          units.forEach((u) => {
            const para = document.createElement("div");
            para.className = `reader-article-para ${u.unitId === state.activePreviewUnitId ? "is-target" : ""}`;
            para.id = `stream-unit-${u.unitId}`;
            para.dataset.unitId = u.unitId;
            para.innerHTML = `
              <span class="reader-para-badge">#${u.unitId}</span>
              <div class="reader-para-content">${formatTextContent(u.text, state.readerSearchQuery)}</div>
            `;
            para.addEventListener("click", () => {
              state.activePreviewUnitId = u.unitId;
              articleBox
                .querySelectorAll(".reader-article-para")
                .forEach((p) => p.classList.remove("is-target"));
              para.classList.add("is-target");
              updateTutorContextForMaterial(mat, u);
            });
            articleBox.appendChild(para);
          });

          el.readerStreamContainer.appendChild(articleBox);
        } else {
          // 渲染连续幻灯片/页码卡片流
          const slidesBox = document.createElement("div");
          slidesBox.className = "reader-stream-container";

          units.forEach((u) => {
            const card = document.createElement("div");
            card.className = `reader-slide-card ${u.unitId === state.activePreviewUnitId ? "is-target" : ""}`;
            card.id = `stream-unit-${u.unitId}`;
            card.dataset.unitId = u.unitId;

            const cleanTitle = u.title
              ? u.title.replace(/^#+\s*/, "")
              : `第 ${u.unitId} ${unitWord}内容`;

            const imageHtml = u.imageUrl
              ? `<div class="reader-slide-image-wrapper">
                   <img class="reader-slide-image" src="./${escapeHtml(u.imageUrl)}" alt="${escapeHtml(cleanTitle)}" loading="lazy" />
                 </div>`
              : "";

            card.innerHTML = `
              <div class="reader-slide-header">
                <div class="reader-slide-title-group">
                  <span class="reader-slide-badge">第 ${u.unitId} / ${units.length} ${unitWord}</span>
                  <h4 class="reader-slide-title" title="${escapeHtml(cleanTitle)}">${escapeHtml(cleanTitle)}</h4>
                </div>
                <button class="btn btn-outline btn-xs btn-slide-ask-tutor" data-unit-id="${u.unitId}" type="button">问这一页</button>
              </div>
              <div class="reader-slide-body">
                ${imageHtml}
                <div class="reader-slide-text-section ${imageHtml ? "has-slide-image" : ""}">
                  ${u.unreadable && !imageHtml ? '<p class="muted" style="color: var(--tag-warn-text, #80521F);">⚠️ 本页为图表或手绘扫描图，未提取出文字</p>' : formatTextContent(u.text, state.readerSearchQuery)}
                </div>
              </div>
            `;

            card.addEventListener("click", (e) => {
              if (e.target.closest(".btn-slide-ask-tutor")) return;
              state.activePreviewUnitId = u.unitId;
              slidesBox
                .querySelectorAll(".reader-slide-card")
                .forEach((c) => c.classList.remove("is-target"));
              card.classList.add("is-target");
              updateTutorContextForMaterial(mat, u);
            });

            const btnAsk = card.querySelector(".btn-slide-ask-tutor");
            if (btnAsk) {
              btnAsk.addEventListener("click", (e) => {
                e.stopPropagation();
                state.activePreviewUnitId = u.unitId;
                updateTutorContextForMaterial(mat, u);
                openTutorWithPage(mat, u);
              });
            }

            slidesBox.appendChild(card);
          });

          el.readerStreamContainer.appendChild(slidesBox);
        }

        // 平滑滚动定位至目标单元
        if (scrollTargetUnitId) {
          setTimeout(() => {
            const targetEl = document.getElementById(
              `stream-unit-${scrollTargetUnitId}`,
            );
            if (targetEl) {
              targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
            }
          }, 80);
        }
      }

      // 缺口补录区联动
      const curU = units.find((u) => u.unitId === state.activePreviewUnitId);
      if (el.previewUnreadableSupplement) {
        el.previewUnreadableSupplement.hidden = !curU?.unreadable;
      }
    } else {
      // 2. 单页/单张精读模式
      if (el.readerStreamContainer) el.readerStreamContainer.hidden = true;
      if (el.readerSingleContainer) el.readerSingleContainer.hidden = false;
      if (el.readerTocWrapper) el.readerTocWrapper.hidden = true;
      if (el.readerPageFlipper) el.readerPageFlipper.hidden = false;

      const totalUnits = units.length || 1;
      const curId = Math.min(
        Math.max(1, state.activePreviewUnitId || 1),
        totalUnits,
      );
      state.activePreviewUnitId = curId;

      if (el.readerPageIndicator) {
        el.readerPageIndicator.textContent = `第 ${curId} / ${totalUnits} ${unitWord}`;
      }
      if (el.btnPagePrev) el.btnPagePrev.disabled = curId <= 1;
      if (el.btnPageNext) el.btnPageNext.disabled = curId >= totalUnits;

      renderPreviewUnit(mat, curId);
    }

    // 更新助教上下文
    const activeU =
      units.find((u) => u.unitId === state.activePreviewUnitId) || units[0];
    if (activeU) {
      updateTutorContextForMaterial(mat, activeU);
    }
  }

  function renderPreviewUnit(mat, unitId) {
    if (!mat) return;
    const units = mat.units || [];
    const isPpt = mat.fileType === "pptx" || mat.fileType === "ppt";
    const isNotes =
      mat.fileType === "txt" ||
      mat.fileType === "md" ||
      mat.fileType === "paste";
    const unitWord = isPpt ? "张" : isNotes ? "段" : "页";

    // 维持兼容性 chip 选中态
    if (el.previewUnitsNav) {
      el.previewUnitsNav
        .querySelectorAll(".preview-unit-chip")
        .forEach((c, idx) => {
          c.classList.toggle("active", idx + 1 === unitId);
        });
    }

    const unit = units.find((u) => u.unitId === unitId) || {
      label: `第 ${unitId} ${unitWord}`,
      title: "",
      text: "",
      unreadable: false,
    };
    if (el.previewUnitTitle) {
      el.previewUnitTitle.textContent = `${unit.label} · ${unit.title ? unit.title.replace(/^#+\s*/, "") : "正文内容"}`;
    }
    if (el.previewUnitText) {
      const imgHtml = unit.imageUrl
        ? `<div class="reader-slide-image-wrapper" style="margin-bottom: 16px;">
             <img class="reader-slide-image" src="./${escapeHtml(unit.imageUrl)}" alt="${escapeHtml(unit.title || unit.label)}" />
           </div>`
        : "";
      const textHtml = unit.text
        ? formatTextContent(unit.text, state.readerSearchQuery)
        : unit.unreadable && !imgHtml
          ? '<p class="muted" style="color: var(--tag-warn-text, #80521F);">（本页为图表或手绘扫描图，未提取出文字）</p>'
          : '<p class="muted">（空白内容）</p>';

      el.previewUnitText.innerHTML = `${imgHtml}<div class="reader-single-text-wrap">${textHtml}</div>`;
    }

    // 补录区联动
    if (el.previewUnreadableSupplement) {
      el.previewUnreadableSupplement.hidden = !unit.unreadable;
      if (unit.unreadable && el.inputSupplementText) {
        el.inputSupplementText.value = unit.text || "";
      }
    }
  }

  function updateTutorContextForMaterial(mat, unit) {
    if (!mat) return;
    state.tutorContext = {
      fileId: mat.fileId,
      fileName: mat.fileName,
      unitLabel: unit ? unit.label : "",
      display: unit ? `${mat.fileName} · ${unit.label}` : mat.fileName,
    };
    if (el.tutorContextLabel) {
      el.tutorContextLabel.textContent = state.tutorContext.display;
    }
  }

  function openTutorWithPage(mat, unit) {
    updateTutorContextForMaterial(mat, unit);
    if (!state.tutorOpen) {
      toggleTutor(true);
    }
    if (el.tutorInputText) {
      el.tutorInputText.placeholder = `围绕《${mat.fileName}》${unit ? unit.label : ""}提问...`;
      el.tutorInputText.focus();
    }
  }

  function updateReaderSearch() {
    const mat = state.activePreviewMat;
    if (!mat) return;
    const query = state.readerSearchQuery.trim().toLowerCase();
    if (!query) {
      if (el.readerSearchCount) el.readerSearchCount.hidden = true;
      renderActiveDocumentView();
      return;
    }

    let matchCount = 0;
    (mat.units || []).forEach((u) => {
      const matchInText = (u.text || "").toLowerCase().split(query).length - 1;
      const matchInTitle =
        (u.title || "").toLowerCase().split(query).length - 1;
      matchCount += matchInText + matchInTitle;
    });

    if (el.readerSearchCount) {
      el.readerSearchCount.hidden = false;
      el.readerSearchCount.textContent =
        matchCount > 0 ? `共 ${matchCount} 处匹配` : "无匹配";
    }

    renderActiveDocumentView();
  }

  // ==========================================================================
  // 3. Analysis View (Review Map)
  // ==========================================================================
  function renderAnalysis() {
    const course = state.courses[state.activeCourseId];
    if (!course) return;

    const analysis = course.analysis;
    el.analysisStaleBanner.hidden = !analysis?.stale;

    if (!analysis) {
      el.scopeComparisonList.innerHTML = `<p class="muted font-normal">尚未生成本课程分析图谱，点击上方「分析本课程资料」开始构建。</p>`;
      el.chaptersAccordion.innerHTML = "";
      el.gapsListContainer.innerHTML = "";
      return;
    }

    el.analysisMetaText.textContent = `生成时间：${analysis.analyzedAt ? analysis.analyzedAt.slice(0, 16).replace("T", " ") : "最新"} | 对照范围：${analysis.scopeComparison?.teacherListedCount || 0} 项考点`;

    // Scope comparison
    const scope = analysis.scopeComparison || {
      coveredCount: 0,
      missingMaterialCount: 0,
      items: [],
    };
    el.badgeCoveredCount.textContent = scope.coveredCount;
    el.badgeMissingCount.textContent = scope.missingMaterialCount;

    el.scopeComparisonList.innerHTML = "";
    (scope.items || []).forEach((item) => {
      const card = document.createElement("div");
      card.className = `scope-item-card ${item.status === "in_scope_covered" ? "covered" : "missing"}`;
      card.innerHTML = `
        <div class="scope-item-title">${item.status === "in_scope_covered" ? "✓" : "⚠"} ${escapeHtml(item.name)}</div>
        <div class="scope-item-desc">${escapeHtml(item.sourceNote)}</div>
      `;
      el.scopeComparisonList.appendChild(card);
    });

    // Chapters & Knowledge Points
    el.chaptersAccordion.innerHTML = "";
    (analysis.chapters || []).forEach((ch) => {
      const group = document.createElement("div");
      group.className = "chapter-group";

      const header = document.createElement("div");
      header.className = "chapter-group-header";
      header.innerHTML = `<span>${escapeHtml(ch.title)}</span> <span class="badge">${ch.points.length} 个考点</span>`;
      group.appendChild(header);

      const kpList = document.createElement("div");
      kpList.className = "kp-list";

      ch.points.forEach((pt) => {
        const kpItem = document.createElement("div");
        kpItem.className = "kp-item";

        const firstRef = pt.sourceRefs?.[0];
        const refBadge = firstRef
          ? `<span class="badge badge-gray">${escapeHtml(firstRef.fileName)} · ${escapeHtml(firstRef.unitLabel)}</span>`
          : "";

        kpItem.innerHTML = `
          <div class="kp-item-top">
            <div>
              <span class="badge ${pt.importance === "high" ? "badge-purple" : "badge-blue"}">${pt.importance === "high" ? "必考大题/重点" : "常考"}</span>
              <strong class="kp-name">${escapeHtml(pt.name)}</strong>
              ${refBadge}
            </div>
            <div class="kp-actions-row">
              <button class="btn btn-outline btn-xs btn-kp-view" data-file="${firstRef?.fileId || ""}" data-unit="${firstRef?.unitLabel || ""}" type="button">引用原文</button>
              <button class="btn btn-outline btn-xs btn-kp-ask" data-name="${escapeHtml(pt.name)}" data-ref="${firstRef ? `${firstRef.fileName} · ${firstRef.unitLabel}` : ""}" type="button">问助教</button>
              <button class="btn btn-primary btn-xs btn-kp-quiz" data-kp="${escapeHtml(pt.name)}" type="button">练这一点</button>
            </div>
          </div>
          ${pt.commonMisconceptions ? `<div class="kp-misconception"><strong>易混防踩坑：</strong>${escapeHtml(pt.commonMisconceptions)}</div>` : ""}
          ${pt.formulasOrMethods ? `<div class="kp-formula"><strong>方法/公式准则：</strong>${escapeHtml(pt.formulasOrMethods)}</div>` : ""}
        `;
        kpList.appendChild(kpItem);
      });

      group.appendChild(kpList);
      el.chaptersAccordion.appendChild(group);
    });

    // Bind KP Action buttons
    el.chaptersAccordion.querySelectorAll(".btn-kp-view").forEach((btn) => {
      btn.addEventListener("click", () => {
        const fileId = btn.getAttribute("data-file");
        const unitLabel = btn.getAttribute("data-unit");
        const unitNum = parseInt(unitLabel.replace(/\D/g, ""), 10) || 1;
        if (fileId) {
          setTab("materials");
          openDocumentPreview(fileId, unitNum);
        }
      });
    });

    el.chaptersAccordion.querySelectorAll(".btn-kp-ask").forEach((btn) => {
      btn.addEventListener("click", () => {
        const kpName = btn.getAttribute("data-name");
        const refStr = btn.getAttribute("data-ref");
        setTutorContext(refStr, kpName);
        openTutorWithPrompt(
          `请详细剖析考点「${kpName}」的核心机理与做题方法。`,
        );
      });
    });

    el.chaptersAccordion.querySelectorAll(".btn-kp-quiz").forEach((btn) => {
      btn.addEventListener("click", () => {
        const kpName = btn.getAttribute("data-kp");
        startPracticeMode("chapter_practice", kpName);
      });
    });

    // Gaps
    el.gapsListContainer.innerHTML = "";
    const gaps = analysis.gaps || [];
    if (gaps.length === 0) {
      el.gapsListContainer.innerHTML = `<p class="muted font-normal">暂无覆盖缺口，资料覆盖良好。</p>`;
    } else {
      gaps.forEach((g) => {
        const gEl = document.createElement("div");
        gEl.className = "gap-item";
        gEl.innerHTML = `
          <span>⚠️</span>
          <div>
            <strong>${escapeHtml(g.description)}</strong>
            <p class="muted">出处位置：${escapeHtml(g.location)}</p>
          </div>
        `;
        el.gapsListContainer.appendChild(gEl);
      });
    }
  }

  // ==========================================================================
  // 4. Practice View
  // ==========================================================================
  function setPracticeSubtab(sub) {
    state.practiceSubtab = sub;
    el.subnavBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-sub") === sub);
    });
    el.practiceSubModes.hidden = sub !== "modes";
    el.practiceSubFlashcards.hidden = sub !== "flashcards";
    el.practiceSubRetests.hidden = sub !== "retests";

    if (sub === "flashcards") renderFlashcards();
    else if (sub === "retests") renderRetests();
  }

  function renderPractice() {
    const course = state.courses[state.activeCourseId];
    if (!course) return;

    el.flashcardBadgeCount.textContent = (course.flashcards || []).length;
    el.retestBadgeCount.textContent = state.retests.filter(
      (r) => r.status === "pending",
    ).length;

    renderPracticeScopePanel();
    setPracticeSubtab(state.practiceSubtab);
  }

  function renderPracticeScopePanel() {
    const course = state.courses[state.activeCourseId];
    if (!course || !el.practiceMaterialsCheckboxList) return;

    const materials = course.materials || [];

    el.practiceMaterialsCheckboxList.innerHTML = "";
    materials.forEach((mat) => {
      const card = document.createElement("label");
      const isSelected = state.practiceSelectedMaterialIds.includes(mat.fileId);
      card.className = `scope-mat-card ${isSelected ? "is-selected" : ""}`;

      const tagMap = {
        courseware: "课件",
        notes: "笔记",
        exercises: "习题",
        past_exams: "真题",
        exam_scope: "提纲",
        general: "资料",
      };
      const isPpt = mat.fileType === "pptx" || mat.fileType === "ppt";
      const isNotes =
        mat.fileType === "txt" ||
        mat.fileType === "md" ||
        mat.fileType === "paste";
      const unitWord = isPpt ? "张幻灯片" : isNotes ? "段笔记" : "页";

      card.innerHTML = `
        <input type="checkbox" class="scope-mat-checkbox" value="${escapeHtml(mat.fileId)}" ${isSelected ? "checked" : ""} />
        <div class="scope-mat-info">
          <div class="scope-mat-name" title="${escapeHtml(mat.fileName)}">${escapeHtml(mat.fileName)}</div>
          <div class="scope-mat-meta">
            <span class="badge ${mat.tag === "courseware" ? "badge-blue" : mat.tag === "exercises" ? "badge-green" : "badge-gray"}">${tagMap[mat.tag] || mat.tag}</span>
            <span>${mat.pageCount || mat.units?.length || 0} ${unitWord}</span>
          </div>
        </div>
      `;

      const chk = card.querySelector(".scope-mat-checkbox");
      chk.addEventListener("change", (e) => {
        const id = mat.fileId;
        if (e.target.checked) {
          if (!state.practiceSelectedMaterialIds.includes(id)) {
            state.practiceSelectedMaterialIds.push(id);
          }
        } else {
          state.practiceSelectedMaterialIds =
            state.practiceSelectedMaterialIds.filter((x) => x !== id);
        }
        card.classList.toggle("is-selected", e.target.checked);
        updatePracticeRangePreview();
      });

      el.practiceMaterialsCheckboxList.appendChild(card);
    });

    if (el.inputPracticePageRange) {
      el.inputPracticePageRange.value = state.practicePageRange;
    }

    // Sync type cards
    if (el.typeCards) {
      el.typeCards.forEach((c) => {
        const isActive = c.dataset.type === state.practiceType;
        c.classList.toggle("is-active", isActive);
        c.setAttribute("aria-checked", isActive ? "true" : "false");
      });
    }

    // Sync mode and count
    if (el.practiceModeSelector) {
      el.practiceModeSelector.querySelectorAll(".seg-btn").forEach((btn) => {
        btn.classList.toggle(
          "is-active",
          btn.dataset.mode === state.practiceMode,
        );
      });
    }
    if (el.practiceCountSelector) {
      el.practiceCountSelector.querySelectorAll(".seg-btn").forEach((btn) => {
        btn.classList.toggle(
          "is-active",
          Number(btn.dataset.count) === state.practiceCount,
        );
      });
    }

    updatePracticeRangePreview();
  }

  let rangePreviewTimer = null;
  let scopeRevision = 0;

  function showScopeWarning(message) {
    el.practiceRangeAlert.className = "scope-alert-info is-warning";
    el.practiceRangeAlertIcon.textContent = "⚠️";
    el.practiceRangeAlertText.textContent = message;
    if (el.btnLaunchPractice) el.btnLaunchPractice.disabled = true;
  }

  function updatePracticeRangePreview() {
    clearTimeout(rangePreviewTimer);
    const revision = ++scopeRevision;
    if (el.btnLaunchPractice) el.btnLaunchPractice.disabled = true;
    if (!state.practiceSelectedMaterialIds.length) {
      showScopeWarning("请选择至少一份资料，再开始练习。");
      if (el.practiceConfigBadgeSummary)
        el.practiceConfigBadgeSummary.textContent = "未选择资料";
      if (el.launchSummaryDetail)
        el.launchSummaryDetail.textContent = "未选择资料";
      return;
    }
    rangePreviewTimer = setTimeout(async () => {
      const course = state.courses[state.activeCourseId];
      if (!course) return;

      const materialIds = state.practiceSelectedMaterialIds;
      const pageRange = state.practicePageRange;

      try {
        const preview = await api("practice/preview-range", {
          method: "POST",
          body: {
            courseId: state.activeCourseId,
            materialIds,
            pageRange,
          },
        });

        if (revision !== scopeRevision || !el.practiceRangeAlert) return;

        if (preview.eligiblePages === 0) {
          showScopeWarning(
            preview.warningMessage || "所选范围没有可用内容，请重新选择。",
          );
        } else if (
          state.practiceType === "original" &&
          !preview.availableOriginalCount
        ) {
          showScopeWarning(
            "所选范围没有可判分的原题，请重新选择资料或切换出题方式。",
          );
        } else {
          el.practiceRangeAlert.className = "scope-alert-info is-valid";
          el.practiceRangeAlertIcon.textContent = "✅";
          const origNote =
            preview.availableOriginalCount > 0
              ? ` · 包含 ${preview.availableOriginalCount} 道资料原题`
              : "";
          const ignoredNote =
            preview.ignoredPages?.length > 0
              ? ` (已过滤 ${preview.ignoredPages.length} 页封面/目录)`
              : "";
          el.practiceRangeAlertText.textContent = `范围有效：选定 ${preview.totalSelectedPages} 页 · 预计有效考点 ${preview.eligiblePages} 页${ignoredNote}${origNote}`;
          if (el.btnLaunchPractice) el.btnLaunchPractice.disabled = false;
        }

        const matCount = materialIds.length;
        const typeMap = {
          original: "练资料原题",
          generated: "根据资料组题",
          hybrid: "混合练习",
        };
        const modeMap = {
          quick_diagnostic: "快速诊断",
          chapter_practice: "章节强化",
          timed_mock: "限时模拟",
        };
        const rangeText = pageRange ? `第 ${pageRange} 页` : "全部页码";
        const sumText = `已选 ${matCount} 份资料 · ${rangeText} · ${typeMap[state.practiceType] || "根据资料组题"} · ${state.practiceCount} 题 (${modeMap[state.practiceMode] || "快速诊断"})`;
        if (el.practiceConfigBadgeSummary)
          el.practiceConfigBadgeSummary.textContent = sumText;
        if (el.launchSummaryDetail)
          el.launchSummaryDetail.textContent = sumText;
      } catch (err) {
        if (revision === scopeRevision)
          showScopeWarning(err.message || "预览失败，请重新选择资料。");
      }
    }, 200);
  }

  async function startPracticeWithConfig() {
    const course = state.courses[state.activeCourseId];
    if (!course) return;

    const materialIds = state.practiceSelectedMaterialIds;
    if (!materialIds.length) {
      state.practiceSubtab = "modes";
      setTab("practice");
      return;
    }
    const revision = scopeRevision;

    try {
      if (el.btnLaunchPractice) {
        el.btnLaunchPractice.disabled = true;
        el.btnLaunchPractice.querySelector(".btn-text").textContent =
          "正在出题与质检校验...";
      }

      const res = await api("practice/start", {
        method: "POST",
        body: {
          courseId: state.activeCourseId,
          mode: state.practiceMode,
          questionCount: state.practiceCount,
          materialIds,
          pageRange: state.practicePageRange,
          practiceType: state.practiceType,
          forceNew: true,
        },
      });

      if (revision !== scopeRevision) return;
      state.currentRound = res.round;
      state.currentQuizQIndex = 0;
      state.quizSelectedOption = null;
      state.quizShortText = "";

      if (el.practiceScopePanel) el.practiceScopePanel.hidden = true;
      el.practiceSubModes
        .querySelectorAll(".modes-grid")
        .forEach((m) => (m.hidden = true));
      el.practiceSummaryCard.hidden = true;
      el.activeQuizContainer.hidden = false;

      // Timer setup
      if (state.practiceMode === "timed_mock") {
        el.quizTimer.hidden = false;
        state.quizSecondsRemaining = 20 * 60;
        clearInterval(state.quizTimerInterval);
        state.quizTimerInterval = setInterval(() => {
          state.quizSecondsRemaining--;
          const m = Math.floor(state.quizSecondsRemaining / 60);
          const s = state.quizSecondsRemaining % 60;
          el.quizTimer.textContent = `⏱ ${m}:${s < 10 ? "0" : ""}${s}`;
          if (state.quizSecondsRemaining <= 0) {
            clearInterval(state.quizTimerInterval);
            finishPracticeRound();
          }
        }, 1000);
      } else {
        el.quizTimer.hidden = true;
        clearInterval(state.quizTimerInterval);
      }

      renderQuizQuestion();
    } catch (err) {
      alert(
        "出题提示：" +
          (err.message || "出题失败，请检查选定范围是否包含有效正文考点。"),
      );
    } finally {
      if (el.btnLaunchPractice) {
        if (revision === scopeRevision) el.btnLaunchPractice.disabled = false;
        el.btnLaunchPractice.querySelector(".btn-text").textContent =
          "🚀 开始出题练习";
      }
    }
  }

  // Start Practice Quiz
  async function startPracticeMode(mode = "quick_diagnostic", topic = "") {
    state.practiceMode = mode;
    await startPracticeWithConfig();
  }

  function renderQuizQuestion() {
    const round = state.currentRound;
    if (!round || !round.questions) return;
    const questions = round.questions;
    const idx = state.currentQuizQIndex;
    const total = questions.length;

    if (idx >= total) {
      finishPracticeRound();
      return;
    }

    const q = questions[idx];
    const sub = round.submissions[q.id];

    el.quizCounter.textContent = `第 ${idx + 1} / ${total} 题`;
    el.quizProgressLine.style.width = `${Math.round(((idx + 1) / total) * 100)}%`;
    el.quizModeTag.textContent = round.title;

    el.quizQType.textContent =
      q.type === "choice" ? "单选题" : q.type === "calc" ? "计算题" : "简答题";
    if (el.quizQPracticeType) {
      el.quizQPracticeType.textContent =
        q.practiceType === "original" ? "资料原题" : "根据资料生成";
      el.quizQPracticeType.className =
        q.practiceType === "original"
          ? "badge badge-moss"
          : "badge badge-purple";
    }
    if (el.quizQAnsType) {
      if (q.practiceType === "original" && q.answerSourceType) {
        el.quizQAnsType.hidden = false;
        el.quizQAnsType.textContent =
          q.answerSourceType === "official" ? "原题答案" : "AI 参考解答";
        el.quizQAnsType.className =
          q.answerSourceType === "official"
            ? "badge badge-green"
            : "badge badge-gray";
      } else {
        el.quizQAnsType.hidden = true;
      }
    }
    el.quizQKp.textContent = q.knowledgePoint;
    el.quizQSourceBadge.textContent = q.sourceRef
      ? `出处：《${q.sourceRef}》`
      : "课程重点材料";
    el.quizQPrompt.textContent = q.prompt;

    el.quizGradingSpinner.hidden = true;

    // Check if submitted
    if (sub) {
      el.quizSubmitBar.hidden = true;
      el.quizOptionsBox.hidden = q.type !== "choice";
      el.quizShortBox.hidden = q.type !== "short";
      renderQuizOptions(q, sub.userAnswer, true);
      if (q.type === "short") {
        el.quizShortInput.value = sub.userAnswer;
        el.quizShortInput.disabled = true;
      }
      showQuizFeedback(q, sub);
    } else {
      el.quizFeedbackBox.hidden = true;
      el.quizSubmitBar.hidden = false;

      if (q.type === "choice") {
        el.quizOptionsBox.hidden = false;
        el.quizShortBox.hidden = true;
        renderQuizOptions(q, state.quizSelectedOption, false);
      } else {
        el.quizOptionsBox.hidden = true;
        el.quizShortBox.hidden = false;
        el.quizShortInput.disabled = false;
        el.quizShortInput.value = state.quizShortText;
      }
    }
  }

  function renderQuizOptions(q, selected, disabled) {
    el.quizOptionsBox.innerHTML = "";
    (q.options || []).forEach((opt) => {
      const letter = opt.slice(0, 1).toUpperCase();
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `option-btn ${selected === letter ? "selected" : ""}`;
      if (disabled) btn.disabled = true;

      btn.innerHTML = `
        <span class="option-letter">${letter}</span>
        <span class="option-text">${escapeHtml(opt.replace(/^[A-Za-z][.、\s]*/, ""))}</span>
      `;

      if (!disabled) {
        btn.addEventListener("click", () => {
          state.quizSelectedOption = letter;
          renderQuizOptions(q, letter, false);
        });
      }
      el.quizOptionsBox.appendChild(btn);
    });
  }

  async function submitQuizAnswer(skipped = false) {
    const q = state.currentRound.questions[state.currentQuizQIndex];
    let answer = "";
    if (skipped) {
      answer = "(已跳过)";
    } else if (q.type === "choice") {
      if (!state.quizSelectedOption) {
        alert("请选择一个选项后再提交！");
        return;
      }
      answer = state.quizSelectedOption;
    } else {
      answer = el.quizShortInput.value.trim();
      if (!answer) {
        alert("请输入回答内容后再提交！");
        return;
      }
    }

    el.quizSubmitBar.hidden = true;
    el.quizGradingSpinner.hidden = false;

    try {
      const evalRes = await api("evaluate-answer", {
        method: "POST",
        body: {
          courseId: state.activeCourseId,
          question: q,
          studentAnswer: answer,
          skipped,
        },
      });

      const sub = {
        questionId: q.id,
        userAnswer: answer,
        skipped,
        verdict: evalRes.verdict,
        studentGot: evalRes.studentGot || [],
        studentMissed: evalRes.studentMissed || [],
        evaluatedAt: new Date().toISOString(),
      };

      state.currentRound.submissions[q.id] = sub;

      await api("save-round", {
        method: "POST",
        body: { courseId: state.activeCourseId, round: state.currentRound },
      });

      el.quizGradingSpinner.hidden = true;
      renderQuizQuestion();
    } catch (err) {
      alert("批改失败：" + err.message);
      el.quizGradingSpinner.hidden = true;
      el.quizSubmitBar.hidden = false;
    }
  }

  function showQuizFeedback(q, sub) {
    el.quizFeedbackBox.hidden = false;
    el.quizSourceContent.hidden = true;
    el.btnToggleQuizSource.querySelector("span:last-child").textContent =
      "▾ 点击展开";

    const v = sub.verdict;
    el.quizVerdictBanner.className = `verdict-banner verdict-${v}`;
    el.quizVerdictIcon.textContent =
      v === "correct" ? "✓" : v === "partial" ? "△" : "✗";
    el.quizVerdictText.textContent =
      v === "correct"
        ? "回答正确！"
        : v === "partial"
          ? "部分答对，有关键要点遗漏"
          : v === "skipped"
            ? "已跳过"
            : "回答错误";

    if (
      q.type === "short" &&
      (sub.studentGot.length > 0 || sub.studentMissed.length > 0)
    ) {
      el.quizRubricBox.hidden = false;
      el.quizBoxGot.hidden = sub.studentGot.length === 0;
      el.quizListGot.innerHTML = sub.studentGot
        .map((item) => `<li>${escapeHtml(item)}</li>`)
        .join("");
      el.quizBoxMissed.hidden = sub.studentMissed.length === 0;
      el.quizListMissed.innerHTML = sub.studentMissed
        .map((item) => `<li>${escapeHtml(item)}</li>`)
        .join("");
    } else {
      el.quizRubricBox.hidden = true;
    }

    el.quizRefAns.textContent = q.referenceAnswer;
    el.quizExplanation.textContent = q.explanation;
    if (el.quizMisconceptionBox && el.quizMisconception) {
      if (q.misconceptionAnalysis) {
        el.quizMisconceptionBox.hidden = false;
        el.quizMisconception.textContent = q.misconceptionAnalysis;
      } else {
        el.quizMisconceptionBox.hidden = true;
      }
    }
    el.quizSourceText.textContent = q.explanation;

    const isLast =
      state.currentQuizQIndex === state.currentRound.questions.length - 1;
    el.btnQuizNext.textContent = isLast ? "查看综合成绩小结 ➔" : "下一题 ➔";
  }

  async function finishPracticeRound() {
    clearInterval(state.quizTimerInterval);
    el.activeQuizContainer.hidden = true;
    el.practiceSummaryCard.hidden = false;

    const round = state.currentRound;
    const subs = round.submissions;
    let cor = 0,
      par = 0,
      wrg = 0,
      skp = 0;
    let firstFailedKp = null;

    for (const q of round.questions) {
      const s = subs[q.id];
      if (s) {
        if (s.verdict === "correct") cor++;
        else if (s.verdict === "partial") {
          par++;
          if (!firstFailedKp) firstFailedKp = q.knowledgePoint;
        } else if (s.verdict === "wrong") {
          wrg++;
          if (!firstFailedKp) firstFailedKp = q.knowledgePoint;
        } else if (s.verdict === "skipped") {
          skp++;
          if (!firstFailedKp) firstFailedKp = q.knowledgePoint;
        }
      }
    }

    el.psCorrect.textContent = cor;
    el.psPartial.textContent = par;
    el.psWrong.textContent = wrg;
    el.psSkip.textContent = skp;

    el.psNextText.textContent = firstFailedKp
      ? `检测到在「${firstFailedKp}」上仍有薄弱点，建议优先进入错题本发起换题复测。`
      : "太棒了！本轮抽查全部正确掌握，可以开启下一章节强化。";

    await loadData();
  }

  // Flashcards UI
  function renderFlashcards() {
    const course = state.courses[state.activeCourseId];
    if (!course) return;
    const cards = course.flashcards || [];

    if (cards.length === 0) {
      el.flashcardsBox.innerHTML = `<p class="muted font-normal">暂无回忆卡片，可在助教交流中生成，或点击右上角「+ 建卡片」。</p>`;
      return;
    }

    const card = cards[state.currentCardIndex % cards.length];
    state.cardFlipped = false;

    el.flashcardsBox.innerHTML = `
      <div class="flashcard-card" id="active-flashcard-body">
        <div class="flashcard-meta">
          <span class="badge badge-purple">${escapeHtml(card.knowledgePoint)}</span>
          <span>第 ${state.currentCardIndex + 1} / ${cards.length} 张</span>
        </div>
        <div class="flashcard-front" id="flashcard-text">${escapeHtml(card.front)}</div>
        <div class="flashcard-meta">
          <span class="muted">出处：${escapeHtml(card.sourceRef || course.name)}</span>
          <span class="badge ${card.familiarity === "mastered" ? "badge-green" : card.familiarity === "vague" ? "badge-warn" : "badge-gray"}">${card.familiarity === "mastered" ? "掌握" : card.familiarity === "vague" ? "模糊" : "生疏"}</span>
        </div>
      </div>
      <div class="flashcard-actions">
        <button class="btn btn-outline" id="btn-flip-card" type="button">点击翻面看解析</button>
        <button class="btn btn-outline btn-sm" id="btn-card-raw" type="button">生疏</button>
        <button class="btn btn-outline btn-sm" id="btn-card-vague" type="button">模糊</button>
        <button class="btn btn-outline btn-sm" id="btn-card-mastered" type="button">掌握</button>
        <button class="btn btn-primary btn-sm" id="btn-next-card" type="button">下一张</button>
      </div>
    `;

    document.getElementById("btn-flip-card").addEventListener("click", () => {
      state.cardFlipped = !state.cardFlipped;
      const textBox = document.getElementById("flashcard-text");
      textBox.textContent = state.cardFlipped ? card.back : card.front;
      textBox.className = state.cardFlipped
        ? "flashcard-back"
        : "flashcard-front";
    });

    const updateFam = async (fam) => {
      await api("flashcards/review", {
        method: "POST",
        body: {
          courseId: state.activeCourseId,
          cardId: card.id,
          familiarity: fam,
        },
      });
      state.currentCardIndex = (state.currentCardIndex + 1) % cards.length;
      await loadData();
      renderFlashcards();
    };

    document
      .getElementById("btn-card-raw")
      .addEventListener("click", () => updateFam("raw"));
    document
      .getElementById("btn-card-vague")
      .addEventListener("click", () => updateFam("vague"));
    document
      .getElementById("btn-card-mastered")
      .addEventListener("click", () => updateFam("mastered"));
    document.getElementById("btn-next-card").addEventListener("click", () => {
      state.currentCardIndex = (state.currentCardIndex + 1) % cards.length;
      renderFlashcards();
    });
  }

  // Retests UI
  function renderRetests() {
    const pendingList = state.retests.filter((r) => r.status === "pending");
    const passedList = state.retests.filter((r) => r.status === "passed");

    el.countRtPending.textContent = pendingList.length;
    el.countRtPassed.textContent = passedList.length;

    el.retestsListBox.innerHTML = "";
    const list = state.retestTab === "pending" ? pendingList : passedList;

    if (list.length === 0) {
      el.retestsListBox.innerHTML = `<p class="muted font-normal" style="padding:20px;text-align:center;">${state.retestTab === "pending" ? "🎉 太棒了，当前没有待复测的错题！" : "暂无已通过复测的记录。"}</p>`;
      return;
    }

    list.forEach((item) => {
      const card = document.createElement("div");
      card.className = "retest-item-card";
      if (item.status === "pending") {
        card.innerHTML = `
          <div class="material-header">
            <span class="badge badge-warn">⏳ 待复测</span>
            <span class="badge badge-purple">${escapeHtml(item.knowledgePoint)}</span>
            <span class="badge badge-gray">${escapeHtml(item.sourceRef || "原题")}</span>
          </div>
          <p><strong>原考题：</strong>${escapeHtml(item.originalQuestion)}</p>
          <div class="kp-misconception"><strong>遗漏评分点：</strong>${escapeHtml(item.missingRubric.join("；") || "概念理解不完整")}</div>
          <div class="material-actions" style="justify-content:flex-end;margin-top:6px;">
            <button class="btn btn-primary btn-sm btn-retest-now" data-id="${item.id}" type="button">换题复测 ➔</button>
          </div>
        `;
      } else {
        card.innerHTML = `
          <div class="material-header">
            <span class="badge badge-green">✓ 已通过复测</span>
            <span class="badge badge-purple">${escapeHtml(item.knowledgePoint)}</span>
          </div>
          <p><strong>原考题：</strong>${escapeHtml(item.originalQuestion)}</p>
          <div class="muted" style="font-size:12px;">通过时间：${item.passedAt ? item.passedAt.slice(0, 16).replace("T", " ") : "近期"} (共复测尝试 ${item.history.length} 次)</div>
        `;
      }
      el.retestsListBox.appendChild(card);
    });

    el.retestsListBox.querySelectorAll(".btn-retest-now").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        openRetestModal(id);
      });
    });
  }

  async function openRetestModal(itemId) {
    const item = state.retests.find((r) => r.id === itemId);
    if (!item) return;

    state.activeRetestItem = item;
    state.retestSelectedOption = null;

    el.modalRtKp.textContent = `错题强化复测：${item.knowledgePoint}`;
    el.modalRtContext.textContent = `${item.originalQuestion}（薄弱点：${item.missingRubric.join("；")}）`;
    el.modalRtFeedback.hidden = true;
    el.modalRtSubmitBar.hidden = false;

    try {
      const res = await api("generate-retest", {
        method: "POST",
        body: { courseId: state.activeCourseId, retestItemId: itemId },
      });
      state.retestQuestion = res.question;
      el.modalRtPrompt.textContent = res.question.prompt;
      el.modalRtSource.textContent = res.question.sourceRef || "出处检验";

      // Render options
      el.modalRtOptions.innerHTML = "";
      (res.question.options || []).forEach((opt) => {
        const letter = opt.slice(0, 1).toUpperCase();
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "option-btn";
        btn.innerHTML = `
          <span class="option-letter">${letter}</span>
          <span class="option-text">${escapeHtml(opt.replace(/^[A-Za-z][.、\s]*/, ""))}</span>
        `;
        btn.addEventListener("click", () => {
          state.retestSelectedOption = letter;
          el.modalRtOptions
            .querySelectorAll(".option-btn")
            .forEach((b) => b.classList.remove("selected"));
          btn.classList.add("selected");
        });
        el.modalRtOptions.appendChild(btn);
      });

      el.modalRetest.hidden = false;
    } catch (err) {
      alert("生成复测题目失败：" + err.message);
    }
  }

  // ==========================================================================
  // AI Tutor Implementation
  // ==========================================================================
  function toggleTutor(open) {
    state.tutorOpen = open !== undefined ? open : !state.tutorOpen;
    el.tutorSidebar.classList.toggle("closed", !state.tutorOpen);
  }

  function setTutorContext(sourceLabel, kpName) {
    state.tutorContext = {
      display: sourceLabel || kpName || "全局课程",
      kpName,
    };
    el.tutorContextLabel.textContent = state.tutorContext.display;
  }

  function renderTutorMessages() {
    const course = state.courses[state.activeCourseId];
    if (!course) return;

    el.tutorMessagesStream.innerHTML = "";
    (course.chatHistory || []).forEach((msg) => {
      const bubble = document.createElement("div");
      bubble.className = `tutor-msg ${msg.role}`;

      let body = escapeHtml(msg.content);
      bubble.innerHTML = `<div class="msg-text">${body.replace(/\n/g, "<br/>")}</div>`;

      // Citations
      if (msg.sourceRefs && msg.sourceRefs.length > 0) {
        msg.sourceRefs.forEach((ref) => {
          const cit = document.createElement("span");
          cit.className = "msg-citation-link";
          cit.textContent = `出处：${ref.fileName} · ${ref.unitLabel}`;
          cit.addEventListener("click", () => {
            const course = state.courses[state.activeCourseId];
            const mat = course?.materials?.find(
              (m) => m.fileName === ref.fileName,
            );
            if (mat) {
              const uNum = parseInt(ref.unitLabel.replace(/\D/g, ""), 10) || 1;
              setTab("materials");
              openDocumentPreview(mat.fileId, uNum);
            }
          });
          bubble.appendChild(cit);
        });
      }

      // External supplement
      if (msg.externalSupplement) {
        const sup = document.createElement("div");
        sup.className = "msg-ext-supplement";
        sup.textContent = msg.externalSupplement;
        bubble.appendChild(sup);
      }

      // Action proposal
      if (msg.suggestedAction) {
        const prop = document.createElement("button");
        prop.className = "msg-proposal-btn";
        prop.textContent = msg.suggestedAction.label;
        prop.addEventListener("click", async () => {
          await api("tutor/apply-action", {
            method: "POST",
            body: {
              courseId: state.activeCourseId,
              actionType: msg.suggestedAction.type,
              payload: msg.suggestedAction.payload,
            },
          });
          alert("已成功应用并写入当前课程！");
          await loadData();
        });
        bubble.appendChild(prop);
      }

      el.tutorMessagesStream.appendChild(bubble);
    });

    el.tutorMessagesStream.scrollTop = el.tutorMessagesStream.scrollHeight;
  }

  async function sendTutorQuery(text, action = "") {
    if (!text && !action) return;
    el.tutorInputText.value = "";

    try {
      const res = await api("tutor/chat", {
        method: "POST",
        body: {
          courseId: state.activeCourseId,
          message: text,
          quickAction: action,
          referenceContext: state.tutorContext || {},
        },
      });
      await loadData();
    } catch (err) {
      alert("助教响应失败：" + err.message);
    }
  }

  function openTutorWithPrompt(prompt) {
    toggleTutor(true);
    sendTutorQuery(prompt);
  }

  // ==========================================================================
  // Event Bindings
  // ==========================================================================
  function bindEvents() {
    // Navigation
    el.navTabs.forEach((btn) => {
      btn.addEventListener("click", () => setTab(btn.getAttribute("data-tab")));
    });

    // Course select
    el.courseSelect.addEventListener("change", async (e) => {
      const val = e.target.value;
      if (val === "__new__") {
        openCreateCourseModal();
        e.target.value = state.activeCourseId;
        return;
      }
      await switchCourse(val);
    });

    const openCreateCourseModal = () => {
      el.modalCourseSettings.dataset.mode = "create";
      const titleEl = document.querySelector(
        "#modal-course-settings .modal-title",
      );
      if (titleEl) titleEl.textContent = "新建复习课程";
      el.setCourseName.value = "";
      el.setExamDate.value = "";
      if (el.rbClosed) el.rbClosed.checked = true;
      if (el.setDailyBudget) el.setDailyBudget.value = "45";
      if (el.setSelfRating) el.setSelfRating.value = "3";
      el.modalCourseSettings.hidden = false;
    };

    if (el.btnCreateCourse)
      el.btnCreateCourse.addEventListener("click", openCreateCourseModal);
    if (el.btnHomeCreateCourse)
      el.btnHomeCreateCourse.addEventListener("click", openCreateCourseModal);

    // Topbar import materials button
    if (el.btnTopbarMaterials) {
      el.btnTopbarMaterials.addEventListener("click", () => {
        setTab("materials");
        if (el.fileInput) {
          el.fileInput.click();
        }
      });
    }

    // Course settings modal
    el.btnCourseSettings.addEventListener("click", () => {
      const course = state.courses[state.activeCourseId];
      if (!course) {
        openCreateCourseModal();
        return;
      }
      el.modalCourseSettings.dataset.mode = "edit";
      const titleEl = document.querySelector(
        "#modal-course-settings .modal-title",
      );
      if (titleEl) titleEl.textContent = "课程考情与复习计划设置";
      el.setCourseName.value = cleanCourseName(course.name);
      el.setExamDate.value = course.examDate || "";
      if (course.isOpenBook) el.rbOpen.checked = true;
      else el.rbClosed.checked = true;
      el.setDailyBudget.value = course.dailyBudgetMinutes || 45;
      el.setSelfRating.value = String(course.selfRating || 3);
      el.modalCourseSettings.hidden = false;
    });

    el.btnCloseSettings.addEventListener(
      "click",
      () => (el.modalCourseSettings.hidden = true),
    );
    el.btnCancelSettings.addEventListener(
      "click",
      () => (el.modalCourseSettings.hidden = true),
    );

    el.formCourseSettings.addEventListener("submit", async (e) => {
      e.preventDefault();
      const isCreate = el.modalCourseSettings.dataset.mode === "create";
      const payload = {
        name: el.setCourseName.value.trim(),
        examDate: el.setExamDate.value.trim(),
        isOpenBook: el.rbOpen.checked,
        dailyBudgetMinutes: Number(el.setDailyBudget.value),
        selfRating: Number(el.setSelfRating.value),
      };
      if (!isCreate && state.activeCourseId) {
        payload.id = state.activeCourseId;
      }
      await api("courses", {
        method: "POST",
        body: payload,
      });
      el.modalCourseSettings.hidden = true;
      await loadData();
    });

    // Exam date modal & shortcuts
    if (el.btnEditExamDate) {
      el.btnEditExamDate.addEventListener("click", (e) => {
        e.stopPropagation();
        openExamDateModal();
      });
    }
    if (el.statCountdownCard) {
      el.statCountdownCard.addEventListener("click", () => openExamDateModal());
    }
    if (el.btnCloseExamDate) {
      el.btnCloseExamDate.addEventListener("click", closeExamDateModal);
    }
    if (el.btnCancelExamDate) {
      el.btnCancelExamDate.addEventListener("click", closeExamDateModal);
    }

    const setQuickDateOffset = (offsetDays) => {
      const d = new Date();
      d.setDate(d.getDate() + offsetDays);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      el.inputQuickExamDate.value = `${y}-${m}-${day}`;
    };

    if (el.btnQuickDateToday)
      el.btnQuickDateToday.addEventListener("click", () =>
        setQuickDateOffset(0),
      );
    if (el.btnQuickDateTomorrow)
      el.btnQuickDateTomorrow.addEventListener("click", () =>
        setQuickDateOffset(1),
      );
    if (el.btnQuickDateDayafter)
      el.btnQuickDateDayafter.addEventListener("click", () =>
        setQuickDateOffset(2),
      );
    if (el.btnQuickDateWeek)
      el.btnQuickDateWeek.addEventListener("click", () =>
        setQuickDateOffset(7),
      );

    if (el.btnSaveExamDate) {
      el.btnSaveExamDate.addEventListener("click", async () => {
        const val = el.inputQuickExamDate.value.trim();
        await api("course-exam-date", {
          method: "POST",
          body: { courseId: state.activeCourseId, examDate: val },
        });
        if (state.courses[state.activeCourseId]) {
          state.courses[state.activeCourseId].examDate = val;
        }
        if (el.setExamDate) el.setExamDate.value = val;
        closeExamDateModal();
        await loadData();
      });
    }

    if (el.btnClearExamDate) {
      el.btnClearExamDate.addEventListener("click", async () => {
        await api("course-exam-date", {
          method: "POST",
          body: { courseId: state.activeCourseId, examDate: "" },
        });
        if (state.courses[state.activeCourseId]) {
          state.courses[state.activeCourseId].examDate = "";
        }
        if (el.setExamDate) el.setExamDate.value = "";
        closeExamDateModal();
        await loadData();
      });
    }

    // Auto-recalculate on window focus & document visibility
    window.addEventListener("focus", () => {
      renderToday();
    });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        renderToday();
      }
    });

    // Auto-detect cross-midnight date change every 30 seconds
    let lastLocalDay = new Date().toDateString();
    setInterval(() => {
      const currentLocalDay = new Date().toDateString();
      if (currentLocalDay !== lastLocalDay) {
        lastLocalDay = currentLocalDay;
        loadData();
      }
    }, 30000);

    // Theme Toggle (昼夜/夜读墨卷模式切换)
    if (el.btnToggleTheme) {
      el.btnToggleTheme.addEventListener("click", () => {
        const currentTheme =
          document.documentElement.getAttribute("data-theme") || "light";
        const newTheme = currentTheme === "dark" ? "light" : "dark";
        applyTheme(newTheme);
      });
    }

    // Tutor Toggle
    el.btnToggleTutor.addEventListener("click", () => toggleTutor());
    el.btnCloseTutor.addEventListener("click", () => toggleTutor(false));
    el.btnClearTutorCtx.addEventListener("click", () =>
      setTutorContext(null, null),
    );

    // Tutor Quick Chips
    el.tutorQuickChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        sendTutorQuery("", chip.getAttribute("data-action"));
      });
    });

    // Tutor Send Button
    el.btnSendTutor.addEventListener("click", () =>
      sendTutorQuery(el.tutorInputText.value.trim()),
    );
    el.tutorInputText.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        if (e.isComposing || e.keyCode === 229) return;
        e.preventDefault();
        sendTutorQuery(el.tutorInputText.value.trim());
      }
    });

    // Today Action
    el.btnHeroAction.addEventListener("click", () => {
      const course = state.courses[state.activeCourseId];
      if (course && (!course.materials || course.materials.length === 0)) {
        setTab("materials");
      } else {
        setTab("practice");
        startPracticeMode("quick_diagnostic");
      }
    });

    el.btnResumeRecent.addEventListener("click", () => {
      setTab("materials");
    });

    el.btnQuickToMaterials.addEventListener("click", () => setTab("materials"));
    if (el.btnQuickToPractice) {
      el.btnQuickToPractice.addEventListener("click", () => setTab("practice"));
    }

    // File Upload / Dropzone
    el.btnSelectFiles.addEventListener("click", () => el.fileInput.click());
    el.dropZone.addEventListener("click", (e) => {
      if (e.target !== el.btnOpenPasteModal && e.target !== el.btnSelectFiles) {
        el.fileInput.click();
      }
    });

    el.dropZone.addEventListener("dragover", (e) => {
      e.preventDefault();
      el.dropZone.classList.add("dragover");
    });

    el.dropZone.addEventListener("dragleave", () =>
      el.dropZone.classList.remove("dragover"),
    );

    el.dropZone.addEventListener("drop", (e) => {
      e.preventDefault();
      el.dropZone.classList.remove("dragover");
      if (e.dataTransfer?.files?.length) {
        handleFilesUpload(e.dataTransfer.files);
      }
    });

    el.fileInput.addEventListener("change", (e) => {
      if (e.target.files?.length) {
        handleFilesUpload(e.target.files);
      }
    });

    async function handleFilesUpload(fileList) {
      for (const file of Array.from(fileList)) {
        const ext = file.name.split(".").pop().toLowerCase();
        if (ext === "ppt") {
          alert(
            `「${file.name}」：当前环境不支持旧版 .ppt 格式，请先另存为 .pptx 或 .pdf 再导入。`,
          );
          continue;
        }

        const reader = new FileReader();
        reader.onload = async () => {
          const b64 = reader.result.split(",")[1];
          try {
            await api("materials/upload", {
              method: "POST",
              body: {
                courseId: state.activeCourseId,
                fileName: file.name,
                fileBase64: b64,
                tag:
                  file.name.includes("提纲") || file.name.includes("范围")
                    ? "exam_scope"
                    : "courseware",
              },
            });
            await loadData();
          } catch (err) {
            alert(`上传「${file.name}」失败: ` + err.message);
          }
        };
        reader.readAsDataURL(file);
      }
    }

    // Direct Paste Modal
    el.btnOpenPasteModal.addEventListener(
      "click",
      () => (el.modalPaste.hidden = false),
    );
    el.btnClosePaste.addEventListener(
      "click",
      () => (el.modalPaste.hidden = true),
    );
    el.btnCancelPaste.addEventListener(
      "click",
      () => (el.modalPaste.hidden = true),
    );

    el.formPasteMaterial.addEventListener("submit", async (e) => {
      e.preventDefault();
      const title = el.inputPasteTitle.value.trim();
      const content = el.inputPasteContent.value.trim();
      const tag = el.selectPasteTag.value;

      try {
        await api("materials/upload", {
          method: "POST",
          body: {
            courseId: state.activeCourseId,
            fileName: title.endsWith(".txt") ? title : `${title}.txt`,
            fileText: content,
            tag,
          },
        });
        el.modalPaste.hidden = true;
        await loadData();
      } catch (err) {
        alert("导入文本失败：" + err.message);
      }
    });

    // Reader Toolbar & Navigation Events
    if (el.btnModeFull) {
      el.btnModeFull.addEventListener("click", () => {
        state.readerMode = "full";
        renderActiveDocumentView();
      });
    }

    if (el.btnModePaged) {
      el.btnModePaged.addEventListener("click", () => {
        state.readerMode = "paged";
        renderActiveDocumentView();
      });
    }

    if (el.selectJumpUnit) {
      el.selectJumpUnit.addEventListener("change", (e) => {
        const uId = Number(e.target.value);
        if (uId) {
          state.activePreviewUnitId = uId;
          renderActiveDocumentView(uId);
        }
      });
    }

    if (el.btnPagePrev) {
      el.btnPagePrev.addEventListener("click", () => {
        if (state.activePreviewUnitId > 1) {
          state.activePreviewUnitId--;
          renderActiveDocumentView();
        }
      });
    }

    if (el.btnPageNext) {
      el.btnPageNext.addEventListener("click", () => {
        const total = state.activePreviewMat?.units?.length || 1;
        if (state.activePreviewUnitId < total) {
          state.activePreviewUnitId++;
          renderActiveDocumentView();
        }
      });
    }

    let searchTimer = null;
    if (el.inputReaderSearch) {
      el.inputReaderSearch.addEventListener("input", (e) => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => {
          state.readerSearchQuery = e.target.value;
          updateReaderSearch();
        }, 120);
      });
    }

    if (el.btnAskTutorThisPage) {
      el.btnAskTutorThisPage.addEventListener("click", () => {
        if (state.activePreviewMat) {
          const mat = state.activePreviewMat;
          const u =
            mat.units?.find((x) => x.unitId === state.activePreviewUnitId) ||
            mat.units?.[0];
          const isPpt = mat.fileType === "pptx" || mat.fileType === "ppt";
          const unitWord = isPpt ? "张" : "段";
          const label = u
            ? `${mat.fileName} · 第 ${u.unitId} ${unitWord}`
            : mat.fileName;
          setTutorContext(label, mat.fileName);
          toggleTutor(true);
          if (el.tutorInputText) {
            el.tutorInputText.placeholder = `围绕《${mat.fileName}》${u ? u.label : ""}提问...`;
            el.tutorInputText.focus();
          }
        }
      });
    }

    if (el.btnAskTutorSingle) {
      el.btnAskTutorSingle.addEventListener("click", () => {
        if (state.activePreviewMat) {
          const mat = state.activePreviewMat;
          const u =
            mat.units?.find((x) => x.unitId === state.activePreviewUnitId) ||
            mat.units?.[0];
          const isPpt = mat.fileType === "pptx" || mat.fileType === "ppt";
          const unitWord = isPpt ? "张" : "段";
          const label = u
            ? `${mat.fileName} · 第 ${u.unitId} ${unitWord}`
            : mat.fileName;
          setTutorContext(label, mat.fileName);
          toggleTutor(true);
          if (el.tutorInputText) {
            el.tutorInputText.placeholder = `围绕《${mat.fileName}》${u ? u.label : ""}提问...`;
            el.tutorInputText.focus();
          }
        }
      });
    }

    // Preview Modal Events
    el.btnClosePreview.addEventListener(
      "click",
      () => (el.modalPreview.hidden = true),
    );
    el.btnClosePreviewFooter.addEventListener(
      "click",
      () => (el.modalPreview.hidden = true),
    );

    el.btnSaveSupplement.addEventListener("click", async () => {
      const text = el.inputSupplementText.value.trim();
      if (!text) return;
      await api("materials/supplement-page", {
        method: "POST",
        body: {
          courseId: state.activeCourseId,
          fileId: state.activePreviewMat.fileId,
          unitId: state.activePreviewUnitId,
          text,
        },
      });
      alert("补录已保存！");
      await loadData();
    });

    // Analysis buttons
    el.btnAnalyzeMaterials.addEventListener("click", async () => {
      try {
        await api("analyze-course", {
          method: "POST",
          body: { courseId: state.activeCourseId },
        });
        await loadData();
        setTab("analysis");
      } catch (err) {
        alert("分析失败：" + err.message);
      }
    });

    el.btnReanalyzeCourse.addEventListener("click", async () => {
      await api("analyze-course", {
        method: "POST",
        body: { courseId: state.activeCourseId },
      });
      await loadData();
    });

    el.btnQuickReanalyze.addEventListener("click", async () => {
      await api("analyze-course", {
        method: "POST",
        body: { courseId: state.activeCourseId },
      });
      await loadData();
    });

    // Practice Sub-navigation
    el.subnavBtns.forEach((btn) => {
      btn.addEventListener("click", () =>
        setPracticeSubtab(btn.getAttribute("data-sub")),
      );
    });

    // Reader action: 练这份资料
    if (el.btnPracticeThisMaterial) {
      el.btnPracticeThisMaterial.addEventListener("click", () => {
        if (!state.activePreviewMat) {
          alert("请先在左侧选择一份资料浏览");
          return;
        }
        state.practiceSelectedMaterialIds = [state.activePreviewMat.fileId];
        state.practicePageRange = String(state.activePreviewUnitId || 1);
        setTab("practice");
        renderPracticeScopePanel();
        showToast(
          `已选定《${state.activePreviewMat.fileName}》第 ${state.activePreviewUnitId || 1} 页，可按需调整范围并开始出题`,
          "info",
        );
      });
    }

    // Practice Scope Controls
    if (el.btnScopeSelectAll) {
      el.btnScopeSelectAll.addEventListener("click", () => {
        const course = state.courses[state.activeCourseId];
        if (!course) return;
        state.practiceSelectedMaterialIds = (course.materials || []).map(
          (m) => m.fileId,
        );
        renderPracticeScopePanel();
      });
    }

    if (el.btnScopeSelectCourseware) {
      el.btnScopeSelectCourseware.addEventListener("click", () => {
        const course = state.courses[state.activeCourseId];
        if (!course) return;
        state.practiceSelectedMaterialIds = (course.materials || [])
          .filter((m) => m.tag === "courseware")
          .map((m) => m.fileId);
        renderPracticeScopePanel();
      });
    }

    if (el.inputPracticePageRange) {
      el.inputPracticePageRange.addEventListener("input", (e) => {
        state.practicePageRange = e.target.value.trim();
        updatePracticeRangePreview();
      });
    }

    if (el.btnClearPageRange) {
      el.btnClearPageRange.addEventListener("click", () => {
        state.practicePageRange = "";
        if (el.inputPracticePageRange) el.inputPracticePageRange.value = "";
        updatePracticeRangePreview();
      });
    }

    document.querySelectorAll(".scope-preset-tag").forEach((tag) => {
      tag.addEventListener("click", () => {
        const preset = tag.dataset.preset;
        if (preset === "no-cover") {
          state.practicePageRange = "4-25";
        } else if (preset === "ch2-calc") {
          state.practicePageRange = "18-24";
        } else {
          state.practicePageRange = "";
        }
        if (el.inputPracticePageRange)
          el.inputPracticePageRange.value = state.practicePageRange;
        updatePracticeRangePreview();
      });
    });

    if (el.typeCards) {
      el.typeCards.forEach((card) => {
        card.addEventListener("click", () => {
          state.practiceType = card.dataset.type || "generated";
          el.typeCards.forEach((c) => {
            const active = c === card;
            c.classList.toggle("is-active", active);
            c.setAttribute("aria-checked", active ? "true" : "false");
          });
          updatePracticeRangePreview();
        });
      });
    }

    if (el.practiceModeSelector) {
      el.practiceModeSelector.querySelectorAll(".seg-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.practiceMode = btn.dataset.mode || "quick_diagnostic";
          el.practiceModeSelector
            .querySelectorAll(".seg-btn")
            .forEach((b) => b.classList.toggle("is-active", b === btn));
          updatePracticeRangePreview();
        });
      });
    }

    if (el.practiceCountSelector) {
      el.practiceCountSelector.querySelectorAll(".seg-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.practiceCount = Number(btn.dataset.count) || 3;
          el.practiceCountSelector
            .querySelectorAll(".seg-btn")
            .forEach((b) => b.classList.toggle("is-active", b === btn));
          updatePracticeRangePreview();
        });
      });
    }

    if (el.btnLaunchPractice) {
      el.btnLaunchPractice.addEventListener("click", () =>
        startPracticeWithConfig(),
      );
    }

    el.btnStartDiag.addEventListener("click", () =>
      startPracticeMode("quick_diagnostic"),
    );
    el.btnStartChapter.addEventListener("click", () =>
      startPracticeMode("chapter_practice"),
    );
    el.btnStartMock.addEventListener("click", () =>
      startPracticeMode("timed_mock"),
    );

    el.btnExitQuiz.addEventListener("click", () => {
      openExitQuizModal();
    });

    el.btnQuizSubmit.addEventListener("click", () => submitQuizAnswer(false));
    el.btnQuizSkip.addEventListener("click", () => submitQuizAnswer(true));

    el.btnToggleQuizSource.addEventListener("click", () => {
      el.quizSourceContent.hidden = !el.quizSourceContent.hidden;
      el.btnToggleQuizSource.querySelector("span:last-child").textContent = el
        .quizSourceContent.hidden
        ? "▾ 点击展开"
        : "▴ 收起出处";
    });

    el.btnOpenInMaterialsPreview.addEventListener("click", () => {
      const q = state.currentRound?.questions[state.currentQuizQIndex];
      const course = state.courses[state.activeCourseId];
      if (course && course.materials.length > 0) {
        const targetMatId = q?.materialFileId || course.materials[0].fileId;
        const targetUnitId = q?.unitId || 1;
        setTab("materials");
        openDocumentPreview(targetMatId, targetUnitId);
      }
    });

    el.btnQuizNext.addEventListener("click", () => {
      state.currentQuizQIndex++;
      state.quizSelectedOption = null;
      state.quizShortText = "";
      renderQuizQuestion();
    });

    // Practice Summary
    el.btnPsRetest.addEventListener("click", () => {
      el.practiceSummaryCard.hidden = true;
      setPracticeSubtab("retests");
    });
    el.btnPsRestart.addEventListener("click", () => {
      el.practiceSummaryCard.hidden = true;
      if (el.practiceScopePanel) el.practiceScopePanel.hidden = false;
      el.practiceSubModes
        .querySelectorAll(".modes-grid")
        .forEach((m) => (m.hidden = false));
      renderPracticeScopePanel();
    });
    el.btnPsBack.addEventListener("click", () => {
      el.practiceSummaryCard.hidden = true;
      if (el.practiceScopePanel) el.practiceScopePanel.hidden = false;
      el.practiceSubModes
        .querySelectorAll(".modes-grid")
        .forEach((m) => (m.hidden = false));
      renderPracticeScopePanel();
    });

    // Retest tabs
    el.tabRtPending.addEventListener("click", () => {
      state.retestTab = "pending";
      el.tabRtPending.classList.add("active");
      el.tabRtPassed.classList.remove("active");
      renderRetests();
    });

    el.tabRtPassed.addEventListener("click", () => {
      state.retestTab = "passed";
      el.tabRtPassed.classList.add("active");
      el.tabRtPending.classList.remove("active");
      renderRetests();
    });

    // Retest Modal Submit
    el.btnModalSubmitRt.addEventListener("click", async () => {
      if (!state.retestSelectedOption) {
        alert("请选择一个选项后再提交！");
        return;
      }
      try {
        const res = await api("submit-retest", {
          method: "POST",
          body: {
            courseId: state.activeCourseId,
            retestItemId: state.activeRetestItem.id,
            question: state.retestQuestion,
            studentAnswer: state.retestSelectedOption,
          },
        });

        el.modalRtFeedback.hidden = false;
        el.modalRtSubmitBar.hidden = true;
        const pass = res.verdict === "correct";
        el.modalRtVerdictBanner.className = `verdict-banner ${pass ? "verdict-correct" : "verdict-wrong"}`;
        el.modalRtVerdictIcon.textContent = pass ? "✓" : "✗";
        el.modalRtVerdictTitle.textContent = pass
          ? "🎉 复测通过！已移至已通过复测。"
          : "尚未完全掌握，请根据解析巩固。";
        el.modalRtExplanation.textContent = res.explanation;

        await loadData();
      } catch (err) {
        alert("提交复测失败：" + err.message);
      }
    });

    el.btnModalFinishRt.addEventListener(
      "click",
      () => (el.modalRetest.hidden = true),
    );
    el.btnCloseRt.addEventListener(
      "click",
      () => (el.modalRetest.hidden = true),
    );

    // Confirm Delete Modal Listeners
    if (el.btnCloseConfirmDel)
      el.btnCloseConfirmDel.addEventListener("click", closeDeleteConfirmModal);
    if (el.btnCancelConfirmDel)
      el.btnCancelConfirmDel.addEventListener("click", closeDeleteConfirmModal);
    if (el.btnExecuteConfirmDel)
      el.btnExecuteConfirmDel.addEventListener("click", executeDeleteMaterial);
    if (el.modalConfirmDelete) {
      el.modalConfirmDelete.addEventListener("click", (e) => {
        if (e.target === el.modalConfirmDelete) closeDeleteConfirmModal();
      });
    }

    // Confirm Exit Quiz Modal Listeners
    if (el.btnCloseConfirmExitQuiz)
      el.btnCloseConfirmExitQuiz.addEventListener("click", closeExitQuizModal);
    if (el.btnCancelConfirmExitQuiz)
      el.btnCancelConfirmExitQuiz.addEventListener("click", closeExitQuizModal);
    if (el.btnExecuteConfirmExitQuiz)
      el.btnExecuteConfirmExitQuiz.addEventListener("click", executeExitQuiz);
    if (el.modalConfirmExitQuiz) {
      el.modalConfirmExitQuiz.addEventListener("click", (e) => {
        if (e.target === el.modalConfirmExitQuiz) closeExitQuizModal();
      });
    }
  }

  function escapeHtml(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // 随机每日古训与复习寄语（增加书卷学思质感）
  function setupEpigraph() {
    const epigraphs = [
      {
        quote: "学而时习之，不亦说乎；温故而知新，可以为师矣。",
        author: "《论语·为政》",
        tip: "合上课本自主默写与推导，记忆留存率是重读的四倍",
      },
      {
        quote: "学如逆水行舟，不进则退；心似平原走马，易放难收。",
        author: "《增广贤文》",
        tip: "保持每日连贯微习惯，今日 20 分钟小步精进胜过考前突击",
      },
      {
        quote: "博学之，审问之，慎思之，明辨之，笃行之。",
        author: "《礼记·中庸》",
        tip: "遇到薄弱考点，点击向助教提问由浅入深层层剖析",
      },
      {
        quote: "纸上得来终觉浅，绝知此事要躬行。",
        author: "陆游《冬夜读书示子聿》",
        tip: "只看讲义容易产生熟悉度错觉，务必通过闭卷做题检验真正掌握",
      },
      {
        quote: "不积跬步，无以至千里；不积小流，无以成江海。",
        author: "荀子《劝学》",
        tip: "今日任务清单已智能排序，从第一项开始专注攻克",
      },
    ];
    const todayIndex = Math.floor(
      (Date.now() / (1000 * 60 * 60 * 24)) % epigraphs.length,
    );
    const chosen = epigraphs[todayIndex] || epigraphs[0];
    const qEl = document.getElementById("epigraph-text");
    const aEl = document.getElementById("epigraph-author");
    const tEl = document.getElementById("epigraph-tip");
    if (qEl && chosen) qEl.textContent = chosen.quote;
    if (aEl && chosen) aEl.textContent = chosen.author;
    if (tEl && chosen) tEl.textContent = chosen.tip;
  }

  // 昼夜模式切换与本地持久化
  function applyTheme(theme) {
    const isDark = theme === "dark";
    if (isDark) {
      document.documentElement.setAttribute("data-theme", "dark");
      if (el.themeToggleIcon) el.themeToggleIcon.textContent = "☀️";
      if (el.themeToggleLabel) el.themeToggleLabel.textContent = "日读";
      if (el.btnToggleTheme) el.btnToggleTheme.title = "切换至白天素宣模式";
    } else {
      document.documentElement.removeAttribute("data-theme");
      if (el.themeToggleIcon) el.themeToggleIcon.textContent = "🌙";
      if (el.themeToggleLabel) el.themeToggleLabel.textContent = "夜读";
      if (el.btnToggleTheme) el.btnToggleTheme.title = "切换至夜间墨卷模式";
    }
    try {
      localStorage.setItem("recall_lab_theme", isDark ? "dark" : "light");
    } catch {}
  }

  function initTheme() {
    let saved = "light";
    try {
      saved = localStorage.getItem("recall_lab_theme") || "light";
    } catch {}
    applyTheme(saved);
  }

  // Boot on DOM Ready
  window.addEventListener("DOMContentLoaded", async () => {
    initElements();
    initTheme();
    bindEvents();
    setupEpigraph();
    await loadData();
  });
})();
