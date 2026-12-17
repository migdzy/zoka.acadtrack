/* --------------------------------------------------------------------- */
      /* INITIALIZE APP                                                        */
      /* --------------------------------------------------------------------- */
      'use strict';
      function init() {
        initClassModalPickers();
        bindEvents();
        renderGlobalSelectors();
        switchTab('schedule');
      }

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
      } else {
        init();
      }