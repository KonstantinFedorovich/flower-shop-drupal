// Подключаем tag.js сразу (универсально для обоих режимов)
(function (m, e, t, r, i, k, a) {
    m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
    m[i].l = 1 * new Date();
    k = e.createElement(t), a = e.getElementsByTagName(t)[0];
    k.async = 1;
    k.src = r;
    a.parentNode.insertBefore(k, a);
})(window, document, 'script', '//mc.yandex.ru/metrika/tag.js', 'ym');

(function ($, Drupal) {
    // Флаг, чтобы не инициализировать Метрику несколько раз
    var vpaCounterInitialized = false;

    Drupal.behaviors.vesta_privacy_access = {
        attach: function (context) {
            if (context !== document) return;

            var s = Drupal.settings || drupalSettings;
            var conf = s.vesta_privacy_access || {};
            var enabled = !!conf.ya_metrika_enable;
            var id = conf.id_ya_metrika;
            var mode = conf.mode || 'short';

            if (!enabled) return;
            if (!id) {
                console.warn('Счётчик Яндекс Метрики не задан.');
                return;
            }

            // Утилиты
            function addClass(o, c) {
                if (o && !o.classList.contains(c)) o.classList.add(c);
            }

            function removeClass(o, c) {
                if (o) o.classList.remove(c);
            }

            function show(el) {
                if (!el) return;
                // 1) вернуть элемент в поток (убрать display:none)
                removeClass(el, 'vpa-hidden');
                // 2) принудительный reflow, чтобы браузер «увидел» стартовые стили
                void el.getBoundingClientRect();
                // 3) целевое состояние — запустится переход translateY/opacity
                addClass(el, 'vpa-visible');
            }

            function hide(el) {
                if (!el) return;
                // Уберём видимость (поедет вниз обратно)
                removeClass(el, 'vpa-visible');

                // После окончания transition снова выключим из потока
                var onEnd = function (e) {
                    if (e.propertyName === 'transform' || e.propertyName === 'opacity') {
                        addClass(el, 'vpa-hidden');
                        el.removeEventListener('transitionend', onEnd);
                    }
                };
                el.addEventListener('transitionend', onEnd, { once: true });

                // На всякий случай таймаут-страховка (если transitionend не сработает)
                setTimeout(function () {
                    if (!el.classList.contains('vpa-visible')) addClass(el, 'vpa-hidden');
                }, 1000);
            }

            function initCounter() {
                if (vpaCounterInitialized) return;
                if (!window.ym || !id) return;
                ym(parseInt(id, 10), 'init', {
                    clickmap: true,
                    trackLinks: true,
                    accurateTrackBounce: true,
                    webvisor: true,
                    trackHash: true,
                    ecommerce: "dataLayer"
                });
                vpaCounterInitialized = true;
            }

            // Свайп вниз по "ручке" для закрытия (мобилки)
            function enableSwipeToClose(wrapper, onAccept) {
                if (!wrapper) return;

                // Только на мобильных
                var isMobile = window.matchMedia && window.matchMedia('(max-width: 767px)').matches;
                if (!isMobile) return;

                var zone = wrapper.querySelector('.vpa-close-zone');
                if (!zone) return;

                var startY = 0, startTime = 0;
                var minSwipe = 50;   // px
                var maxTime  = 300;  // ms

                // Touch
                zone.addEventListener('touchstart', function (e) {
                    startY = e.touches[0].clientY;
                    startTime = Date.now();
                }, { passive: true });

                zone.addEventListener('touchend', function (e) {
                    var endY = e.changedTouches[0].clientY;
                    var dt = Date.now() - startTime;
                    var dy = endY - startY;
                    if (dy > minSwipe && dt < maxTime) {
                        onAccept && onAccept();
                    }
                }, { passive: true });

                // Mouse (для тестов на десктопе)
                var mDown = false, mStartY = 0, mStartTime = 0;
                zone.addEventListener('mousedown', function (e) {
                    mDown = true; mStartY = e.clientY; mStartTime = Date.now();
                });
                zone.addEventListener('mouseup', function (e) {
                    if (!mDown) return;
                    var dy = e.clientY - mStartY;
                    var dt = Date.now() - mStartTime;
                    if (dy > minSwipe && dt < maxTime) {
                        onAccept && onAccept();
                    }
                    mDown = false;
                });
                zone.addEventListener('mouseleave', function () { mDown = false; });
            }

            // Разные сценарии
            if (mode === 'short') {
                var wrapper = document.getElementById('vpa-short-wrapper');
                if (!wrapper) return;

                // Метрика включается ВСЕГДА сразу
                initCounter();

                // Показать уведомление, если пользователь ещё не нажимал «Хорошо»
                if (!Cookies.get('vpa_short_ok')) {
                    show(wrapper);
                }

                // Кнопка «Хорошо»
                var ok = document.getElementById('vpa-btn-ok');
                if (ok) {
                    ok.addEventListener('click', function () {
                        Cookies.set('vpa_short_ok', '1', { expires: 365 });
                        hide(wrapper);
                    });
                }

                // Свайп вниз = принять и скрыть (метрика уже включена)
                enableSwipeToClose(wrapper, function () {
                    Cookies.set('vpa_short_ok', '1', { expires: 365 });
                    hide(wrapper);
                });
            }
            else { // FULL
                var wrapperF = document.getElementById('vpa-full-wrapper');
                if (!wrapperF) return;

                // Если ранее согласился — уже инициализируем без показа окна
                if (Cookies.get('vpa_full_agree')) {
                    initCounter();
                } else if (!Cookies.get('vpa_full_reject')) {
                    show(wrapperF);
                }

                // Кнопки
                var yes = document.getElementById('vpa-btn-yes');
                var no = document.getElementById('vpa-btn-no');

                if (yes) {
                    yes.addEventListener('click', function () {
                        Cookies.set('vpa_full_agree', '1', { expires: 365 });
                        initCounter();
                        hide(wrapperF);
                    });
                }

                if (no) {
                    no.addEventListener('click', function () {
                        Cookies.set('vpa_full_reject', '1', { expires: 365 });
                        hide(wrapperF);
                    });
                }

                // Свайп вниз = согласие (как «Разрешаю»)
                enableSwipeToClose(wrapperF, function () {
                    Cookies.set('vpa_full_agree', '1', { expires: 365 });
                    initCounter();
                    hide(wrapperF);
                });

            }
        }
    };
})(jQuery, Drupal);
