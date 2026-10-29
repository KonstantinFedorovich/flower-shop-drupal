;(function ($) {
    function initCatalogTabs() {
        var $tabs = $('.view-razdely-kataloga-tabs a'); // Берем все ссылки в табах
        var $radioFilter = $('#views-exposed-form-tovary-page-1 input[type="radio"], input[name="field_kategoriya"]');

        if ($radioFilter.length > 0) {
            var checkedVal = $radioFilter.filter(':checked').val();
            if (checkedVal) {
                $tabs.removeClass('active');
                $tabs.filter(function() {
                    var hrefVal = $(this).attr('href');
                    return hrefVal && hrefVal.replace(/\D/g, '') === checkedVal;
                }).addClass('active');
            }
        }
    }

    $(document).ready(function () {
        
        // --- НОВАЯ ЛОГИКА КЛИКА ПО ФИЛЬТРАМ ---
        // Делегируем событие. Оно будет работать всегда, даже после AJAX-обновления Drupal
		$(document).on('click', '.view-razdely-kataloga-tabs a', function(e) {
            e.preventDefault(); 

            var hrefVal = $(this).attr('href');
            if (!hrefVal) return;

            var catId = hrefVal.replace(/\D/g, '');
            var $targetRadio = $('#edit-field-kategoriya-' + catId);
            var $form = $('#views-exposed-form-tovary-page-1');

            if ($targetRadio.length && $form.length) {
                // Визуально переключаем активный таб
                $('.view-razdely-kataloga-tabs a').removeClass('active');
                $(this).addClass('active');

                // 1. Блокируем перелет на /catalog/all
                $form.attr('action', window.location.pathname);

                // 2. Включаем радиокнопку
                $targetRadio.prop('checked', true);

                // 3. Стреляем "нативным" событием (иногда Друпал понимает только его)
                $targetRadio[0].dispatchEvent(new Event('change', { bubbles: true }));

                // 4. Жестко жмем кнопку "Применить", чтобы 100% запустить процесс
                var $submitBtn = $form.find('input[type="submit"], button[type="submit"], .form-submit');
                if ($submitBtn.length) {
                    setTimeout(function() {
                        $submitBtn.trigger('mousedown').trigger('click');
                    }, 50);
                } else {
                    // Если кнопки нет (например, скрыта в админке), шлем форму напрямую
                    $form.trigger('submit');
                }
                
            } else {
                console.error(' Ошибка: Радиокнопка с ID "edit-field-kategoriya-' + catId + '" или форма не найдены.');
            }
        });
		// конец логики

        $(window).scroll(function () {
            if ($(this).scrollTop() > 100) {
                $('#scrollToTop').fadeIn()
            } else {
                $('#scrollToTop').fadeOut()
            }
        })

        $('#scrollToTop').click(function () {
            $('html, body').animate({ scrollTop: 0 }, 'slow')
        })

        var slide_product_full = $(
                'article.product-view-full .product-teaser-image'
            ),
            slider = $(
                'div#slider-block div#block-vesta-theme-views-block-slayder-block-1 .view.view-slayder.view-id-slayder .view-content'
            )
            
        if (slide_product_full.find('.current-slide .element').length >= 2) {
            slide_product_full.find('.current-slide').not('.slick-initialized').slick({
                slidesToShow: 1,
                slidesToScroll: 1,
                arrows: true,
                swipe: false,
                fade: true,
                asNavFor: '.nav-slide',
            })
            slide_product_full.find('.nav-slide').not('.slick-initialized').slick({
                slidesToShow: 4,
                slidesToScroll: 1,
                asNavFor: '.current-slide',
                dots: true,
                infinite: true,
                arrows: false,
                focusOnSelect: true,
            })
        }
        
        // Главный слайдер
        if (slider.find('.views-row').length >= 2) {
            slider.not('.slick-initialized').slick({
                slidesToShow: 1,
                slidesToScroll: 1,
                arrows: true, 
                dots: true,
                infinite: true,
                fade: true,
            })
        }

        $('#offcanvasNav .nav > .nav-item.dropdown > .nav-link').on('click', function (e) {
            e.preventDefault();                
            e.stopImmediatePropagation(); 
            
            $(this)
                .parent()
                .find('.dropdown-menu')
                .stop(true, true)
                .slideToggle('fast');
        });
        
        $('#offcanvasNav .nav-link:not(.dropdown-toggle), #offcanvasNav .dropdown-item').on('click', function () {
            $('#offcanvasNav .btn-close').trigger('click');
        });
        
        const ocEl = document.getElementById('offcanvasNav');
        let triggerEl = null;
        if (ocEl) {
            ocEl.addEventListener('show.bs.offcanvas', (e) => { triggerEl = e.relatedTarget; });
            ocEl.addEventListener('hidden.bs.offcanvas', () => { triggerEl?.focus({ preventScroll: true }); });
        }

        // Инициализируем табы каталога при загрузке (чтобы подсветить нужный)
        initCatalogTabs();

        $('#block-vesta-theme-views-block-tovary-block-3 .view-content').slick({
            dots: false,
            infinite: true,
            speed: 300,
            slidesToShow: 4,
            slidesToScroll: 1,
            responsive: [
                {
                breakpoint: 1024,
                settings: {
                    slidesToShow: 3,
                    slidesToScroll: 3,
                    infinite: true,
                    dots: true
                }
                },
                {
                breakpoint: 600,
                settings: {
                    slidesToShow: 2,
                    slidesToScroll: 2
                }
                },
                {
                breakpoint: 480,
                settings: {
                    slidesToShow: 1,
                    slidesToScroll: 1
                }
                }
            ]
        });
        // =========================================
        // ЛОГИКА КНОПКИ ПОИСКА
        // =========================================
        $('.js-search-btn').on('click', function(e) {
            e.preventDefault();
            // Переключаем класс active у кнопки (меняет лупу на крестик)
            $(this).toggleClass('active');
            // Переключаем класс active у контейнера поиска (показывает/скрывает)
            $('#header .region-search').toggleClass('active');
        });

        // Закрытие поиска при клике вне формы и кнопки
        $(document).on('click', function(e) {
            // Если клик был НЕ по кнопке поиска и НЕ внутри самой формы
            if (!$(e.target).closest('.js-search-btn, #header .region-search').length) {
                // Снимаем классы active (прячем всё)
                $('.js-search-btn').removeClass('active');
                $('#header .region-search').removeClass('active');
            }
        });
        // =========================================
        // =========================================
        // КЛИК ПО ФОНОВОЙ ЛУПЕ ВНУТРИ ИНПУТА
        // =========================================
        var $searchInput = $('#header .region-search input[type="search"], #header .region-search input[type="text"]');

        $searchInput.on('click', function(e) {
            var inputWidth = $(this).innerWidth();
            // e.offsetX — это позиция клика от левого края инпута
            // Если клик был в последних 40 пикселях справа (где висит наша фоновая лупа)
            if (e.offsetX >= (inputWidth - 40)) {
                e.preventDefault();
                $(this).closest('form').submit(); // Жестко отправляем форму
            }
        });

        // Небольшая магия для UX: меняем курсор на "пальчик", 
        // когда мышка наводится на эту нарисованную лупу
        $searchInput.on('mousemove', function(e) {
            var inputWidth = $(this).innerWidth();
            if (e.offsetX >= (inputWidth - 40)) {
                $(this).css('cursor', 'pointer');
            } else {
                $(this).css('cursor', 'text');
            }
        });
        // =========================================
    }); 

    $(document).ajaxComplete(function (event, jqXHR, settings) {

        var slide_product_full = $(
            'article.product-view-full .product-teaser-image'
        ),
        slider = $(
            'div#slider-block div#block-vesta-theme-views-block-slayder-block-1 .view.view-slayder.view-id-slayder .view-content'
        );

        if (slide_product_full.find('.current-slide .element').length >= 2) {
            slide_product_full.find('.current-slide').not('.slick-initialized').slick({
                slidesToShow: 1,
                slidesToScroll: 1,
                arrows: true,
                swipe: false,
                fade: true,
                asNavFor: '.nav-slide',
            })
            slide_product_full.find('.nav-slide').not('.slick-initialized').slick({
                slidesToShow: 4,
                slidesToScroll: 1,
                asNavFor: '.current-slide',
                dots: true,
                infinite: true,
                arrows: true,
                focusOnSelect: true,
            })
        }
        
        if (slider.find('.views-row').length >= 2) {
            slider.not('.slick-initialized').slick({
                slidesToShow: 1,
                slidesToScroll: 1,
                arrows: true,
                dots: true,
                infinite: true,
                fade: true,
            })
        }
        
        updateQuantityCounter();

        // Повторно проверяем табы, чтобы выделить активный, если Друпал обновил форму через AJAX
        initCatalogTabs();
        
        var $galleries = $('.photoswipe-gallery');
        if ($galleries.length) {
            $galleries.each(function (index) {
                var $gallery = $(this);
                if($gallery.hasClass('.photoswipe')){
                    $gallery.attr('data-pswp-uid', index + 1);
                    
                    $gallery.off('click', Drupal.behaviors.photoswipe.onThumbnailsClick);
                    $gallery.on('click', Drupal.behaviors.photoswipe.onThumbnailsClick);
                }
            });
        }
        
        var $galleries_products = $('article.product-view-full .product-teaser-image .photoswipe-gallery .elements .current-slide .slick-list .slick-track');
        if ($galleries_products.length) {
            $('article.product-view-full .product-teaser-image .photoswipe-gallery').data('once', 'photoswipe');
            $('article.product-view-full .product-teaser-image .photoswipe-gallery').attr('data-once', 'photoswipe');
            $galleries_products.each(function (index) {
                var $gallery = $(this).find('.photoswipe');
                $gallery.attr('data-pswp-uid', index + 1);
                
                $gallery.off('click', Drupal.behaviors.photoswipe.onThumbnailsClick);
                $gallery.on('click', Drupal.behaviors.photoswipe.onThumbnailsClick);
            });
        }
        
        var $galleries_products2 = $('article.product-view-full .product-teaser-image .photoswipe-gallery .elements .current-slide');
        if ($galleries_products2.length) {
            $('article.product-view-full .product-teaser-image .photoswipe-gallery').data('once', 'photoswipe');
            $('article.product-view-full .product-teaser-image .photoswipe-gallery').attr('data-once', 'photoswipe');

            $galleries_products2.each(function (index) {
                var $gallery = $(this).find('.photoswipe');
                $gallery.attr('data-pswp-uid', index + 1);
                
                $gallery.off('click', Drupal.behaviors.photoswipe.onThumbnailsClick);
                $gallery.on('click', Drupal.behaviors.photoswipe.onThumbnailsClick);
            });
        }
        
        if (typeof PhotoSwipeLightbox !== 'undefined' && typeof PhotoSwipe !== 'undefined') {
            const lightbox = new PhotoSwipeLightbox({
                gallerySelector: '.photoswipe-gallery',
                childSelector: 'a.photoswipe',
                pswpModule: PhotoSwipe,
            });
            lightbox.init();
        }
    });
    
    // функция счетчика корзины
    function updateQuantityCounter() {
        const productsQuantity = document.querySelectorAll(
            '.commerce-order-item-add-to-cart-form .field--name-quantity'
        )

        productsQuantity.forEach(wrapper => {
            if (
                !wrapper.querySelector('.btn-plus') &&
                !wrapper.querySelector('.btn-minus')
            ) {
                const btnPlus = document.createElement('span')
                btnPlus.textContent = '+'
                btnPlus.classList.add('btn-plus')
                wrapper.append(btnPlus)

                const btnMinus = document.createElement('span')
                btnMinus.textContent = '-'
                btnMinus.classList.add('btn-minus')
                wrapper.prepend(btnMinus)

                const input = wrapper.querySelector('.form-number')
                if (input) {
                    input.setAttribute('type', 'textfield')
                }
            }
        })
        $(document)
            .off('click', '.btn-plus, .btn-minus')
            .on('click', '.btn-plus, .btn-minus', function (event) {
                event.preventDefault()
                const wrapper = this.closest('.field--name-quantity')
                const input = wrapper.querySelector('input')

                if (this.classList.contains('btn-plus')) {
                    input.value++
                } else if (this.classList.contains('btn-minus') && input.value > 1) {
                    input.value--
                }
                $(input).trigger('change')
            })
    }
})(jQuery);