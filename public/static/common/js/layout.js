/**
 * 布局轮播运行时（设计页和前台共用）
 * 跟 layout.css 一样，只在 is_load_layout 打开时引入
 */
(function () {
    if (typeof jQuery === 'undefined') {
        return;
    }
    jQuery(function ($) {
// 读取轮播上的 CSS 变量，转成整数。没有或不是数字时返回 0
function LayoutCarouselCssNum ($el, name) {
    var raw = LayoutCarouselCssRaw($el, name);
    var n = parseInt(raw, 10);
    return isNaN(n) ? 0 : n;
}
// 读取轮播上的 CSS 变量原文字，速度、间隔、自动播放都从这里拿
function LayoutCarouselCssRaw ($el, name) {
    if (!$el || !$el.length || !window.getComputedStyle) {
        return '';
    }
    return $.trim(window.getComputedStyle($el[0]).getPropertyValue(name) || '');
}
// 是不是布局模块里的轮播。页面上别的轮播不套这套进度和续播
function LayoutCarouselOwned ($el) {
    if (!$el || !$el.length) {
        return false;
    }
    var cls = $el.attr('class') || '';
    if (/(layout-nav-|slides-rolling-not-dot|layout-motion-)/.test(cls)) {
        return true;
    }
    return $el.closest('.layout-content, .module-slider-container, .layout-container').length > 0;
}
// 播完最后一张后继续下一轮。手动暂停、或关了自动播放的，保持停住
function LayoutCarouselKeepPlay (slider) {
    if (!slider || !slider.vars || slider.manualPause || slider.stopped) {
        return;
    }
    var $el = slider.jquery ? slider : $(slider);
    if (!LayoutCarouselOwned($el)) {
        return;
    }
    if (LayoutCarouselCssRaw($el, '--roll-auto') === '0') {
        return;
    }
    if (LayoutCarouselCssRaw($el, '--roll-auto') !== '1' && !slider.vars.slideshow) {
        return;
    }
    slider.vars.animationLoop = true;
    slider.vars.slideshow = true;
    var speed = parseInt(slider.vars.animationSpeed, 10) || 600;
    if (slider.animating && slider._layoutMovedAt && Date.now() - slider._layoutMovedAt > speed + 400) {
        slider.animating = false;
    }
    LayoutCarouselRestartPlay(slider);
}
// 先清掉旧定时器再重新 play。组件在已经播放时再调用 play()，会把定时器清掉但不新建
function LayoutCarouselRestartPlay (slider) {
    if (!slider || typeof slider.play !== 'function') {
        return;
    }
    slider.vars.slideshow = true;
    if (slider.animatedSlides) {
        clearInterval(slider.animatedSlides);
        slider.animatedSlides = null;
    }
    slider.playing = false;
    slider.manualPause = false;
    slider.play();
}
// 把样式里的切换速度、停留间隔、自动播放写进轮播参数。初始化前改 options，初始化后改正在播的实例
function LayoutCarouselApplyMotion ($el, slider, options) {
    if (!$el || !$el.length) {
        return options;
    }
    var speed = LayoutCarouselCssNum($el, '--roll-speed');
    var wait = LayoutCarouselCssNum($el, '--roll-wait');
    var autoRaw = LayoutCarouselCssRaw($el, '--roll-auto');
    var owned = LayoutCarouselOwned($el);
    if (options && typeof options === 'object') {
        if (speed >= 200) {
            options.animationSpeed = speed;
        }
        if (wait >= 200) {
            options.slideshowSpeed = wait;
        }
        if (autoRaw === '0') {
            options.slideshow = false;
        } else if (autoRaw === '1') {
            options.slideshow = true;
        }
        if (owned) {
            options.animationLoop = true;
            if (parseInt(options.itemWidth, 10) > 0 && !(parseInt(options.move, 10) > 0)) {
                options.move = 1;
            }
        }
    }
    if (slider && slider.vars) {
        if (speed >= 200) {
            slider.vars.animationSpeed = speed;
        }
        if (wait >= 200) {
            slider.vars.slideshowSpeed = wait;
        }
        if (owned) {
            slider.vars.animationLoop = true;
        }
        if (autoRaw === '0' && typeof slider.pause === 'function') {
            slider.pause();
        } else if (autoRaw === '1' || (owned && slider.vars.slideshow)) {
            LayoutCarouselRestartPlay(slider);
        }
    }
    return options;
}
// 给已经初始化的布局轮播补上数字指示、进度条，并接上续播。同一个轮播只绑一次
window.LayoutCarouselFractionBind = function (target) {
    var $list = target ? $(target) : $('.am-slider');
    $list.each(function () {
        var $el = $(this);
        var slider = $el.data('flexslider');
        if (!slider || $el.data('layout-fraction')) {
            return;
        }
        LayoutCarouselApplyMotion($el, slider, null);
        if (!LayoutCarouselOwned($el)) {
            $el.data('layout-fraction', 1);
            return;
        }
        // 包一层 play：先把旧定时器丢掉再交给原来的 play，避免切页面后定时器丢了却不再建
        if (slider.play && !slider.play._layoutSafe) {
            var layout_play = slider.play;
            slider.play = function () {
                if (slider.animatedSlides) {
                    clearInterval(slider.animatedSlides);
                    slider.animatedSlides = null;
                }
                slider.playing = false;
                return layout_play.call(slider);
            };
            slider.play._layoutSafe = true;
        }
        // 切走浏览器标签再回来时，组件会认为窗口没焦点而不往下翻。页面可见且本该自动播时，补一次切换
        if (slider.animateSlides && !slider.animateSlides._layoutLoop) {
            var layout_tick = slider.animateSlides;
            slider.animateSlides = function () {
                var speed = parseInt(slider.vars.animationSpeed, 10) || 600;
                if (slider.animating && slider._layoutMovedAt && Date.now() - slider._layoutMovedAt > speed + 400) {
                    slider.animating = false;
                }
                var was_animating = slider.animating;
                layout_tick.call(slider);
                if (was_animating || slider.animating || slider.manualPause || slider.stopped || !slider.vars.slideshow || !slider.playing) {
                    return;
                }
                if (document.visibilityState && document.visibilityState !== 'visible') {
                    return;
                }
                var pages = slider.count || (slider.slides && slider.slides.length) || 0;
                if (pages < 2 || typeof slider.flexAnimate !== 'function' || typeof slider.getTarget !== 'function') {
                    return;
                }
                slider.flexAnimate(slider.getTarget('next'));
            };
            slider.animateSlides._layoutLoop = true;
        }
        // 覆盖、立方体、卡片需要旧图留在后面。切换开始时给离开的那张做标记，动画结束后拿掉
        if (slider.flexAnimate && !slider.flexAnimate._layoutLoop) {
            var layout_animate = slider.flexAnimate;
            slider.flexAnimate = function (target) {
                slider._layoutMovedAt = Date.now();
                var layered = slider.hasClass('layout-motion-cover') || slider.hasClass('layout-motion-cube') || slider.hasClass('layout-motion-card');
                if (layered && slider.slides) {
                    var from = slider.currentSlide;
                    slider.slides.removeClass('layout-motion-leave');
                    if (from !== target && from >= 0) {
                        slider.slides.eq(from).addClass('layout-motion-leave');
                    }
                    clearTimeout(slider._layoutLeaveTimer);
                    slider._layoutLeaveTimer = setTimeout(function () {
                        if (slider.slides) {
                            slider.slides.removeClass('layout-motion-leave');
                        }
                    }, (parseInt(slider.vars.animationSpeed, 10) || 600) + 60);
                }
                return layout_animate.apply(slider, arguments);
            };
            slider.flexAnimate._layoutLoop = true;
        }
        var total = slider.pagingCount || slider.count || $el.find('.am-slides > li').length || 0;
        var $frac = null;
        var $bar = null;
        if ($el.hasClass('layout-nav-number')) {
            $frac = $('<div class="layout-nav-fraction"><span class="cur"></span><span class="all"></span></div>');
            $el.append($frac);
            $frac.on('click', function (e) {
                e.preventDefault();
                var pages = slider.pagingCount || slider.count || 1;
                var next = ((parseInt(slider.currentSlide, 10) || 0) + 1) % pages;
                slider.direction = 'next';
                slider.flexAnimate(next, slider.vars.pauseOnAction);
            });
        }
        if ($el.hasClass('layout-nav-progress')) {
            $bar = $('<div class="layout-nav-progressbar"></div>');
            $el.append($bar);
            $bar.on('click', function (e) {
                e.preventDefault();
                var pages = slider.pagingCount || slider.count || 1;
                var $seg = $(e.target).closest('.seg');
                var idx = $seg.length ? (parseInt($seg.attr('data-i'), 10) || 0) : 0;
                if (idx < 0) {
                    idx = 0;
                }
                if (idx >= pages) {
                    idx = pages - 1;
                }
                slider.direction = (idx >= (parseInt(slider.currentSlide, 10) || 0)) ? 'next' : 'prev';
                slider.flexAnimate(idx, slider.vars.pauseOnAction);
            });
        }
        $el.data('layout-fraction', 1);
        // 进度条按张数分成几段：已经播过的铺满，当前这一段在停留时间内走完
        slider._layoutProgressRun = function () {
            if (!$bar) {
                return;
            }
            var vertical = $el.is('.layout-nav-pos-tl,.layout-nav-pos-ml,.layout-nav-pos-bl,.layout-nav-pos-tr,.layout-nav-pos-mr,.layout-nav-pos-br');
            var wait = parseInt(slider.vars.slideshowSpeed, 10) || 3000;
            var pages = slider.pagingCount || slider.count || total || 0;
            if (pages < 1) {
                pages = 1;
            }
            var cur = parseInt(slider.currentSlide, 10) || 0;
            if (cur < 0) {
                cur = 0;
            }
            if (cur >= pages) {
                cur = pages - 1;
            }
            if ($bar.children('.seg').length !== pages) {
                var html = '';
                var si;
                for (si = 0; si < pages; si++) {
                    html += '<span class="seg" data-i="' + si + '"><i></i></span>';
                }
                $bar.html(html);
            }
            var empty = vertical ? 'scaleY(0)' : 'scaleX(0)';
            var full = vertical ? 'scaleY(1)' : 'scaleX(1)';
            var playing = !!(slider.playing && slider.vars.slideshow && !slider.manualPause && pages > 1);
            $bar.children('.seg').each(function (i) {
                var $seg = $(this);
                var $fill = $seg.children('i');
                $fill.css('transition', 'none');
                if (i < cur) {
                    $fill.css('transform', full);
                } else if (i > cur || !playing) {
                    $fill.css('transform', empty);
                } else {
                    $fill.css('transform', empty);
                    var node = $fill.get(0);
                    if (node) {
                        void node.offsetWidth;
                    }
                    window.requestAnimationFrame(function () {
                        if (!slider.playing || slider.manualPause || !slider.vars.slideshow) {
                            return;
                        }
                        if ((parseInt(slider.currentSlide, 10) || 0) !== i) {
                            return;
                        }
                        $fill.css('transition', 'transform ' + wait + 'ms linear');
                        $fill.css('transform', full);
                    });
                }
            });
        };
        // 刷新数字指示，例如 2/5
        var paint = function () {
            var cur = (parseInt(slider.currentSlide, 10) || 0) + 1;
            if (cur > total) {
                cur = total;
            }
            if ($frac) {
                $frac.find('.cur').text(cur);
                $frac.find('.all').text('/' + total);
            }
        };
        paint();
        var prev = slider.vars.after;
        slider.vars.after = function (s) {
            if (typeof prev === 'function') {
                prev(s);
            }
            paint();
            LayoutCarouselKeepPlay(s);
            if (typeof s._layoutProgressRun === 'function') {
                s._layoutProgressRun();
            }
        };
        paint();
        LayoutCarouselKeepPlay(slider);
        slider._layoutProgressRun();
    });
};
// 轮播初始化时先套上速度和自动播放，初始化完再绑指示器和进度条
if ($.fn.flexslider && !$.fn.flexslider._layoutFraction) {
    var layout_flexslider_raw = $.fn.flexslider;
    var layout_flexslider_wrap = function (options) {
        if (options && typeof options === 'object') {
            LayoutCarouselApplyMotion(this, null, options);
        }
        var ret = layout_flexslider_raw.apply(this, arguments);
        window.LayoutCarouselFractionBind(this);
        return ret;
    };
    layout_flexslider_wrap._layoutFraction = true;
    $.fn.flexslider = layout_flexslider_wrap;
}
window.LayoutCarouselFractionBind();

// 模块动画 class，和 LayoutModule::AnimClass 同一套取值
window.LayoutAnimClassFromData = function (data) {
    data = data || {};
    var pick = function (value, allow) {
        value = $.trim(value || '');
        return allow.indexOf(value) >= 0 ? value : '';
    };
    var enter_allow = ['fade', 'up', 'down', 'left', 'right', 'zoomin', 'zoomout', 'flip', 'bounce', 'unfold'];
    var hover_allow = ['zoom', 'zoomout', 'float', 'press', 'shake', 'rotate', 'flip', 'tilt', 'shine', 'border', 'underline', 'color'];
    var loop = pick(data.anim_loop, ['breath', 'float', 'swing', 'shine']);
    var parts = ['module', 'tab', 'item', 'image', 'title', 'desc', 'vice', 'button'];
    var speeds = ['fast', 'mid', 'slow'];
    var hover_part_allow = {
        module: ['zoom', 'zoomout', 'float', 'press', 'shake', 'rotate', 'flip', 'tilt', 'shine'],
        item: ['zoom', 'zoomout', 'float', 'press', 'shake', 'rotate', 'flip', 'tilt', 'shine', 'border'],
        image: ['zoom', 'zoomout', 'float', 'press', 'shake', 'rotate', 'flip', 'tilt', 'shine'],
        title: ['zoom', 'zoomout', 'float', 'press', 'shake', 'rotate', 'flip', 'tilt', 'underline', 'color'],
        desc: ['zoom', 'zoomout', 'float', 'press', 'shake', 'rotate', 'flip', 'tilt', 'underline', 'color'],
        vice: ['zoom', 'zoomout', 'float', 'press', 'shake', 'rotate', 'flip', 'tilt', 'underline', 'color'],
        button: ['zoom', 'zoomout', 'float', 'press', 'shake', 'rotate', 'flip', 'tilt', 'shine', 'border', 'color'],
        tab: ['zoom', 'zoomout', 'float', 'press', 'shake', 'rotate', 'flip', 'tilt', 'shine', 'underline', 'color', 'border']
    };
    var has_part = parts.some(function (part) {
        return Object.prototype.hasOwnProperty.call(data, 'anim_enter_' + part) || Object.prototype.hasOwnProperty.call(data, 'anim_hover_' + part);
    });
    var moves = [];
    if (has_part) {
        parts.forEach(function (part) {
            moves.push({
                part: part,
                enter: pick(data['anim_enter_' + part], enter_allow),
                hover: pick(data['anim_hover_' + part], hover_part_allow[part] || []),
                enter_speed: pick(data['anim_enter_speed_' + part], speeds),
                hover_speed: pick(data['anim_hover_speed_' + part], speeds)
            });
        });
    } else {
        var legacy_scope = pick(data.anim_scope, ['module', 'item']);
        var legacy_speed = pick(data.anim_speed, speeds);
        var enter = pick(data.anim_enter, enter_allow);
        var hover = pick(data.anim_hover, hover_allow);
        var enter_scope = pick(data.anim_enter_scope, parts) || legacy_scope || 'module';
        var hover_scope = pick(data.anim_hover_scope, parts);
        var enter_speed = pick(data.anim_enter_speed, speeds) || legacy_speed || 'mid';
        var hover_speed = pick(data.anim_hover_speed, speeds) || legacy_speed || 'mid';
        if (!hover_scope) {
            if (hover === 'underline' || hover === 'color') {
                hover_scope = 'title';
            } else if (hover === 'zoom' || hover === 'zoomout' || hover === 'shine') {
                hover_scope = 'image';
            } else if (hover === 'border') {
                hover_scope = 'item';
            } else {
                hover_scope = legacy_scope === 'item' ? 'item' : 'title';
            }
        }
        if (enter) {
            moves.push({ part: enter_scope, enter: enter, hover: '', enter_speed: enter_speed, hover_speed: 'mid' });
        }
        if (hover && hover_part_allow[hover_scope] && hover_part_allow[hover_scope].indexOf(hover) >= 0) {
            moves.push({ part: hover_scope, enter: '', hover: hover, enter_speed: 'mid', hover_speed: hover_speed });
        }
    }
    var cls = [];
    var any_enter = false;
    var any_unfold = false;
    var banner_item_off = (data.view_list_show_style || '') === 'routine' && $.trim(data.carousel_motion || '') !== '';
    moves.forEach(function (move) {
        if (banner_item_off && move.part === 'item') {
            return;
        }
        if (move.enter) {
            any_enter = true;
            if (move.enter === 'unfold') {
                any_unfold = true;
            }
            cls.push('layout-anim-e-' + move.part + '-' + move.enter, 'layout-anim-es-' + move.part + '-' + (move.enter_speed || 'mid'));
        }
        if (move.hover) {
            cls.push('layout-anim-h-' + move.part + '-' + move.hover, 'layout-anim-hs-' + move.part + '-' + (move.hover_speed || 'mid'));
        }
    });
    if (any_enter) {
        cls.push('layout-anim-enter');
        if (any_unfold) {
            cls.push((data.view_list_show_style || '') === 'leftright' ? 'layout-anim-unfold-x' : 'layout-anim-unfold-y');
        }
    }
    if (loop) {
        cls.push('layout-anim-loop-' + loop);
    }
    if (cls.indexOf('layout-anim-h-item-border') >= 0 && LayoutAnimItemHasBorder(data)) {
        cls.push('layout-anim-own-border');
    }
    if (cls.indexOf('layout-anim-h-tab-border') >= 0 && LayoutAnimTabHasBorder(data)) {
        cls.push('layout-anim-tab-own-border');
    }
    return cls.join(' ');
};
function LayoutAnimItemHasBorder (data) {
    var style = (data.frontend_config && data.frontend_config.item_style) || '';
    if (!style || String(style).indexOf('border-width') < 0 || /border-style\s*:\s*none/i.test(style)) {
        return false;
    }
    var found = String(style).match(/border-width\s*:\s*([^;]+)/i);
    return !!(found && /[1-9]/.test(found[1]));
}
function LayoutAnimTabHasBorder (data) {
    var pairs = [
        ['goods_tabs_style', 'goods_tabs_border_width'],
        ['article_tabs_style', 'article_tabs_border_width']
    ];
    for (var i = 0; i < pairs.length; i++) {
        var style = data[pairs[i][0]];
        if (style === undefined || style === null || style === '') {
            continue;
        }
        if (style !== 'card') {
            return false;
        }
        var width = data[pairs[i][1]];
        if (width === undefined || width === null || String(width) === '') {
            return true;
        }
        return parseInt(width, 10) > 0;
    }
    return false;
}
function LayoutAnimPartNodes (el, scope) {
    var $el = $(el);
    var $nodes = $();
    if (scope === 'title') {
        $nodes = $el.find('.module-title, .module-article-title, .title-main, .module-item > a > p, .module-item .am-fl > a > p, .layout-coupon-name, .layout-coupon-type, .layout-coupon-claim-title').not('.layout-coupon.is-theme-4 .layout-coupon-name');
    } else if (scope === 'desc') {
        $nodes = $el.find('.module-item > p, .module-item .am-fl > p, .layout-coupon-desc, .layout-coupon-claim-desc, .layout-coupon.is-theme-4 .layout-coupon-name');
    } else if (scope === 'vice') {
        $nodes = $el.find('.title-vice, .layout-coupon-price');
    } else if (scope === 'image') {
        $nodes = $el.find('a').filter(function () {
            return $(this).children('img').length > 0 && $(this).closest('.clone').length === 0;
        });
        if (!$nodes.length) {
            $nodes = $el.find('.module-images-content');
        }
    } else if (scope === 'button') {
        $nodes = $el.find('.module-search-btn, .layout-coupon-btn, .layout-coupon-claim-btn');
    } else if (scope === 'tab') {
        $nodes = $el.find('.module-goods-tabs-nav > a');
    } else {
        $nodes = $el.find('.module-item, .layout-coupon-item').filter(function () {
            return $(this).closest('.clone').length === 0;
        });
        if (!$nodes.length) {
            $nodes = $el.find('.item-module-magic-cube, .module-hot-zone-item');
        }
        if (!$nodes.length) {
            $nodes = $el.find('.am-slides > li').not('.clone');
        }
    }
    return $nodes;
}
function LayoutAnimHasEnter (cls, part) {
    return cls.indexOf('layout-anim-e-' + part + '-') >= 0;
}
function LayoutAnimDuration (node) {
    var raw = window.getComputedStyle(node).animationDuration || '';
    var first = String(raw).split(',')[0];
    var ms = first.indexOf('ms') >= 0 ? parseFloat(first) : parseFloat(first) * 1000;
    if (!ms || ms < 50) {
        ms = 600;
    }
    return ms;
}
function LayoutAnimFinish (node, root, gen, next) {
    var finished = false;
    function finish () {
        if (finished || root._layoutAnimGen !== gen) {
            return;
        }
        finished = true;
        node.removeEventListener('animationend', onEnd);
        node.classList.add('is-anim-done');
        if (next) {
            next();
        }
    }
    function onEnd (e) {
        if (e.target !== node) {
            return;
        }
        finish();
    }
    var ms = LayoutAnimDuration(node);
    node.addEventListener('animationend', onEnd);
    window.setTimeout(finish, ms + 60);
}
function LayoutAnimPlay (el) {
    var $el = $(el);
    el._layoutAnimGen = (el._layoutAnimGen || 0) + 1;
    var gen = el._layoutAnimGen;
    var cls = el.className || '';
    var groups = {};
    ['tab', 'item', 'image', 'title', 'desc', 'vice', 'button'].forEach(function (part) {
        if (!LayoutAnimHasEnter(cls, part)) {
            return;
        }
        var rows = [];
        LayoutAnimPartNodes(el, part).each(function () {
            rows.push(this);
            $(this).addClass('layout-anim-item-' + part).removeClass('is-anim-on is-anim-done');
        });
        if (rows.length) {
            groups[part] = rows;
        }
    });
    function startParts () {
        if (el._layoutAnimGen !== gen) {
            return;
        }
        Object.keys(groups).forEach(function (part) {
            groups[part].forEach(function (node, index) {
                window.setTimeout(function () {
                    if (el._layoutAnimGen !== gen) {
                        return;
                    }
                    $(node).addClass('is-anim-on');
                    LayoutAnimFinish(node, el, gen);
                }, index * 80);
            });
        });
        if (Object.keys(groups).length) {
            $el.addClass('is-anim-on');
        }
    }
    if (LayoutAnimHasEnter(cls, 'module')) {
        $el.removeClass('is-anim-on is-anim-done');
        if (el.offsetWidth) {
            el.offsetWidth;
        }
        $el.addClass('is-anim-on');
        LayoutAnimFinish(el, el, gen, startParts);
        return;
    }
    startParts();
}
if ('IntersectionObserver' in window) {
    window.LayoutAnimObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) {
                return;
            }
            LayoutAnimPlay(entry.target);
            window.LayoutAnimObserver.unobserve(entry.target);
        });
    }, { threshold: 0.12 });
}
window.LayoutAnimBind = function (root, replay) {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var list = [];
    if (root && root.classList && root.classList.contains('layout-anim-enter')) {
        list = [root].concat($(root).find('.layout-anim-enter').toArray());
    } else {
        list = $(root || document).find('.layout-anim-enter').toArray();
    }
    list.forEach(function (el) {
        if (reduce) {
            $(el).addClass('is-anim-on');
            return;
        }
        if (replay) {
            $(el).removeAttr('data-layout-anim-ready');
            LayoutAnimPlay(el);
            return;
        }
        if (el.getAttribute('data-layout-anim-ready') === '1') {
            return;
        }
        el.setAttribute('data-layout-anim-ready', '1');
        if (window.LayoutAnimObserver) {
            window.LayoutAnimObserver.observe(el);
        } else {
            LayoutAnimPlay(el);
        }
    });
};
window.LayoutAnimStyleFromData = function (data) {
    data = data || {};
    var css = '';
    var color_ok = function (color) {
        return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(color) || /^(rgb|rgba|hsl|hsla)\([0-9.,%\s]+\)$/.test(color);
    };
    var bg_ok = function (value) {
        if (!value || value.indexOf(';') >= 0 || /url\s*\(/i.test(value)) {
            return '';
        }
        if (color_ok(value)) {
            return value;
        }
        return value.length <= 800 && /^(linear|radial)-gradient\(.+\)$/.test(value) ? value : '';
    };
    ['module', 'tab', 'item', 'image', 'title', 'desc', 'vice', 'button'].forEach(function (part) {
        var hover = $.trim(data['anim_hover_' + part] || '');
        var color = $.trim(data['anim_hover_color_' + part] || '');
        if (!color_ok(color)) {
            color = '';
        }
        if (color && (hover === 'border' || (hover === 'color' && part !== 'button' && part !== 'tab'))) {
            css += '--layout-anim-hc-' + part + ':' + color + ';';
        }
        if (hover !== 'color') {
            return;
        }
        var bg = bg_ok($.trim(data['style_anim_hbg_' + part + '_background_color'] || ''));
        if (!bg && part === 'button') {
            bg = color;
        }
        if (bg) {
            css += '--layout-anim-hbg-' + part + ':' + bg + ';';
        }
        var text = $.trim(data['anim_hover_text_' + part] || '');
        if (!color_ok(text)) {
            text = '';
        }
        if (!text && part === 'tab' && !bg) {
            text = color;
        }
        if (text) {
            css += '--layout-anim-htx-' + part + ':' + text + ';';
        }
    });
    return css;
};
window.LayoutAnimPaint = function ($doc, data) {
    if (!$doc || !$doc.length) {
        return;
    }
    var $box = $doc.children().filter(function () {
        return /(?:^|\s)module-[\w-]+-container(?:\s|$)/.test(this.className || '');
    }).first();
    if (!$box.length) {
        return;
    }
    var keep = (($box.attr('class') || '').split(/\s+/).filter(function (name) {
        return name && name.indexOf('layout-anim-') !== 0 && name !== 'is-anim-on' && name !== 'is-anim-done';
    })).join(' ');
    var extra = window.LayoutAnimClassFromData(data || {});
    $box.attr('class', (keep + ' ' + extra).replace(/\s+/g, ' ').trim());
    var anim_style = ($box.attr('style') || '').replace(/--layout-anim-h(?:c|bg|tx)-[a-z]+:[^;]*;?/g, '');
    anim_style += window.LayoutAnimStyleFromData(data || {});
    $box.attr('style', anim_style);
    $box.find('[class*="layout-anim-item"]').each(function () {
        this.className = (($(this).attr('class') || '').split(/\s+/).filter(function (name) {
            return name && name.indexOf('layout-anim-item') !== 0 && name !== 'is-anim-on' && name !== 'is-anim-done';
        })).join(' ');
    });
    if (extra.indexOf('layout-anim-enter') >= 0 || $box.find('.layout-anim-enter').length) {
        window.LayoutAnimBind($box[0], true);
    }
};
window.LayoutAnimBind(document);

    });
})();
