// Locket V4: combined local handlers from the preceding self-host version.
// Routes by request URL and phase; no network client, persistent storage or logging.
(function () {
  var url = typeof $request !== 'undefined' && $request ? String($request.url || '') : '';
  var responsePhase = typeof $response !== 'undefined' && !!$response;
  if (/^https:\/\/api\.revenuecat\.com\/.+\/(receipts|subscribers\/[^/?]+)(\?.*)?$/.test(url) && responsePhase) {
    // Adapted from itsduyah/ModuleIOS, LocketGoldVer1/Locket.js.
    // Local response processing only. No network requests or persistent storage.
    (function () {
        try {
            const headers = $request.headers || {};
            const uaKey = Object.keys(headers).find(k => k.toLowerCase() === 'user-agent');
            const ua = uaKey ? String(headers[uaKey]) : '';
            if (!/^Locket(?:[\/\s]|$)/i.test(ua)) return $done({});

            if (typeof $response.body !== 'string') return $done({});
            const data = JSON.parse($response.body);
            const subscriber = data && data.subscriber;
            if (!subscriber || !subscriber.subscriptions || !subscriber.entitlements ||
                typeof subscriber.subscriptions !== 'object' ||
                typeof subscriber.entitlements !== 'object' ||
                Array.isArray(subscriber.subscriptions) || Array.isArray(subscriber.entitlements)) {
                return $done({});
            }

            const product = 'com.locket02.premium.yearly';
            const expiry = '2099-12-18T01:04:17Z';
            const purchased = '2026-11-21T05:04:17Z';
            subscriber.subscriptions[product] = {
                is_sandbox: false,
                ownership_type: 'PURCHASED',
                billing_issues_detected_at: null,
                period_type: 'normal',
                expires_date: expiry,
                grace_period_expires_date: null,
                unsubscribe_detected_at: null,
                original_purchase_date: '2026-11-21T05:04:18Z',
                purchase_date: purchased,
                store: 'app_store'
            };
            subscriber.entitlements.Gold = {
                grace_period_expires_date: null,
                purchase_date: purchased,
                product_identifier: product,
                expires_date: expiry
            };
            return $done({body: JSON.stringify(data)});
        } catch (_) {
            return $done({});
        }
    })();
    return;
  }
  if (/^https:\/\/api\.revenuecat\.com\/.+\/(receipts|subscribers)(\/|\?|$)/.test(url) && !responsePhase) {
    // Adapted from itsduyah/ModuleIOS, LocketGoldVer1/Locket2.js.
    // Local request header processing only; restricted to Locket User-Agent.
    (function () {
        try {
            const original = $request.headers || {};
            const uaKey = Object.keys(original).find(k => k.toLowerCase() === 'user-agent');
            const ua = uaKey ? String(original[uaKey]) : '';
            if (!/^Locket(?:[\/\s]|$)/i.test(ua)) return $done({});
            const headers = Object.assign({}, original);
            for (const key of Object.keys(headers)) {
                if (key.toLowerCase() === 'x-revenuecat-etag') delete headers[key];
            }
            return $done({headers: headers});
        } catch (_) {
            return $done({});
        }
    })();
    return;
  }
  if (/^https:\/\/firebaseremoteconfig\.googleapis\.com\/v1\/projects\/locket-4252a\//.test(url)) {
    // Local, allowlisted V4-style configuration. No network, storage, or logging.
    (function () {
      try {
        if (!/^https:\/\/firebaseremoteconfig\.googleapis\.com\/v1\/projects\/locket-4252a\//.test(String($request.url || ''))) return $done({});
        // Request phase: remove only the conditional cache header, on the official fetch endpoint.
        if (typeof $response === 'undefined' || !$response) {
          if (!String($request.url || '').split('?')[0].endsWith('/namespaces/firebase:fetch')) return $done({});
          var headers = Object.assign({}, $request.headers || {});
          var changed = false;
          Object.keys(headers).forEach(function (key) { if (key.toLowerCase() === 'if-none-match') { delete headers[key]; changed = true; } });
          return $done(changed ? {headers:headers} : {});
        }
        var data = JSON.parse($response.body);
        if (!data || !data.entries || typeof data.entries !== 'object' || Array.isArray(data.entries) || data.state !== 'UPDATE') return $done({});
        var e = data.entries;
        function read(k, fallback) { try { var v = JSON.parse(e[k]); return v && typeof v === 'object' ? v : fallback; } catch (_) { return fallback; } }
        function merge(k, v) { var old = read(k, {}); if (Array.isArray(old)) old = {}; e[k] = JSON.stringify(Object.assign(old, v)); }
        function enable(keys) { keys.split(' ').forEach(function (k) { e[k] = 'true'; }); }
        function gates(k, keys) { var o = {}; keys.split(' ').forEach(function (x) { o[x] = 'enabled'; }); merge(k, o); }
        var core = 'app_icon_picker camera_roll camera_theme locket_views long_captions longer_video unlimited_friends profile_badge remove_ads video custom_widget_frames streak_recovery';
        var camera = 'camera_controls camera_controls_redesign camera_mode camera_mode_button camera_mode_picker camera_mode_selector camera_modes camera_presets camera_ultra_wide camera_viewfinder_controls camera_zoom countdown_timer timer self_timer grid_capture photobooth photo_booth photobooth_mode photobooth_camera photo_reply reply_moment_photo moment_photo_reply overlay_navigator overlay_picker';
        gates('feature_gates', core + ' ' + camera);
        gates('feature_gates_override', camera);
        enable('camera_roll_preview_enabled camera_roll_video_enabled camera_roll_video_upload_enabled internal_camera_roll_video_upload_enabled longer_camera_roll_videos_enabled video_sound_enabled microphone_enabled camera_microphone_enabled audio_session_deactivation_enabled zoom_enabled camera_timer_enabled self_timer_enabled countdown_timer_enabled photobooth_enabled photo_booth_enabled photobooth_camera_enabled grid_capture_enabled multishot_enabled reply_moment_photo_enabled photo_reply_enabled moment_photo_reply_enabled history_camera_reply_enabled camera_mode_button_enabled camera_mode_picker_enabled camera_mode_selector_enabled camera_modes_enabled camera_presets_enabled camera_ultra_wide_enabled camera_viewfinder_controls_enabled camera_volume_button_enabled camera_zoom_controls_enabled camera_zoom_enabled viewfinder_redesign_enabled zoom_controls_enabled layout_picker_enabled');
        enable('moment_views_enabled moment_views_v2 groups_enabled conversation_drafts_enabled calendar_rewind_enabled time_travel_rewind_v2_enabled rollcall_enabled rollcall_profile_button rollcall_profile_memories_enabled close_friends_enabled hide_friends_enabled custom_profile_pics profile_menu_v2_enabled profile_badge_visible lunar_new_year_app_icon_enabled widget_badge_enabled captions_enabled music_caption_enabled link_caption_enabled poll_caption_enabled review_caption_enabled weather_caption_enabled overlay_navigator_enabled overlay_picker_enabled');
        e.max_friends_count = '999999999';
        e.soft_friend_limit_threshold_count = '999999999';
        e.history_ads_mode = 'off';
        e.history_ads_prefetch_count = '0';
        e.history_ads_prefetch_immediate = 'false';
        e.sentry_sample_rate = '0';
        e.sentry_network_tracing = 'false';
        e.sentry_performance_tracking = 'false';
        merge('camera', {gold_max_duration:30, goldMaxDuration:30, max_duration:30, maxDuration:30, quality_mbps:0.6, qualityMbps:0.6, ultra_wide:true, ultraWide:true, telephoto:true, volume_button:true, flash_button:true, timer:true, self_timer:true, countdown_timer:true});
        merge('camera_roll', {gold_max_duration:30, goldMaxDuration:30, max_duration:30, maxDuration:30, video_max_duration:30, videoMaxDuration:30, trim_max_duration:30, trimMaxDuration:30, camera_roll_max_duration:30, quality_mbps:0.6, qualityMbps:0.6});
        merge('live_photos', {capture:true, video:true, viewing:true, catch_up:true});
        merge('streak_config', {minimum_recovery_count:0, minimum_display_count:0});
        e.camera_countdown_options = JSON.stringify([3,5,10]);
        e.camera_mode_options = JSON.stringify(['normal','dual','photobooth','video']);
        e.camera_modes_list = e.camera_mode_options;

        // Custom Caption - Gen Z Vietnam 2026
        var overlays = read('overlay_items', []);

        if (Array.isArray(overlays)) {
          var captions = [
            {
              id: 'news_live',
              text: 'TIN NÓNG',
              icon: '📰',
              colors: ['#FF3535', '#E50008'],
              reactions: ['🔥', '📰', '👀', '⚡']
            },
            {
              id: 'aura_farming',
              text: 'Canh tác hào quang',
              icon: '✨',
              colors: ['#80551A', '#C99A36'],
              reactions: ['✨', '🔥', '😎', '💯']
            },
            {
              id: 'ba_khi',
              text: 'Bá khí ngút trời',
              icon: '🐉',
              colors: ['#801523', '#C52F40'],
              reactions: ['🔥', '🐉', '😎', '👑']
            },
            {
              id: 'niche',
              text: 'Khá niche đấy',
              icon: '🪩',
              colors: ['#6336A0', '#9362C9'],
              reactions: ['💅', '🪩', '💜', '✨']
            },
            {
              id: 'never_lose',
              text: 'Chưa bao giờ thua',
              icon: '👑',
              colors: ['#171717', '#494949'],
              reactions: ['👑', '😏', '🏆', '🔥']
            },
            {
              id: 'troi_mua',
              text: 'Hồi chiều trời mưa...',
              icon: '🌧️',
              colors: ['#344C68', '#6787A4'],
              reactions: ['🥹', '🌧️', '😭', '🫂']
            },
            {
              id: 'healing',
              text: 'Dự án chữa lành',
              icon: '🍵',
              colors: ['#387553', '#76A96D'],
              reactions: ['🍵', '🌿', '🤍', '🫶']
            },
            {
              id: 'retro_2026',
              text: '2026 mà ngỡ 2016',
              icon: '📸',
              colors: ['#B34D79', '#7255A5'],
              reactions: ['📸', '💗', '🥹', '✨']
            }
          ];

          var captionEffects = {
            news_live: 'fire',
            aura_farming: 'sparkle',
            ba_khi: 'fire',
            niche: 'stars',
            never_lose: 'sparkle',
            troi_mua: 'rain',
            healing: 'snow',
            retro_2026: 'snow'
          };
          
          var items = captions.map(function (c) {
            return {
              overlay_id: 'caption:selfhost_genz_' + c.id,
              source: 'remote',
              caption: {
                type: 'static_content',
                text: c.text,
                max_lines: 1,
                text_color: '#FFFFFF',
                background: {
                  colors: c.colors
                },
                icon: {
                  type: 'emoji',
                  data: c.icon
                },
                effect: captionEffects[c.id],
                suggested_reactions: c.reactions
              }
            };
          });

          overlays = overlays.filter(function (g) {
            return !g || (
              g.section !== 'Self-host captions' &&
              g.section !== 'Gen Z 2026'
            );
          });

          overlays.push({
            section: 'Gen Z 2026',
            items: items
          });

          e.overlay_items = JSON.stringify(overlays);
        }

        // No replacement of storage buckets, API URLs, location, contacts, or token settings.
        // On old cached configurations remove known custom entries (without reading images).
        delete e.feature_discovery_popup_config;
        // Leave official widget and filter configuration unchanged; clean install recommended.
        return $done({body:JSON.stringify(data)});
      } catch (_) { return $done({}); }
    })();
    return;
  }
  $done({});
})();
