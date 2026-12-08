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
        // Static decorative captions: no image, token or generateCaption request is read.
        // Preserve the official overlay list; only append our own text-only group.
        var overlays = read('overlay_items', []);
        if (Array.isArray(overlays)) {
          var lines = [['today','SIUUUUUU!','🌿'],['smile','SIUUUUUU!','😊'],['coffee','SIUUUUUU!','☕'],['night','SIUUUUUU!','🌙'],['happy','SIUUUUUU!','✨']];
          var items = lines.map(function (p) { return {overlay_id:'caption:selfhost_'+p[0],source:'remote',caption:{type:'static_content',text:p[1],max_lines:1,text_color:'#FFFFFF',background:{colors:['#435C7A','#7089A5']},icon:{type:'emoji',data:p[2]}}}; });
          // Insert inside if (Array.isArray(overlays)), after var items = lines.map(...);
          // Experimental: the Locket client may reject data: URLs. No external image host.
          items.push({
            overlay_id: 'caption:selfhost_cr7_siu',
            source: 'remote',
            caption: {
              type: 'static_content',
              text: 'SIUUUUUU!',
              max_lines: 1,
              text_color: '#FFFFFF',
              background: { colors: ['#B3142E', '#146B45'] },
              icon: {
                type: 'image',
                source: 'url',
                data: 'data:image/png;base64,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'
              },
              suggested_reactions: ['🐐', '⚽', '🏆', '🔥']
            }
          });
          // Additional text-only Portugal caption; no icon or external asset.
          items.push({
            overlay_id: 'caption:selfhost_siu_portugal_text',
            source: 'remote',
            caption: {
              type: 'static_content',
              text: 'SIUUUUUU!',
              max_lines: 1,
              text_color: '#FFFFFF',
              background: { colors: ['#B3142E', '#146B45'] },
              suggested_reactions: ['🐐', '⚽', '🏆', '🔥']
            }
          });
          // Separate HTTPS icon variant for cross-device compatibility testing.
          // The image is a public static asset; no user data is appended to its URL.
          items.push({
            overlay_id: 'caption:selfhost_siu_portugal_https',
            source: 'remote',
            caption: {
              type: 'static_content',
              text: 'SIUUUUUU!',
              max_lines: 1,
              text_color: '#FFFFFF',
              background: { colors: ['#B3142E', '#146B45'] },
              icon: {
                type: 'image',
                source: 'url',
                data: 'https://raw.githubusercontent.com/cqhvn2207/active/main/Locket_Caption_Sync/cr7-siu.png'
              },
              suggested_reactions: ['🐐', '⚽', '🏆', '🔥']
            }
          });
          items.push({
          overlay_id: 'caption:selfhost_portugal_jsdelivr_test',
          source: 'remote',
          caption: {
            type: 'static_content',
            text: 'SIUUUUUU! TEST',
            max_lines: 1,
            text_color: '#FFFFFF',
            background: {
              colors: ['#146B45', '#B3142E']
            },
            icon: {
              type: 'image',
              source: 'url',
              data: 'https://cdn.jsdelivr.net/gh/cqhvn2207/active@main/Locket_Caption_Sync/cr7-siu.png'
            },
            suggested_reactions: ['🐐', '⚽', '🇵🇹', '🔥']
          }
        });
          
          // Independent rendering tests; each uses its own ID and no user data.
          function siuVariant(id, colors, icon, extra) {
            var caption = {
              type: 'static_content', text: 'SIUUUUUU!', max_lines: 1,
              text_color: '#FFFFFF', background: {colors: colors},
              suggested_reactions: ['🐐', '⚽', '🏆', '🔥']
            };
            if (icon) caption.icon = icon;
            if (extra) Object.keys(extra).forEach(function (k) { caption[k] = extra[k]; });
            items.push({overlay_id: 'caption:selfhost_siu_' + id, source: 'remote', caption: caption});
          }
          // Controlled test: same gradient and text as CR7 HTTPS, different image host.
          siuVariant('locket_image_test', ['#B3142E', '#146B45'], {
            type: 'image', source: 'url',
            data: 'https://storage.googleapis.com/locket-public/journal_calendar_assets/holiday_indicators/halloween_indicator%403x.png'
          });
          // Creative variants; no external assets.
          siuVariant('goat', ['#141414', '#80601A'], {type: 'emoji', data: '🐐'});
          siuVariant('champion', ['#F6C344', '#A85D08'], {type: 'emoji', data: '🏆'}, {text_color: '#201500'});
          siuVariant('football_symbol', ['#124E32', '#219653'], {type: 'sf_symbol', data: 'soccerball', color: '#FFFFFF'});
          siuVariant('fire', ['#A10D22', '#FF702A'], {type: 'emoji', data: '🔥'});
          siuVariant('snow', ['#183A70', '#407AB5'], {type: 'sf_symbol', data: 'snowflake', color: '#FFFFFF'}, {effect: 'snow'});
          siuVariant('portugal_flag', ['#146B45', '#B3142E'], {type: 'emoji', data: '🇵🇹'});
          items.push({
            overlay_id: 'caption:selfhost_ban_tin_thoi_su',
            source: 'remote',
            caption: {
              type: 'static_content',
              text: 'bản tin thời sự',
              max_lines: 1,
              text_color: '#FFFFFF',
              background: { colors: ['#B91C1C', '#B91C1C'] },
              icon: { type: 'emoji', data: '📰' }
            }
          });
          overlays = overlays.filter(function (g) { return !g || g.section !== 'Self-host captions'; });
          overlays.push({section:'Self-host captions',items:items});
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
