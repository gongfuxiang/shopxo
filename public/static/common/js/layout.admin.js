// 公共列表 form 搜索条件
FromInit('form.form-validation-layout-config');
FromInit('form.form-validation-module-offcanvas-images');
FromInit('form.form-validation-module-offcanvas-many-images');
FromInit('form.form-validation-module-offcanvas-images-text');
FromInit('form.form-validation-module-offcanvas-images-magic-cube');
FromInit('form.form-validation-module-offcanvas-data-magic-cube');
FromInit('form.form-validation-module-offcanvas-video');
FromInit('form.form-validation-module-offcanvas-goods');
FromInit('form.form-validation-module-offcanvas-goods-tabs');
FromInit('form.form-validation-module-offcanvas-article-tabs');
FromInit('form.form-validation-module-offcanvas-article');
FromInit('form.form-validation-module-offcanvas-title');
FromInit('form.form-validation-module-offcanvas-custom');
FromInit('form.form-validation-module-offcanvas-hot-zone');
FromInit('form.form-validation-module-offcanvas-notice');
FromInit('form.form-validation-module-offcanvas-rich-text');
FromInit('form.form-validation-module-offcanvas-border');
FromInit('form.form-validation-module-offcanvas-height');
FromInit('form.form-validation-module-offcanvas-search');

FromInit('form.form-validation-module-modal-title-keywords');
FromInit('form.form-validation-module-modal-rolling-config');
FromInit('form.form-validation-module-modal-list-config');

FromInit('form.form-validation-module-popup-goods-search');

// 弹窗容器
var $layout_content_obj = null;
var $page_parent_obj = null;
var $base_show_style_value_obj = null;
var $base_title_keywords_obj = null;
var $layout = $('.layout-container');
var $offcanvas_layout_config = $('#offcanvas-layout-config');
var $offcanvas_config_images = $('#offcanvas-module-config-images');
var $offcanvas_config_many_images = $('#offcanvas-module-config-many-images');
var $offcanvas_config_images_text = $('#offcanvas-module-config-images-text');
var $offcanvas_config_images_magic_cube = $('#offcanvas-module-config-images-magic-cube');
var $offcanvas_config_data_magic_cube = $('#offcanvas-module-config-data-magic-cube');
var $layout_magic_cube_box = null;
// 记下当前正在编辑的是图片魔方还是数据魔方
function LayoutMagicCubeUse (box) {
    $layout_magic_cube_box = box;
}
// 当前魔方设置弹窗
function LayoutMagicCubeBox () {
    return ($layout_magic_cube_box && $layout_magic_cube_box.length) ? $layout_magic_cube_box : $offcanvas_config_images_magic_cube;
}
// 当前弹窗是不是数据魔方
function LayoutDataMagicIs () {
    return LayoutMagicCubeBox().is('#offcanvas-module-config-data-magic-cube');
}
// 布局单选的字段名，数据魔方和图片魔方不同
function LayoutMagicCubeStyleInputName () {
    return LayoutDataMagicIs() ? 'dmc_view_list_show_style' : 'view_list_show_style';
}
// 密度单选的字段名
function LayoutMagicCubeDensityUiName () {
    return LayoutDataMagicIs() ? 'dmc_magic_cube_density_ui' : 'magic_cube_density_ui';
}

var $layout_magic_cube_state = { selected: 0, drag: null };
var $layout_data_magic_rich_editor = null;
var $offcanvas_config_video = $('#offcanvas-module-config-video');
var $offcanvas_config_goods = $('#offcanvas-module-config-goods');
var $offcanvas_config_goods_tabs = $('#offcanvas-module-config-goods-tabs');
var $offcanvas_config_article_tabs = $('#offcanvas-module-config-article-tabs');
var layout_goods_choice_root = null;
// 选择商品时要回写的那个设置弹窗
function LayoutGoodsChoiceRoot () {
    if (layout_goods_choice_root && layout_goods_choice_root.length) {
        return layout_goods_choice_root;
    }
    return $offcanvas_config_goods;
}
var $offcanvas_config_article = $('#offcanvas-module-config-article');
var $offcanvas_config_title = $('#offcanvas-module-config-title');
var $offcanvas_config_custom = $('#offcanvas-module-config-custom');
var $offcanvas_config_hot_zone = $('#offcanvas-module-config-hot-zone');
var $offcanvas_config_notice = $('#offcanvas-module-config-notice');
var $offcanvas_config_rich_text = $('#offcanvas-module-config-rich-text');
var $offcanvas_config_border = $('#offcanvas-module-config-border');
var $offcanvas_config_height = $('#offcanvas-module-config-height');
var $offcanvas_config_search = $('#offcanvas-module-config-search');
var $layout_hot_zone_state = { list: [], selected: -1, drawing: null };
var $layout_rich_text_editor = null;

var $modal_pages_select = $('#modal-module-pages-select');
var $modal_rolling_config = $('#modal-module-rolling-config');
var $modal_list_config = $('#modal-module-list-config');
var $modal_module_icon_select = $('#modal-module-icon-select');
var $layout_icon_select_cache = null;
var $layout_icon_select_filter_timer = null;
var $layout_icon_select_scope = null;
var $layout_icon_select_row = null;

/**
 * 边线类型图标单选复位（避免切换模块残留选中）
 */
function LayoutBorderStyleIconsReset ($scope) {
    ($scope || $(document)).find('.layout-border-style-icon-item input').prop('checked', false);
}

// 一组单选都没选中时，勾上第一个。已有值不动
function LayoutRadioCheckFirst ($root, selector) {
    if (!$root || $root.length <= 0) {
        return;
    }
    var groups = {};
    $root.find(selector).each(function () {
        if (!this.name || $(this).closest('[data-tabs-for]').length) {
            return;
        }
        if (!groups[this.name]) {
            groups[this.name] = [];
        }
        groups[this.name].push(this);
    });
    $.each(groups, function (_, list) {
        var i;
        for (i = 0; i < list.length; i++) {
            if (list[i].checked) {
                return;
            }
        }
        if (list.length) {
            list[0].checked = true;
        }
    });
}

/**
 * 打开模块设置前清空弹窗表单，避免共用弹窗留下上一个模块的样式
 */
function LayoutOffcanvasFormReset ($scope) {
    var $form = ($scope && $scope.length) ? $scope.find('form') : $();
    if ($form.length <= 0) {
        return;
    }
    $form.find('input[type="text"], input[type="hidden"], input[type="number"], input[type="password"], input[type="email"], input[type="url"], input[type="date"], textarea').val('');
    $form.find('input[type="checkbox"], input[type="radio"]').prop('checked', false);
    $form.find('select').each(function () {
        this.selectedIndex = 0;
        $(this).val('');
    });
    $form.find('input[type="range"]').each(function () {
        var min = $(this).attr('min');
        this.value = (min === undefined || min === '') ? 0 : min;
    });
    $form.find('.layout-sides-unified-input').val('');
}

/**
 * 左侧配置弹窗标题
 */
function LayoutOffcanvasSetTitle ($popup, title) {
    if (($popup || null) == null || $popup.length <= 0) {
        return;
    }
    $popup.find('.am-popup-title').text(title || ($layout.data('module-set-title') || '设置'));
}

/**
 * 模块组件名称
 */
function LayoutModuleName (value) {
    if ((value || null) == null) {
        return '';
    }
    var name = $('.renovation-drag .renovation-tool-item[data-value="' + value + '"] .renovation-tool-name').first().text() || '';
    return $.trim(name);
}

/**
 * 模块设置弹窗标题（模块设置 - 组件名）
 */
function LayoutModuleSetTitle (value) {
    var title = $layout.data('module-set-title') || '模块设置';
    var name = LayoutModuleName(value);
    return name == '' ? title : (title + ' - ' + name);
}

/**
 * 打开滚动配置弹窗
 */
function LayoutRollingConfigModalOpen (json) {
    if ((json || null) == null) {
        json = {};
    }
    if (['dot', 'number', 'line', 'progress'].indexOf(json.nav_style) === -1) {
        json.nav_style = json.is_nav_dot ? 'dot' : 'dot';
    }
    if (!json.is_nav_dot) {
        json.nav_style = 'dot';
    }
    if (json.motion !== 'center') {
        json.motion = 'slide';
    }
    if (['tl', 'tc', 'tr', 'ml', 'mr', 'bl', 'bc', 'br'].indexOf(json.nav_position) === -1) {
        json.nav_position = 'bc';
    }
    var nav_inset = parseInt(json.nav_inset, 10);
    json.nav_inset = isNaN(nav_inset) ? 10 : Math.max(0, Math.min(80, nav_inset));
    FormDataFill(json, '#modal-module-rolling-config');
    $modal_rolling_config.find('input[name="is_auto_play"]').switch().toggleSwitch(json.is_auto_play);
    $modal_rolling_config.find('input[name="is_nav_dot"]').switch().toggleSwitch(json.is_nav_dot);
    LayoutSliderStyleInit($modal_rolling_config);
    if ($.fn.uCheck) {
        $modal_rolling_config.find('input[type="radio"]').uCheck();
    }
    LayoutNavPresetApply($modal_rolling_config, json.nav_style || 'dot', '', false);
    LayoutRollingNavDetail();
    if (typeof ModuleColorpickerHandle === 'function') {
        ModuleColorpickerHandle($modal_rolling_config);
    }
    if (typeof ColorPickerInit === 'function') {
        ColorPickerInit();
    }
    // 从左侧模块设置打开时抬层级并锁左侧，避免和小弹窗同级互相点穿
    LayoutOffcanvasChildOpen($modal_rolling_config);
    $modal_rolling_config.modal({
        width: 480,
        closeViaDimmer: false
    });
}

/**
 * 打开列表配置弹窗
 */
function LayoutListConfigModalOpen (json) {
    if ((json || null) == null) {
        json = {};
    }
    FormDataFill(json, '#modal-module-list-config');
    LayoutSliderStyleInit($modal_list_config);
    LayoutOffcanvasChildOpen($modal_list_config);
    $modal_list_config.modal({
        width: 400,
        closeViaDimmer: false
    });
}

/**
 * 模式弹窗间距：未设置默认 20，用户设为 0 则保留
 */
function LayoutShowStyleMarginValue (val, def) {
    def = (def === undefined || def === null) ? 20 : def;
    if (val === '' || val === undefined || val === null) {
        return def;
    }
    var n = parseInt(val, 10);
    return isNaN(n) ? def : n;
}

/**
 * 链接弹窗本地筛选（系统页面 / 扩展模块）
 */
function LayoutPagesSelectFilter (kw) {
    kw = $.trim(kw || '').toLowerCase();
    var $panel = $modal_pages_select.find('.am-tab-panel.am-active');
    if ($panel.length <= 0) {
        return;
    }

    // 系统页面：按名称筛 li
    $panel.find('> ul.pages-select-filter-list > li').each(function () {
        var name = String($(this).attr('data-filter-name') || $(this).find('a').data('name') || '').toLowerCase();
        $(this).toggle(kw == '' || name.indexOf(kw) >= 0);
    });

    // 扩展模块：按分组名 / 子项名筛选
    $panel.find('> section.pages-select-filter-group').each(function () {
        var $group = $(this);
        var group_name = String($group.attr('data-filter-name') || '').toLowerCase();
        var group_hit = (kw != '' && group_name.indexOf(kw) >= 0);
        var item_hit = false;
        $group.find('ul li').each(function () {
            var name = String($(this).attr('data-filter-name') || $(this).find('a').data('name') || '').toLowerCase();
            var show = (kw == '' || group_hit || name.indexOf(kw) >= 0);
            $(this).toggle(show);
            if (show) {
                item_hit = true;
            }
        });
        $group.toggle(kw == '' || group_hit || item_hit);
    });

    // 无匹配结果提示
    var has = ($panel.find('> ul.pages-select-filter-list > li:visible').length > 0)
        || ($panel.find('> section.pages-select-filter-group:visible').length > 0);
    $panel.find('> .pages-select-filter-empty').toggleClass('am-hide', !(kw != '' && !has));
}

/**
 * 重置链接弹窗筛选
 */
function LayoutPagesSelectFilterReset () {
    var $input = $modal_pages_select.find('.pages-select-filter-input');
    $input.val('');
    LayoutPagesSelectFilter('');
    LayoutPagesSelectFilterBarToggle();
}

/**
 * 自定义链接 tab 时隐藏筛选框
 */
function LayoutPagesSelectFilterBarToggle () {
    var index = $modal_pages_select.find('.am-tabs-nav li.am-active').index();
    $modal_pages_select.find('.pages-select-filter-bar').toggle(index != 2);
}

/**
 * 左侧模块弹窗上再开子弹窗（盖住并禁用左侧点击）
 * @param {[object]} $popup [子弹窗 jQuery；链接弹窗可省略，内部会落到 pages-select]
 */
function LayoutOffcanvasChildOpen ($popup) {
    var $parent = $('.module-offcanvas-container.am-modal-active');
    if ($parent.length <= 0 && ($page_parent_obj || null) != null) {
        $parent = $page_parent_obj.closest('.module-offcanvas-container');
    }
    if ($parent.length <= 0) {
        return;
    }
    $parent.addClass('pages-select-parent-locked');
    if (($popup || null) != null && $popup.length > 0) {
        $popup.addClass('offcanvas-child-over');
    }
    $('.am-dimmer').addClass('pages-select-over-offcanvas-dimmer');
}

/**
 * 还原左侧模块弹窗可点状态（仍有其它盖住左侧的子弹窗时不解锁）
 */
function LayoutOffcanvasChildClose ($popup) {
    if (($popup || null) != null && $popup.length > 0) {
        $popup.removeClass('offcanvas-child-over pages-select-over-offcanvas');
    }
    if ($('.offcanvas-child-over.am-modal-active, #modal-module-pages-select.pages-select-over-offcanvas.am-modal-active').length > 0) {
        return;
    }
    $('.module-offcanvas-container').removeClass('pages-select-parent-locked');
    $('.am-dimmer').removeClass('pages-select-over-offcanvas-dimmer');
}

/**
 * 左侧模块弹窗上再开链接弹窗（盖住并禁用左侧点击）
 * 若从已盖住左侧的小弹窗（如标题关键字）再开，再抬一层并禁用该小弹窗
 */
function LayoutPagesSelectOverOffcanvasOpen () {
    LayoutOffcanvasChildOpen($modal_pages_select);
    $modal_pages_select.addClass('pages-select-over-offcanvas');
    var $mid = $('.offcanvas-child-over.am-modal-active').not('#modal-module-pages-select');
    if ($mid.length > 0) {
        $mid.addClass('pages-select-mid-locked');
        $modal_pages_select.addClass('pages-select-over-mid');
        $('.am-dimmer').addClass('pages-select-over-mid-dimmer');
    }
}

/**
 * 还原左侧模块弹窗可点状态
 */
function LayoutPagesSelectOverOffcanvasClose () {
    $('.offcanvas-child-over').removeClass('pages-select-mid-locked');
    $modal_pages_select.removeClass('pages-select-over-mid');
    $('.am-dimmer').removeClass('pages-select-over-mid-dimmer');
    LayoutOffcanvasChildClose($modal_pages_select);
}

/**
 * 链接弹窗内再开子弹窗（盖住并禁用外层点击）
 */
function LayoutPagesSelectChildOpen ($popup) {
    if (($popup || null) == null || $popup.length <= 0) {
        return;
    }
    $modal_pages_select.addClass('pages-select-nested-open');
    $popup.addClass('pages-select-child-open');
    $('.am-dimmer').addClass('pages-select-child-dimmer');
    $popup.modal({ closeViaDimmer: false });
}

/**
 * 还原链接弹窗外层可点状态
 */
function LayoutPagesSelectChildClose ($popup) {
    if (($popup || null) != null && $popup.length > 0) {
        $popup.removeClass('pages-select-child-open');
    }
    $modal_pages_select.removeClass('pages-select-nested-open');
    $('.am-dimmer').removeClass('pages-select-child-dimmer');
}

/**
 * 旧统一字段迁移到四边（margin / padding / border_width）
 */
function LayoutStyleSidesMigrateData (data) {
    if ((data || null) == null) {
        return data;
    }
    var types = ['margin', 'padding', 'border_width'];
    var sides = ['top', 'right', 'bottom', 'left'];
    for (var key in data) {
        if (!Object.prototype.hasOwnProperty.call(data, key)) {
            continue;
        }
        for (var ti = 0; ti < types.length; ti++) {
            var type = types[ti];
            var suffix = '_' + type;
            if (key.length <= suffix.length || key.substring(key.length - suffix.length) !== suffix) {
                continue;
            }
            // 辅助线模块的统一边线不要扩成四边，否则会变成两根线
            if (type == 'border_width' && (data.style_border_position || null) != null) {
                continue;
            }
            // 排除已经是四边字段名误匹配（不会以 _margin 结尾）
            var has_side = false;
            for (var si = 0; si < sides.length; si++) {
                var side_key = key + '_' + sides[si];
                if ((data[side_key] !== undefined && data[side_key] !== null && data[side_key] !== '')) {
                    has_side = true;
                    break;
                }
            }
            if (!has_side && data[key] !== undefined && data[key] !== null && data[key] !== '') {
                for (var sj = 0; sj < sides.length; sj++) {
                    data[key + '_' + sides[sj]] = data[key];
                }
            }
        }
    }
    return data;
}

/**
 * 是否存在四边样式值
 */
function StyleHasSideValues (data, key, type) {
    var sides = ['top', 'right', 'bottom', 'left'];
    for (var i = 0; i < sides.length; i++) {
        var v = data[key + type + '_' + sides[i]];
        if (v !== undefined && v !== null && v !== '') {
            return true;
        }
    }
    return false;
}

/**
 * 四边/四角控件最大值
 */
function LayoutSidesStyleMax ($wrap) {
    var max = parseInt($wrap.find('.layout-sides-range').attr('max'), 10);
    return isNaN(max) ? 100 : max;
}

/**
 * 四边距控件：根据四边值刷新统一滑条/输入
 */
function LayoutSidesStyleSyncUnified ($wrap) {
    var max = LayoutSidesStyleMax($wrap);
    var vals = [];
    var all_empty = true;
    $wrap.find('.layout-sides-input').each(function () {
        var raw = $(this).val();
        if ((raw || '') !== '') {
            all_empty = false;
        }
        var n = parseInt(raw, 10);
        vals.push(isNaN(n) ? 0 : Math.max(0, Math.min(max, n)));
    });
    // 四边都未填：统一输入保持空，不主动写成 0
    if (all_empty) {
        $wrap.find('.layout-sides-range').val(0).css('--sides-pct', '0%');
        $wrap.find('.layout-sides-unified-input').val('');
        $wrap.find('.layout-sides-legacy-input').val('');
        return;
    }
    var same = vals.length > 0 && vals.every(function (v) { return v === vals[0]; });
    var unified = same ? vals[0] : 0;
    $wrap.find('.layout-sides-range, .layout-sides-unified-input').val(unified);
    $wrap.find('.layout-sides-legacy-input').val(same ? unified : '');
    $wrap.find('.layout-sides-range').css('--sides-pct', ((unified / max) * 100) + '%');
}

/**
 * 四边距控件：统一值写入四边
 */
function LayoutSidesStyleApplyUnified ($wrap, value) {
    var max = LayoutSidesStyleMax($wrap);
    var n = parseInt(value, 10);
    if (isNaN(n)) {
        n = 0;
    }
    n = Math.max(0, Math.min(max, n));
    $wrap.find('.layout-sides-input').val(n);
    $wrap.find('.layout-sides-range, .layout-sides-unified-input').val(n);
    $wrap.find('.layout-sides-legacy-input').val(n);
    $wrap.find('.layout-sides-range').css('--sides-pct', ((n / max) * 100) + '%');
}

/**
 * 四边距控件：切换统一 / 独个（收起展开四角）
 */
function LayoutSidesStyleSetMode ($wrap, mode) {
    var alone = mode === 'alone';
    $wrap.attr('data-sides-mode', alone ? 'alone' : 'margin');
    $wrap.toggleClass('is-alone', alone);
    var $toggle = $wrap.find('.layout-sides-toggle');
    var $icon = $toggle.find('.iconfont');
    $icon.removeClass('icon-alone icon-margin').addClass(alone ? 'icon-margin' : 'icon-alone');
    $toggle.removeAttr('title');
}

/**
 * 初始化容器内全部四边距控件
 */
function LayoutSidesStyleInit ($scope) {
    ($scope || $(document)).find('.layout-sides-style').each(function () {
        var $wrap = $(this);
        // 兼容仅有旧统一圆角字段的数据
        var $legacy = $wrap.find('.layout-sides-legacy-input');
        if ($legacy.length > 0) {
            var legacy = parseInt($legacy.val(), 10);
            var has_corner = false;
            $wrap.find('.layout-sides-input').each(function () {
                if (($(this).val() || '') !== '') {
                    has_corner = true;
                    return false;
                }
            });
            if (!has_corner && !isNaN(legacy) && legacy > 0) {
                $wrap.find('.layout-sides-input').val(legacy);
            }
        }
        LayoutSidesStyleSyncUnified($wrap);
        // 四边不一致时自动展开独个模式
        var vals = [];
        $wrap.find('.layout-sides-input').each(function () {
            var n = parseInt($(this).val(), 10);
            vals.push(isNaN(n) ? 0 : n);
        });
        var same = vals.length > 0 && vals.every(function (v) { return v === vals[0]; });
        LayoutSidesStyleSetMode($wrap, same ? 'margin' : 'alone');
    });
    LayoutSliderStyleInit($scope);
}

/**
 * 单拉杆字段同步
 */
function LayoutSliderStyleSync ($wrap, typing) {
    var max = parseInt($wrap.attr('data-slider-max') || $wrap.find('.layout-slider-range').attr('max') || 100, 10) || 100;
    var min = parseInt($wrap.attr('data-slider-min') || $wrap.find('.layout-slider-range').attr('min') || 0, 10);
    if (isNaN(min)) {
        min = 0;
    }
    var $input = $wrap.find('.layout-slider-input');
    var raw = $input.val();
    var empty = raw === '' || raw == null;
    var n = parseInt(raw, 10);
    // 正在输入时允许先清空，低于最小值先不改写，方便重新填写
    var pending = !!typing && (empty || isNaN(n) || n < min);
    if (isNaN(n) || n < min) {
        n = min;
    }
    if (n > max) {
        n = max;
    }
    var pct = max > min ? (((n - min) / (max - min)) * 100) : 0;
    $wrap.find('.layout-slider-range').val(n).css('--slider-pct', pct + '%');
    if (pending) {
        return;
    }
    if (!empty || n > 0) {
        $input.val(n);
    }
}

/**
 * 初始化单拉杆字段
 */
function LayoutSliderStyleInit ($scope) {
    ($scope || $(document)).find('.layout-slider-style').each(function () {
        LayoutSliderStyleSync($(this));
    });
}

// 统一滑条 / 输入 → 四边
$(document).on('input change', '.layout-sides-style .layout-sides-range, .layout-sides-style .layout-sides-unified-input', function () {
    LayoutSidesStyleApplyUnified($(this).closest('.layout-sides-style'), $(this).val());
});

// 单边修改 → 刷新统一值（四边不一致时统一值归 0，与 DIY 一致）
$(document).on('input change', '.layout-sides-style .layout-sides-input', function () {
    LayoutSidesStyleSyncUnified($(this).closest('.layout-sides-style'));
});

// 收起 / 展开四角
$(document).on('click', '.layout-sides-style .layout-sides-toggle', function () {
    var $wrap = $(this).closest('.layout-sides-style');
    var mode = $wrap.attr('data-sides-mode') === 'alone' ? 'margin' : 'alone';
    LayoutSidesStyleSetMode($wrap, mode);
    return false;
});

// 单拉杆：滑条 ↔ 数值
// 单拉杆：滑条 → 数值
$(document).on('input change', '.layout-slider-style .layout-slider-range', function () {
    var $wrap = $(this).closest('.layout-slider-style');
    $wrap.find('.layout-slider-input').val($(this).val());
    LayoutSliderStyleSync($wrap);
});
// 单拉杆：数值 → 滑条
$(document).on('input change', '.layout-slider-style .layout-slider-input', function () {
    LayoutSliderStyleSync($(this).closest('.layout-slider-style'), true);
});
$(document).on('blur', '.layout-slider-style .layout-slider-input', function () {
    LayoutSliderStyleSync($(this).closest('.layout-slider-style'));
});
var $modal_title_keywords = $('#modal-module-title-keywords');

var $popup_goods_select = $('#popup-module-goods-select');
var $popup_article_select = $('#popup-module-article-select');
var $popup_goods_search = $('#popup-module-goods-search');
var $popup_goods_category = $('#popup-module-goods-category');

// 布局模块类型信息（延迟初始化，避免脚本早于工具栏 DOM）
var layout_module_type_arr = {};
// 模块类型名称表，拖入和标题用
function LayoutModuleTypeArrInit () {
    layout_module_type_arr = {};
    $('#renovation-tabs-module .renovation-tool-item').each(function () {
        var key = $(this).data('value');
        if ((key || null) == null || key === '') {
            return;
        }
        var name = $(this).find('.renovation-tool-name').first().text() || $(this).text() || key;
        layout_module_type_arr[String(key)] = $.trim(name);
    });
    return layout_module_type_arr;
}
LayoutModuleTypeArrInit();

/**
 * 模块拖拽初始化
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-05-13
 * @desc    description
 * @param   {[object]}        event [初始化容器]
 */
/**
 * 同步各容器空态提示（跨容器拖拽后）
 */
function ModuleDragSortContainersTipsSync () {
    var tips_html = '<div class="layout-content-tips">' + ($layout.data('layout-content-tips') || '模块内容区域') + '</div>';
    $('.layout-container .layout-content').each(function () {
        var $c = $(this);
        $c.children('[data-droptarget], [data-placeholder], .module-view-drag-spacer').remove();
        if ($c.children('.module-view').length > 0) {
            $c.children('.layout-content-tips').remove();
        } else if ($c.children('.layout-content-tips').length <= 0) {
            $c.append(tips_html);
        }
    });
}

/**
 * 拖放提示文案（模块落点）
 */
function LayoutDropHereTipsText () {
    return $layout.data('drop-here-tips') || '松开放这里';
}

/**
 * 布局拖放提示文案（插到目标上方）
 */
function LayoutDropAboveTipsText () {
    return $layout.data('drop-here-above-tips') || '松开放这里上方';
}

/**
 * 给全部模块容器写入落点文案（供边框顶部 tip 使用）
 */
function LayoutDropHereTipsAttrSync ($scope) {
    var tip = LayoutDropHereTipsText();
    ($scope || $layout).find('.layout-content').attr('data-drop-here-tips', tip);
}

/**
 * 给落点节点写入提示文案（供 CSS attr 使用）
 */
function LayoutDropHereTipsAttr ($el, tip) {
    return $el.attr('data-drop-here-tips', tip || LayoutDropHereTipsText());
}

/**
 * 清除同容器排序插入标记
 */
function LayoutModuleSortMarkerClear () {
    $('.module-view').removeClass('module-view-sort-before module-view-sort-after');
    $('.layout-content').removeClass('layout-content-module-sort-hover');
}

/**
 * 清除模块拖入落点提示
 */
function LayoutModuleDropEnterClear () {
    $('.layout-content').removeClass('layout-content-dragenter layout-content-drop-hover layout-content-module-sort-hover');
    LayoutModuleSortMarkerClear();
}

/**
 * 按鼠标位置更新落点：同容器显示上下插入线，空的其他容器高亮整框
 * @param   {[number]}        clientX       [指针 X]
 * @param   {[number]}        clientY       [指针 Y]
 * @param   {[HTMLElement]}   source_el     [源容器 DOM]
 * @param   {[object]}        $drag_module  [正在拖拽的模块]
 */
function LayoutModuleDropHoverByPoint (clientX, clientY, source_el, $drag_module) {
    if (!$layout.hasClass('is-module-dragging')) {
        return;
    }
    var el = document.elementFromPoint(clientX, clientY);
    var $content = el ? $(el).closest('.layout-container .layout-content') : $();
    $('.layout-content').removeClass('layout-content-drop-hover layout-content-module-sort-hover');
    LayoutModuleSortMarkerClear();
    if ($content.length <= 0) {
        return;
    }

    var $modules = $content.children('.module-view');
    if ($drag_module && $drag_module.length) {
        $modules = $modules.not($drag_module);
    }

    // 无其他模块：仅跨到空容器时高亮整框；同容器仅自己时无需排序
    if ($modules.length <= 0) {
        if (!source_el || $content[0] !== source_el) {
            LayoutDropHereTipsAttr($content).addClass('layout-content-drop-hover');
        }
        return;
    }

    // 按垂直中线决定插到某模块上方，或全部模块下方
    var $insert_before = null;
    $modules.each(function () {
        var rect = this.getBoundingClientRect();
        if (clientY < (rect.top + rect.height / 2)) {
            $insert_before = $(this);
            return false;
        }
    });
    if ($insert_before && $insert_before.length) {
        $insert_before.addClass('module-view-sort-before');
    } else {
        $modules.last().addClass('module-view-sort-after');
    }
    $content.addClass('layout-content-module-sort-hover');
}

/**
 * 模块拖拽初始化：清理旧 dragsort，自定义拖拽支持同容器排序与跨容器移动
 */
function ModuleDragSortInit (event) {
    var $lists = $('.layout-container .layout-content');
    if ($lists.length > 0) {
        $lists.trigger('dragsort-uninit').removeAttr('data-listidx');
        LayoutDropHereTipsAttrSync($lists);
    }
    ModuleDragSortContainersTipsSync();
}

/**
 * 结束模块拖拽并清理状态
 */
function ModuleCrossDragCleanup ($module) {
    $(document).off('.moduleCrossDrag');
    $('.module-view-drag-ghost').remove();
    if ($module && $module.length) {
        $module.removeClass('module-view-cross-dragging').css({
            opacity: '',
            pointerEvents: ''
        });
    } else {
        $('.module-view-cross-dragging').removeClass('module-view-cross-dragging').css({
            opacity: '',
            pointerEvents: ''
        });
    }
    LayoutModuleDropEnterClear();
    $layout.removeClass('is-module-dragging');
    $('.layout-view').removeClass('layout-view-module-dragging');
    ModuleDragSortContainersTipsSync();
}

/**
 * 布局生成
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-05-10
 * @desc    description
 * @param   {[string]}        value [布局比例值]
 */
// 自定义布局：列宽都是 1 到 12 的整数，加起来必须是 12
function LayoutToolScrollInit () {
    var refresh_all = function () {
        $('.renovation-tool-scroll').each(function () {
            var update = $(this).data('tool-scroll-update');
            if (typeof update === 'function') {
                update();
            }
        });
    };
    $('.renovation-tool-scroll').each(function () {
        var $wrap = $(this);
        var list = $wrap.find('.renovation-tool-list').get(0);
        var $prev = $wrap.find('.renovation-tool-arrow-prev');
        var $next = $wrap.find('.renovation-tool-arrow-next');
        if (!list) {
            return;
        }
        var step = function () {
            return Math.max(160, Math.round(list.clientWidth * 0.72));
        };
        var update = function () {
            var max = list.scrollWidth - list.clientWidth;
            var overflow = max > 2;
            $wrap.toggleClass('is-overflow', overflow);
            $prev.toggleClass('is-disabled', !overflow || list.scrollLeft <= 1);
            $next.toggleClass('is-disabled', !overflow || list.scrollLeft >= max - 1);
        };
        $wrap.data('tool-scroll-update', update);
        $prev.on('click', function (e) {
            e.preventDefault();
            list.scrollBy({ left: -step(), behavior: 'smooth' });
        });
        $next.on('click', function (e) {
            e.preventDefault();
            list.scrollBy({ left: step(), behavior: 'smooth' });
        });
        list.addEventListener('scroll', update, { passive: true });
        list.addEventListener('wheel', function (e) {
            if (list.scrollWidth <= list.clientWidth + 2) {
                return;
            }
            if (Math.abs(e.deltaX) >= Math.abs(e.deltaY)) {
                return;
            }
            var max = list.scrollWidth - list.clientWidth;
            if ((e.deltaY > 0 && list.scrollLeft >= max - 1) || (e.deltaY < 0 && list.scrollLeft <= 1)) {
                return;
            }
            list.scrollLeft += e.deltaY;
            e.preventDefault();
        }, { passive: false });
        update();
    });
    $(window).on('resize', refresh_all);
    $('.renovation-tabs .am-tabs-nav a').on('click', function () {
        setTimeout(refresh_all, 30);
    });
}

function LayoutStructureCustomInit () {
    var $box = $('.structure-custom');
    if (!$box.length) {
        return;
    }
    var blocks = [];
    var drag = null;
    var $btn = $box.find('.structure-custom-btn');
    var $pop = $box.find('.structure-custom-pop');
    var hide_timer = null;
    var place_pop = function () {
        if (!$btn.length || !$pop.length) {
            return;
        }
        var rect = $btn[0].getBoundingClientRect();
        var width = 360;
        var left = rect.left;
        if (left + width > window.innerWidth - 8) {
            left = window.innerWidth - width - 8;
        }
        if (left < 8) {
            left = 8;
        }
        if ($pop[0].parentNode !== document.body) {
            $pop.appendTo(document.body);
        }
        $pop.css({
            display: 'block',
            position: 'fixed',
            left: left + 'px',
            top: (rect.bottom + 6) + 'px',
            width: width + 'px',
            zIndex: 3000
        });
    };
    $box.closest('.renovation-tool-list').on('scroll', function () {
        if (!$pop.is(':visible') || !$btn.length) {
            return;
        }
        var list_rect = this.getBoundingClientRect();
        var btn_rect = $btn[0].getBoundingClientRect();
        if (btn_rect.right <= list_rect.left + 4 || btn_rect.left >= list_rect.right - 4) {
            $pop.hide();
            return;
        }
        place_pop();
    });
    var layout_dragging = false;
    var cancel_hide = function () {
        if (hide_timer) {
            clearTimeout(hide_timer);
            hide_timer = null;
        }
    };
    var schedule_hide = function () {
        if (drag || hide_timer) {
            return;
        }
        hide_timer = setTimeout(function () {
            hide_timer = null;
            if (!drag) {
                $pop.hide();
            }
        }, 160);
    };
    var show_pop = function () {
        if (layout_dragging) {
            return;
        }
        cancel_hide();
        place_pop();
    };
    var hide_pop = function () {
        schedule_hide();
    };
    var pointer_on_pop = function (node) {
        return !!(node && node.closest && (node.closest('.structure-custom-pop') || node.closest('.structure-custom')));
    };
    var cell_in_block = function (x) {
        var i;
        for (i = 0; i < blocks.length; i++) {
            if (x >= blocks[i].start && x <= blocks[i].end) {
                return i;
            }
        }
        return -1;
    };
    var range_hits_block = function (a, b) {
        var x;
        for (x = a; x <= b; x++) {
            if (cell_in_block(x) >= 0) {
                return true;
            }
        }
        return false;
    };
    var render = function () {
        blocks.sort(function (p, q) {
            return p.start - q.start;
        });
        var parts = [];
        var x;
        for (x = 1; x <= 12; x++) {
            var hit = null;
            var i;
            for (i = 0; i < blocks.length; i++) {
                if (blocks[i].start === x) {
                    hit = blocks[i];
                    break;
                }
            }
            if (hit) {
                parts.push(hit.end - hit.start + 1);
                x = hit.end;
            } else {
                parts.push(1);
            }
        }
        var value = (parts.length === 1 && parts[0] === 12) ? '100' : parts.join(':');
        $btn.attr('data-value', value).data('value', value);
        var bars = '';
        for (i = 0; i < parts.length; i++) {
            bars += '<i style="grid-column:span ' + parts[i] + '"></i>';
        }
        $box.find('.structure-cols-live').html(bars);
        var covered = {};
        for (i = 0; i < blocks.length; i++) {
            for (x = blocks[i].start; x <= blocks[i].end; x++) {
                covered[x] = 1;
            }
        }
        var html = '';
        for (x = 1; x <= 12; x++) {
            if (covered[x]) {
                continue;
            }
            html += '<div class="structure-custom-cell" data-x="' + x + '" style="grid-column:' + x + ';grid-row:1;"><span>' + x + '</span></div>';
        }
        for (i = 0; i < blocks.length; i++) {
            var block = blocks[i];
            html += '<div class="structure-custom-block" style="grid-column:' + block.start + ' / ' + (block.end + 1) + ';grid-row:1;">';
            html += '<span>' + (block.end - block.start + 1) + '</span>';
            html += '</div>';
            html += '<button type="button" class="structure-custom-block-del iconfont icon-close" data-start="' + block.start + '" style="grid-column:' + block.end + ';grid-row:1;"></button>';
        }
        $pop.find('.structure-custom-grid').html(html);
    };
    var last_remove_at = 0;
    var remove_block = function (start) {
        var now = new Date().getTime();
        if (now - last_remove_at < 250) {
            return;
        }
        start = parseInt(start, 10);
        if (isNaN(start)) {
            return;
        }
        var n;
        var found = false;
        for (n = 0; n < blocks.length; n++) {
            if (blocks[n].start === start) {
                blocks.splice(n, 1);
                found = true;
                break;
            }
        }
        if (!found) {
            return;
        }
        last_remove_at = now;
        drag = null;
        cancel_hide();
        render();
        show_pop();
    };
    window.LayoutStructureCustomRemove = function (el, ev) {
        if (ev) {
            ev.preventDefault();
            ev.stopPropagation();
        }
        remove_block(el.getAttribute('data-start'));
        return false;
    };
    if (!window.__structureCustomDelCapture) {
        window.__structureCustomDelCapture = true;
        document.addEventListener('mousedown', function (ev) {
            var node = ev.target;
            if (!node || !node.closest) {
                return;
            }
            var btn = node.closest('.structure-custom-block-del');
            if (!btn || !window.LayoutStructureCustomRemove) {
                return;
            }
            ev.preventDefault();
            ev.stopPropagation();
            window.LayoutStructureCustomRemove(btn, ev);
        }, true);
    }
    var column_at = function (grid, clientX) {
        var rect = grid.getBoundingClientRect();
        var cs = window.getComputedStyle(grid);
        var padL = parseFloat(cs.paddingLeft) || 0;
        var padR = parseFloat(cs.paddingRight) || 0;
        var left = rect.left + padL;
        var width = rect.width - padL - padR;
        if (width <= 0) {
            return 0;
        }
        var rel = clientX - left;
        if (rel < 0) {
            rel = 0;
        }
        if (rel >= width) {
            rel = width - 0.001;
        }
        var x = Math.floor(rel / width * 12) + 1;
        if (x < 1) {
            x = 1;
        }
        if (x > 12) {
            x = 12;
        }
        return x;
    };
    var paint_drag = function () {
        $pop.find('.structure-custom-selecting').remove();
        $pop.find('.structure-custom-cell').removeClass('is-selecting');
        if (!drag) {
            return;
        }
        var a = Math.min(drag.x1, drag.x2);
        var b = Math.max(drag.x1, drag.x2);
        $pop.find('.structure-custom-cell').each(function () {
            var cx = parseInt($(this).attr('data-x'), 10);
            $(this).toggleClass('is-selecting', cx >= a && cx <= b);
        });
        $pop.find('.structure-custom-grid').append('<div class="structure-custom-selecting" style="grid-column:' + a + ' / ' + (b + 1) + ';grid-row:1;"></div>');
    };
    var finish_drag = function (ev) {
        if (!drag) {
            return;
        }
        var d = drag;
        drag = null;
        paint_drag();
        var a = Math.min(d.x1, d.x2);
        var b = Math.max(d.x1, d.x2);
        if (!range_hits_block(a, b)) {
            blocks.push({ start: a, end: b });
            render();
            show_pop();
        }
        var node = ev && ev.target;
        var inside = node && node.closest && (node.closest('.structure-custom-pop') || node.closest('.structure-custom'));
        if (!inside) {
            hide_pop();
        }
    };
    if (!window.__structureCustomDragBound) {
        window.__structureCustomDragBound = true;
        document.addEventListener('pointerdown', function (ev) {
            if (!window.__structureCustomDrag) {
                return;
            }
            if (ev.button !== undefined && ev.button !== 0) {
                return;
            }
            var node = ev.target;
            if (!node || !node.closest) {
                return;
            }
            var del = null;
            var stack = document.elementsFromPoint ? document.elementsFromPoint(ev.clientX, ev.clientY) : [];
            var si;
            for (si = 0; si < stack.length; si++) {
                if (stack[si].closest) {
                    del = stack[si].closest('.structure-custom-block-del');
                    if (del) {
                        break;
                    }
                }
            }
            if (!del && node.closest) {
                del = node.closest('.structure-custom-block-del');
            }
            if (del) {
                ev.preventDefault();
                ev.stopPropagation();
                if (window.__structureCustomDrag && window.__structureCustomDrag.cancel) {
                    window.__structureCustomDrag.cancel();
                }
                if (window.LayoutStructureCustomRemove) {
                    window.LayoutStructureCustomRemove(del, ev);
                }
                return;
            }
            var grid = node.closest('.structure-custom-grid');
            if (!grid) {
                return;
            }
            window.__structureCustomDrag.down(grid, ev);
        }, true);
        document.addEventListener('pointermove', function (ev) {
            if (!window.__structureCustomDrag) {
                return;
            }
            window.__structureCustomDrag.move(ev);
        }, true);
        document.addEventListener('pointerup', function (ev) {
            if (!window.__structureCustomDrag) {
                return;
            }
            window.__structureCustomDrag.up(ev);
        }, true);
        document.addEventListener('pointercancel', function (ev) {
            if (!window.__structureCustomDrag) {
                return;
            }
            window.__structureCustomDrag.up(ev);
        }, true);
        document.addEventListener('dragstart', function (ev) {
            var node = ev.target;
            if (node && node.closest && node.closest('.structure-custom-pop')) {
                ev.preventDefault();
            }
        }, true);
    }
    window.__structureCustomDrag = {
        down: function (grid, ev) {
            var x = column_at(grid, ev.clientX);
            if (!x || cell_in_block(x) >= 0) {
                return;
            }
            ev.preventDefault();
            ev.stopPropagation();
            drag = { x1: x, x2: x };
            cancel_hide();
            try {
                grid.setPointerCapture(ev.pointerId);
            } catch (err) {}
            paint_drag();
        },
        move: function (ev) {
            if (!drag) {
                return;
            }
            var grid = $pop.find('.structure-custom-grid')[0];
            if (!grid) {
                return;
            }
            var x = column_at(grid, ev.clientX);
            if (!x) {
                return;
            }
            var a = Math.min(drag.x1, x);
            var b = Math.max(drag.x1, x);
            if (range_hits_block(a, b)) {
                return;
            }
            drag.x2 = x;
            paint_drag();
        },
        up: function (ev) {
            finish_drag(ev);
        },
        cancel: function () {
            drag = null;
            paint_drag();
        }
    };
    $(document).off('mousedown.structureCustomDel').on('mousedown.structureCustomDel', '.structure-custom-block-del', function (e) {
        e.preventDefault();
        e.stopPropagation();
        remove_block($(this).attr('data-start'));
    });
    $box.on('mouseenter', show_pop);
    $box.on('mouseleave', hide_pop);
    $pop.on('mouseenter', show_pop);
    $pop.on('mouseleave', hide_pop);
    document.addEventListener('pointermove', function (ev) {
        if (drag || !$pop.length || !$pop.is(':visible')) {
            return;
        }
        if (pointer_on_pop(ev.target)) {
            cancel_hide();
            return;
        }
        schedule_hide();
    }, true);
    document.addEventListener('mouseout', function (ev) {
        if (ev.relatedTarget || drag || !$pop.is(':visible')) {
            return;
        }
        cancel_hide();
        $pop.hide();
    }, true);
    // 悬停误打开后，点页面其他地方立刻关掉
    if (!window.__structureCustomOutsideBound) {
        window.__structureCustomOutsideBound = true;
        document.addEventListener('mousedown', function (ev) {
            if (window.__structureCustomOutsideClose) {
                window.__structureCustomOutsideClose(ev);
            }
        }, true);
    }
    window.__structureCustomOutsideClose = function (ev) {
        if (drag || !$pop.length || !$pop.is(':visible')) {
            return;
        }
        var node = ev.target;
        if (node && node.closest && (node.closest('.structure-custom-pop') || node.closest('.structure-custom'))) {
            return;
        }
        cancel_hide();
        $pop.hide();
    };
    $btn.on('dragstart', function () {
        layout_dragging = true;
        drag = null;
        cancel_hide();
        $pop.hide();
    });
    $btn.on('dragend', function () {
        layout_dragging = false;
    });
    $(window).on('scroll.structureCustom resize.structureCustom', function () {
        if ($pop.is(':visible')) {
            place_pop();
        }
    });
    render();
}

function StructureDragHtmlCreate (value) {
    // 基础
    var switch_on = $layout.data('switch-on-text') || '开启';
    var switch_off = $layout.data('switch-off-text') || '关闭';
    var content_tips = $layout.data('layout-content-tips') || '模块内容区域';
    var html = '<div class="layout-view" data-value="' + value + '">';
    html += '<i class="layout-view-dragenter-icon am-icon-sort-asc am-icon-lg am-hide"></i>';
    html += '<div class="layout-content-submit drag-submit">';
    html += '<input type="checkbox" data-am-switch class="switch-checkbox am-switch-mini" checked="true" data-size="xs" data-on-color="success" data-off-color="warning" data-off-text="' + switch_off + '" data-on-text="' + switch_on + '" />';
    html += ' <button type="button" class="am-btn am-btn-primary am-radius am-btn-xs layout-submit layout-submit-set"><i class="iconfont icon-setup"></i></button>';
    html += ' <button type="button" class="am-btn am-btn-success am-radius am-btn-xs layout-submit layout-submit-up"><i class="iconfont icon-angle-up"></i></button>';
    html += ' <button type="button" class="am-btn am-btn-success am-radius am-btn-xs layout-submit layout-submit-down"><i class="iconfont icon-angle-down"></i></button>';
    html += ' <button type="button" class="am-btn am-btn-warning am-radius am-btn-xs layout-submit layout-submit-copy"><i class="iconfont icon-copy"></i></button>';
    html += ' <button type="button" class="am-btn am-btn-danger am-radius am-btn-xs layout-submit layout-submit-del"><i class="iconfont icon-delete"></i></button>';
    html += '</div>';

    // 容器设置
    var content_submit = '<div class="layout-content-submit-container">';
    content_submit += '<button type="button" class="am-btn am-btn-primary am-radius am-btn-xs layout-submit layout-content-submit-set"><i class="iconfont icon-setup"></i></button>';
    content_submit += '</div>';

    // 默认内容提示信息
    var content_tips = '<div class="layout-content-tips">' + content_tips + '</div>';

    // 根据布局类型处理（色在 layout-view，图为绝对定位空层叠在上面）
    var arr = value.toString().split(':');
    var length = arr.length;
    html += '<div class="layout-bg-image-layer"></div>';
    if (length <= 1) {
        // 100%
        html += '<div class="layout-content-children">';
        html += '<div class="layout-content-container">';
        html += content_submit;
        html += '<div class="layout-bg-image-layer"></div>';
        html += '<div class="layout-content">';
        html += content_tips;
        html += '</div>';
        html += '</div>';
        html += '</div>';
    } else {
        // 多个格子
        html += '<div class="layout-content-children">';
        for (var i in arr) {
            html += '<div class="am-u-md-' + arr[i] + '">';
            html += '<div class="layout-content-container">';
            html += content_submit;
            html += '<div class="layout-bg-image-layer"></div>';
            html += '<div class="layout-content">';
            html += content_tips;
            html += '</div>';
            html += '</div>';
            html += '</div>';
        }
        html += '</div>';
    }
    html += '</div>';
    return html;
}

/**
 * 刷新模块唯一标识（复制后避免 data-doc / class 冲突）
 * @param   {[object]}        $module [模块 .module-view]
 */
function LayoutModuleViewRefreshIdentity ($module) {
    if (!$module || $module.length <= 0) {
        return;
    }
    var $parent = $module.children('.module-view-submit-container');
    if ($parent.length <= 0) {
        return;
    }
    var value = $parent.attr('data-value') || $parent.data('value') || '';
    var old_doc = String($parent.attr('data-doc') || $parent.data('doc') || '').replace(/^\./, '');
    var index = parseInt(Math.random() * 1000001);
    var doc = 'module-content-index-' + value + '-' + index;
    // 同步 attr + data，避免 jQuery data 缓存导致设置时仍指向旧选择器
    $parent.attr('data-index', index).data('index', index);
    $parent.attr('data-doc', '.' + doc).data('doc', '.' + doc);
    var $content = $module.children('.module-content');
    if ($content.length > 0) {
        if (old_doc) {
            $content.removeClass(old_doc);
        }
        $content.attr('class', function (i, cls) {
            return String(cls || '').replace(/\bmodule-content-index-\S+/g, '').replace(/\s+/g, ' ').trim();
        });
        $content.addClass(doc);
    }
}

/**
 * 复制布局视图（插入到当前布局后方）
 * @param   {[object]}        $view [布局 .layout-view]
 */
function LayoutViewCopy ($view) {
    if (!$view || $view.length <= 0) {
        return false;
    }
    var $clone = $view.clone(false);
    // 清理可能残留的拖拽/高亮状态 class
    $clone.removeClass('layout-view-dragenter layout-view-module-dragging layout-view-new is-module-dragging');
    $clone.find('.module-view').each(function () {
        LayoutModuleViewRefreshIdentity($(this));
        LayoutNodeI18nIdRenew($(this).children('.module-content'));
    });
    var $clone_children = $clone.children('.layout-content-children');
    if ($clone_children.length) {
        LayoutNodeI18nIdRenew($clone_children);
    }
    $clone.find('.layout-content-container').each(function () {
        LayoutNodeI18nIdRenew($(this));
    });
    $view.after($clone);
    $clone.addClass('layout-view-new');
    setTimeout(function () {
        $clone.removeClass('layout-view-new');
    }, 1500);
    ModuleDragSortInit();
    return $clone;
}

/**
 * 复制模块视图（插入到当前模块后方）
 * @param   {[object]}        $module [模块 .module-view]
 */
function ModuleViewCopy ($module) {
    if (!$module || $module.length <= 0) {
        return false;
    }
    var $clone = $module.clone(false);
    $clone.removeClass('module-view-cross-dragging');
    LayoutModuleViewRefreshIdentity($clone);
    LayoutNodeI18nIdRenew($clone.children('.module-content'));
    $module.after($clone);
    ModuleDragSortInit();
    return $clone;
}

/**
 * 模块示例默认图
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    优先读布局容器 data-sample-images，其次 data-default-images
 */
function LayoutModuleSampleImage () {
    var img = '';
    if ($layout && $layout.length) {
        img = $layout.attr('data-sample-images') || $layout.data('sample-images') || '';
        if (!img) {
            img = $layout.attr('data-default-images') || $layout.data('default-images') || '';
        }
    }
    if (img) {
        return img;
    }
    return (typeof __attachment_host__ !== 'undefined' ? __attachment_host__ : '') + '/static/common/images/default-images.png';
}

/**
 * 按模块类型生成示例配置与预览 HTML（对齐 DIY：拖入即有示意内容）
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    config.is_sample=1；用户保存真实配置后清除
 * @param   {[string]}        value [模块类型]
 */
function LayoutModuleSampleAttr (name, def) {
    if (!$layout || !$layout.length) {
        return def;
    }
    var v = $layout.attr('data-' + name) || $layout.data(name) || '';
    return v ? v : def;
}

/**
 * 按模块类型示例配置组合
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    config.is_sample=1；用户保存真实配置后清除
 * @param   {[string]}        value [模块类型]
 */
function LayoutModuleSampleBuild (value) {
    var img = LayoutModuleSampleImage();
    var title = LayoutModuleSampleAttr('sample-title', '示例标题');
    var goods_title = LayoutModuleSampleAttr('sample-goods-title', '示例商品');
    var article_title = LayoutModuleSampleAttr('sample-article-title', '示例文章标题');
    var notice_title = LayoutModuleSampleAttr('sample-notice-title', '公告');
    var notice_text = LayoutModuleSampleAttr('sample-notice-text', '这是一条示例公告，配置后将显示真实内容');
    var desc_text = LayoutModuleSampleAttr('sample-desc', '这是一条示例描述，配置后将显示真实内容');
    var rich_text = LayoutModuleSampleAttr('sample-rich-text', '<p>这是示例富文本内容，请点击设置更换为真实内容。</p>');
    var custom_text = LayoutModuleSampleAttr('sample-custom-text', '示例自定义文本');
    var media_fixed = {
        media_container_ent: '',
        media_container_style: 'max-width:100%;max-height:100%',
        media_ent: 'am-img-responsive'
    };
    var list_ent = 'module-list-content-avg-10 module-list-sm-2 module-list-md-4 module-list-lg-4 ';
    var item_style = 'margin:10px 0 0 10px;';
    var config = { is_sample: 1 };
    var html = '';
    var i;

    switch (value) {
        case 'images':
            config.content_images = img;
            config.content_to_type = '';
            config.content_to_name = '';
            config.content_to_value = '';
            config.frontend_config = { style: '', media_fixed: media_fixed, bg_color_style: '', bg_image_style: '' };
            html = '<div class="module-images-container oh"><a href="javascript:;" class="module-images-content ' + media_fixed.media_container_ent + '" style="' + media_fixed.media_container_style + '"><img src="' + img + '" class="' + media_fixed.media_ent + '" style="' + media_fixed.media_container_style + '" /></a></div>';
            break;

        case 'many-images':
            config.view_list_show_style = 'list';
            config.view_list_number_sm = 2;
            config.view_list_number_md = 4;
            config.view_list_number_lg = 4;
            config.style_margin = 10;
            config.data_list = [];
            for (i = 0; i < 4; i++) {
                config.data_list.push({ images: img, name: '', type: '', value: null });
            }
            config.carousel_nav_inset = 10;
            config.frontend_config = { style: '', item_style: item_style, list_ent: list_ent, media_fixed: media_fixed, nav_dot_ent: '', bg_color_style: '', bg_image_style: '' };
            html = '<div class="module-many-images-container oh"><ul class="module-list-content ' + list_ent + '">';
            for (i = 0; i < 4; i++) {
                html += '<li><div class="module-item" style="' + item_style + '"><a href="javascript:;" class="' + media_fixed.media_container_ent + '" style="' + media_fixed.media_container_style + '"><img src="' + img + '" class="' + media_fixed.media_ent + '" style="' + media_fixed.media_container_style + '" /></a></div></li>';
            }
            html += '</ul></div>';
            break;

        case 'images-text':
            config.view_list_show_style = 'updown';
            config.view_list_number_sm = 2;
            config.view_list_number_md = 4;
            config.view_list_number_lg = 4;
            config.style_margin = 10;
            config.data_list = [];
            for (i = 0; i < 4; i++) {
                config.data_list.push({ images: img, title: title + (i + 1), desc: desc_text, name: '', type: '', value: null });
            }
            config.frontend_config = { style: '', item_style: item_style, list_ent: list_ent, media_fixed: media_fixed, item_field_style: {}, bg_color_style: '', bg_image_style: '' };
            html = '<div class="module-images-text-container oh"><ul class="module-list-content ' + list_ent + '">';
            for (i = 0; i < 4; i++) {
                html += '<li><div class="module-item" style="' + item_style + '"><a href="javascript:;" class="' + media_fixed.media_container_ent + '" style="' + media_fixed.media_container_style + '"><img src="' + img + '" class="' + media_fixed.media_ent + '" style="' + media_fixed.media_container_style + '" /></a><p class="am-text-truncate">' + title + (i + 1) + '</p><p class="am-text-truncate am-text-grey">' + desc_text + '</p></div></li>';
            }
            html += '</ul></div>';
            break;

        case 'images-magic-cube':
            config.view_list_show_style = 'g4';
            config.magic_cube_density = 4;
            config.magic_cube_gap = 4;
            // 与 g4 预设一致：4x4 网格，4 块各占 2x2（勿用 y=3/5，会溢出网格互相遮挡）
            config.data_list = [
                { start: { x: 1, y: 1 }, end: { x: 2, y: 2 }, images: img, name: '', type: '', value: null },
                { start: { x: 3, y: 1 }, end: { x: 4, y: 2 }, images: img, name: '', type: '', value: null },
                { start: { x: 1, y: 3 }, end: { x: 2, y: 4 }, images: img, name: '', type: '', value: null },
                { start: { x: 3, y: 3 }, end: { x: 4, y: 4 }, images: img, name: '', type: '', value: null }
            ];
            config.frontend_config = { style: '', media_fixed: media_fixed, magic_cube_density: 4, is_grid: 1, bg_color_style: '', bg_image_style: '' };
            html = '<div class="module-images-magic-cube-container"><div class="layout-module-images-magic-cube layout-module-images-magic-cube-grid layout-module-images-magic-cube-g4" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(4,minmax(0,1fr));gap:4px;">';
            for (i = 0; i < config.data_list.length; i++) {
                var it = config.data_list[i];
                // 与设置保存后结构一致：块内 a 绝对铺满 + flex 居中，占位小图才不会贴顶
                html += '<div class="item-module-magic-cube" style="grid-column:' + it.start.x + ' / ' + (it.end.x + 1) + ';grid-row:' + it.start.y + ' / ' + (it.end.y + 1) + ';">';
                html += '<a href="javascript:;" class="' + (media_fixed.media_container_ent || '') + '" style="' + (media_fixed.media_container_style || '') + '">';
                html += '<img src="' + img + '" class="' + (media_fixed.media_ent || '') + '" style="' + (media_fixed.media_container_style || '') + '" />';
                html += '</a></div>';
            }
            html += '</div></div>';
            break;

        case 'data-magic-cube':
            config.view_list_show_style = 'g4';
            config.magic_cube_density = 4;
            config.magic_cube_gap = 4;
            config.data_list = [
                { start: { x: 1, y: 1 }, end: { x: 2, y: 2 }, data_type: 'images', images: img, name: '', type: '', value: null, cell_style: { images: LayoutDataMagicDefaultMediaStyle('images') } },
                { start: { x: 3, y: 1 }, end: { x: 4, y: 2 }, data_type: 'video', images: img, video: '', cell_style: { video: LayoutDataMagicDefaultMediaStyle('video') } },
                { start: { x: 1, y: 3 }, end: { x: 2, y: 4 }, data_type: 'goods', goods_ids: '', goods_items: [{ id: 0, title: goods_title, images: img, price: '99.00', original_price: '199.00' }], cell_style: { goods: LayoutGoodsItemBgEnsure(LayoutGoodsPriceStyleApply(LayoutListStyleApplyDefault({ dmc_goods_view_list_number_sm: 1, dmc_goods_view_list_number_md: 2, dmc_goods_view_list_number_lg: 2, goods_price_bold: 1 }, 'style_dmc_gitem_', 'style_dmc_gmedia_', 'routine')), 'style_dmc_gitem_') } },
                { start: { x: 3, y: 3 }, end: { x: 4, y: 4 }, data_type: 'article', article_ids: '', article_items: [{ id: 0, title: article_title, cover: img }], cell_style: { article: LayoutGoodsItemBgEnsure(LayoutListStyleApplyDefault({ dmc_article_view_list_number_sm: 1, dmc_article_view_list_number_md: 2, dmc_article_view_list_number_lg: 2 }, 'style_dmc_aitem_', 'style_dmc_amedia_', 'routine'), 'style_dmc_aitem_') } }
            ];
            for (i = 0; i < config.data_list.length; i++) {
                config.data_list[i].cell_view = LayoutDataMagicBuildCellView(config.data_list[i]);
            }
            config.frontend_config = { style: '', media_fixed: media_fixed, magic_cube_density: 4, is_grid: 1, bg_color_style: '', bg_image_style: '' };
            html = '<div class="module-data-magic-cube-container"><div class="layout-module-images-magic-cube layout-module-data-magic-cube layout-module-images-magic-cube-grid layout-module-images-magic-cube-g4" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(4,minmax(0,1fr));gap:4px;">';
            for (i = 0; i < config.data_list.length; i++) {
                html += LayoutDataMagicCellHtml(config.data_list[i], media_fixed);
            }
            html += '</div></div>';
            break;

        case 'video':
            config.content_video = '';
            config.content_images = img;
            config.frontend_config = { style: '', media_fixed: media_fixed, bg_color_style: '', bg_image_style: '' };
            html = '<div class="module-video-container"><div class="module-video-content ' + media_fixed.media_container_ent + '" style="' + media_fixed.media_container_style + '"><img src="' + img + '" class="' + media_fixed.media_ent + '" style="' + media_fixed.media_container_style + '" /></div></div>';
            break;

        case 'goods':
            config.goods_data_type = 'goods';
            config.goods_ids = '';
            config.view_list_show_style = 'routine';
            config.view_list_number_sm = 2;
            config.view_list_number_md = 4;
            config.view_list_number_lg = 4;
            config.goods_title_line = 2;
            config.goods_price_align = 'left';
            config.goods_price_bold = 1;
            LayoutGoodsPriceStyleApply(config);
            LayoutListStyleApplyDefault(config, 'style_', 'style_media_fixed_', 'routine');
            LayoutGoodsItemBgEnsure(config, 'style_');
            var goods_item_style = item_style + StyleBaseHandle(config, 'style_') + LayoutGoodsItemBackgroundStyle(config);
            var goods_media = MediaFixedHandle(config);
            config.data_list = [];
            for (i = 0; i < 4; i++) {
                config.data_list.push({
                    id: 0,
                    title: goods_title + (i + 1),
                    images: img,
                    price: '99.00',
                    original_price: '199.00',
                    goods_url: 'javascript:;'
                });
            }
            config.frontend_config = { style: '', item_style: goods_item_style, list_ent: list_ent, media_fixed: goods_media, bg_color_style: '', bg_image_style: '' };
            html = '<div class="module-goods-container"><ul class="module-goods-content module-list-content ' + list_ent + '">';
            for (i = 0; i < 4; i++) {
                html += '<li><div class="module-item" style="' + goods_item_style + '"><a href="javascript:;" class="' + goods_media.media_container_ent + '" style="' + goods_media.media_container_style + '"><img src="' + img + '" class="' + goods_media.media_ent + '" style="' + goods_media.media_container_style + '" /></a><p class="am-text-truncate module-title">' + goods_title + (i + 1) + '</p><p class="module-price" style="' + ModuleGoodsTextStyle(config, 'goods_price_font_size', 'goods_price_color') + '">￥99.00</p></div></li>';
            }
            html += '</ul></div>';
            break;

        case 'goods-tabs':
            config.goods_tabs_style = 'line';
            config.view_list_show_style = 'routine';
            config.view_list_number_sm = 2;
            config.view_list_number_md = 4;
            config.view_list_number_lg = 4;
            config.goods_title_line = 2;
            config.goods_price_align = 'left';
            config.goods_price_bold = 1;
            LayoutGoodsPriceStyleApply(config);
            LayoutListStyleApplyDefault(config, 'style_', 'style_media_fixed_', 'routine');
            LayoutGoodsItemBgEnsure(config, 'style_');
            var goods_tabs_item_style = item_style + StyleBaseHandle(config, 'style_') + LayoutGoodsItemBackgroundStyle(config);
            var goods_tabs_media = MediaFixedHandle(config);
            config.tabs = [
                { name: '选项卡1', goods_data_type: 'goods', goods_ids: '' },
                { name: '选项卡2', goods_data_type: 'goods', goods_ids: '' }
            ];
            config.frontend_config = { style: '', item_style: goods_tabs_item_style, list_ent: list_ent, media_fixed: goods_tabs_media, bg_color_style: '', bg_image_style: '' };
            html = '<div class="module-goods-tabs module-goods-tabs-line"><div class="module-goods-tabs-nav"><a href="javascript:;" class="active" data-index="0">选项卡1</a><a href="javascript:;" data-index="1">选项卡2</a></div>';
            html += '<div class="module-goods-tabs-panels"><div class="module-goods-tabs-panel active"><ul class="module-goods-content module-list-content ' + list_ent + '">';
            for (i = 0; i < 4; i++) {
                html += '<li><div class="module-item" style="' + goods_tabs_item_style + '"><a href="javascript:;" class="' + goods_tabs_media.media_container_ent + '" style="' + goods_tabs_media.media_container_style + '"><img src="' + img + '" class="' + goods_tabs_media.media_ent + '" style="' + goods_tabs_media.media_container_style + '" /></a><p class="am-text-truncate module-title">' + goods_title + (i + 1) + '</p><p class="module-price" style="' + ModuleGoodsTextStyle(config, 'goods_price_font_size', 'goods_price_color') + '">￥99.00</p></div></li>';
            }
            html += '</ul></div></div></div>';
            break;

        case 'article-tabs':
            config.article_tabs_style = 'line';
            config.article_data_type = 'article';
            config.view_list_show_style = 'routine';
            config.article_is_show_cover = 1;
            config.article_is_show_time = 1;
            config.article_title_line = 1;
            config.view_list_number_sm = 2;
            config.view_list_number_md = 4;
            config.view_list_number_lg = 4;
            LayoutListStyleApplyDefault(config, 'style_', 'style_media_fixed_', 'routine');
            LayoutGoodsItemBgEnsure(config, 'style_');
            var article_tabs_item_style = item_style + StyleBaseHandle(config, 'style_') + LayoutGoodsItemBackgroundStyle(config);
            var article_tabs_media = MediaFixedHandle(config);
            config.tabs = [
                { name: '选项卡1', article_data_type: 'article', article_ids: '' },
                { name: '选项卡2', article_data_type: 'article', article_ids: '' }
            ];
            config.frontend_config = { style: '', item_style: article_tabs_item_style, list_ent: list_ent, media_fixed: article_tabs_media, bg_color_style: '', bg_image_style: '' };
            html = '<div class="module-goods-tabs module-article-tabs module-goods-tabs-line"><div class="module-goods-tabs-nav"><a href="javascript:;" class="active" data-index="0">选项卡1</a><a href="javascript:;" data-index="1">选项卡2</a></div>';
            html += '<div class="module-goods-tabs-panels"><div class="module-goods-tabs-panel active"><ul class="module-article-content module-list-content ' + list_ent + '">';
            for (i = 0; i < 4; i++) {
                html += '<li><div class="module-item" style="' + article_tabs_item_style + '"><a href="javascript:;" class="' + article_tabs_media.media_container_ent + '" style="' + article_tabs_media.media_container_style + '"><img src="' + img + '" class="' + article_tabs_media.media_ent + '" style="' + article_tabs_media.media_container_style + '" /></a><div class="item-bottom"><p class="am-text-truncate module-article-title">' + article_title + (i + 1) + '</p></div></div></li>';
            }
            html += '</ul></div></div></div>';
            break;

        case 'article':
            config.article_data_type = 'article';
            config.article_ids = '';
            config.view_list_show_style = 'routine';
            config.article_is_show_cover = 1;
            config.article_is_show_time = 1;
            config.view_list_number_sm = 2;
            config.view_list_number_md = 4;
            config.view_list_number_lg = 4;
            LayoutListStyleApplyDefault(config, 'style_', 'style_media_fixed_', 'routine');
            LayoutGoodsItemBgEnsure(config, 'style_');
            var article_item_style = item_style + StyleBaseHandle(config, 'style_') + LayoutGoodsItemBackgroundStyle(config);
            var article_media = MediaFixedHandle(config);
            config.data_list = [];
            for (i = 0; i < 4; i++) {
                config.data_list.push({
                    id: 0,
                    title: article_title + (i + 1),
                    cover: img,
                    images: img,
                    add_time: '2026-01-01',
                    access_count: 100,
                    article_url: 'javascript:;',
                    url: 'javascript:;'
                });
            }
            config.frontend_config = { style: '', item_style: article_item_style, list_ent: list_ent, media_fixed: article_media, bg_color_style: '', bg_image_style: '' };
            html = '<div class="module-article-container"><ul class="module-article-content module-list-content ' + list_ent + '">';
            for (i = 0; i < 4; i++) {
                html += '<li><div class="module-item" style="' + article_item_style + '"><a href="javascript:;" class="' + article_media.media_container_ent + '" style="' + article_media.media_container_style + '"><img src="' + img + '" class="' + article_media.media_ent + '" style="' + article_media.media_container_style + '" /></a><div class="item-bottom"><p class="am-text-truncate module-article-title">' + article_title + (i + 1) + '</p></div></div></li>';
            }
            html += '</ul></div>';
            break;

        case 'title':
            config.content_title_type = 'text';
            config.content_title = title;
            config.content_title_vice = notice_text;
            // 样式字段与设置弹层表单字段一一对应（颜色取色器打开「设置」即可回显）
            config.style_title_color = '';
            config.style_title_vice_color = '#999';
            config.style_title_more_color = '';
            config.style_title_bold = 0;
            config.frontend_config = { style: '', style_title_main: 'font-size:16px;', style_title_vice: 'color:#999;', style_title_more: '', bg_color_style: '', bg_image_style: '' };
            html = '<div class="module-title-container"><div class="module-title-content"><span class="title-main" style="font-size:16px;">' + title + '</span><span class="title-vice" style="color:#999;">' + notice_text + '</span></div></div>';
            break;

        case 'hot-zone':
            config.content_images = img;
            config.data_list = [{ left: 10, top: 10, width: 30, height: 30, name: '', type: '', value: null }];
            config.frontend_config = { style: '', images_style: 'width:100%;display:block;', bg_color_style: '', bg_image_style: '' };
            html = '<div class="module-hot-zone-container" style="position:relative;"><img src="' + img + '" style="width:100%;display:block;" /><div style="position:absolute;left:10%;top:10%;width:30%;height:30%;border:1px dashed #3bb4f2;background:rgba(59,180,242,0.15);"></div></div>';
            break;

        case 'notice':
            config.content_style_type = 'text';
            config.content_title_type = 'text';
            config.content_title = notice_title;
            config.content_text = notice_text;
            config.content_text_is_scroll = 0;
            config.content_direction = 'vertical';
            config.content_interval = 3;
            config.content_scroll_speed = 3;
            // 滚动模式也需要示例列表，否则前台公告区域空白
            config.data_list = [
                { title: notice_title + '1', name: '', type: '', value: null },
                { title: notice_title + '2', name: '', type: '', value: null }
            ];
            // 样式字段与设置弹层表单字段一一对应（保证打开「设置」时颜色/边距已回显）
            config.style_title_color = '#fa8c16';
            config.style_title_bold = 0;
            config.style_background_color = '#fff7e6';
            config.style_background_color_list = JSON.stringify([{ color: '#fff7e6', color_percentage: 100 }]);
            config.style_background_direction = '90deg';
            config.style_padding_top = 8;
            config.style_padding_bottom = 8;
            config.style_padding_left = 12;
            config.style_padding_right = 12;
            // 背景色独立分层（bg_color_style），内容 style 不再带 background
            config.frontend_config = { style: 'padding:8px 12px;', style_title: 'color:#fa8c16;', style_news: '', style_more: '', bg_color_style: 'background-color:#fff7e6;', bg_image_style: '' };
            html = '<div class="module-notice-container" style="padding:8px 12px;background-color:#fff7e6;"><div class="module-notice-content notice-style-text"><span class="notice-title" style="color:#fa8c16;">' + notice_title + '</span><span class="notice-text">' + notice_text + '</span></div></div>';
            break;

        case 'rich-text':
            // 字段名与真实表单一致（content_html）
            config.content_html = rich_text;
            // 样式字段与设置弹层表单字段一一对应（内边距打开「设置」即可回显）
            config.style_padding_top = 12;
            config.style_padding_bottom = 12;
            config.style_padding_left = 12;
            config.style_padding_right = 12;
            config.frontend_config = { style: 'padding:12px;', bg_color_style: '', bg_image_style: '' };
            html = '<div class="module-rich-text-container" style="padding:12px;">' + rich_text + '</div>';
            break;

        case 'custom':
            // 字段名与真实表单一致（custom）
            // 示例文字独立，不与标题模块示例共用，避免看起来像重复的示例标题
            config.custom = '<div style="padding:16px;text-align:center;color:#999;background:#f5f5f5;">' + custom_text + '</div>';
            config.frontend_config = { style: '', bg_color_style: '', bg_image_style: '' };
            html = '<div class="module-custom-container">' + config.custom + '</div>';
            break;

        case 'border':
            config.style_border_style = 'solid';
            config.style_border_width = 1;
            config.style_border_color = '#e5e5e5';
            config.style_border_position = 'top';
            config.frontend_config = { style: 'border-top:1px solid #e5e5e5;margin:10px 0;', bg_color_style: '', bg_image_style: '' };
            html = '<div class="module-border-container" style="border-top:1px solid #e5e5e5;margin:10px 0;"></div>';
            break;

        case 'height':
            config.style_height = 20;
            config.frontend_config = { style: 'height:20px;', bg_color_style: '', bg_image_style: '' };
            html = '<div class="module-height-container" style="height:20px;"></div>';
            break;

        case 'search':
            config.content_placeholder = $layout.data('sample-search-placeholder') || '请输入搜索关键词';
            config.content_icon = 'search';
            config.style_icon_color = '#999999';
            config.content_button_type = 'text';
            config.content_button_text = $layout.data('sample-search-button') || '搜索';
            config.content_button_icon = '';
            config.content_button_images = '';
            config.style_box_height = 40;
            config.style_box_border_radius = 20;
            config.style_box_border_style = 'solid';
            config.style_box_border_width = 1;
            config.style_box_border_color = '#e5e5e5';
            config.style_box_background_color = '#ffffff';
            config.style_box_background_direction = '90deg';
            config.style_box_background_color_list = JSON.stringify([{ color: '#ffffff' }]);
            config.style_box_color = '#999999';
            config.style_box_padding_top = 0;
            config.style_box_padding_right = 4;
            config.style_box_padding_bottom = 0;
            config.style_box_padding_left = 12;
            config.style_btn_background_color = '#1677ff';
            config.style_btn_background_direction = '90deg';
            config.style_btn_background_color_list = JSON.stringify([{ color: '#1677ff' }]);
            config.style_btn_color = '#ffffff';
            config.style_btn_border_style = 'solid';
            config.style_btn_border_width = 0;
            config.style_btn_border_radius = 16;
            config.style_btn_padding_top = 6;
            config.style_btn_padding_right = 14;
            config.style_btn_padding_bottom = 6;
            config.style_btn_padding_left = 14;
            config.style_padding_top = 8;
            config.style_padding_bottom = 8;
            config.style_padding_left = 12;
            config.style_padding_right = 12;
            var search_bar = LayoutSearchBarParts(config);
            config.frontend_config = {
                style: 'padding:8px 12px;',
                search_bar_style: search_bar.bar_style,
                search_btn_style: search_bar.btn_style,
                icon_style: search_bar.icon_style,
                bg_color_style: '',
                bg_image_style: ''
            };
            html = '<div class="module-search-container" style="padding:8px 12px;">' + search_bar.html + '</div>';
            break;

        default:
            if (window.LayoutPluginModuleInit && typeof window.LayoutPluginModuleInit[value] == 'function') {
                var plugin_module = window.LayoutPluginModuleInit[value]() || null;
                if (plugin_module && plugin_module.html) {
                    html = plugin_module.html;
                    config = plugin_module.config || {};
                    break;
                }
            }
            html = '<div class="am-text-center am-padding-vertical-sm am-text-primary">' + (($layout.data('config-first-tips') || '请配置') + (layout_module_type_arr[value] || value)) + '</div>';
            break;
    }
    return { html: html, config: config };
}

/**
 * 模块生成
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-05-13
 * @desc    拖入即写入示例预览与 data-json（is_sample），用户配置后替换
 * @param   {[string]}        value [模块类型]
 */
function RenovationModuleDragHtmlCreate (value) {
    // 根据模块类型处理
    if ((layout_module_type_arr[value] || null) == null) {
        Prompt(($layout.data('module-not-exist-tips') || '模块未定义') + '[' + value + ']');
        return false;
    }

    var index = parseInt(Math.random() * 1000001);
    var doc = 'module-content-index-' + value + '-' + index;
    var sample = LayoutModuleSampleBuild(value);
    var switch_on = $layout.data('switch-on-text') || '开启';
    var switch_off = $layout.data('switch-off-text') || '关闭';
    var html = '<div class="module-view">';
    html += '<div class="module-view-submit-container" data-value="' + value + '" data-index="' + index + '" data-doc=".' + doc + '">';
    html += '<input type="checkbox" data-am-switch class="switch-checkbox am-switch-mini" checked="true" data-size="xs" data-on-color="success" data-off-color="warning" data-off-text="' + switch_off + '" data-on-text="' + switch_on + '" />';
    html += '<button type="button" class="am-btn am-btn-secondary am-radius am-btn-xs layout-submit module-view-submit-drag"><i class="iconfont icon-drag"></i></button>';
    html += ' <button type="button" class="am-btn am-btn-primary am-radius am-btn-xs layout-submit module-view-submit-set"><i class="iconfont icon-setup"></i></button>';
    html += ' <button type="button" class="am-btn am-btn-success am-radius am-btn-xs layout-submit module-view-submit-up"><i class="iconfont icon-angle-up"></i></button>';
    html += ' <button type="button" class="am-btn am-btn-success am-radius am-btn-xs layout-submit module-view-submit-down"><i class="iconfont icon-angle-down"></i></button>';
    html += ' <button type="button" class="am-btn am-btn-warning am-radius am-btn-xs layout-submit module-view-submit-copy"><i class="iconfont icon-copy"></i></button>';
    html += ' <button type="button" class="am-btn am-btn-danger am-radius am-btn-xs layout-submit module-view-submit-del"><i class="iconfont icon-delete"></i></button>';
    html += '</div>';
    html += '<div class="module-content module-content-type-' + value + ' ' + doc + '" data-json="' + encodeURIComponent(CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(JSON.stringify(sample.config)))) + '">';
    html += sample.html || '';
    html += '</div>';
    html += '</div>';
    return html;
}


/**
 * 模块-链接提示信息
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-06-04
 * @desc    description
 * @param   {[string]}        to_name [链接地址名称]
 */
function ModuleToPrompt (to_name) {
    Prompt(to_name || ($layout.data('url-not-set-tips') || '未设置链接地址'), 'warning');
}

/**
 * 背景色板 → 渐变/单色 CSS 值（不含属性名，仅 linear-gradient(...) 或单色）
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    description
 * @param   {[array]}         color_list [色板项 {color, color_percentage}]
 * @param   {[string]}        direction  [渐变方向，默认 90deg]
 */
function LayoutGradientCssValue (color_list, direction) {
    var list = color_list || [];
    var colors = [];
    for (var i = 0; i < list.length; i++) {
        if ((list[i] || null) != null && (list[i].color || null) != null && String(list[i].color) !== '') {
            colors.push(list[i]);
        }
    }
    if (colors.length <= 0) {
        return '';
    }
    if (colors.length === 1) {
        return colors[0].color;
    }
    // 色标挤在同一处时整条渐变看起来只有一个颜色，改成均匀拉开
    var positions = [];
    var explicit = 0;
    for (var e = 0; e < colors.length; e++) {
        if (typeof colors[e].color_percentage === 'number') {
            positions.push(colors[e].color_percentage);
            explicit++;
        } else {
            positions.push(null);
        }
    }
    var spread = explicit === 1 && positions[0] >= 100;
    if (!spread && explicit === colors.length) {
        for (var p = 1; p < positions.length; p++) {
            if (positions[p] <= positions[p - 1]) {
                spread = true;
                break;
            }
        }
    }
    if (spread) {
        for (var c = 0; c < colors.length; c++) {
            colors[c] = { color: colors[c].color, color_percentage: undefined };
        }
    }
    var dir = direction || '90deg';
    var css = 'linear-gradient(' + dir + ',';
    for (var j = 0; j < colors.length; j++) {
        var item = colors[j];
        var c = item.color || 'rgb(255 255 255 / 0%)';
        css += c;
        if (typeof item.color_percentage === 'number') {
            css += ' ' + item.color_percentage + '%';
        } else if (j === 0) {
            css += ' 0%';
        } else if (j === colors.length - 1) {
            css += ' 100%';
        } else {
            css += ' ' + Math.round((100 / (colors.length - 1)) * j) + '%';
        }
        if (j < colors.length - 1) {
            css += ',';
        }
    }
    css += ')';
    return css;
}

/**
 * 根据表单色板数据规范化 background_color（写入渐变或单色）
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    保存时把色板行字段合并进 background_color / background_color_list
 * @param   {[object]}        data [表单/配置数据]
 * @param   {[string]}        key  [字段前缀，style_ 或 style_module_]
 */
function LayoutBackgroundColorNormalize (data, key) {
    key = key || 'style_';
    var list_key = key + 'background_color_list';
    var dir_key = key + 'background_direction';
    var color_key = key + 'background_color';
    var list = [];
    var has_items = false;
    // 优先从表单动态行字段重建（保存时最准）
    for (var i = 0; i < 50; i++) {
        var ck = key + 'background_color_item_' + i;
        if (!Object.prototype.hasOwnProperty.call(data, ck)) {
            if (has_items) {
                break;
            }
            continue;
        }
        has_items = true;
        var pct_raw = data[key + 'background_color_pct_' + i];
        var pct = (pct_raw === '' || pct_raw == null) ? undefined : parseInt(pct_raw, 10);
        if (isNaN(pct)) {
            pct = undefined;
        }
        list.push({ color: data[ck] || '', color_percentage: pct });
        delete data[ck];
        delete data[key + 'background_color_pct_' + i];
    }
    if (!has_items) {
        var raw = data[list_key];
        if ((raw || null) != null && raw !== '') {
            try {
                list = (typeof raw === 'string') ? (JSON.parse(raw) || []) : raw;
            } catch (e) {
                list = [];
            }
        }
    }
    if (!Array.isArray(list) || list.length <= 0) {
        return data;
    }
    data[list_key] = JSON.stringify(list);
    var value = LayoutGradientCssValue(list, data[dir_key] || '90deg');
    if (value !== '') {
        data[color_key] = value;
    }
    return data;
}

/**
 * 打开配置弹层前：补齐色板 list / 方向默认值
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    description
 * @param   {[object]}        data [配置数据]
 */
function LayoutBackgroundColorDataPrepare (data) {
    var keys = ['style_', 'style_module_'];
    var seen = { 'style_': true, 'style_module_': true };
    if (data) {
        for (var p in data) {
            if (!Object.prototype.hasOwnProperty.call(data, p) || !/_background_color$/.test(p)) {
                continue;
            }
            var prefix = p.slice(0, p.length - 'background_color'.length);
            if (!prefix || seen[prefix]) {
                continue;
            }
            seen[prefix] = true;
            keys.push(prefix);
        }
    }
    for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if ((data[k + 'background_direction'] || null) == null || data[k + 'background_direction'] === '') {
            data[k + 'background_direction'] = '90deg';
        }
        var list_raw = data[k + 'background_color_list'] || '';
        var color_raw = data[k + 'background_color'] || '';
        if ((list_raw === '' || list_raw === '[]') && color_raw !== '') {
            // 单色直接回填一行；渐变至少保留两行占位，隐藏域仍保留渐变值
            if (String(color_raw).indexOf('gradient') >= 0) {
                data[k + 'background_color_list'] = JSON.stringify([
                    { color: '', color_percentage: undefined },
                    { color: '', color_percentage: undefined }
                ]);
            } else {
                data[k + 'background_color_list'] = JSON.stringify([{ color: color_raw, color_percentage: undefined }]);
            }
        }
    }
    LayoutGoodsTabsTrackBgPrepare(data);
    LayoutGoodsTabsItemBgPrepare(data);
    LayoutGoodsTabsRadiusPrepare(data);
    return data;
}

// 选项卡整条背景收成一条颜色或渐变
function LayoutGoodsTabsTrackBgPrepare (data, prefix) {
    if (!data) {
        return data;
    }
    if (!prefix) {
        LayoutGoodsTabsTrackBgPrepare(data, 'goods_tabs');
        LayoutGoodsTabsTrackBgPrepare(data, 'article_tabs');
        return data;
    }
    if (!Object.prototype.hasOwnProperty.call(data, prefix + '_style') && !Object.prototype.hasOwnProperty.call(data, prefix + '_track_bg') && !Object.prototype.hasOwnProperty.call(data, prefix + '_track_background_color')) {
        return data;
    }
    var k = prefix + '_track_';
    if ((data[k + 'background_direction'] || null) == null || data[k + 'background_direction'] === '') {
        data[k + 'background_direction'] = '90deg';
    }
    var list_raw = data[k + 'background_color_list'] || '';
    var color_raw = data[k + 'background_color'] || data[prefix + '_track_bg'] || '';
    if ((list_raw === '' || list_raw === '[]') && color_raw !== '') {
        data[k + 'background_color'] = color_raw;
        if (String(color_raw).indexOf('gradient') >= 0) {
            data[k + 'background_color_list'] = JSON.stringify([
                { color: '', color_percentage: undefined },
                { color: '', color_percentage: undefined }
            ]);
        } else {
            data[k + 'background_color_list'] = JSON.stringify([{ color: color_raw, color_percentage: undefined }]);
        }
    }
    return data;
}

// 每项背景、选中背景收成色板，旧的单色也能填回去
function LayoutGoodsTabsItemBgPrepare (data, prefix) {
    if (!data) {
        return data;
    }
    if (!prefix) {
        LayoutGoodsTabsItemBgPrepare(data, 'goods_tabs');
        LayoutGoodsTabsItemBgPrepare(data, 'article_tabs');
        return data;
    }
    if (!Object.prototype.hasOwnProperty.call(data, prefix + '_style') && !Object.prototype.hasOwnProperty.call(data, prefix + '_bg') && !Object.prototype.hasOwnProperty.call(data, prefix + '_bg_background_color')) {
        return data;
    }
    var keys = [prefix + '_bg', prefix + '_bg_active'];
    for (var i = 0; i < keys.length; i++) {
        var legacy_key = keys[i];
        var k = legacy_key + '_';
        if ((data[k + 'background_direction'] || null) == null || data[k + 'background_direction'] === '') {
            data[k + 'background_direction'] = '90deg';
        }
        var list_raw = data[k + 'background_color_list'] || '';
        var color_raw = data[k + 'background_color'] || data[legacy_key] || '';
        if ((list_raw === '' || list_raw === '[]') && color_raw !== '') {
            data[k + 'background_color'] = color_raw;
            if (String(color_raw).indexOf('gradient') >= 0) {
                data[k + 'background_color_list'] = JSON.stringify([
                    { color: '', color_percentage: undefined },
                    { color: '', color_percentage: undefined }
                ]);
            } else {
                data[k + 'background_color_list'] = JSON.stringify([{ color: color_raw, color_percentage: undefined }]);
            }
        }
    }
    return data;
}

// 背景值是否能直接写进样式
function LayoutCssBackground (value) {
    var color = LayoutCssColor(value);
    if (color) {
        return color;
    }
    var text = String(value || '').replace(/^\s+|\s+$/g, '');
    if (!/^linear-gradient\((90deg|180deg|45deg|315deg),/.test(text) || text.charAt(text.length - 1) !== ')') {
        return '';
    }
    if (/[;{}]|url\(|expression\(|javascript:/i.test(text) || text.length > 800) {
        return '';
    }
    return text;
}

// 把选项卡整条背景填回表单
function LayoutGoodsTabsApplyTrackBg ($form, color, prefix) {
    prefix = prefix || 'goods_tabs';
    LayoutGoodsTabsApplyBgGroup($form, prefix + '_track_', color);
}

// 把单色或渐变填进指定色板
function LayoutGoodsTabsApplyBgGroup ($form, key, color) {
    var $group = $form.find('.layout-background-color-group[data-style-key="' + key + '"]');
    if ($group.length <= 0) {
        return;
    }
    var list = (color || '') !== '' ? [{ color: color, color_percentage: undefined }] : [{ color: '', color_percentage: undefined }];
    $group.find('input[name="' + key + 'background_color_list"]').val(JSON.stringify(list));
    $group.find('input[name="' + key + 'background_color"]').val(color || '');
    $group.find('input[name="' + key + 'background_direction"]').prop('checked', false);
    var $dir = $group.find('input[name="' + key + 'background_direction"][value="90deg"]');
    $dir.prop('checked', true);
    if ($.fn.uCheck) {
        $dir.uCheck('check');
    }
    LayoutBackgroundColorFormInit($group);
}

/**
 * 背景图位置模式 → CSS（对齐 DIY）
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    0居上 1居下 2居中 3平铺 4铺满
 * @param   {[string|int]}    style_mode [位置模式]
 */
function LayoutBackgroundImagesStyleCss (style_mode) {
    switch (String(style_mode)) {
        case '1':
            return 'background-repeat:no-repeat;background-position:bottom;background-size:100% auto;';
        case '2':
            return 'background-repeat:no-repeat;background-position:center;background-size:100% auto;';
        case '3':
            // 平铺：显式 auto，避免沿用其它模式的 100%/cover 只显示一张
            return 'background-repeat:repeat;background-position:0 0;background-size:auto;';
        case '4':
            return 'background-repeat:no-repeat;background-size:cover;background-position:center;';
        default:
            return 'background-repeat:no-repeat;background-position:top;background-size:100% auto;';
    }
}

/**
 * 旧勾选字段迁移到 background_images_style
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    无新字段时按旧 cover/center/no_repeat 勾选映射为 0~4
 * @param   {[object]}        data [配置]
 * @param   {[string]}        key  [前缀，默认 style_]
 */
function LayoutBackgroundImagesStyleMigrate (data, key) {
    key = key || 'style_';
    var style_key = key + 'background_images_style';
    if ((data[style_key] || null) != null && data[style_key] !== '') {
        data[style_key] = String(data[style_key]);
        return data;
    }
    // 仅布局旧字段（无 key 前缀差异）
    if (key === 'style_') {
        if (parseInt(data.style_background_images_size_cover || 0) == 1) {
            data[style_key] = '4';
        } else if (parseInt(data.style_background_images_position_center || 0) == 1) {
            data[style_key] = '2';
        } else if (parseInt(data.style_background_images_no_repeat || 0) == 1) {
            data[style_key] = '0';
        } else {
            data[style_key] = '0';
        }
    } else {
        data[style_key] = '0';
    }
    return data;
}

/**
 * 生成背景色层 style（仅色/渐变）
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    必须单独一层 DOM，不能与背景图写在同一节点
 * @param   {[object]}        data [配置]
 * @param   {[string]}        key  [前缀]
 */
function LayoutGoodsItemBgEnsure (data, prefix) {
    if (!data) {
        return data;
    }
    prefix = prefix || 'style_';
    if (Object.prototype.hasOwnProperty.call(data, prefix + 'background_color') || Object.prototype.hasOwnProperty.call(data, prefix + 'background_color_list')) {
        return data;
    }
    data[prefix + 'background_direction'] = '90deg';
    data[prefix + 'background_color'] = '#ffffff';
    data[prefix + 'background_color_list'] = JSON.stringify([{ color: '#ffffff' }]);
    return data;
}

// 每项商品或文章的底色，渐变和清空都从这里出
function LayoutGoodsItemBackgroundStyle (data) {
    if (!data) {
        return '';
    }
    var has = Object.prototype.hasOwnProperty.call(data, 'style_background_color') || Object.prototype.hasOwnProperty.call(data, 'style_background_color_list');
    var bg = LayoutBackgroundColorStyle(data, 'style_');
    if (bg) {
        if (bg.indexOf('background-image:') === 0) {
            return 'background-color:transparent;' + bg;
        }
        return bg;
    }
    if (has) {
        return 'background-color:transparent;background-image:none;';
    }
    return '';
}

// 单色或渐变背景样式
function LayoutBackgroundColorStyle (data, key) {
    key = key || 'style_';
    LayoutBackgroundColorNormalize(data, key);
    var color = data[key + 'background_color'] || '';
    if (!color) {
        return '';
    }
    // 渐变只能用 background-image / background，background-color 无效
    if (String(color).indexOf('gradient') >= 0) {
        return 'background-image:' + color + ';';
    }
    return 'background-color:' + color + ';';
}

/**
 * 生成背景图层 style（仅图 + 位置）
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    色/渐变在上级层，本层只写 url 与 repeat/size/position
 * @param   {[object]}        data [配置]
 * @param   {[string]}        key  [前缀]
 */
function LayoutBackgroundImageStyle (data, key) {
    key = key || 'style_';
    LayoutBackgroundImagesStyleMigrate(data, key);
    var images = data[key + 'background_images'] || '';
    if (!images) {
        return '';
    }
    return LayoutBackgroundImagesStyleCss(data[key + 'background_images_style'] || '0') + 'background-image:url(' + images + ');';
}

/**
 * 写入节点 data-json（Base64 + urlencode）
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    description
 * @param   {[object]}        $doc [jQuery 节点]
 * @param   {[object]}        data [配置对象]
 */
function LayoutNodeConfigRead ($node) {
    var raw = ($node && $node.length) ? ($node.attr('data-json') || '') : '';
    if (!raw) {
        return {};
    }
    try {
        return JSON.parse(CryptoJS.enc.Base64.parse(decodeURIComponent(raw)).toString(CryptoJS.enc.Utf8)) || {};
    } catch (e) {
        return {};
    }
}

// 布局、容器、模块各自一个编号；已有编号不换，复制时另行换新
function LayoutNodeI18nId ($node) {
    if (!$node || $node.length <= 0) {
        return '';
    }
    var cfg = LayoutNodeConfigRead($node);
    var id = LayoutI18nStableId(cfg.i18n_id);
    if (String(cfg.i18n_id || '') !== id) {
        cfg.i18n_id = id;
        LayoutWriteDataJson($node, cfg);
    }
    $node.attr('data-i18n-owner', id);
    return id;
}

// 复制后换新编号，条目上的多语言编号也换，避免和原来共用翻译
function LayoutNodeI18nIdRenew ($node) {
    if (!$node || $node.length <= 0) {
        return '';
    }
    var cfg = LayoutNodeConfigRead($node);
    LayoutConfigListI18nRenew(cfg);
    cfg.i18n_id = LayoutI18nStableId('');
    LayoutWriteDataJson($node, cfg);
    return cfg.i18n_id;
}

function LayoutConfigListI18nRenew (cfg) {
    if (!cfg || typeof cfg !== 'object') {
        return;
    }
    var i;
    if ($.isArray(cfg.data_list)) {
        for (i = 0; i < cfg.data_list.length; i++) {
            var row = cfg.data_list[i];
            if (!row || typeof row !== 'object') {
                continue;
            }
            if (row.title_i18n) { row.title_i18n = LayoutI18nStableId(''); }
            if (row.desc_i18n) { row.desc_i18n = LayoutI18nStableId(''); }
            if (row.content_i18n) { row.content_i18n = LayoutI18nStableId(''); }
        }
    }
    if ($.isArray(cfg.tabs)) {
        for (i = 0; i < cfg.tabs.length; i++) {
            if (cfg.tabs[i] && cfg.tabs[i].name_i18n) {
                cfg.tabs[i].name_i18n = LayoutI18nStableId('');
            }
        }
    }
    if ($.isArray(cfg.keywords_list)) {
        for (i = 0; i < cfg.keywords_list.length; i++) {
            if (cfg.keywords_list[i] && cfg.keywords_list[i].keywords_i18n) {
                cfg.keywords_list[i].keywords_i18n = LayoutI18nStableId('');
            }
        }
    }
}

// 多语言弹窗打开时盖住左侧设置和已打开的小弹窗，关闭后还原
function LayoutI18nModalRaise () {
    var $modal = $('#common-i18n-modal');
    if ($modal.length <= 0) {
        return;
    }
    var $layers = $('.module-offcanvas-container.am-modal-active, .am-modal.offcanvas-child-over.am-modal-active, .am-popup.offcanvas-child-over.am-modal-active, #modal-module-pages-select.am-modal-active');
    if ($layers.length <= 0) {
        return;
    }
    $modal.addClass('i18n-over-layout');
    $layers.addClass('i18n-under-locked');
    var inst = $modal.data('amui.modal');
    var $dim = (inst && inst.dimmer && inst.dimmer.$element) ? inst.dimmer.$element : $('.am-dimmer').last();
    if ($dim && $dim.length) {
        $dim.addClass('i18n-over-layout-dimmer');
    }
}

function LayoutI18nModalLower () {
    $('#common-i18n-modal').removeClass('i18n-over-layout');
    $('.i18n-under-locked').removeClass('i18n-under-locked');
    $('.am-dimmer.i18n-over-layout-dimmer').removeClass('i18n-over-layout-dimmer');
}

function LayoutI18nModalStackInit () {
    if (window.__layoutI18nModalStackBound) {
        return;
    }
    window.__layoutI18nModalStackBound = true;
    $(document).on('open.modal.amui', '#common-i18n-modal', function () {
        setTimeout(LayoutI18nModalRaise, 0);
    });
    $(document).on('closed.modal.amui', '#common-i18n-modal', function () {
        LayoutI18nModalLower();
    });
}

function LayoutI18nOwnersEnsureAll () {
    $('.layout-container .layout-view').each(function () {
        var $view = $(this);
        var $children = $view.children('.layout-content-children');
        if ($children.length) {
            LayoutNodeI18nId($children);
        }
        $view.find('.layout-content-container').each(function () {
            LayoutNodeI18nId($(this));
        });
        $view.find('.module-view > .module-content').each(function () {
            LayoutNodeI18nId($(this));
        });
    });
}

// 模块里只有一条的文案，按模块编号 + 栏位存，不按原文
function LayoutModuleI18nFieldsBind ($form, type, ownerId) {
    var slots = {
        search: { content_placeholder: 1, content_button_text: 2 },
        coupon: { coupon_btn_text: 1, coupon_strip_title: 2, coupon_strip_desc: 3 },
        title: { content_title: 1, content_title_vice: 2, content_title_more: 3 },
        notice: { content_title: 1, content_text: 2, content_title_more: 3 },
        'rich-text': { content_html: 1 },
        custom: { custom: 1 }
    };
    var map = slots[type];
    if (!map || !(parseInt(ownerId, 10) > 0) || !$form || $form.length <= 0) {
        return;
    }
    var base = (type === 'rich-text' || type === 'custom') ? 'design_layout_html' : 'design_layout_text';
    for (var name in map) {
        $form.find('[name="' + name + '"]').attr('data-i18n-field', base + '_' + ownerId + '_' + map[name]).removeAttr('data-i18n-content');
    }
}

function LayoutWriteDataJson ($doc, data) {
    if (!$doc || $doc.length <= 0) {
        return;
    }
    if (data && typeof data === 'object' && !$.isArray(data)) {
        if (!(parseInt(data.i18n_id, 10) > 0)) {
            var old = {};
            try {
                var raw = $doc.attr('data-json') || '';
                if (raw) {
                    old = JSON.parse(CryptoJS.enc.Base64.parse(decodeURIComponent(raw)).toString(CryptoJS.enc.Utf8)) || {};
                }
            } catch (e) {}
            data.i18n_id = LayoutI18nStableId(old.i18n_id);
        }
        $doc.attr('data-i18n-owner', data.i18n_id);
    }
    $doc.attr('data-json', encodeURIComponent(CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(JSON.stringify(data)))));
    LayoutShowTimePaint();
}

/**
 * 设置弹窗里的表单
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-12-08
 * @desc    传入的是弹窗外层，时间行必须进到里面的 form，不能插在弹窗标题外面
 */
function LayoutShowTimeForm ($root) {
    if (!$root || $root.length <= 0) {
        return $();
    }
    if ($root.is('form')) {
        return $root;
    }
    var $form = $root.find('.am-popup-bd > form').first();
    if ($form.length <= 0) {
        $form = $root.find('form').first();
    }
    return $form;
}

/**
 * 给还没有显示时间的设置弹窗补上同一行
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-12-08
 * @desc    布局弹窗里已有这行，模块和插件弹窗从那里复制到表单最上面
 */
function LayoutShowTimeEnsure ($root) {
    var $form = LayoutShowTimeForm($root);
    if ($form.length <= 0 || $form.children('.layout-show-time').length > 0) {
        return;
    }
    var $outside = $root.children('.layout-show-time').first();
    if ($outside.length > 0) {
        $form.prepend($outside);
        return;
    }
    var $src = $('#offcanvas-layout-config form > .layout-show-time').first();
    if ($src.length <= 0 || $src.closest('form')[0] === $form[0]) {
        return;
    }
    var $clone = $src.clone(false);
    $clone.find('input').val('');
    $clone.removeClass('am-hide');
    $form.prepend($clone);
}

/**
 * 打开设置时回填显示时间；容器设置不使用这段
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-12-08
 * @desc    description
 */
function LayoutShowTimeFormOpen ($form, json, visible) {
    LayoutShowTimeEnsure($form);
    if (!json || typeof json !== 'object') {
        json = {};
    }
    var $box = $form.find('.layout-show-time').first();
    if ($box.length <= 0) {
        return json;
    }
    $box.toggleClass('am-hide', !visible);
    if (visible) {
        if (json.time_start === undefined || json.time_start === null) {
            json.time_start = '';
        }
        if (json.time_end === undefined || json.time_end === null) {
            json.time_end = '';
        }
    } else {
        json.time_start = '';
        json.time_end = '';
    }
    return json;
}

/**
 * 显示时间当前状态：wait 未到，end 已过，空为正在显示或未设置
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-12-08
 * @desc    description
 */
function LayoutShowTimeFlag (config) {
    if (!config) {
        return '';
    }
    var start_text = $.trim(config.time_start || '');
    var end_text = $.trim(config.time_end || '');
    if (!start_text && !end_text) {
        return '';
    }
    var start = start_text ? Date.parse(start_text.replace(/-/g, '/')) : NaN;
    var end = end_text ? Date.parse(end_text.replace(/-/g, '/')) : NaN;
    if (!isNaN(start) && !isNaN(end) && start > end) {
        return 'end';
    }
    var now = Date.now();
    if (!isNaN(start) && start > now) {
        return 'wait';
    }
    if (!isNaN(end) && end < now) {
        return 'end';
    }
    return '';
}

/**
 * 设计器里标出未到或已过显示时间的布局和模块，方便继续修改
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-12-08
 * @desc    description
 */
function LayoutShowTimePaint () {
    if (!$layout || $layout.length <= 0) {
        return;
    }
    var wait_text = $layout.data('show-time-wait') || '未到显示时间';
    var end_text = $layout.data('show-time-passed') || '已过显示时间';
    $layout.find('.layout-view').each(function () {
        var $view = $(this);
        var flag = LayoutShowTimeFlag(LayoutNodeConfigRead($view.children('.layout-content-children')));
        $view.removeClass('layout-show-time-wait layout-show-time-end');
        $view.children('.layout-show-time-badge').remove();
        if (flag) {
            $view.addClass('layout-show-time-' + flag);
            $view.append('<span class="layout-show-time-badge">' + (flag === 'wait' ? wait_text : end_text) + '</span>');
        }
    });
    $layout.find('.module-view').each(function () {
        var $view = $(this);
        var flag = LayoutShowTimeFlag(LayoutNodeConfigRead($view.children('.module-content')));
        $view.removeClass('layout-show-time-wait layout-show-time-end');
        $view.children('.layout-show-time-badge').remove();
        if (flag) {
            $view.addClass('layout-show-time-' + flag);
            $view.append('<span class="layout-show-time-badge">' + (flag === 'wait' ? wait_text : end_text) + '</span>');
        }
    });
}

/**
 * 写入 frontend_config 双层背景字段
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    style 不含背景（由 StyleBaseHandle 保证）；色/图分字段，使用端统一「外层色 + 绝对定位空图层」
 * @param   {[object]}        data [配置，写回 frontend_config]
 * @param   {[object]}        cfg  [已有 frontend_config，会合并 bg_*]
 * @param   {[string]}        key  [背景字段前缀]
 */
function LayoutFrontendConfigWithBg (data, cfg, key) {
    key = key || 'style_';
    cfg = cfg || {};
    var color = LayoutBackgroundColorStyle(data, key);
    var image = LayoutBackgroundImageStyle(data, key);
    cfg.bg_color_style = color;
    cfg.bg_image_style = image;
    data.frontend_config = cfg;
    data['frontend_config'] = cfg;
    return cfg;
}

/**
 * 确保容器下有且仅有一个空的背景图层
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    绝对定位叠在色层上，不包裹内容；历史误包会先 unwrap
 * @param   {[object]}        $box                   [外层容器 jQuery]
 * @param   {[string]}        insert_after_selector  [可选，插在该子节点之后]
 */
function LayoutEnsureEmptyBgImageLayer ($box, insert_after_selector) {
    if (!$box || $box.length <= 0) {
        return $();
    }
    // 历史误包：图层里还有内容时拆开
    $box.children('.layout-bg-image-layer').each(function () {
        var $layer = $(this);
        if ($layer.children().length > 0) {
            $layer.children().unwrap();
        }
    });
    var $layers = $box.children('.layout-bg-image-layer');
    if ($layers.length <= 0) {
        var html = '<div class="layout-bg-image-layer"></div>';
        var $after = insert_after_selector ? $box.children(insert_after_selector).first() : $();
        if ($after.length > 0) {
            $after.after(html);
        } else {
            $box.prepend(html);
        }
        $layers = $box.children('.layout-bg-image-layer');
    }
    $layers.slice(1).remove();
    return $box.children('.layout-bg-image-layer').first().empty();
}

/**
 * 模块预览 DOM：外层色 + 绝对定位空图层
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    与布局/DIY 双层背景结构一致
 * @desc    色写在容器自身，图写在绝对定位空图层
 * @param   {[object]}        $doc [模块内容根节点]
 * @param   {[object]}        data [配置]
 * @param   {[string]}        key  [背景字段前缀]
 */
function LayoutAdminApplyModuleBgLayers ($doc, data, key) {
    key = key || 'style_';
    if (!$doc || $doc.length <= 0) {
        return;
    }
    var $box = $doc.children().first();
    if ($box.length <= 0) {
        return;
    }
    var color = LayoutBackgroundColorStyle(data, key);
    var image = LayoutBackgroundImageStyle(data, key);
    // 容器 style 由各模块处理器通过 StyleBaseHandle 重新生成（本身不含背景），直接追加背景色即可
    $box.attr('style', ($box.attr('style') || '') + color);
    LayoutEnsureEmptyBgImageLayer($box).attr('style', image);
}

/**
 * 根据配置推断背景字段前缀
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    模块用 style_module_，布局/容积用 style_
 * @param   {[object]}        data [配置]
 */
function LayoutBgStyleKeyFromData (data) {
    if (!data) {
        return 'style_';
    }
    if ((data.style_module_background_color || null) != null ||
        (data.style_module_background_images || null) != null ||
        (data.style_module_background_color_list || null) != null ||
        (data.style_module_background_direction || null) != null) {
        return 'style_module_';
    }
    return 'style_';
}

/**
 * 模块保存收尾：补齐双层背景 + 预览 DOM 分层 + 写 data-json
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    各 FormBackModule* 保存后统一调用
 * @param   {[object]}        $doc [模块内容根节点]
 * @param   {[object]}        data [配置]
 * @param   {[string]}        key  [可选背景前缀，默认自动推断]
 */
function LayoutModuleSaveFinish ($doc, data, key) {
    key = key || LayoutBgStyleKeyFromData(data);
    // 用户真实保存后不再是示例数据
    if (data) {
        delete data.is_sample;
        data.time_start = $.trim(data.time_start || '');
        data.time_end = $.trim(data.time_end || '');
        if (!data.time_start) {
            delete data.time_start;
        }
        if (!data.time_end) {
            delete data.time_end;
        }
    }
    LayoutBackgroundColorNormalize(data, 'style_anim_hbg_button_');
    LayoutFrontendConfigWithBg(data, data.frontend_config || data['frontend_config'] || {}, key);
    LayoutAdminApplyModuleBgLayers($doc, data, key);
    LayoutWriteDataJson($doc, data);
    if (window.LayoutAnimPaint) {
        window.LayoutAnimPaint($doc, data);
    }
}

/**
 * 背景图上传预览回填 + 位置按钮组选中态
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    description
 * @param   {[object]}        $scope [弹层/表单作用域]
 * @param   {[object]}        data   [配置]
 * @param   {[string]}        key    [前缀]
 */
function LayoutBackgroundImagesFormFill ($scope, data, key) {
    key = key || 'style_';
    if (!$scope || $scope.length <= 0) {
        return data;
    }
    LayoutBackgroundImagesStyleMigrate(data, key);
    var name = key + 'background_images';
    var $ul = $scope.find('ul.layout-style-background-images-view[data-form-name="' + name + '"]');
    if ($ul.length <= 0) {
        $ul = $scope.find('ul.layout-style-background-images-view').first();
    }
    if ($ul.length > 0) {
        var $compose = $ul.find('li.plug-file-upload-submit');
        if ($compose.length <= 0) {
            $ul.html('<li class="plug-file-upload-submit" data-view-tag="ul.layout-style-background-images-view"><i class="iconfont icon-add"></i></li>');
            $compose = $ul.find('li.plug-file-upload-submit');
        }
        var images = data[name] || null;
        if (images == null || images === '') {
            $compose.html('<i class="iconfont icon-add"></i>');
        } else {
            $compose.html('<input type="text" name="' + name + '" value="' + images + '" /><img src="' + images + '" /><i class="iconfont icon-close"></i><i class="iconfont icon-eye"></i>');
        }
    }
    return data;
}

/**
 * 弹层内所有背景图回填（兼容 style_ / style_module_）
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    description
 * @param   {[object]}        $scope [弹层作用域]
 * @param   {[object]}        data   [配置]
 */
function LayoutOffcanvasBackgroundImagesFill ($scope, data) {
    if (!$scope || $scope.length <= 0 || !data) {
        return data;
    }
    var keys = {};
    $scope.find('ul.layout-style-background-images-view').each(function () {
        var form_name = $(this).attr('data-form-name') || 'style_background_images';
        var key = String(form_name).replace(/background_images$/, '');
        if (!keys[key]) {
            keys[key] = 1;
            LayoutBackgroundImagesFormFill($scope, data, key);
        }
    });
    LayoutBgImagesStyleBtnsSync($scope);
    return data;
}

/**
 * 同步背景图位置按钮组 am-active
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    FormDataFill 后调用，保证按钮高亮与 radio 一致
 * @param   {[object]}        $scope [作用域，默认 document]
 */
function LayoutBgImagesStyleBtnsSync ($scope) {
    ($scope || $(document)).find('.layout-bg-images-style-btns').each(function () {
        var $g = $(this);
        $g.find('label.am-btn').removeClass('am-active');
        var $checked = $g.find('input[type="radio"]:checked').closest('label.am-btn');
        if ($checked.length > 0) {
            $checked.addClass('am-active');
        } else {
            $g.find('input[type="radio"]').first().prop('checked', true).closest('label.am-btn').addClass('am-active');
        }
    });
}

/**
 * 布局设置按钮 → 拿到 layout-content-children
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    兼容历史「内容被包进背景图层」结构，必要时 unwrap
 * @param   {[object]}        $btn [设置按钮 jQuery]
 */
function LayoutResolveContentChildren ($btn) {
    var $view = ($btn && $btn.length) ? $btn.closest('.layout-view') : $();
    if ($view.length <= 0) {
        return $();
    }
    // 标准结构：layout-view > layout-content-children（图层是兄弟空节点）
    var $children = $view.children('.layout-content-children');
    if ($children.length <= 0) {
        // 兼容历史误包：layout-view > layer > content-children
        $children = $view.children('.layout-bg-image-layer').children('.layout-content-children');
        if ($children.length > 0) {
            $children.unwrap();
            $children = $view.children('.layout-content-children');
        }
    }
    if ($children.length <= 0) {
        $children = $view.find('.layout-content-children').first();
    }
    return $children;
}

/**
 * 读取布局内容层 data-json
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    兼容误写到背景图层上的 data-json，读到后迁回内容层
 * @param   {[object]}        $children [layout-content-children]
 */
function LayoutReadContentChildrenJson ($children) {
    if (!$children || $children.length <= 0) {
        return null;
    }
    var raw = $children.attr('data-json') || null;
    if (raw == null || raw === '') {
        var $view = $children.closest('.layout-view');
        var $layer = $view.children('.layout-bg-image-layer').first();
        if ($layer.length > 0) {
            raw = $layer.attr('data-json') || null;
            if (raw != null && raw !== '') {
                $children.attr('data-json', raw);
                $layer.removeAttr('data-json');
            }
        }
    }
    if (raw == null || raw === '') {
        return null;
    }
    try {
        return JSON.parse(CryptoJS.enc.Base64.parse(decodeURIComponent(raw)).toString(CryptoJS.enc.Utf8)) || null;
    } catch (e) {
        return null;
    }
}

/**
 * 渲染多色背景色板一行 HTML
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    description
 * @param   {[string]}        style_key [前缀]
 * @param   {[int]}           index     [行下标]
 * @param   {[object]}        item      [{color, color_percentage}]
 */
function LayoutBackgroundColorRowHtml (style_key, index, item) {
    item = item || {};
    var color = item.color || '';
    var pct = (typeof item.color_percentage === 'number') ? item.color_percentage : '';
    var name_color = style_key + 'background_color_item_' + index;
    var name_pct = style_key + 'background_color_pct_' + index;
    var html = '<div class="layout-bg-color-item" data-index="' + index + '">';
    html += '<div class="colorpicker-container">';
    html += '<input type="hidden" name="' + name_color + '" value="' + color + '" />';
    html += '<div class="colorpicker-submit" data-color-tag="input[name=\'' + name_color + '\']" data-color-style="background-color" data-color="' + color + '"></div>';
    html += '<img class="imitate-colorpicker-submit" src="' + (__attachment_host__ || '') + '/static/common/images/colorpicker.png" width="24" height="24" />';
    html += '</div>';
    html += '<div class="layout-bg-color-pct am-input-group am-input-group-sm">';
    html += '<input type="number" name="' + name_pct + '" value="' + pct + '" min="0" max="100" class="am-form-field am-radius" placeholder="' + ($layout.data('background-color-percent-name') || '百分比') + '" />';
    html += '<span class="am-input-group-label am-radius">%</span>';
    html += '</div>';
    if (index === 0) {
        html += '<a href="javascript:;" class="layout-bg-color-reset am-icon-refresh" title="' + ($layout.data('background-color-reset-name') || '重置') + '"></a>';
    } else {
        html += '<a href="javascript:;" class="layout-bg-color-del iconfont icon-close" title="' + ($layout.data('del-title') || '删除') + '"></a>';
    }
    html += '</div>';
    return html;
}

/**
 * 从色板 DOM 同步 list / color 隐藏域
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    description
 * @param   {[object]}        $group [.layout-background-color-group]
 */
function LayoutBackgroundColorSyncGroup ($group) {
    if (!$group || $group.length <= 0) {
        return;
    }
    var style_key = $group.attr('data-style-key') || 'style_';
    var list = [];
    $group.find('.layout-bg-color-item').each(function () {
        var $item = $(this);
        var color = $item.find('input[name$="_background_color_item_' + $item.attr('data-index') + '"]').val() || '';
        // 兼容按实际 name 读取
        var $color_input = $item.find('.colorpicker-container > input[type="hidden"]').first();
        if ($color_input.length) {
            color = $color_input.val() || '';
        }
        var pct_val = $item.find('input[type="number"]').val();
        var pct = (pct_val === '' || pct_val == null) ? undefined : parseInt(pct_val, 10);
        if (isNaN(pct)) {
            pct = undefined;
        }
        list.push({ color: color, color_percentage: pct });
    });
    var direction = $group.find('input[name="' + style_key + 'background_direction"]:checked').val() || '90deg';
    $group.find('input[name="' + style_key + 'background_color_list"]').val(JSON.stringify(list));
    $group.find('input[name="' + style_key + 'background_color"]').val(LayoutGradientCssValue(list, direction));
}

/**
 * 初始化弹层内多色背景色板
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    description
 * @param   {[object]}        $scope [弹层作用域，默认 $layout]
 */
function LayoutBackgroundColorFormInit ($scope) {
    ($scope || $layout).find('.layout-background-color-group').addBack('.layout-background-color-group').each(function () {
        var $group = $(this);
        var style_key = $group.attr('data-style-key') || 'style_';
        var $color_input = $group.find('input[name="' + style_key + 'background_color"]');
        var keep_color = $color_input.val() || '';
        var list = [];
        var raw = $group.find('input[name="' + style_key + 'background_color_list"]').val() || '';
        if (raw !== '') {
            try {
                list = JSON.parse(raw) || [];
            } catch (e) {
                list = [];
            }
        }
        if (!Array.isArray(list)) {
            list = [];
        }
        var has_valid_color = false;
        for (var vi = 0; vi < list.length; vi++) {
            if ((list[vi] || null) != null && String(list[vi].color || '') !== '') {
                has_valid_color = true;
                break;
            }
        }
        if (!has_valid_color) {
            if (keep_color.indexOf('gradient') >= 0) {
                // 仅有渐变字符串、无色板时：占位两行，并在 sync 后还原渐变，避免回显丢失
                list = [{ color: '', color_percentage: undefined }, { color: '', color_percentage: undefined }];
            } else {
                list = [{ color: keep_color, color_percentage: undefined }];
            }
        }
        var $list = $group.find('.layout-bg-color-list');
        $list.html('');
        for (var i = 0; i < list.length; i++) {
            $list.append(LayoutBackgroundColorRowHtml(style_key, i, list[i]));
        }
        LayoutBackgroundColorSyncGroup($group);
        // sync 用色板重建颜色；若色板为空占位，保留原渐变值
        var synced = $color_input.val() || '';
        if (keep_color.indexOf('gradient') >= 0 && (synced === '' || synced.indexOf('gradient') < 0)) {
            $color_input.val(keep_color);
        }
        // 取色器初始化
        if (typeof ColorPickerInit === 'function') {
            ColorPickerInit();
        }
        ModuleColorpickerHandle($group);
    });
}

/**
 * 重建色板行索引（增删行后）
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    description
 * @param   {[object]}        $group [.layout-background-color-group]
 */
function LayoutBackgroundColorRebuild ($group) {
    var style_key = $group.attr('data-style-key') || 'style_';
    var list = [];
    $group.find('.layout-bg-color-item').each(function () {
        var $item = $(this);
        var color = $item.find('.colorpicker-container > input[type="hidden"]').val() || '';
        var pct_val = $item.find('input[type="number"]').val();
        var pct = (pct_val === '' || pct_val == null) ? undefined : parseInt(pct_val, 10);
        if (isNaN(pct)) {
            pct = undefined;
        }
        list.push({ color: color, color_percentage: pct });
    });
    var $list = $group.find('.layout-bg-color-list');
    $list.html('');
    for (var i = 0; i < list.length; i++) {
        $list.append(LayoutBackgroundColorRowHtml(style_key, i, list[i]));
    }
    if (list.length <= 0) {
        $list.append(LayoutBackgroundColorRowHtml(style_key, 0, { color: '', color_percentage: undefined }));
    }
    LayoutBackgroundColorSyncGroup($group);
    if (typeof ColorPickerInit === 'function') {
        ColorPickerInit();
    }
    ModuleColorpickerHandle($group);
}

/**
 * 基础样式处理
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-06-09
 * @desc    description
 * @param   {[object]}        data          [数据]
 * @param   {[string]}        key           [key]
 * @param   {[array]}         replace_rules [替换规则]
 * @param   {[array]}         exclude       [排除css]
 */
function StyleBaseHandle (data, key, replace_rules, exclude) {
    // 多色背景先规范化到 background_color
    LayoutBackgroundColorNormalize(data, key);

    // 样式容器
    var style = '';

    // 上下左右处理
    // 边线类型、边线、外边距、内边距
    var arr = [
        {
            "type": "border_style",
            "css": "border-style",
            "unit": "",
            "value": ""
        },
        {
            "type": "border_width",
            "css": "border-width",
            "unit": "px",
            "value": 0
        },
        {
            "type": "margin",
            "css": "margin",
            "unit": "px",
            "value": 0
        },
        {
            "type": "padding",
            "css": "padding",
            "unit": "px",
            "value": 0
        }
    ];
    for (var i in arr) {
        var type = arr[i]['type'];
        var value = arr[i]['value'];
        var unit = arr[i]['unit'];
        var t_raw = data[key + type + '_top'];
        var r_raw = data[key + type + '_right'];
        var b_raw = data[key + type + '_bottom'];
        var l_raw = data[key + type + '_left'];
        // 四边都未填时不写入样式，避免空值被当成 0 污染配置
        var has_side = false;
        var raw_sides = [t_raw, r_raw, b_raw, l_raw];
        for (var rsi = 0; rsi < raw_sides.length; rsi++) {
            if (raw_sides[rsi] !== undefined && raw_sides[rsi] !== null && raw_sides[rsi] !== '') {
                has_side = true;
                break;
            }
        }
        if (!has_side) {
            continue;
        }
        var t = (t_raw === undefined || t_raw === null || t_raw === '') ? value : t_raw;
        var r = (r_raw === undefined || r_raw === null || r_raw === '') ? value : r_raw;
        var b = (b_raw === undefined || b_raw === null || b_raw === '') ? value : b_raw;
        var l = (l_raw === undefined || l_raw === null || l_raw === '') ? value : l_raw;
        if ((exclude || null) != null) {
            if (exclude.indexOf(arr[i]['css']) != -1) {
                continue;
            }
        }
        style += arr[i]['css'] + ':' + t + unit + ' ' + r + unit + ' ' + b + unit + ' ' + l + unit + ';';
    }

    // 圆角四角（优先），兼容旧统一字段
    if ((exclude || null) == null || exclude.indexOf('border-radius') == -1) {
        var rtl = data[key + 'border_radius_top_left'];
        var rtr = data[key + 'border_radius_top_right'];
        var rbr = data[key + 'border_radius_bottom_right'];
        var rbl = data[key + 'border_radius_bottom_left'];
        var has_corner = (rtl !== undefined && rtl !== null && rtl !== '') ||
            (rtr !== undefined && rtr !== null && rtr !== '') ||
            (rbr !== undefined && rbr !== null && rbr !== '') ||
            (rbl !== undefined && rbl !== null && rbl !== '');
        if (has_corner) {
            style += 'border-radius:' + (parseInt(rtl, 10) || 0) + 'px ' + (parseInt(rtr, 10) || 0) + 'px ' + (parseInt(rbr, 10) || 0) + 'px ' + (parseInt(rbl, 10) || 0) + 'px;';
            // 圆角需裁切子元素，否则图片直角会跑出圆角外
            if (style.indexOf('overflow:') === -1) {
                style += 'overflow:hidden;';
            }
        } else if ((data[key + 'border_radius'] || null) != null) {
            style += 'border-radius:' + data[key + 'border_radius'] + 'px;';
            if (style.indexOf('overflow:') === -1) {
                style += 'overflow:hidden;';
            }
        }
    }

    // 单个处理（已有四边值时跳过同名字段，避免覆盖；背景色/图单独分层合成）
    var arr2 = [
        { type: "border_style", css: "border-style", unit: "" },
        { type: "border_width", css: "border-width", unit: "px" },
        { type: "border_color", css: "border-color", unit: "" },
        { type: "color", css: "color", unit: "" },
        { type: "align", css: "text-align", unit: "" },
        { type: "font_size", css: "font-size", unit: "px" },
        { type: "margin", css: "margin", unit: "px" },
        { type: "padding", css: "padding", unit: "px" },
        { type: "height", css: "height", unit: "px" },
        { type: "width", css: "width", unit: "px" },
        { type: "max_height", css: "max-height", unit: "px" },
        { type: "max_width", css: "max-width", unit: "px" }
    ];
    var side_types = ['border_style', 'border_width', 'margin', 'padding'];
    for (var i in arr2) {
        if (side_types.indexOf(arr2[i]['type']) != -1 && StyleHasSideValues(data, key, arr2[i]['type'])) {
            continue;
        }
        if ((data[key + arr2[i]['type']] || null) != null) {
            if ((exclude || null) == null || exclude.indexOf(arr2[i]['css']) == -1) {
                // 样式值
                var v = data[key + arr2[i]['type']] + arr2[i]['unit'];

                // 替换规则
                // rules {"field":{"value":"hello","var":"var"}}
                if ((replace_rules || null) != null && (replace_rules[arr2[i]['type']] || null) != null) {
                    var rules = replace_rules[arr2[i]['type']];
                    var reg = new RegExp(rules['var'], 'g');
                    v = rules['value'].replace(reg, data[key + arr2[i]['type']]);
                }
                style += arr2[i]['css'] + ':' + v + ';';
            }
        }
    }

    // 容器高度按小屏 / 中屏 / 大屏写入变量，旧的单一高度仍走上面的 height
    style = LayoutScreenHeightApply(style, data, key, exclude);

    // 背景色/图不写进同一 style：使用端必须双层 DOM（色一层、图一层），见 LayoutBackgroundColorStyle / LayoutBackgroundImageStyle
    return style;
}

// 容器高度：只写出填过的档。小屏空时跟随中屏，中屏或大屏空着就保持自动
function LayoutScreenHeightPx (v) {
    if (v === undefined || v === null || v === '' || isNaN(parseInt(v, 10))) {
        return null;
    }
    var n = parseInt(v, 10);
    if (n < 0) {
        n = 0;
    }
    if (n > 6000) {
        n = 6000;
    }
    return n;
}

function LayoutScreenHeightApply (style, data, key, exclude) {
    if ((exclude || null) != null && exclude.indexOf('height') != -1) {
        return style;
    }
    var sm = LayoutScreenHeightPx(data[key + 'height_sm']);
    var md = LayoutScreenHeightPx(data[key + 'height_md']);
    var lg = LayoutScreenHeightPx(data[key + 'height_lg']);
    // 三档都空时，旧的单一高度只当作中屏；小屏、大屏没填就保持自动
    if (sm == null && md == null && lg == null) {
        md = LayoutScreenHeightPx(data[key + 'height']);
    }
    var vars = '';
    if (sm != null) {
        vars += '--mf-h-sm:' + sm + 'px;';
    }
    if (md != null) {
        vars += '--mf-h-md:' + md + 'px;';
    }
    if (lg != null) {
        vars += '--mf-h-lg:' + lg + 'px;';
    }
    if (!vars) {
        return style;
    }
    style = String(style || '').replace(/(?:^|;)\s*height\s*:[^;]*/g, '').replace(/;;+/g, ';').replace(/^\s*;\s*/, '');
    if (style && style.slice(-1) !== ';') {
        style += ';';
    }
    return style + vars;
}

// 打开配置时，旧的单一高度填进三档，已经分开设过的不再覆盖
function LayoutAnimLegacyParts (json) {
    if (!json || typeof json !== 'object') {
        return json;
    }
    var parts = ['module', 'tab', 'item', 'image', 'title', 'desc', 'vice', 'button'];
    var has = parts.some(function (part) {
        return Object.prototype.hasOwnProperty.call(json, 'anim_enter_' + part) || Object.prototype.hasOwnProperty.call(json, 'anim_hover_' + part);
    });
    if (has) {
        return json;
    }
    var enter = json.anim_enter || '';
    var hover = json.anim_hover || '';
    if (!enter && !hover) {
        return json;
    }
    var enter_scope = json.anim_enter_scope || json.anim_scope || 'module';
    var hover_scope = json.anim_hover_scope || '';
    if (!hover_scope && hover) {
        if (hover === 'underline' || hover === 'color') {
            hover_scope = 'title';
        } else if (hover === 'zoom' || hover === 'zoomout' || hover === 'shine') {
            hover_scope = 'image';
        } else if (hover === 'border') {
            hover_scope = 'item';
        } else {
            hover_scope = json.anim_scope === 'item' ? 'item' : 'title';
        }
    }
    if (enter && parts.indexOf(enter_scope) >= 0) {
        json['anim_enter_' + enter_scope] = enter;
        json['anim_enter_speed_' + enter_scope] = json.anim_enter_speed || json.anim_speed || 'mid';
    }
    if (hover && parts.indexOf(hover_scope) >= 0) {
        json['anim_hover_' + hover_scope] = hover;
        json['anim_hover_speed_' + hover_scope] = json.anim_hover_speed || json.anim_speed || 'mid';
    }
    return json;
}
function LayoutAnimPartSpeedSync ($root) {
    $root.find('.layout-anim-part').each(function () {
        var $part = $(this);
        var part = $part.attr('data-anim-part') || '';
        [['enter', 'anim_enter_'], ['hover', 'anim_hover_']].forEach(function (pair) {
            var $row = $part.find('.layout-anim-' + pair[0] + '-speed-row');
            if (!$row.length) {
                return;
            }
            var val = $part.find('input[name$="' + pair[1] + part + '"]:checked').val() || '';
            $row.toggleClass('am-hide', val === '');
        });
        var hover = $part.find('input[name$="anim_hover_' + part + '"]:checked').val() || '';
        $part.find('.layout-anim-hover-border-row').toggleClass('am-hide', hover !== 'border');
        $part.find('.layout-anim-hover-text-row').toggleClass('am-hide', hover !== 'color');
        $part.find('.layout-anim-hover-fill-row').toggleClass('am-hide', hover !== 'color');
        $part.find('.layout-anim-hover-border-row input[type="hidden"], .layout-anim-hover-text-row input[type="hidden"]').each(function () {
            var $input = $(this);
            var in_border = $input.closest('.layout-anim-hover-border-row').length > 0;
            var in_text = $input.closest('.layout-anim-hover-text-row').length > 0 && $input.closest('.layout-anim-hover-fill-row').length === 0;
            var shared = in_border && $part.find('.layout-anim-hover-text-row input[type="hidden"]').length === 0;
            var show_border = hover === 'border' && in_border;
            var show_text = hover === 'color' && (in_text || shared);
            if (show_border || show_text) {
                $input.attr('required', 'required');
            } else {
                $input.removeAttr('required');
            }
        });
    });
}
function LayoutHeightScreenFormFill (data) {
    if (!data || typeof data !== 'object') {
        return data;
    }
    var empty = function (v) {
        return v === undefined || v === null || v === '';
    };
    for (var k in data) {
        if (!Object.prototype.hasOwnProperty.call(data, k) || !/height$/.test(k) || empty(data[k])) {
            continue;
        }
        if (empty(data[k + '_sm']) && empty(data[k + '_md']) && empty(data[k + '_lg'])) {
            data[k + '_sm'] = data[k];
            data[k + '_md'] = data[k];
            data[k + '_lg'] = data[k];
        }
    }
    return data;
}

/**
 * 表单回调数据列表处理
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2022-11-25
 * @desc    description
 * @param   {[object]}        data   [表单数据]
 * @param   {[object]}        fields [处理字段]
 */
function FormBackDataListHandle (data, fields) {
    var key_temp = [];
    var data_list = [];
    for (var i in data) {
        var loc = i.lastIndexOf('_');
        if (loc != -1) {
            var key = i.substr(0, loc + 1);
            var last = i.substr(loc + 1);
            for (var f in fields) {
                if (key == f) {
                    // 临时索引记录
                    var index = key_temp.indexOf(last);
                    if (index == -1) {
                        key_temp.push(last);
                        index = key_temp.length - 1;
                    }

                    // 数据组合
                    if (data_list[index] == undefined) {
                        data_list[index] = {};
                    }
                    data_list[index][fields[f]] = (fields[f] != 'value' || (data[i] || null) == null) ? data[i] : (JSON.parse(decodeURIComponent(data[i])) || '');
                    delete data[i];
                }
            }
        }
    }
    return {
        data: data,
        data_list: data_list
    }
}

/**
 * 元素固定处理
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-06-09
 * @desc    description
 * @param   {[object]}        data  [数据]
 */
function MediaFixedHandle (data) {
    // 文件容器
    var media_container_ent = '';
    // 文件容器样式
    var media_container_style = StyleBaseHandle(data, 'style_media_fixed_');
    if ((media_container_style || null) != null) {
        media_container_ent += 'module-fixed-doc ';
    }
    if (String(media_container_style || '').indexOf('--mf-h-') >= 0) {
        media_container_ent += 'has-screen-h ';
    }
    // 文件容器加上居中、避免容器没居中导致内容居中无效
    if ((data['style_media_fixed_is_auto'] || 0) == 1) {
        media_container_ent += 'module-fixed-doc-ent-auto ';
    }

    // 文件
    var media_ent = '';
    var arr = ['width', 'height', 'auto', 'cover'];
    for (var i in arr) {
        var key = 'style_media_fixed_is_' + arr[i];
        if ((data[key] || 0) == 1) {
            media_ent += 'module-fixed-doc-ent-' + arr[i] + ' ';
        }
    }

    return {
        "media_container_ent": media_container_ent,
        "media_container_style": media_container_style,
        "media_ent": media_ent
    }
}

/**
 * 多列布局：按开关同步小屏列宽（独行 / 保持比例）
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    description
 * @param   {[object]}        $children [layout-content-children]
 * @param   {[int|string]}    is_stack  [1=手机独行，0=保持比例]
 */
function LayoutMobileColumnClassApply ($children, is_stack) {
    if (!$children || $children.length <= 0) {
        return;
    }
    var stack = parseInt(is_stack || 0) == 1;
    $children.children('[class*="am-u-md-"]').each(function () {
        var $col = $(this);
        var cls = ($col.attr('class') || '').replace(/\bam-u-sm-\d+\b/g, '').replace(/\s+/g, ' ').trim();
        var match = cls.match(/\bam-u-md-(\d+)\b/);
        if (!stack && match) {
            cls += ' am-u-sm-' + match[1];
        }
        $col.attr('class', cls);
    });
}

/**
 * 布局边距、边线按配置数值拼成 CSS 变量
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-30
 * @desc    小屏、中屏、大屏各自取值，页面样式按屏幕宽度使用
 * @param   {[object]}        data [布局配置]
 */
function LayoutScreenStyleVars (data) {
    data = data || {};
    var sizes = ['sm', 'md', 'lg'];
    var sides = ['top', 'right', 'bottom', 'left'];
    var side_key = { top: 't', right: 'r', bottom: 'b', left: 'l' };
    var groups = [
        { field: 'margin', name: 'm' },
        { field: 'padding', name: 'p' },
        { field: 'border_width', name: 'b' }
    ];
    var border_style = { solid: 1, dashed: 1, dotted: 1, double: 1 };
    var style = '';
    var i;
    var g;
    var s;
    for (i = 0; i < sizes.length; i++) {
        for (g = 0; g < groups.length; g++) {
            for (s = 0; s < sides.length; s++) {
                var raw = data['style_' + sizes[i] + '_' + groups[g].field + '_' + sides[s]];
                if (raw === undefined || raw === null || raw === '') {
                    continue;
                }
                var n = parseInt(raw, 10);
                if (isNaN(n) || n <= 0) {
                    continue;
                }
                if (n > 100) {
                    n = 100;
                }
                style += '--l-' + sizes[i] + '-' + groups[g].name + side_key[sides[s]] + ':' + n + 'px;';
            }
        }
        for (s = 0; s < sides.length; s++) {
            var line = String(data['style_' + sizes[i] + '_border_style_' + sides[s]] || '');
            if (!border_style[line]) {
                continue;
            }
            style += '--l-' + sizes[i] + '-s' + side_key[sides[s]] + ':' + line + ';';
        }
    }
    return style;
}

// 这个 class 是不是布局外层的边距边线圆角
function LayoutIsOuterEntClass (cls) {
    cls = String(cls || '');
    if (cls === 'am-container') {
        return false;
    }
    return /^(layout-(?:sm|md|lg)-(?:margin|padding|border|border-radius)|layout-(?:sm|md|lg)-border-)/.test(cls);
}

/**
 * 清理 layout-view 上的外层样式 class
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    保存布局配置前先清再写，避免 class 叠加
 * @param   {[object]}        $view [.layout-view]
 */
function LayoutViewClearOuterClasses ($view) {
    if (!$view || $view.length <= 0) {
        return;
    }
    $view.removeClass(function (i, cls) {
        return (String(cls || '').split(/\s+/).filter(LayoutIsOuterEntClass)).join(' ');
    });
}

/**
 * 布局/容积设置保存
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-05-18
 * @desc    布局：边距圆角写 outer_* + 双层背景在 layout-view；容积：style/ent 写在容器自身
 * @param   {[object]}        data [表单数据]
 */
function FormBackLayoutConfigHandle (data) {
    // 基础信息
    if ($layout_content_obj == null) {
        Prompt('操作标记有误');
        return false;
    }
    var data_ent_time = $offcanvas_layout_config.attr('data-ent') || '';
    if (data_ent_time === 'layout-content-children') {
        data.time_start = $.trim(data.time_start || '');
        data.time_end = $.trim(data.time_end || '');
    } else {
        delete data.time_start;
        delete data.time_end;
    }

    // 外层边距、边线按数值写成 CSS 变量；内层只保留限宽居中
    var outer_ent = '';
    var inner_ent = '';
    var style = LayoutScreenStyleVars(data);
    var size_arr = ['sm', 'md', 'lg'];

    // 系统标准限宽 → 只落在内容层，保证内容居中，不受外层边距影响
    if ((data['style_width_max_limit_value'] || null) != null || (data['width_max_limit_value'] || null) != null) {
        inner_ent += 'am-container ';
    }

    // 圆角 → 外层内联 px
    var radius_px_map = {};
    for (var ri = 0; ri < size_arr.length; ri++) {
        var rsize = size_arr[ri];
        var prefix = 'style_' + rsize + '_border_radius';
        var rtl = parseInt(data[prefix + '_top_left'], 10);
        var rtr = parseInt(data[prefix + '_top_right'], 10);
        var rbr = parseInt(data[prefix + '_bottom_right'], 10);
        var rbl = parseInt(data[prefix + '_bottom_left'], 10);
        var has_corner = !isNaN(rtl) || !isNaN(rtr) || !isNaN(rbr) || !isNaN(rbl);
        if (has_corner) {
            rtl = isNaN(rtl) ? 0 : rtl;
            rtr = isNaN(rtr) ? 0 : rtr;
            rbr = isNaN(rbr) ? 0 : rbr;
            rbl = isNaN(rbl) ? 0 : rbl;
            if (rtl === rtr && rtr === rbr && rbr === rbl) {
                if (rtl > 0) {
                    radius_px_map[rsize] = rtl + 'px';
                }
            } else if (rtl > 0 || rtr > 0 || rbr > 0 || rbl > 0) {
                radius_px_map[rsize] = rtl + 'px ' + rtr + 'px ' + rbr + 'px ' + rbl + 'px';
            }
        } else if ((data[prefix] || 0) > 0) {
            var legacy_r = parseInt(data[prefix], 10) || 0;
            if (legacy_r > 0) {
                radius_px_map[rsize] = legacy_r + 'px';
            }
        }
    }
    var radius_px = radius_px_map['md'] || radius_px_map['sm'] || radius_px_map['lg'] || '';
    if (radius_px) {
        style += 'border-radius:' + radius_px + ';';
    }
    style = String(style || '').replace(/overflow\s*:\s*hidden\s*;?/gi, '');

    // 边线颜色 → 外层
    if ((data['style_border_color'] || null) != null) {
        style += 'border-color:' + data['style_border_color'] + ';';
    }

    // 背景双层
    var bg_color_style = LayoutBackgroundColorStyle(data, 'style_');
    var bg_image_style = LayoutBackgroundImageStyle(data, 'style_');

    var data_ent = $offcanvas_layout_config.attr('data-ent') || '';
    if (data_ent === 'layout-content-children') {
        // 布局：外层 layout-view = 背景 + 边距/边线/圆角；内层只保留限宽居中
        var $layout_view = $layout_content_obj.closest('.layout-view');
        LayoutViewClearOuterClasses($layout_view);
        if (outer_ent) {
            $layout_view.addClass(outer_ent);
        }
        $layout_view.attr('style', bg_color_style + style);

        $layout_content_obj.attr('class', 'layout-content-children ' + inner_ent);
        $layout_content_obj.attr('style', '');

        if ($layout_content_obj.parent().hasClass('layout-bg-image-layer')) {
            $layout_content_obj.unwrap();
        }
        LayoutEnsureEmptyBgImageLayer($layout_view, '.layout-content-submit').attr('style', bg_image_style);

        data.is_mobile_no_stack = parseInt(data.is_mobile_no_stack || 0) == 1 ? 1 : 0;
        delete data.is_mobile_stack;
        LayoutMobileColumnClassApply($layout_content_obj, data.is_mobile_no_stack == 1 ? 0 : 1);

        data['frontend_config'] = {
            style: '',
            outer_style: style,
            outer_ent: outer_ent,
            ent: inner_ent,
            bg_color_style: bg_color_style,
            bg_image_style: bg_image_style
        };
    } else {
        // 容器：样式仍在容器自身
        var ent = outer_ent + inner_ent;
        $layout_content_obj.attr('class', data_ent + ' ' + ent);
        $layout_content_obj.attr('style', style + bg_color_style);
        LayoutEnsureEmptyBgImageLayer($layout_content_obj, '.layout-content-submit-container').attr('style', bg_image_style);
        delete data.is_mobile_no_stack;
        delete data.is_mobile_stack;

        data['frontend_config'] = {
            style: style,
            outer_style: '',
            outer_ent: '',
            ent: ent,
            bg_color_style: bg_color_style,
            bg_image_style: bg_image_style
        };
    }

    LayoutWriteDataJson($layout_content_obj, data);
    $offcanvas_layout_config.modal('close');
}

/**
 * 模块-图片处理
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-05-18
 * @desc    description
 * @param   {[object]}        data [表单数据]
 */
function FormBackModuleConfigImagesHandle (data) {
    // 基础信息
    var doc = $offcanvas_config_images.attr('data-doc') || null;
    if (doc == null) {
        Prompt($layout.data('module-tab-tips') || '模块标记有误');
        return false;
    }

    // 图片必须
    if ((data.content_images || null) == null) {
        Prompt($layout.data('upload-images-tips') || '请上传图片');
        return false;
    }

    // 样式处理
    var style = StyleBaseHandle(data, 'style_');

    // 图片样式
    var media_fixed = MediaFixedHandle(data);

    // html拼接
    var html = '<div class="module-images-container" style="' + style + '">';
    html += '<a href="javascript:ModuleToPrompt(\'' + (data.content_to_name || '') + '\');" class="' + media_fixed.media_container_ent + '" style="' + media_fixed.media_container_style + '">';
    html += '<img src="' + data['content_images'] + '" class="' + media_fixed.media_ent + '" style="' + media_fixed.media_container_style + '" />';
    html += '</a>';
    html += '</div>';
    var $doc = $(doc);
    $doc.html(html);

    // 数据加入配置
    data['frontend_config'] = {
        style: style,
        media_fixed: media_fixed
    }
    LayoutModuleSaveFinish($doc, data);
    $offcanvas_config_images.modal('close');
}

/**
 * 模块-多图处理
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-05-18
 * @desc    description
 * @param   {[object]}        data [表单数据]
 */
function FormBackModuleConfigManyImagesHandle (data) {
    // 基础信息
    var doc = $offcanvas_config_many_images.attr('data-doc') || null;
    if (doc == null) {
        Prompt($layout.data('module-tab-tips') || '模块标记有误');
        return false;
    }

    // 数据字段
    var fields = {
        content_images_: "images",
        content_to_name_: "name",
        content_to_type_: "type",
        content_to_value_: "value"
    };
    var res = FormBackDataListHandle(data, fields);
    data = res.data;
    var data_list = res.data_list;
    if (data_list.length <= 0) {
        Prompt($layout.data('config-images-tips') || '请先添加图片并配置');
        return false;
    }
    for (var i in data_list) {
        if ((data_list[i]['images'] || null) == null) {
            Prompt($layout.data('upload-images-tips') || '请上传图片');
            return false;
        }
    }

    // 样式处理
    var style = StyleBaseHandle(data, 'style_');

    // 展示模式
    var show_style = data.view_list_show_style || 'routine';

    // 图片样式
    var media_fixed = MediaFixedHandle(data);

    // 数据项html
    var item_html = '';
    if (show_style != 'list') {
        for (var i in data_list) {
            item_html += '<li>';
            item_html += '<a href="javascript:ModuleToPrompt(\'' + (data_list[i]['name'] || '') + '\');" class="' + media_fixed.media_container_ent + '" style="' + media_fixed.media_container_style + '">'
            item_html += '<img src="' + data_list[i]['images'] + '" class="' + media_fixed.media_ent + '" style="' + media_fixed.media_container_style + '" />';
            item_html += '</a>';
            item_html += '</li>';
        }
    }

    // html拼接
    var html = '<div class="module-slider-container" style="' + style + '">';

    // 初始化参数
    var option = {};

    // 展示模式处理
    var nav_dot_ent = ''; var nav_pack_css = '';
    var list_ent = '';
    switch (show_style) {
        // 滚动
        case 'rolling':
            // 参数处理
            var show_style_value = ViewRollingShowStyleValueHandle(data.view_list_show_style_value);

            // 是否展示导航点
            var nav_pack = LayoutRollingNavPack(show_style_value);
            nav_dot_ent = nav_pack.cls;
            nav_pack_css = nav_pack.css;

            // html拼接
            html += '<div class="am-slider am-slider-default am-slider-carousel ' + nav_dot_ent + '" style="' + (nav_pack_css || '') + '">';
            html += '<ul class="am-slides">';
            html += item_html;
            html += '</ul>';
            html += '</div>';

            // 组件参数
            option = {
                itemWidth: show_style_value.item_width,
                itemMargin: show_style_value.item_margin,
                slideshow: show_style_value.is_auto_play,
                slideshowSpeed: (parseInt(show_style_value.auto_play_interval || 3, 10) || 3) * 1000,
                controlNav: nav_pack.control
            };
            break;

        // 列表
        case 'list':
            // 参数处理
            var show_style_value = ViewListShowStyleValueHandle(data.view_list_show_style_value);

            // 列表展示数量
            var sm = show_style_value.view_list_number_sm || 2;
            var md = show_style_value.view_list_number_md || 5;
            var lg = show_style_value.view_list_number_lg || 5;

            // 数据项间距（未设置已默认 20，用户设 0 保留）
            var item_margin = parseInt(show_style_value.style_margin, 10);
            if (isNaN(item_margin)) {
                item_margin = 20;
            }

            // 数据项样式处理
            var item_style = (item_margin > 0) ? 'margin:' + item_margin + 'px 0 0 ' + item_margin + 'px;' : '';

            // 设置了间距，则计算平均移动值
            var avg = (item_margin > 0) ? 'module-list-content-avg-' + item_margin : '';

            // 列表class
            list_ent = avg + ' module-list-sm-' + sm + ' module-list-md-' + md + ' module-list-lg-' + lg + ' ';

            html += '<ul class="module-list-content ' + list_ent + '">';
            for (var i in data_list) {
                html += '<li>';
                html += '<div class="module-item" style="' + item_style + '">';
                html += '<a href="javascript:ModuleToPrompt(\'' + (data_list[i]['name'] || '') + '\');" class="' + media_fixed.media_container_ent + '" style="' + media_fixed.media_container_style + '">'
                html += '<img src="' + data_list[i]['images'] + '" class="' + media_fixed.media_ent + '" style="' + media_fixed.media_container_style + '" />';
                html += '</a>';
                html += '</div>';
                html += '</li>';
            }
            html += '</ul>';
            break;

        // 常规、默认
        default:
            // html拼接
            var banner_pack = LayoutBannerNavPack(data);
            html += '<div data-am-widget="slider" class="am-slider am-slider-a1 ' + banner_pack.cls + '" style="' + banner_pack.css + '" data-am-slider=\'' + banner_pack.opt + '\'>';
            html += '<ul class="am-slides">';
            html += item_html;
            html += '</ul>';
            html += '</div>';
            option = {
                directionNav: false,
                animation: banner_pack.animation || 'slide',
                direction: banner_pack.slideDirection || 'horizontal',
                reverse: !!banner_pack.slideReverse,
                controlNav: banner_pack.control,
                slideshow: banner_pack.slideshow !== false,
                slideshowSpeed: banner_pack.slideshowSpeed || 3000,
                animationSpeed: banner_pack.animationSpeed || 600
            };
            break;
    }
    html += '</div>';

    // 模块容器设置
    var $doc = $(doc);
    $doc.html(html);

    // 数据加入配置
    var banner_saved = (typeof banner_pack === 'undefined') ? LayoutBannerNavPack(data) : banner_pack;
    data['frontend_config'] = {
        style: style + (banner_saved.css || '') + (typeof nav_pack_css === 'string' ? nav_pack_css : ''),
        item_style: item_style,
        nav_dot_ent: nav_dot_ent,
        list_ent: list_ent,
        media_fixed: media_fixed,
        banner_ent: banner_saved.cls,
        banner_opt: banner_saved.opt,
        nav_css: banner_saved.css || ''
    }
    data['data_list'] = data_list;
    LayoutModuleSaveFinish($doc, data);

    // 滚动初始化
    if (show_style != 'list') {
        $doc.find('.am-slider').flexslider(option);
    }
    $offcanvas_config_many_images.modal('close');
}

/**
 * 模块-图文处理
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-05-18
 * @desc    description
 * @param   {[object]}        data [表单数据]
 */
function FormBackModuleConfigImagesTextHandle (data) {
    // 基础信息
    var doc = $offcanvas_config_images_text.attr('data-doc') || null;
    if (doc == null) {
        Prompt($layout.data('module-tab-tips') || '模块标记有误');
        return false;
    }

    // 数据字段
    var fields = {
        content_images_: "images",
        content_title_: "title",
        content_title_style_color_: "title_style_color",
        content_title_style_bold_: "title_style_bold",
        content_title_style_font_size_: "title_style_font_size",
        content_title_style_align_: "title_style_align",
        content_title_style_margin_top_: "title_style_margin_top",
        content_title_style_margin_right_: "title_style_margin_right",
        content_title_style_margin_bottom_: "title_style_margin_bottom",
        content_title_style_margin_left_: "title_style_margin_left",
        content_desc_: "desc",
        content_desc_style_color_: "desc_style_color",
        content_desc_style_font_size_: "desc_style_font_size",
        content_desc_style_align_: "desc_style_align",
        content_desc_style_margin_top_: "desc_style_margin_top",
        content_desc_style_margin_right_: "desc_style_margin_right",
        content_desc_style_margin_bottom_: "desc_style_margin_bottom",
        content_desc_style_margin_left_: "desc_style_margin_left",
        title_i18n_: "title_i18n",
        desc_i18n_: "desc_i18n",
        content_to_name_: "name",
        content_to_type_: "type",
        content_to_value_: "value"
    };
    var res = FormBackDataListHandle(data, fields);
    data = res.data;
    var data_list = res.data_list;
    if (data_list.length <= 0) {
        Prompt($layout.data('config-images-text-tips') || '请先添加图文并配置');
        return false;
    }
    for (var i in data_list) {
        if ((data_list[i]['images'] || null) == null && (data_list[i]['title'] || null) == null) {
            Prompt($layout.data('upload-images-or-title-tips') || '图片和标题必填一项');
            return false;
        }
    }
    // 展示模式
    var show_style = data.view_list_show_style || null;
    if (show_style == null) {
        Prompt($layout.data('data-show-modal-tips') || '请选择数据展示模式');
        return false;
    }

    // 左图右文：图片宽高未填时默认 100，否则看不出左右布局效果
    if (show_style == 'leftright') {
        if (!parseInt(data.style_media_fixed_width || 0)) {
            data.style_media_fixed_width = 100;
        }
        if (!parseInt(data.style_media_fixed_height || 0)) {
            data.style_media_fixed_height = 100;
        }
    }

    // 样式处理
    var style = StyleBaseHandle(data, 'style_');

    // 图片样式
    var media_fixed = MediaFixedHandle(data);

    // html拼接
    var html = '<div class="module-slider-container" style="' + style + '">';
    // 初始化参数
    var option = {};

    // 参数处理
    var show_style_value = ViewListShowStyleValueHandle(data.view_list_show_style_value);

    // 数据项间距（未设置已默认 20，用户设 0 保留）
    var item_margin = parseInt(show_style_value.style_margin, 10);
    if (isNaN(item_margin)) {
        item_margin = 20;
    }

    // 数据项样式处理
    var item_style = (item_margin > 0 && show_style != 'rolling') ? 'margin:' + item_margin + 'px 0 0 ' + item_margin + 'px;' : '';

    // 内容处理
    var item_html = '';
    var item_right_style = '';
    var item_field_style = [];
    for (var i in data_list) {
        // 字段样式
        if (item_field_style[i] == undefined) {
            item_field_style[i] = {};
        }
        item_field_style[i]['title'] = StyleBaseHandle(data_list[i], 'title_style_') + LayoutTextBoldStyle(data_list[i], 'title_style_bold');
        item_field_style[i]['desc'] = StyleBaseHandle(data_list[i], 'desc_style_');

        // 拼接html
        item_html += '<li>';
        item_html += '<div class="module-item" style="' + item_style + '">';
        switch (show_style) {
            // 左右
            case 'leftright':
                var style_media_fixed_width = parseInt(data.style_media_fixed_width || 0);
                item_right_style = 'margin-left:10px;' + ((style_media_fixed_width > 0) ? 'width: calc(100% - ' + (style_media_fixed_width + 10) + 'px);' : '');
                if ((data_list[i]['images'] || null) != null) {
                    item_html += '<a href="javascript:ModuleToPrompt(\'' + (data_list[i]['name'] || '') + '\');" class="am-fl ' + media_fixed.media_container_ent + '" style="' + media_fixed.media_container_style + '">';
                    item_html += '<img src="' + data_list[i]['images'] + '" class="' + media_fixed.media_ent + '" style="' + media_fixed.media_container_style + '" />';
                    item_html += '</a>';
                }
                item_html += '<div class="am-fl" style="' + item_right_style + '">';
                if ((data_list[i]['title'] || null) != null) {
                    item_html += '<a href="javascript:ModuleToPrompt(\'' + (data_list[i]['name'] || '') + '\');">';
                    item_html += '<p style="' + item_field_style[i]['title'] + '">' + data_list[i]['title'] + '</p>';
                    item_html += '</a>';
                }
                if ((data_list[i]['desc'] || null) != null) {
                    item_html += '<p style="' + item_field_style[i]['desc'] + '">' + data_list[i]['desc'] + '</p>';
                }
                item_html += '</div>';
                break;

            // 默认 上下、滚动
            case 'updown':
            default:
                if ((data_list[i]['images'] || null) != null) {
                    item_html += '<a href="javascript:ModuleToPrompt(\'' + (data_list[i]['name'] || '') + '\');" class="' + media_fixed.media_container_ent + '" style="' + media_fixed.media_container_style + '">'
                    item_html += '<img src="' + data_list[i]['images'] + '" class="' + media_fixed.media_ent + '" style="' + media_fixed.media_container_style + '" />';
                    item_html += '</a>';
                }
                if ((data_list[i]['title'] || null) != null) {
                    item_html += '<a href="javascript:ModuleToPrompt(\'' + (data_list[i]['name'] || '') + '\');">';
                    item_html += '<p style="' + item_field_style[i]['title'] + '">' + data_list[i]['title'] + '</p>';
                    item_html += '</a>';
                }
                if ((data_list[i]['desc'] || null) != null) {
                    item_html += '<p style="' + item_field_style[i]['desc'] + '">' + data_list[i]['desc'] + '</p>';
                }
                break;
        }
        item_html += '</div>';
        item_html += '</li>';
    }

    // 滚动
    var nav_dot_ent = ''; var nav_pack_css = '';
    var list_ent = '';
    if (show_style == 'rolling') {
        // 参数处理
        var show_style_value = ViewRollingShowStyleValueHandle(data.view_list_show_style_value);

        // 是否展示导航点
        var nav_pack = LayoutRollingNavPack(show_style_value);
            nav_dot_ent = nav_pack.cls;
            nav_pack_css = nav_pack.css;

        // html拼接
        html += '<div class="am-slider am-slider-default am-slider-carousel ' + nav_dot_ent + '" style="' + (nav_pack_css || '') + '">';
        html += '<ul class="am-slides">';
        html += item_html;
        html += '</ul>';
        html += '</div>';

        // 组件参数
        option = {
            itemWidth: show_style_value.item_width,
            itemMargin: show_style_value.item_margin,
            slideshow: show_style_value.is_auto_play,
            slideshowSpeed: (parseInt(show_style_value.auto_play_interval || 3, 10) || 3) * 1000,
            controlNav: nav_pack.control
        };
    } else {
        // 列表展示数量
        var sm = show_style_value.view_list_number_sm || 2;
        var md = show_style_value.view_list_number_md || 5;
        var lg = show_style_value.view_list_number_lg || 5;
        // 设置了外边距，则计算平均移动值
        var avg = (item_margin > 0) ? 'module-list-content-avg-' + item_margin : '';

        // 列表class
        list_ent = avg + ' module-list-sm-' + sm + ' module-list-md-' + md + ' module-list-lg-' + lg + ' ';
        html += '<ul class="module-list-content ' + list_ent + '">';
        html += item_html;
        html += '</ul>';
    }
    html += '</div>';

    // 模块容器设置
    var $doc = $(doc);
    $doc.html(html);

    // 数据加入配置
    data['frontend_config'] = {
        style: style + (nav_pack_css || ''),
        item_style: item_style,
        item_right_style: item_right_style,
        item_field_style: item_field_style,
        nav_dot_ent: nav_dot_ent,
        nav_css: nav_pack_css || '',
        list_ent: list_ent,
        media_fixed: media_fixed
    }
    data['data_list'] = data_list;
    LayoutModuleSaveFinish($doc, data);

    // 滚动初始化
    if (show_style == 'rolling') {
        $doc.find('.am-slider').flexslider(option);
    }
    $offcanvas_config_images_text.modal('close');
}

/**
 * 模块-图片魔方处理
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-05-18
 * @desc    description
 * @param   {[object]}        data [表单数据]
 */
function FormBackModuleConfigImagesMagicCubeHandle (data) {
    LayoutMagicCubeUse($offcanvas_config_images_magic_cube);
    var doc = LayoutMagicCubeBox().attr('data-doc') || null;
    if (doc == null) {
        Prompt($layout.data('module-tab-tips') || '模块标记有误');
        return false;
    }

    LayoutMagicCubeSyncEditorToForm();
    var data_list = LayoutMagicCubeReadListFromForm();
    // 清理编辑器临时字段
    delete data.magic_cube_data_json;
    for (var k in data) {
        if (k.indexOf('content_images_') == 0 || k.indexOf('content_to_') == 0) {
            delete data[k];
        }
    }
    if (data_list.length <= 0) {
        Prompt($layout.data('data-show-modal-tips') || '请选择数据展示模式');
        return false;
    }
    for (var i in data_list) {
        if ((data_list[i]['images'] || null) == null || data_list[i]['images'] === '') {
            Prompt($layout.data('upload-images-tips') || '请上传图片');
            return false;
        }
    }

    if ((data.view_list_show_style || null) == null || data.view_list_show_style === '') {
        Prompt($layout.data('data-show-modal-tips') || '请选择数据展示模式');
        return false;
    }
    var show_style = LayoutMagicCubeLegacyStyleMap(data.view_list_show_style);
    data.view_list_show_style = show_style;
    data.magic_cube_density = parseInt(data.magic_cube_density || 4, 10) || 4;
    if (show_style != 'free') {
        data.magic_cube_density = 4;
    }

    // 块间距：新字段 magic_cube_gap，兼容旧 style_margin
    var gap = parseInt(data.magic_cube_gap != null && data.magic_cube_gap !== '' ? data.magic_cube_gap : (data.style_margin || 0), 10) || 0;
    data.magic_cube_gap = gap;
    // 样式（背景/圆角/边线/外边距/内边距）作用在魔方整体容器；图片圆角等作用在每张图
    var style = StyleBaseHandle(data, 'style_');
    // 勿再挂 module-list-content-avg-*：该类带 margin-left/top 负值，专给旧 float 列表抵消外边距；
    // 魔方已用 CSS gap，挂上会导致整块网格往左上偏移，内边距看起来左边/上边更小
    // 开关值可能是数组，统一成 0/1 再交给 MediaFixedHandle
    var media_flags = ['width', 'height', 'auto', 'cover'];
    for (var mi = 0; mi < media_flags.length; mi++) {
        var mk = 'style_media_fixed_is_' + media_flags[mi];
        var mv = data[mk];
        if ($.isArray(mv)) {
            mv = mv[0];
        }
        data[mk] = parseInt(mv || 0, 10) === 1 ? 1 : 0;
    }
    var media_fixed = MediaFixedHandle(data);
    var density = data.magic_cube_density;
    // 与视频一致：样式写在 module-*-container 上；内层 grid 只负责布局（刷新后模板也会包一层 container，勿再套带样式的 wrap）
    var html = '<div class="module-images-magic-cube-container" style="' + (style || '') + '">';
    html += '<div class="layout-module-images-magic-cube layout-module-images-magic-cube-grid layout-module-images-magic-cube-' + show_style + '" style="display:grid;grid-template-columns:repeat(' + density + ',minmax(0,1fr));grid-template-rows:repeat(' + density + ',minmax(0,1fr));gap:' + gap + 'px;">';
    for (var i = 0; i < data_list.length; i++) {
        var it = data_list[i];
        html += '<div class="item-module-magic-cube" style="' + LayoutMagicCubeGridStyle(it.start, it.end) + '">';
        html += '<a href="javascript:ModuleToPrompt(\'' + (it.name || '') + '\');" class="' + (media_fixed.media_container_ent || '') + '" style="' + (media_fixed.media_container_style || '') + '">';
        html += '<img src="' + it.images + '" class="' + (media_fixed.media_ent || '') + '" style="' + (media_fixed.media_container_style || '') + '" />';
        html += '</a></div>';
    }
    html += '</div></div>';

    var $doc = $(doc);
    $doc.html(html);
    data['frontend_config'] = {
        list_ent: '',
        style: style,
        media_fixed: media_fixed,
        magic_cube_density: density,
        is_grid: 1
    };
    data['data_list'] = data_list;
    LayoutModuleSaveFinish($doc, data);
    LayoutMagicCubeBox().modal('close');
}


// 数据魔方一块在页面上的内容
function LayoutDataMagicCellAnim (it) {
    var type = (it && it.data_type) || 'images';
    var src = (it && it.cell_style && it.cell_style[type]) || {};
    var data = {};
    var key;
    for (key in src) {
        if (!Object.prototype.hasOwnProperty.call(src, key)) {
            continue;
        }
        var found = String(key).match(/^dmc_[a-z0-9]+_(anim_.+)$/);
        if (found) {
            data[found[1]] = src[key];
        }
    }
    if (type == 'goods') {
        data.view_list_show_style = it.goods_show_style || '';
    } else if (type == 'article') {
        data.view_list_show_style = it.article_show_style || '';
    }
    data.frontend_config = { item_style: (it.cell_view && it.cell_view.item_style) || '' };
    return {
        cls: window.LayoutAnimClassFromData ? window.LayoutAnimClassFromData(data) : '',
        style: window.LayoutAnimStyleFromData ? window.LayoutAnimStyleFromData(data) : '',
        on_cell: type != 'goods' && type != 'article'
    };
}

function LayoutDataMagicCellHtml (it, media_fixed) {
    var type = it.data_type || 'images';
    if (type == 'images' || type == 'video') {
        LayoutDataMagicEnsureMediaStyle(it);
    }
    var cell_media = (it.cell_style && it.cell_style[type]) ? MediaFixedHandle(LayoutDataMagicRemapStyle(it)) : (media_fixed || {});
    var cell_anim = LayoutDataMagicCellAnim(it);
    var cell_cls = cell_anim.on_cell && cell_anim.cls ? ' ' + cell_anim.cls : '';
    var cell_style = LayoutMagicCubeGridStyle(it.start, it.end) + (cell_anim.on_cell ? cell_anim.style : '');
    var html = '<div class="item-module-magic-cube item-data-magic item-data-magic-' + type + cell_cls + '" style="' + cell_style + '">';
    if (type == 'video') {
        if (it.video) {
            html += '<video src="' + it.video + '" poster="' + (it.images || '') + '" controls class="' + (cell_media.media_ent || '') + '" style="' + (cell_media.media_container_style || '') + '"></video>';
        } else if (it.images) {
            html += '<img src="' + it.images + '" class="' + (cell_media.media_ent || '') + '" style="' + (cell_media.media_container_style || '') + '" />';
        }
    } else if (type == 'goods') {
        var goods_view = ModuleGoodsViewPrepare(LayoutDataMagicListData(it, 'goods'));
        var goods_built = ModuleGoodsListInnerHtml(it.goods_items || it.goods_list || [], goods_view, { isolate_photo: true });
        html += '<div class="data-magic-module' + (cell_anim.cls ? ' ' + cell_anim.cls : '') + '" style="' + LayoutDataMagicModuleStyle(goods_view.data) + cell_anim.style + '">' + LayoutDataMagicSliderHtml(goods_built) + '</div>';
    } else if (type == 'article') {
        var article_data = LayoutDataMagicListData(it, 'article');
        var article_built = ModuleArticleTabsContentHtml(it.article_items || it.article_list || [], article_data, { isolate_photo: true });
        html += '<div class="data-magic-module' + (cell_anim.cls ? ' ' + cell_anim.cls : '') + '" style="' + LayoutDataMagicModuleStyle(article_data) + cell_anim.style + '">' + LayoutDataMagicSliderHtml(article_built) + '</div>';
    } else if (type == 'rich-text' || type == 'custom') {
        html += '<div class="data-magic-html">' + (it.content || '') + '</div>';
    } else {
        html += '<a href="javascript:ModuleToPrompt(\'' + (it.name || '') + '\');" class="' + (cell_media.media_container_ent || '') + '" style="' + (cell_media.media_container_style || '') + '">';
        html += '<img src="' + (it.images || '') + '" class="' + (cell_media.media_ent || '') + '" style="' + (cell_media.media_container_style || '') + '" />';
        html += '</a>';
    }
    html += '</div>';
    return html;
}

// 数据魔方确认后写回页面
function FormBackModuleConfigDataMagicCubeHandle (data) {
    LayoutMagicCubeUse($offcanvas_config_data_magic_cube);
    var doc = LayoutMagicCubeBox().attr('data-doc') || null;
    if (doc == null) {
        Prompt($layout.data('module-tab-tips') || '模块标记有误');
        return false;
    }
    LayoutMagicCubeSyncEditorToForm();
    var data_list = LayoutMagicCubeReadListFromForm();
    delete data.magic_cube_data_json;
    delete data.dmc_view_list_show_style;
    delete data.dmc_magic_cube_density_ui;
    for (var k in data) {
        if (k.indexOf('content_images_') == 0 || k.indexOf('content_to_') == 0 || k.indexOf('dmc_') == 0) {
            delete data[k];
        }
    }
    if (data_list.length <= 0) {
        Prompt($layout.data('data-show-modal-tips') || '请选择数据展示模式');
        return false;
    }
    for (var i = 0; i < data_list.length; i++) {
        var it = data_list[i];
        var dtype = it.data_type || 'images';
        it.data_type = dtype;
        delete it.goods_list;
        delete it.article_list;
        var ok = true;
        if (dtype == 'images' && !it.images) { ok = false; }
        if (dtype == 'video' && !it.video) { ok = false; }
        if (dtype == 'goods' && !it.goods_ids) { ok = false; }
        if (dtype == 'article' && !it.article_ids) { ok = false; }
        if ((dtype == 'rich-text' || dtype == 'custom') && !it.content) { ok = false; }
        if (!ok) {
            Prompt(LayoutDataMagicTypeLabel(dtype));
            return false;
        }
        data_list[i].cell_view = LayoutDataMagicBuildCellView(it);
    }
    $offcanvas_config_data_magic_cube.find('.layout-dmc-type-style [name]').each(function () {
        if ($(this).closest('.layout-dmc-anim-whole').length) {
            return;
        }
        var fname = $(this).attr('name');
        if (fname) {
            delete data[fname];
        }
    });
    var show_style = LayoutMagicCubeLegacyStyleMap(LayoutMagicCubeBox().find('input[name="' + LayoutMagicCubeStyleInputName() + '"]:checked').val() || data.view_list_show_style || 'g1');
    data.view_list_show_style = show_style;
    data.magic_cube_density = parseInt(data.magic_cube_density || 4, 10) || 4;
    if (show_style != 'free') { data.magic_cube_density = 4; }
    var gap = parseInt(data.magic_cube_gap != null && data.magic_cube_gap !== '' ? data.magic_cube_gap : 0, 10) || 0;
    data.magic_cube_gap = gap;
    var style = StyleBaseHandle(data, 'style_');
    var media_flags = ['width', 'height', 'auto', 'cover'];
    for (var mi = 0; mi < media_flags.length; mi++) {
        var mk = 'style_media_fixed_is_' + media_flags[mi];
        var mv = data[mk];
        if ($.isArray(mv)) { mv = mv[0]; }
        data[mk] = parseInt(mv || 0, 10) === 1 ? 1 : 0;
    }
    var media_fixed = MediaFixedHandle(data);
    var density = data.magic_cube_density;
    var html = '<div class="module-data-magic-cube-container" style="' + (style || '') + '">';
    html += '<div class="layout-module-images-magic-cube layout-module-data-magic-cube layout-module-images-magic-cube-grid layout-module-images-magic-cube-' + show_style + '" style="display:grid;grid-template-columns:repeat(' + density + ',minmax(0,1fr));grid-template-rows:repeat(' + density + ',minmax(0,1fr));gap:' + gap + 'px;">';
    for (var n = 0; n < data_list.length; n++) {
        html += LayoutDataMagicCellHtml(data_list[n], media_fixed);
    }
    html += '</div></div>';
    var $doc = $(doc);
    $doc.html(html);
    LayoutDataMagicInitSliders($doc);
    data.frontend_config = { list_ent: '', style: style, media_fixed: media_fixed, magic_cube_density: density, is_grid: 1 };
    data.data_list = data_list;
    LayoutModuleSaveFinish($doc, data);
    LayoutMagicCubeBox().modal('close');
}

/**
 * 模块-视频处理
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-05-18
 * @desc    description
 * @param   {[object]}        data [表单数据]
 */
function FormBackModuleConfigVideoHandle (data) {
    // 基础信息
    var doc = $offcanvas_config_video.attr('data-doc') || null;
    if (doc == null) {
        Prompt($layout.data('module-tab-tips') || '模块标记有误');
        return false;
    }

    // 视频
    if ((data.content_video || null) == null) {
        Prompt($layout.data('upload-video-tips') || '请上传视频');
        return false;
    }

    // 样式处理
    var style = StyleBaseHandle(data, 'style_');

    // 视频固定
    var media_fixed = MediaFixedHandle(data);

    // html拼接
    var html = '<div class="module-video-container" style="' + style + '">';
    html += '<div class="module-video-content ' + media_fixed.media_container_ent + '" style="' + media_fixed.media_container_style + '">';
    html += '<video src="' + data.content_video + '" poster="' + (data.content_images || '') + '" controls class="' + media_fixed.media_ent + '" style="' + media_fixed.media_container_style + '">your browser does not support the video tag</video>';
    html += '</div>';
    html += '</div>';
    var $doc = $(doc);
    $doc.html(html);

    // 数据加入配置
    data['frontend_config'] = {
        style: style,
        media_fixed: media_fixed
    }
    LayoutModuleSaveFinish($doc, data);
    $offcanvas_config_video.modal('close');
}

/**
 * 模块-商品处理
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-06-04
 * @desc    description
 * @param   {[object]}        data [表单数据]
 */
/**
 * 商品列表预览用的公共样式（商品模块、商品选项卡共用）
 */
function ModuleGoodsViewPrepare (data) {
                    var sm = data.view_list_number_sm || 2;
                    var md = data.view_list_number_md || 5;
                    var lg = data.view_list_number_lg || 5;
                    var margin = data.style_margin || 0;
                    var style = StyleBaseHandle(data, 'style_module_');
                    var rules = {
                        margin: {
                            value: "{var}px 0 0 {var}px",
                            var: "{var}"
                        }
                    };
                    var show_style = data.view_list_show_style || 'routine';
    LayoutListStyleApplyDefault(data, 'style_', 'style_media_fixed_', show_style);
    var item_style = StyleBaseHandle(data, 'style_', rules) + LayoutGoodsItemBackgroundStyle(data);
                    if (show_style == 'leftright') {
                        if (!parseInt(data.style_media_fixed_width || 0)) {
                            data.style_media_fixed_width = 100;
                        }
                        if (!parseInt(data.style_media_fixed_height || 0)) {
                            data.style_media_fixed_height = 100;
                        }
                    }
                    var goods_flags = ['goods_is_show_original_price', 'goods_is_price_top', 'goods_price_bold', 'goods_title_bold'];
                    for (var gi = 0; gi < goods_flags.length; gi++) {
                        var gk = goods_flags[gi];
                        var gv = data[gk];
                        if ($.isArray(gv)) {
                            gv = gv[0];
                        }
                        data[gk] = parseInt(gv || 0, 10) === 1 ? 1 : 0;
                    }
                    if (['left', 'center', 'right'].indexOf(data.goods_price_align || '') == -1) {
                        data.goods_price_align = 'left';
                    }
    LayoutGoodsPriceStyleApply(data);
                    var goods_title_line = parseInt(data.goods_title_line || 2, 10);
                    data.goods_title_line = (goods_title_line === 1) ? 1 : 2;
    if (['left', 'center', 'right'].indexOf(data.goods_title_align || '') == -1) {
        data.goods_title_align = 'left';
    }
    return {
        data: data,
        sm: sm,
        md: md,
        lg: lg,
        margin: margin,
        style: style,
        item_style: item_style,
        show_style: show_style,
        media_fixed: MediaFixedHandle(data)
    };
}

// 商品列表的常规、左图右文、滚动结构
function ModuleGoodsListInnerHtml (list, view, opt) {
    var data = view.data;
    var item_style = view.item_style;
    var media_fixed = view.media_fixed;
    var show_style = view.show_style;
    var margin = view.margin;
    var sm = view.sm;
    var md = view.md;
    var lg = (view.lg != null && view.lg !== '') ? view.lg : md;
    opt = opt || {};
    var isolate = opt.isolate_photo === true && show_style !== 'leftright';
    var box_cls = isolate ? 'dmc-photo-box' : (media_fixed.media_container_ent || '');
    var img_cls = isolate ? 'dmc-photo' : (media_fixed.media_ent || '');
    var box_style = media_fixed.media_container_style || '';
    var img_style = box_style;
    if (isolate) {
        box_style = String(box_style).replace(/(^|;)\s*(max-)?(width|height)\s*:[^;]*/ig, '');
        box_style += 'position:relative;display:block;width:100%;height:0;padding-bottom:100%;overflow:hidden;box-sizing:content-box;';
        img_style = 'position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:center center;';
    }
                    var item_html = '';
                    for (var i in list) {
                        item_html += `<li>
                                <div class="module-item" style="`+ item_style + `">
                                    <a href="`+ list[i]['goods_url'] + `" target="_blank" class="` + box_cls + `" style="` + box_style + `">
                                        <img src="`+ list[i]['images'] + `" alt="` + list[i]['title'] + `" class="` + img_cls + `" style="` + img_style + `" />
                                    </a>
                                    <div class="item-bottom">` + ModuleGoodsTitlePriceHtml(list[i], data) + `</div>
                                </div>
                            </li>`;
                    }
                    var option = {};
                    var nav_dot_ent = ''; var nav_pack_css = '';
                    var list_ent = '';
                    var item_right_style = '';
    var html = '';
                    switch (show_style) {
                        case 'rolling':
                            var show_style_value = ViewRollingShowStyleValueHandle(data.view_list_show_style_value);
                            var nav_pack = LayoutRollingNavPack(show_style_value);
            nav_dot_ent = nav_pack.cls;
            nav_pack_css = nav_pack.css;
                            html += '<div class="am-slider am-slider-default am-slider-carousel module-goods-content ' + nav_dot_ent + '" style="' + (nav_pack_css || '') + '">';
                            html += '<ul class="am-slides module-list-content">';
                            html += item_html;
                            html += '</ul>';
                            html += '</div>';
                            option = {
                                itemWidth: show_style_value.item_width,
                                itemMargin: show_style_value.item_margin,
                                slideshow: show_style_value.is_auto_play,
                                slideshowSpeed: (parseInt(show_style_value.auto_play_interval || 3, 10) || 3) * 1000,
                                controlNav: nav_pack.control
            };
                            break;
                        case 'leftright':
                            var style_media_fixed_width = parseInt(data.style_media_fixed_width || 0);
                            item_right_style = 'margin-left:10px;' + ((style_media_fixed_width > 0) ? 'width: calc(100% - ' + (style_media_fixed_width + 10) + 'px);' : '');
            var avg_lr = (margin > 0) ? 'module-list-content-avg-' + margin : '';
            list_ent = avg_lr + ' module-list-sm-' + sm + ' module-list-md-' + md + ' module-list-lg-' + lg + ' ';
                            html += '<ul class="module-goods-content module-list-content is-leftright ' + list_ent + '">';
            for (var j in list) {
                                html += `<li>
                                        <div class="module-item" style="`+ item_style + `">
                            <a href="`+ list[j]['goods_url'] + `" target="_blank" class="am-fl ` + media_fixed.media_container_ent + `" style="` + media_fixed.media_container_style + `">
                                <img src="`+ list[j]['images'] + `" class="` + media_fixed.media_ent + `" style="` + media_fixed.media_container_style + `" />
                                            </a>
                            <div class="am-fl" style="`+ item_right_style + `">` + ModuleGoodsTitlePriceHtml(list[j], data) + `</div>
                                        </div>
                                    </li>`;
                            }
                            html += '</ul>';
                            break;
                        default:
                            var avg = (margin > 0) ? 'module-list-content-avg-' + margin : '';
                            list_ent = avg + ' module-list-sm-' + sm + ' module-list-md-' + md + ' module-list-lg-' + lg + ' ';
                            html += '<ul class="module-goods-content module-list-content ' + list_ent + '">';
                            html += item_html;
                            html += '</ul>';
                            break;
                    }
    return {
        html: html,
        option: option,
                        nav_dot_ent: nav_dot_ent,
                        nav_css: nav_pack_css || '',
                        list_ent: list_ent,
        item_right_style: item_right_style
    };
}

// 商品列表确认后要保存的前端配置
function ModuleGoodsFrontendConfig (view, built) {
    var data = view.data;
    return {
        style: view.style,
        item_style: view.item_style,
        item_right_style: built.item_right_style,
        nav_dot_ent: built.nav_dot_ent,
        nav_css: built.nav_css || '',
        list_ent: built.list_ent,
        media_fixed: view.media_fixed,
                        goods_price_align: data.goods_price_align,
                        goods_is_show_original_price: data.goods_is_show_original_price,
                        goods_is_price_top: data.goods_is_price_top,
        goods_title_line: data.goods_title_line,
        goods_title_align: data.goods_title_align,
        goods_title_font_size: data.goods_title_font_size || '',
        goods_title_color: data.goods_title_color || '',
        goods_title_bold: parseInt(data.goods_title_bold || 0, 10) === 1 ? 1 : 0,
        goods_price_font_size: data.goods_price_font_size || '',
        goods_price_color: data.goods_price_color || '',
        goods_price_bold: parseInt(data.goods_price_bold || 0, 10) === 1 ? 1 : 0,
        goods_price_symbol_font_size: data.goods_price_symbol_font_size || '',
        goods_price_symbol_color: data.goods_price_symbol_color || '',
        goods_original_price_font_size: data.goods_original_price_font_size || '',
        goods_original_price_color: data.goods_original_price_color || '',
        goods_original_price_symbol_font_size: data.goods_original_price_symbol_font_size || '',
        goods_original_price_symbol_color: data.goods_original_price_symbol_color || '',
        goods_original_price_margin: data.goods_original_price_margin === undefined || data.goods_original_price_margin === '' ? 8 : data.goods_original_price_margin
    };
}

// 颜色值是否能直接写进样式
function LayoutCssColor (value) {
    var color = String(value || '').replace(/^\s+|\s+$/g, '');
    if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(color)) {
        return color;
    }
    if (/^(rgb|rgba|hsl|hsla)\([0-9a-zA-Z\s.,%\/]+\)$/.test(color)) {
        return color;
    }
    return '';
}

// 选项卡颜色收成样式变量
function LayoutGoodsTabsColorVars (data, prefix) {
    prefix = prefix || 'goods_tabs';
    var tab_style = data[prefix + '_style'] || 'line';
    if (['line', 'button', 'card', 'segment'].indexOf(tab_style) === -1) {
        tab_style = 'line';
    }
    var map = [
        [prefix + '_color', '--goods-tabs-color'],
        [prefix + '_active_color', '--goods-tabs-active']
    ];
    if (tab_style === 'card') {
        map.push([prefix + '_border', '--goods-tabs-border']);
    }
    if (tab_style === 'line') {
        map.push([prefix + '_decor', '--goods-tabs-decor']);
        map.push([prefix + '_decor_active', '--goods-tabs-decor-active']);
    }
    var vars = '';
    for (var i = 0; i < map.length; i++) {
        var color = LayoutCssColor(data[map[i][0]]);
        if (color) {
            vars += map[i][1] + ':' + color + ';';
        }
    }
    var track = LayoutCssBackground(data[prefix + '_track_background_color'] || data[prefix + '_track_bg']);
    if (track) {
        vars += '--goods-tabs-track-bg:' + track + ';';
    }
    var item_bg = LayoutCssBackground(data[prefix + '_bg_background_color'] || data[prefix + '_bg']);
    if (item_bg) {
        vars += '--goods-tabs-bg:' + item_bg + ';';
    }
    var item_bg_active = LayoutCssBackground(data[prefix + '_bg_active_background_color'] || data[prefix + '_bg_active']);
    if (item_bg_active) {
        vars += '--goods-tabs-bg-active:' + item_bg_active + ';';
    }
    var radius = LayoutGoodsTabsRadiusCss(data, prefix + '_radius', (data[prefix + '_style'] || '') === 'card');
    if (radius) {
        vars += '--goods-tabs-radius:' + radius + ';';
    }
    var bar_radius = LayoutGoodsTabsRadiusCss(data, prefix + '_bar_radius', false);
    if (bar_radius) {
        vars += '--goods-tabs-bar-radius:' + bar_radius + ';';
    }
    var bar_pad = LayoutGoodsTabsPadCss(data, prefix + '_pad_');
    if (bar_pad) {
        vars += '--goods-tabs-bar-pad:' + bar_pad + ';';
    }
    var item_pad = LayoutGoodsTabsPadCss(data, prefix + '_data_pad_');
    if (item_pad) {
        vars += '--goods-tabs-item-pad:' + item_pad + ';';
    }
    if (tab_style !== 'segment' && String(data[prefix + '_gap']) !== '') {
        var gap = parseInt(data[prefix + '_gap'], 10);
        if (!isNaN(gap)) {
            gap = Math.max(0, Math.min(100, gap));
            vars += '--goods-tabs-gap:' + gap + 'px;';
        }
    }
    var font_size = parseInt(data[prefix + '_font_size'], 10);
    if (font_size > 0) {
        vars += '--goods-tabs-font-size:' + Math.min(font_size, 100) + 'px;';
    }
    if (tab_style === 'card') {
        var border_style = data[prefix + '_border_style'];
        if (['solid', 'dashed', 'dotted', 'double'].indexOf(border_style) !== -1) {
            vars += '--goods-tabs-border-style:' + border_style + ';';
        }
        var border_width_raw = data[prefix + '_border_width'];
        var border_width_set = border_width_raw !== undefined && border_width_raw !== null && String(border_width_raw) !== '';
        if (border_width_set) {
            var border_width = parseInt(border_width_raw, 10);
            if (isNaN(border_width) || border_width < 0) {
                border_width = 0;
            }
            vars += '--goods-tabs-border-width:' + Math.min(border_width, 100) + 'px;';
        } else if (LayoutCssColor(data[prefix + '_border'])) {
            vars += '--goods-tabs-border-width:1px;';
        }
    }
    return vars;
}

// 选项卡圆角样式
function LayoutGoodsTabsRadiusCss (data, prefix, card_top) {
    var corners = ['top_left', 'top_right', 'bottom_right', 'bottom_left'];
    var has = false;
    var vals = [];
    for (var i = 0; i < corners.length; i++) {
        var raw = data[prefix + '_' + corners[i]];
        var set = raw !== undefined && raw !== null && String(raw) !== '';
        if (set) {
            has = true;
        }
        var n = set ? parseInt(raw, 10) : 0;
        if (isNaN(n) || n < 0) {
            n = 0;
        }
        if (n > 1000) {
            n = 1000;
        }
        vals.push(n + 'px');
    }
    if (has) {
        return vals.join(' ');
    }
    if (data[prefix] === undefined || data[prefix] === null || String(data[prefix]) === '') {
        return '';
    }
    var legacy = parseInt(data[prefix], 10);
    if (isNaN(legacy)) {
        return '';
    }
    legacy = Math.max(0, Math.min(1000, legacy));
    if (card_top) {
        return legacy + 'px ' + legacy + 'px 0 0';
    }
    return legacy + 'px';
}

// 选项卡圆角保存前整理四角
function LayoutGoodsTabsRadiusPrepare (data, prefix) {
    if (!data) {
        return data;
    }
    if (!prefix) {
        LayoutGoodsTabsRadiusPrepare(data, 'goods_tabs');
        LayoutGoodsTabsRadiusPrepare(data, 'article_tabs');
        return data;
    }
    if (!Object.prototype.hasOwnProperty.call(data, prefix + '_style') && !Object.prototype.hasOwnProperty.call(data, prefix + '_radius') && !Object.prototype.hasOwnProperty.call(data, prefix + '_bar_radius')) {
        return data;
    }
    LayoutGoodsTabsRadiusExpand(data, prefix + '_bar_radius', false);
    LayoutGoodsTabsRadiusExpand(data, prefix + '_radius', (data[prefix + '_style'] || '') === 'card');
    return data;
}

// 旧的一个圆角值展开成四角
function LayoutGoodsTabsRadiusExpand (data, prefix, card_top) {
    var corners = ['top_left', 'top_right', 'bottom_right', 'bottom_left'];
    for (var i = 0; i < corners.length; i++) {
        var raw = data[prefix + '_' + corners[i]];
        if (raw !== undefined && raw !== null && String(raw) !== '') {
            return;
        }
    }
    if (data[prefix] === undefined || data[prefix] === null || String(data[prefix]) === '') {
        return;
    }
    var n = parseInt(data[prefix], 10);
    if (isNaN(n)) {
        return;
    }
    n = Math.max(0, Math.min(1000, n));
    data[prefix + '_top_left'] = n;
    data[prefix + '_top_right'] = n;
    data[prefix + '_bottom_right'] = card_top ? 0 : n;
    data[prefix + '_bottom_left'] = card_top ? 0 : n;
}

// 圆角填回选项卡表单
function LayoutGoodsTabsFillRadius ($form, prefix, values) {
    var corners = ['top_left', 'top_right', 'bottom_right', 'bottom_left'];
    for (var i = 0; i < corners.length; i++) {
        $form.find('input[name="' + prefix + '_' + corners[i] + '"]').val(values[i]);
    }
    var $wrap = $form.find('input[name="' + prefix + '_top_left"]').closest('.layout-sides-style');
    LayoutSidesStyleSyncUnified($wrap);
    var same = values.length > 0 && values.every(function (v) { return String(v) === String(values[0]); });
    LayoutSidesStyleSetMode($wrap, same ? 'margin' : 'alone');
}

// 选项卡四边内边距样式
function LayoutGoodsTabsPadCss (data, prefix) {
    var sides = ['top', 'right', 'bottom', 'left'];
    var has = false;
    var vals = [];
    for (var i = 0; i < sides.length; i++) {
        var raw = data[prefix + sides[i]];
        if (raw !== undefined && raw !== null && String(raw) !== '') {
            has = true;
        }
        var n = parseInt(raw, 10);
        if (isNaN(n) || n < 0) {
            n = 0;
        }
        if (n > 100) {
            n = 100;
        }
        vals.push(n + 'px');
    }
    return has ? vals.join(' ') : '';
}

// 切换选项卡风格时带上的默认颜色和圆角
function LayoutGoodsTabsStylePreset (style, prefix) {
    prefix = prefix || 'goods_tabs';
    var empty = {};
    empty[prefix + '_track_bg'] = '';
    empty[prefix + '_bg'] = '';
    empty[prefix + '_bg_active'] = '';
    empty[prefix + '_border'] = '';
    empty[prefix + '_color'] = '#666666';
    empty[prefix + '_active_color'] = '#e22c08';
    empty[prefix + '_decor'] = '';
    empty[prefix + '_decor_active'] = '';
    empty[prefix + '_gap'] = 4;
    empty[prefix + '_font_size'] = '';
    empty[prefix + '_border_width'] = '';
    if (style == 'button') {
        empty[prefix + '_bg'] = '#f5f5f5';
        empty[prefix + '_bg_active'] = '#e22c08';
        empty[prefix + '_active_color'] = '#ffffff';
        empty[prefix + '_gap'] = 6;
    } else if (style == 'card') {
        empty[prefix + '_bg'] = '#f7f7f7';
        empty[prefix + '_bg_active'] = '#ffffff';
        empty[prefix + '_border'] = '#eeeeee';
        empty[prefix + '_border_width'] = '1';
        empty[prefix + '_gap'] = 4;
    } else if (style == 'segment') {
        empty[prefix + '_track_bg'] = '#f2f2f2';
        empty[prefix + '_bg_active'] = '#ffffff';
        empty[prefix + '_gap'] = 0;
    } else {
        empty[prefix + '_decor_active'] = '#e22c08';
    }
    return empty;
}

// 内边距填回选项卡表单
function LayoutGoodsTabsFillPad ($form, prefix, values) {
    var sides = ['top', 'right', 'bottom', 'left'];
    for (var s = 0; s < sides.length; s++) {
        $form.find('input[name="' + prefix + sides[s] + '"]').val(values[s]);
    }
    LayoutSidesStyleSyncUnified($form.find('input[name="' + prefix + 'top"]').closest('.layout-sides-style'));
}

// 切换风格时写入这套风格的默认样式
function LayoutGoodsTabsApplyStylePreset ($form, style, prefix) {
    prefix = prefix || 'goods_tabs';
    var preset = LayoutGoodsTabsStylePreset(style, prefix);
    var track = preset[prefix + '_track_bg'] || '';
    var item_bg = preset[prefix + '_bg'] || '';
    var item_bg_active = preset[prefix + '_bg_active'] || '';
    delete preset[prefix + '_track_bg'];
    delete preset[prefix + '_bg'];
    delete preset[prefix + '_bg_active'];
    var key;
    for (key in preset) {
        if (!Object.prototype.hasOwnProperty.call(preset, key)) {
            continue;
        }
        $form.find('input[name="' + key + '"]').val(preset[key]);
    }
    var bar_pad = (style == 'segment') ? [2, 2, 2, 2] : [0, 0, 0, 0];
    var bar_radius = [0, 0, 0, 0];
    var item_radius = [0, 0, 0, 0];
    if (style == 'button') {
        item_radius = [100, 100, 100, 100];
    } else if (style == 'card') {
        item_radius = [4, 4, 0, 0];
    } else if (style == 'segment') {
        bar_radius = [6, 6, 6, 6];
        item_radius = [4, 4, 4, 4];
    }
    LayoutGoodsTabsFillRadius($form, prefix + '_bar_radius', bar_radius);
    LayoutGoodsTabsFillRadius($form, prefix + '_radius', item_radius);
    LayoutGoodsTabsFillPad($form, prefix + '_pad_', bar_pad);
    LayoutGoodsTabsFillPad($form, prefix + '_data_pad_', [4, 10, 4, 10]);
    LayoutSliderStyleSync($form.find('input[name="' + prefix + '_gap"]').closest('.layout-slider-style'));
    LayoutSliderStyleSync($form.find('input[name="' + prefix + '_font_size"]').closest('.layout-slider-style'));
    LayoutSliderStyleSync($form.find('input[name="' + prefix + '_border_width"]').closest('.layout-slider-style'));
    var $border_style = $form.find('input[name="' + prefix + '_border_style"]');
    $border_style.prop('checked', false);
    if (style == 'card') {
        $border_style.filter('[value="solid"]').prop('checked', true);
    }
    LayoutGoodsTabsApplyTrackBg($form, track, prefix);
    LayoutGoodsTabsApplyBgGroup($form, prefix + '_bg_', item_bg);
    LayoutGoodsTabsApplyBgGroup($form, prefix + '_bg_active_', item_bg_active);
    LayoutGoodsTabsStyleFields($form, style);
    ModuleColorpickerHandle($form);
}

// 只显示当前风格用得上的配置，避免设了却看不出效果
function LayoutGoodsTabsStyleFields ($form, style) {
    if (!$form || $form.length <= 0) {
        return;
    }
    style = style || 'line';
    $form.find('[data-tabs-for]').each(function () {
        var allow = String($(this).attr('data-tabs-for') || '').split(',');
        $(this).toggleClass('am-hide', allow.indexOf(style) === -1);
    });
}

// 点选项卡后，导航滚到能看见这一项
function LayoutGoodsTabsNavScroll (link) {
    var nav = link && link.parentNode;
    if (!nav || nav.scrollWidth <= nav.clientWidth + 1) {
        return;
    }
    var navRect = nav.getBoundingClientRect();
    var linkRect = link.getBoundingClientRect();
    var next = nav.scrollLeft + (linkRect.left + linkRect.width / 2) - (navRect.left + navRect.width / 2);
    if (next < 0) {
        next = 0;
    }
    var max = nav.scrollWidth - nav.clientWidth;
    if (next > max) {
        next = max;
    }
    LayoutGoodsTabsNavScrollTo(nav, next);
}

// 选项卡导航按指定下标滚动
function LayoutGoodsTabsNavScrollTo (nav, next) {
    var start = nav.scrollLeft;
    var change = next - start;
    if (Math.abs(change) < 1) {
        return;
    }
    if (nav._layoutTabsScroll) {
        cancelAnimationFrame(nav._layoutTabsScroll);
    }
    var duration = 300;
    var t0 = (window.performance && performance.now) ? performance.now() : Date.now();
    var step = function (now) {
        var t = ((now || Date.now()) - t0) / duration;
        if (t >= 1) {
            nav.scrollLeft = next;
            nav._layoutTabsScroll = 0;
            return;
        }
        var eased = 1 - Math.pow(1 - t, 3);
        nav.scrollLeft = start + change * eased;
        nav._layoutTabsScroll = requestAnimationFrame(step);
    };
    nav._layoutTabsScroll = requestAnimationFrame(step);
}

// 给滚动容器写上宽度和间距，隐藏项也能按配置初始化
function LayoutRollingSliderMark (html, option) {
    if (!html || !option || !option.itemWidth) {
        return html || '';
    }
    var margin = parseInt(option.itemMargin, 10);
    if (isNaN(margin)) {
        margin = 0;
    }
    var flex = '{itemWidth:' + (parseInt(option.itemWidth, 10) || 200)
        + ',itemMargin:' + margin
        + ',slideshow:' + (option.slideshow ? 'true' : 'false')
        + ',slideshowSpeed:' + (parseInt(option.slideshowSpeed, 10) || 3000)
        + ',controlNav:' + (option.controlNav ? 'true' : 'false') + '}';
    return html.replace('<div class="am-slider', '<div data-am-flexslider="' + flex + '" class="am-slider');
}

// 滚动已经初始化后再量一次宽高
function LayoutTabsSliderReflow (fs) {
    if (!fs || typeof fs.doMath !== 'function') {
        return;
    }
    fs.doMath();
    if (fs.slides && fs.computedW) {
        fs.slides.css('width', fs.computedW);
    }
    fs.doMath();
    if (fs.viewport) {
        var h = (fs.slides && fs.slides.length) ? fs.slides.first().outerHeight() : fs.h;
        if (h > 0) {
            fs.h = h;
            fs.viewport.height(h);
        }
    }
    if (typeof fs.setProps === 'function') {
        fs.setProps();
    }
}

// 按配置打开一个选项卡里的滚动
function LayoutTabsSliderOpen ($slider) {
    if (!$slider || !$slider.length || !$.fn.flexslider) {
        return;
    }
    $slider.each(function () {
        var $one = $(this);
        var option = LayoutDataMagicFlexOption($one.attr('data-am-flexslider'));
        if (!$one.data('flexslider')) {
            $one.flexslider(option.itemWidth ? option : {});
        }
        var fs = $one.data('flexslider');
        if (option.itemWidth && fs && fs.vars) {
            fs.vars.itemWidth = option.itemWidth;
            fs.vars.itemMargin = option.itemMargin;
        }
        LayoutTabsSliderReflow(fs);
    });
}

// 确认后把每个选项卡的滚动都先初始化好
function LayoutTabsSlidersPrepare ($root) {
    var $scope = ($root && $root.find) ? $root : $(document);
    $scope.find('.module-goods-tabs').each(function () {
        var $box = $(this);
        var boxWidth = $box.innerWidth() || $box.width() || 0;
        $box.find('.module-goods-tabs-panel').each(function () {
            var $panel = $(this);
            var hidden = !$panel.hasClass('active');
            if (hidden) {
                $panel.css({
                    display: 'block',
                    position: 'absolute',
                    visibility: 'hidden',
                    width: boxWidth > 0 ? (boxWidth + 'px') : '100%',
                    left: '0',
                    top: '0'
                });
            }
            LayoutTabsSliderOpen($panel.find('.am-slider'));
            if (hidden) {
                $panel.css({
                    display: '',
                    position: '',
                    visibility: '',
                    width: '',
                    left: '',
                    top: ''
                });
            }
        });
    });
}
window.LayoutTabsSliderOpen = LayoutTabsSliderOpen;
window.LayoutTabsSlidersPrepare = LayoutTabsSlidersPrepare;

// 商品选项卡的导航和各面板
function ModuleGoodsTabsShellHtml (tabs, data, view) {
    var style_key = data.goods_tabs_style || 'line';
    if (['line', 'button', 'card', 'segment'].indexOf(style_key) == -1) {
        style_key = 'line';
    }
    var vars = (view.style || '') + LayoutGoodsTabsColorVars(data);
    var nav = '';
    var panels = '';
    var option = {};
    var first = null;
    for (var i = 0; i < tabs.length; i++) {
        var built = ModuleGoodsListInnerHtml(tabs[i].data_list || [], view);
        if (i === 0) {
            option = built.option;
            first = built;
        }
        nav += '<a href="javascript:;" class="' + (i === 0 ? 'active' : '') + '" data-index="' + i + '"' + (LayoutFlagOn(tabs[i], 'name_bold') ? ' style="font-weight:700;"' : '') + '>' + LayoutTextEscape(tabs[i].name || ('选项卡' + (i + 1))) + '</a>';
        panels += '<div class="module-goods-tabs-panel' + (i === 0 ? ' active' : '') + '">' + LayoutRollingSliderMark(built.html, built.option) + '</div>';
    }
    var html = '<div class="module-goods-tabs-container">';
    html += '<div class="module-goods-tabs module-goods-tabs-' + style_key + '" style="' + vars + '">';
    html += '<div class="module-goods-tabs-body">';
    html += '<div class="module-goods-tabs-nav">' + nav + '</div>';
    html += '<div class="module-goods-tabs-panels">' + panels + '</div></div></div></div>';
    return { html: html, option: option, built: first || { item_right_style: '', nav_dot_ent: '', list_ent: '' } };
}

// 页面设计业务来源，默认 system，多商户页面赋值为 shop
function LayoutBusinessParams (data) {
    data = data || {};
    data.layout_business = ($layout && $layout.length) ? ($layout.data('layout-business') || 'system') : 'system';
    data.layout_business_id = ($layout && $layout.length) ? parseInt($layout.data('layout-business-id') || 0, 10) || 0 : 0;
    return data;
}

// 商品模块确认后写回页面
function FormBackModuleConfigGoodsHandle (data) {
    // 基础信息
    var doc = $offcanvas_config_goods.attr('data-doc') || null;
    if (doc == null) {
        Prompt($layout.data('module-tab-tips') || '模块标记有误');
        return false;
    }

    // 数据类型
    var goods_ids = '';
    var category_id = 0;
    switch (data.goods_data_type) {
        // 商品
        case 'goods':
            if ((data.goods_ids || null) == null) {
                Prompt($layout.data('choice-goods-tips') || '请选择商品');
                return false;
            }
            goods_ids = data.goods_ids;
            break;

        // 商品分类
        case 'category':
            var category_list = LayoutGoodsCategoryListParse(data.goods_category_value);
            if (!category_list.length) {
                Prompt($layout.data('choice-goods-category-tips') || '请选择商品分类');
                return false;
            }
            var category_ids = [];
            for (var ci in category_list) {
                category_ids.push(category_list[ci].id);
            }
            category_id = category_ids.join(',');
            data.goods_category_value = encodeURIComponent(JSON.stringify(category_list));
            break;

        default:
            Prompt(($layout.data('data-type-tips') || '数据类型有误') + '[' + data.goods_data_type + ']');
            return false;
    }

    // 获取商品
    var $this = $offcanvas_config_goods.find('button[type="submit"]');
    var url = $offcanvas_config_goods.data('data-url');
    $this.button('loading');
    $.ajax({
        url: RequestUrlHandle(url),
        type: 'post',
        data: LayoutBusinessParams({
            "data_type": data.goods_data_type,
            "goods_ids": goods_ids,
            "category_id": category_id,
            "order_by_type": data.goods_order_by_type || 0,
            "order_by_rule": data.goods_order_by_rule || 0,
            "order_limit_number": data.goods_order_limit_number || 10
        }),
        dataType: 'json',
        success: function (res) {
            $this.button('reset');
            if (res['code'] == 0) {
                if ((res.data || null) != null && res.data.length > 0) {
                    var list = res.data;
                    var view = ModuleGoodsViewPrepare(data);
                    var built = ModuleGoodsListInnerHtml(list, view);
                    var html = '<div class="module-goods-container" style="' + view.style + '">' + built.html + '</div>';
                    if (data.goods_data_type == 'goods') {
                        data['data_list'] = list;
                    }
                    var $doc = $(doc);
                    $doc.html(html);
                    data['frontend_config'] = ModuleGoodsFrontendConfig(view, built);
                    LayoutModuleSaveFinish($doc, data);
                    if (built.option && JSON.stringify(built.option) !== '{}') {
                        $doc.find('.am-slider').flexslider(built.option);
                    }

                    // 关闭商品窗口
                    $offcanvas_config_goods.modal('close');
                } else {
                    Prompt($layout.data('goods-data-empty-tips') || '商品信息为空');
                }
            } else {
                Prompt(res.msg);
            }
        },
        error: function (res) {
            $this.button('reset');
            var msg = HtmlToString(xhr.responseText) || (window['lang_error_text'] || '异常错误');
            Prompt(msg, null, 30);
        }
    });
}

/**
 * 从选项卡卡片收集名称和商品数据
 */
function LayoutGoodsTabsCollect ($form) {
    var tabs = [];
    $form.find('.config-goods-tabs-list .config-goods-tab-card').each(function () {
        var $card = $(this);
        var type = $card.find('.am-tabs-nav li.am-active .tab-data-type').data('value') || 'goods';
        tabs.push({
            name: $.trim($card.find('.tab-name').val() || ''),
            name_i18n: LayoutI18nStableId($card.find('.tab-name-i18n').val()),
            name_bold: $card.find('.tab-name-bold').is(':checked') ? 1 : 0,
            goods_data_type: type,
            goods_ids: $card.find('.tab-goods-ids').val() || '',
            goods_category_value: $card.find('.tab-category-value').val() || '',
            goods_order_by_type: $card.find('.tab-order-type input:checked').val() || 0,
            goods_order_by_rule: $card.find('.tab-order-rule input:checked').val() || 0,
            goods_order_limit_number: $card.find('.tab-limit').val() || 10
        });
    });
    return tabs;
}

// 选项卡数据里新增一项的空卡片
function LayoutGoodsTabsCardHtml () {
    var $tpl = $('#offcanvas-module-config-goods-tabs .config-goods-tab-template .config-goods-tab-card').first().clone();
    return $tpl;
}

// 往商品选项卡里加一项
function LayoutGoodsTabsAddCard ($form, tab) {
    tab = tab || {};
    var $card = LayoutGoodsTabsCardHtml();
    var name = tab.name || '';
    if (!name) {
        name = ($layout.data('goods-tabs-name') || '选项卡') + ($form.find('.config-goods-tabs-list .config-goods-tab-card').length + 1);
    }
    $card.find('.tab-name').val(name);
    $card.find('.tab-name-bold').prop('checked', LayoutFlagOn(tab, 'name_bold'));
    LayoutTabNameI18nBind($card, tab);
    var type = tab.goods_data_type || 'goods';
    $card.find('.am-tabs-nav li').removeClass('am-active');
    $card.find('.tab-data-type[data-value="' + type + '"]').closest('li').addClass('am-active');
    $card.find('.config-goods-tab-goods, .config-goods-tab-category').removeClass('am-active');
    $card.find(type == 'category' ? '.config-goods-tab-category' : '.config-goods-tab-goods').addClass('am-active');
    $card.find('.tab-goods-ids').val(tab.goods_ids || '');
    if ((tab.data_list || null) != null && tab.data_list.length > 0 && type == 'goods') {
        $card.find('.config-goods-list').html(ModuleConfigGoodsItemContentHtml(tab.data_list));
    }
    $card.find('.tab-limit').val(tab.goods_order_limit_number || 10);
    var order_type = (tab.goods_order_by_type === undefined || tab.goods_order_by_type === null || tab.goods_order_by_type === '') ? 0 : tab.goods_order_by_type;
    var order_rule = (tab.goods_order_by_rule === undefined || tab.goods_order_by_rule === null || tab.goods_order_by_rule === '') ? 0 : tab.goods_order_by_rule;
    var radio_key = 'gt' + (layout_goods_tab_seq++);
    $card.find('.tab-order-type input[type="radio"]').attr('name', 'tab_order_type_' + radio_key).prop('checked', false);
    $card.find('.tab-order-type input[type="radio"][value="' + order_type + '"]').prop('checked', true);
    $card.find('.tab-order-rule input[type="radio"]').attr('name', 'tab_order_rule_' + radio_key).prop('checked', false);
    $card.find('.tab-order-rule input[type="radio"][value="' + order_rule + '"]').prop('checked', true);
    $form.find('.config-goods-tabs-list').append($card);
    var $radios = $card.find('.tab-order-type input[type="radio"], .tab-order-rule input[type="radio"]');
    $radios.attr('data-am-ucheck', '');
    if ($.fn.uCheck) {
        $radios.uCheck();
    }
    $card.find('[data-am-popover]').each(function () {
        $(this).popover();
    });
    LayoutGoodsCategoryRender($card.find('.offcanvas-config-goods-category-container'), LayoutGoodsCategoryListParse(tab.goods_category_value || ''));
    return $card;
}

// 打开商品选项卡时把已保存的项填回去
function LayoutGoodsTabsFormFill ($config, json) {
    var $list = $config.find('.config-goods-tabs-list');
    $list.empty();
    var tabs = (json && $.isArray(json.tabs)) ? json.tabs : [];
    if (!tabs.length) {
        LayoutGoodsTabsAddCard($config, { name: '选项卡1', goods_data_type: 'goods' });
        LayoutGoodsTabsAddCard($config, { name: '选项卡2', goods_data_type: 'goods' });
        return;
    }
    for (var i = 0; i < tabs.length; i++) {
        LayoutGoodsTabsAddCard($config, tabs[i]);
    }
}

// 商品选项卡确认后写回页面
function FormBackModuleConfigGoodsTabsHandle (data) {
    var doc = $offcanvas_config_goods_tabs.attr('data-doc') || null;
    if (doc == null) {
        Prompt($layout.data('module-tab-tips') || '模块标记有误');
        return false;
    }
    if (['line', 'button', 'card', 'segment'].indexOf(data.goods_tabs_style || '') == -1) {
        data.goods_tabs_style = 'line';
    }
    LayoutBackgroundColorNormalize(data, 'goods_tabs_track_');
    LayoutBackgroundColorNormalize(data, 'goods_tabs_bg_');
    LayoutBackgroundColorNormalize(data, 'goods_tabs_bg_active_');
    data.goods_tabs_track_bg = data.goods_tabs_track_background_color || '';
    data.goods_tabs_bg = data.goods_tabs_bg_background_color || '';
    data.goods_tabs_bg_active = data.goods_tabs_bg_active_background_color || '';
    for (var dk in data) {
        if (dk.indexOf('tab_order_type_') === 0 || dk.indexOf('tab_order_rule_') === 0) {
            delete data[dk];
        }
    }
    var tabs = LayoutGoodsTabsCollect($offcanvas_config_goods_tabs);
    if (!tabs.length) {
        Prompt($layout.data('goods-tabs-empty') || '请至少添加一个选项卡');
        return false;
    }
    for (var i = 0; i < tabs.length; i++) {
        if (!tabs[i].name) {
            Prompt($layout.data('goods-tabs-name-empty') || '请填写选项卡名称');
            return false;
        }
        if (tabs[i].goods_data_type == 'category') {
            if (!LayoutGoodsCategoryListParse(tabs[i].goods_category_value).length) {
                Prompt((tabs[i].name || '') + ' ' + ($layout.data('choice-goods-category-tips') || '请选择商品分类'));
                return false;
            }
        } else if (!tabs[i].goods_ids) {
            Prompt((tabs[i].name || '') + ' ' + ($layout.data('choice-goods-tips') || '请选择商品'));
            return false;
        }
    }
    var $this = $offcanvas_config_goods_tabs.find('button[type="submit"]');
    var url = $offcanvas_config_goods_tabs.data('tabs-url');
    $this.button('loading');
    $.ajax({
        url: RequestUrlHandle(url),
        type: 'post',
        data: LayoutBusinessParams({ tabs: JSON.stringify(tabs) }),
        dataType: 'json',
        success: function (res) {
            $this.button('reset');
            if (res.code != 0) {
                Prompt(res.msg);
                return;
            }
            var filled = res.data || [];
            var view = ModuleGoodsViewPrepare(data);
            var shell = ModuleGoodsTabsShellHtml(filled, data, view);
            var $doc = $(doc);
            $doc.html(shell.html);
            data.tabs = filled;
            data.frontend_config = ModuleGoodsFrontendConfig(view, shell.built);
            LayoutModuleSaveFinish($doc, data);
            LayoutTabsSlidersPrepare($doc);
            $offcanvas_config_goods_tabs.modal('close');
        },
        error: function (xhr) {
            $this.button('reset');
            Prompt(HtmlToString(xhr.responseText) || (window['lang_error_text'] || '异常错误'));
        }
    });
}
var FormBackModuleConfigGoodsTabs = FormBackModuleConfigGoodsTabsHandle;
var layout_goods_tab_seq = 1;
var layout_article_tab_seq = 1;

// 文章分类多选的编号
function LayoutArticleCategoryIdList (value) {
    var list = [];
    if (value === undefined || value === null || value === '') {
        return list;
    }
    var raw = value;
    if (typeof raw === 'string') {
        try {
            raw = decodeURIComponent(raw);
        } catch (e) {}
        try {
            raw = JSON.parse(raw);
        } catch (e2) {
            raw = String(value).split(',');
        }
    }
    if (!$.isArray(raw)) {
        raw = [raw];
    }
    for (var i = 0; i < raw.length; i++) {
        var item = raw[i];
        var id = parseInt((item && typeof item === 'object') ? item.id : item, 10);
        if (id > 0) {
            list.push(String(id));
        }
    }
    return list;
}

// 这一项文章选项卡选中的分类
function LayoutArticleTabsCategoryValue ($card) {
    var list = [];
    $card.find('.tab-article-category option:selected').each(function () {
        var id = parseInt($(this).val(), 10);
        if (id > 0) {
            list.push({ id: id, name: $(this).data('name') || $(this).text() || '' });
        }
    });
    if (!list.length) {
        return '';
    }
    var ids = [];
    for (var i = 0; i < list.length; i++) {
        ids.push(list[i].id);
    }
    return {
        value: encodeURIComponent(JSON.stringify(list)),
        ids: ids.join(',')
    };
}

// 收集文章选项卡每一项的名称和数据
function LayoutArticleTabsCollect ($form) {
    var tabs = [];
    $form.find('.config-goods-tabs-list .config-goods-tab-card').each(function () {
        var $card = $(this);
        var type = $card.find('.am-tabs-nav li.am-active .tab-data-type').data('value') || 'article';
        var category = LayoutArticleTabsCategoryValue($card);
        tabs.push({
            name: $.trim($card.find('.tab-name').val() || ''),
            name_i18n: LayoutI18nStableId($card.find('.tab-name-i18n').val()),
            name_bold: $card.find('.tab-name-bold').is(':checked') ? 1 : 0,
            article_data_type: type,
            article_ids: $card.find('.tab-article-ids').val() || '',
            article_category_value: category.value || '',
            article_category_id: category.ids || '',
            article_order_by_type: $card.find('.tab-order-type input:checked').val() || 0,
            article_order_by_rule: $card.find('.tab-order-rule input:checked').val() || 0,
            article_order_limit_number: $card.find('.tab-limit').val() || 10,
            article_is_only_cover: $card.find('.tab-only-cover').is(':checked') ? 1 : 0
        });
    });
    return tabs;
}

// 往文章选项卡里加一项
function LayoutArticleTabsAddCard ($form, tab) {
    tab = tab || {};
    var $card = $('#offcanvas-module-config-article-tabs .config-goods-tab-template .config-goods-tab-card').first().clone();
    var name = tab.name || '';
    if (!name) {
        name = ($layout.data('goods-tabs-name') || '选项卡') + ($form.find('.config-goods-tabs-list .config-goods-tab-card').length + 1);
    }
    $card.find('.tab-name').val(name);
    $card.find('.tab-name-bold').prop('checked', LayoutFlagOn(tab, 'name_bold'));
    LayoutTabNameI18nBind($card, tab);
    var type = tab.article_data_type || 'article';
    $card.find('.am-tabs-nav li').removeClass('am-active');
    $card.find('.tab-data-type[data-value="' + type + '"]').closest('li').addClass('am-active');
    $card.find('.config-article-tab-articles, .config-article-tab-category').removeClass('am-active');
    $card.find(type == 'category' ? '.config-article-tab-category' : '.config-article-tab-articles').addClass('am-active');
    $card.find('.tab-article-ids').val(tab.article_ids || '');
    if ((tab.data_list || null) != null && tab.data_list.length > 0 && type == 'article') {
        $card.find('.config-article-list').html(ModuleConfigArticleItemContentHtml(tab.data_list));
    }
    $card.find('.tab-limit').val(tab.article_order_limit_number || 10);
    var order_type = (tab.article_order_by_type === undefined || tab.article_order_by_type === null || tab.article_order_by_type === '') ? 0 : tab.article_order_by_type;
    var order_rule = (tab.article_order_by_rule === undefined || tab.article_order_by_rule === null || tab.article_order_by_rule === '') ? 0 : tab.article_order_by_rule;
    var radio_key = 'at' + (layout_article_tab_seq++);
    $card.find('.tab-order-type input[type="radio"]').attr('name', 'tab_order_type_' + radio_key).prop('checked', false);
    $card.find('.tab-order-type input[type="radio"][value="' + order_type + '"]').prop('checked', true);
    $card.find('.tab-order-rule input[type="radio"]').attr('name', 'tab_order_rule_' + radio_key).prop('checked', false);
    $card.find('.tab-order-rule input[type="radio"][value="' + order_rule + '"]').prop('checked', true);
    var category_ids = LayoutArticleCategoryIdList(tab.article_category_value || tab.article_category_id || '');
    var $select = $card.find('.tab-article-category');
    $select.val(category_ids);
    $card.find('.tab-only-cover').prop('checked', parseInt(tab.article_is_only_cover || 0, 10) === 1).attr('data-am-switch', '');
    $form.find('.config-goods-tabs-list').append($card);
    var $radios = $card.find('.tab-order-type input[type="radio"], .tab-order-rule input[type="radio"]');
    $radios.attr('data-am-ucheck', '');
    if ($.fn.uCheck) {
        $radios.uCheck();
    }
    $select.addClass('chosen-select');
    if (typeof SelectChosenInit === 'function') {
        SelectChosenInit();
    }
    var $sw = $card.find('.tab-only-cover');
    if ($sw.length && !$sw.hasClass('am-switch-already') && $.fn.switch) {
        $sw.switch();
    }
    $card.find('[data-am-popover]').each(function () {
        $(this).popover();
    });
    return $card;
}

// 打开文章选项卡时把已保存的项填回去
function LayoutArticleTabsFormFill ($config, json) {
    var $list = $config.find('.config-goods-tabs-list');
    $list.empty();
    var tabs = (json && $.isArray(json.tabs)) ? json.tabs : [];
    if (!tabs.length) {
        LayoutArticleTabsAddCard($config, { name: '选项卡1', article_data_type: 'article' });
        LayoutArticleTabsAddCard($config, { name: '选项卡2', article_data_type: 'article' });
        return;
    }
    for (var i = 0; i < tabs.length; i++) {
        LayoutArticleTabsAddCard($config, tabs[i]);
    }
}

// 文章列表的常规、左图右文、滚动结构
function ModuleArticleTabsContentHtml (list, data, opt) {
    var sm = data.view_list_number_sm || 2;
    var md = data.view_list_number_md || 5;
    var lg = data.view_list_number_lg || 5;
    var margin = data.style_margin || 0;
    var rules = { margin: { value: "{var}px 0 0 {var}px", var: "{var}" } };
    var show_style = data.view_list_show_style || 'routine';
    LayoutListStyleApplyDefault(data, 'style_', 'style_media_fixed_', show_style);
    var item_style = StyleBaseHandle(data, 'style_', rules) + LayoutGoodsItemBackgroundStyle(data);
    var show_cover = ModuleArticleIsShowCover(data);
    if (show_cover == 1 && show_style == 'leftright') {
        if (!parseInt(data.style_media_fixed_width || 0)) {
            data.style_media_fixed_width = 100;
        }
        if (!parseInt(data.style_media_fixed_height || 0)) {
            data.style_media_fixed_height = 100;
        }
    }
    var media_fixed = MediaFixedHandle(data);
    var item_html = '';
    for (var i in list) {
        var link = list[i]['article_url'] || list[i]['url'] || 'javascript:;';
        var cover_html = show_cover == 1 ? ModuleArticleCoverHtml(list[i], media_fixed, link, '', opt) : '';
        item_html += '<li><div class="module-item" style="' + item_style + '">' + cover_html + '<div class="item-bottom">' + ModuleArticleTitleHtml(list[i], data) + '</div></div></li>';
    }
    var html = '';
    var option = {};
    var nav_dot_ent = ''; var nav_pack_css = '';
    var list_ent = '';
    var item_right_style = '';
    switch (show_style) {
        case 'rolling':
            var show_style_value = ViewRollingShowStyleValueHandle(data.view_list_show_style_value);
            var nav_pack = LayoutRollingNavPack(show_style_value);
            nav_dot_ent = nav_pack.cls;
            nav_pack_css = nav_pack.css;
            html += '<div class="am-slider am-slider-default am-slider-carousel module-article-content ' + nav_dot_ent + '" style="' + (nav_pack_css || '') + '">';
            html += '<ul class="am-slides module-list-content">' + item_html + '</ul></div>';
            option = {
                itemWidth: show_style_value.item_width,
                itemMargin: show_style_value.item_margin,
                slideshow: show_style_value.is_auto_play,
                slideshowSpeed: (parseInt(show_style_value.auto_play_interval || 3, 10) || 3) * 1000,
                controlNav: nav_pack.control
            };
            break;
        case 'leftright':
            var style_media_fixed_width = parseInt(data.style_media_fixed_width || 0);
            item_right_style = (show_cover == 1 && style_media_fixed_width > 0) ? ('margin-left:10px;width: calc(100% - ' + (style_media_fixed_width + 10) + 'px);') : '';
            var avg_lr = (margin > 0) ? 'module-list-content-avg-' + margin : '';
            list_ent = avg_lr + ' module-list-sm-' + sm + ' module-list-md-' + md + ' module-list-lg-' + lg + ' ';
            html += '<ul class="module-article-content module-list-content is-leftright ' + list_ent + '">';
            for (var j in list) {
                var link2 = list[j]['article_url'] || list[j]['url'] || 'javascript:;';
                var cover_html2 = show_cover == 1 ? ModuleArticleCoverHtml(list[j], media_fixed, link2, 'am-fl') : '';
                html += '<li><div class="module-item" style="' + item_style + '">' + cover_html2 + '<div class="' + (cover_html2 ? 'am-fl' : '') + '" style="' + item_right_style + '">' + ModuleArticleTitleHtml(list[j], data) + '</div></div></li>';
            }
            html += '</ul>';
            break;
        default:
            var avg = (margin > 0) ? 'module-list-content-avg-' + margin : '';
            list_ent = avg + ' module-list-sm-' + sm + ' module-list-md-' + md + ' module-list-lg-' + lg + ' ';
            html += '<ul class="module-article-content module-list-content ' + list_ent + '">' + item_html + '</ul>';
            break;
    }
    return {
        html: html,
        option: option,
        item_style: item_style,
        item_right_style: item_right_style,
        nav_dot_ent: nav_dot_ent,
        nav_css: nav_pack_css || '',
        list_ent: list_ent,
        media_fixed: media_fixed
    };
}

// 文章选项卡的导航和各面板
function ModuleArticleTabsShellHtml (tabs, data) {
    var style_key = data.article_tabs_style || 'line';
    if (['line', 'button', 'card', 'segment'].indexOf(style_key) == -1) {
        style_key = 'line';
    }
    var nav = '';
    var panels = '';
    var option = {};
    var first = null;
    for (var i = 0; i < tabs.length; i++) {
        var built = ModuleArticleTabsContentHtml(tabs[i].data_list || [], data);
        if (i === 0) {
            option = built.option;
            first = built;
        }
        nav += '<a href="javascript:;" class="' + (i === 0 ? 'active' : '') + '" data-index="' + i + '"' + (LayoutFlagOn(tabs[i], 'name_bold') ? ' style="font-weight:700;"' : '') + '>' + LayoutTextEscape(tabs[i].name || ('选项卡' + (i + 1))) + '</a>';
        panels += '<div class="module-goods-tabs-panel' + (i === 0 ? ' active' : '') + '">' + LayoutRollingSliderMark(built.html, built.option) + '</div>';
    }
    var html = '<div class="module-article-tabs-container">';
    html += '<div class="module-goods-tabs module-article-tabs module-goods-tabs-' + style_key + '" style="' + LayoutGoodsTabsColorVars(data, 'article_tabs') + '">';
    html += '<div class="module-goods-tabs-body"><div class="module-goods-tabs-nav">' + nav + '</div>';
    html += '<div class="module-goods-tabs-panels">' + panels + '</div></div></div></div>';
    return { html: html, option: option, built: first || { item_right_style: '', nav_dot_ent: '', list_ent: '', item_style: '', media_fixed: {} } };
}

// 文章选项卡确认后写回页面
function FormBackModuleConfigArticleTabsHandle (data) {
    var doc = $offcanvas_config_article_tabs.attr('data-doc') || null;
    if (doc == null) {
        Prompt($layout.data('module-tab-tips') || '模块标记有误');
        return false;
    }
    if (['line', 'button', 'card', 'segment'].indexOf(data.article_tabs_style || '') == -1) {
        data.article_tabs_style = 'line';
    }
    LayoutBackgroundColorNormalize(data, 'article_tabs_track_');
    LayoutBackgroundColorNormalize(data, 'article_tabs_bg_');
    LayoutBackgroundColorNormalize(data, 'article_tabs_bg_active_');
    data.article_tabs_track_bg = data.article_tabs_track_background_color || '';
    data.article_tabs_bg = data.article_tabs_bg_background_color || '';
    data.article_tabs_bg_active = data.article_tabs_bg_active_background_color || '';
    data.article_is_show_cover = ModuleArticleIsShowCover(data);
    data.article_is_only_cover = ModuleArticleIsOnlyCover(data);
    data.article_is_show_info = ModuleArticleFlagValue(data, 'article_is_show_info');
    data.article_is_show_time = ModuleArticleFlagValue(data, 'article_is_show_time');
    data.article_is_show_access = ModuleArticleFlagValue(data, 'article_is_show_access');
    data.article_title_line = parseInt(data.article_title_line || 1, 10) === 2 ? 2 : 1;
    data.article_title_bold = ModuleArticleFlagValue(data, 'article_title_bold');
    if (['left', 'center', 'right'].indexOf(data.article_title_align || '') == -1) {
        data.article_title_align = 'left';
    }
    for (var dk in data) {
        if (dk.indexOf('tab_order_type_') === 0 || dk.indexOf('tab_order_rule_') === 0) {
            delete data[dk];
        }
    }
    var tabs = LayoutArticleTabsCollect($offcanvas_config_article_tabs);
    if (!tabs.length) {
        Prompt($layout.data('goods-tabs-empty') || '请至少添加一个选项卡');
        return false;
    }
    for (var i = 0; i < tabs.length; i++) {
        if (!tabs[i].name) {
            Prompt($layout.data('goods-tabs-name-empty') || '请填写选项卡名称');
            return false;
        }
        if (tabs[i].article_data_type == 'category') {
            if (!tabs[i].article_category_id) {
                Prompt((tabs[i].name || '') + ' ' + ($layout.data('choice-article-category-tips') || '请选择文章分类'));
                return false;
            }
        } else if (!tabs[i].article_ids) {
            Prompt((tabs[i].name || '') + ' ' + ($layout.data('choice-article-tips') || '请选择文章'));
            return false;
        }
    }
    var $this = $offcanvas_config_article_tabs.find('button[type="submit"]');
    var url = $offcanvas_config_article_tabs.data('tabs-url');
    $this.button('loading');
    $.ajax({
        url: RequestUrlHandle(url),
        type: 'post',
        data: LayoutBusinessParams({ tabs: JSON.stringify(tabs) }),
        dataType: 'json',
        success: function (res) {
            $this.button('reset');
            if (res.code != 0) {
                Prompt(res.msg);
                return;
            }
            var filled = res.data || [];
            var shell = ModuleArticleTabsShellHtml(filled, data);
            var $doc = $(doc);
            $doc.html(shell.html);
            data.tabs = filled;
            var built = shell.built;
            data.frontend_config = {
                style: StyleBaseHandle(data, 'style_module_'),
                item_style: built.item_style,
                item_right_style: built.item_right_style,
                nav_dot_ent: built.nav_dot_ent,
                nav_css: built.nav_css || '',
                list_ent: built.list_ent,
                media_fixed: built.media_fixed,
                article_title_line: data.article_title_line,
                article_title_align: data.article_title_align,
                article_title_font_size: data.article_title_font_size || '',
                article_title_color: data.article_title_color || '',
                article_title_bold: data.article_title_bold,
                article_time_font_size: data.article_time_font_size || '',
                article_time_color: data.article_time_color || '',
                article_access_font_size: data.article_access_font_size || '',
                article_access_color: data.article_access_color || ''
            };
            LayoutModuleSaveFinish($doc, data);
            LayoutTabsSlidersPrepare($doc);
            $offcanvas_config_article_tabs.modal('close');
        },
        error: function (xhr) {
            $this.button('reset');
            Prompt(HtmlToString(xhr.responseText) || (window['lang_error_text'] || '异常错误'));
        }
    });
}
var FormBackModuleConfigArticleTabs = FormBackModuleConfigArticleTabsHandle;

$(function () {
    LayoutTabsSlidersPrepare($(document));
    setTimeout(function () {
        LayoutTabsSlidersPrepare($(document));
    }, 400);
    var $tabs_form = $('#offcanvas-module-config-goods-tabs');
    $tabs_form.on('change', 'input[name="goods_tabs_style"]', function () {
        var style = $(this).val() || 'line';
        if ($tabs_form.data('goods-tabs-style-current') === style) {
            return;
        }
        $tabs_form.data('goods-tabs-style-current', style);
        LayoutGoodsTabsApplyStylePreset($tabs_form, style);
    });
    $tabs_form.on('click', '.config-goods-tabs-add', function () {
        if ($tabs_form.find('.config-goods-tabs-list .config-goods-tab-card').length >= 10) {
            return false;
        }
        LayoutGoodsTabsAddCard($tabs_form, {});
    });
    $tabs_form.on('click', '.config-goods-tab-del', function () {
        var $cards = $tabs_form.find('.config-goods-tabs-list .config-goods-tab-card');
        if ($cards.length <= 1) {
            Prompt($layout.data('goods-tabs-empty') || '请至少添加一个选项卡');
            return false;
        }
        $(this).closest('.config-goods-tab-card').remove();
    });
    $tabs_form.on('click', '.config-goods-tab-up, .config-goods-tab-down', function () {
        var $card = $(this).closest('.config-goods-tab-card');
        if ($(this).hasClass('config-goods-tab-up')) {
            var $prev = $card.prev('.config-goods-tab-card');
            if ($prev.length) {
                $card.insertBefore($prev);
            }
        } else {
            var $next = $card.next('.config-goods-tab-card');
            if ($next.length) {
                $card.insertAfter($next);
            }
        }
    });
    $tabs_form.on('click', '.tab-data-type', function () {
        var $card = $(this).closest('.config-goods-tab-card');
        var value = $(this).data('value');
        $card.find('.am-tabs-nav li').removeClass('am-active');
        $(this).closest('li').addClass('am-active');
        $card.find('.config-goods-tab-goods, .config-goods-tab-category').removeClass('am-active');
        $card.find(value == 'category' ? '.config-goods-tab-category' : '.config-goods-tab-goods').addClass('am-active');
        return false;
    });
    $tabs_form.on('click', '.form-view-choice-container-submit', function () {
        var $card = $(this).closest('.config-goods-tab-card');
        layout_goods_choice_root = $card;
        var value = $(this).parents('.form-view-choice-container').data('value');
        if (value == 'goods') {
            var goods_ids = $card.find('.tab-goods-ids').val() || '';
            $popup_goods_select.attr('data-goods-ids', goods_ids);
            $popup_goods_select.attr('data-type', 'list-goods');
            $popup_goods_select.attr('data-is-single-choice', 0);
            LayoutOffcanvasChildOpen($popup_goods_select);
            $popup_goods_select.modal({ closeViaDimmer: false });
            if ($popup_goods_select.find('.goods-list-container ul li').length == 0) {
                $popup_goods_select.find('.forth-selection-container .search-submit').trigger('click');
            }
        } else if (value == 'category') {
            LayoutGoodsCategoryPickerReset();
            LayoutOffcanvasChildOpen($popup_goods_category);
            $popup_goods_category.modal({ closeViaDimmer: false });
        }
    });

    $(document).on('click', '.module-goods-tabs-nav a', function (e) {
        e.preventDefault();
        var $link = $(this);
        var $box = $link.closest('.module-goods-tabs');
        var index = $link.parent().children('a').index(this);
        if (index < 0) {
            index = 0;
        }
        $box.find('.module-goods-tabs-nav a').removeClass('active');
        $link.addClass('active');
        LayoutGoodsTabsNavScroll(this);
        var $panels = $box.find('.module-goods-tabs-panel');
        $panels.removeClass('active').eq(index).addClass('active');
        LayoutTabsSliderOpen($panels.eq(index).find('.am-slider'));
        return false;
    });
});

$(function () {
    var $article_tabs_form = $('#offcanvas-module-config-article-tabs');
    $article_tabs_form.on('change', 'input[name="article_tabs_style"]', function () {
        var style = $(this).val() || 'line';
        if ($article_tabs_form.data('article-tabs-style-current') === style) {
            return;
        }
        $article_tabs_form.data('article-tabs-style-current', style);
        LayoutGoodsTabsApplyStylePreset($article_tabs_form, style, 'article_tabs');
    });
    $article_tabs_form.on('click', '.config-goods-tabs-add', function () {
        if ($article_tabs_form.find('.config-goods-tabs-list .config-goods-tab-card').length >= 10) {
            return false;
        }
        LayoutArticleTabsAddCard($article_tabs_form, {});
    });
    $article_tabs_form.on('click', '.config-goods-tab-del', function () {
        var $cards = $article_tabs_form.find('.config-goods-tabs-list .config-goods-tab-card');
        if ($cards.length <= 1) {
            Prompt($layout.data('goods-tabs-empty') || '请至少添加一个选项卡');
            return false;
        }
        $(this).closest('.config-goods-tab-card').remove();
    });
    $article_tabs_form.on('click', '.config-goods-tab-up, .config-goods-tab-down', function () {
        var $card = $(this).closest('.config-goods-tab-card');
        if ($(this).hasClass('config-goods-tab-up')) {
            var $prev = $card.prev('.config-goods-tab-card');
            if ($prev.length) {
                $card.insertBefore($prev);
            }
        } else {
            var $next = $card.next('.config-goods-tab-card');
            if ($next.length) {
                $card.insertAfter($next);
            }
        }
    });
    $article_tabs_form.on('click', '.tab-data-type', function () {
        var $card = $(this).closest('.config-goods-tab-card');
        var value = $(this).data('value');
        $card.find('.am-tabs-nav li').removeClass('am-active');
        $(this).closest('li').addClass('am-active');
        $card.find('.config-article-tab-articles, .config-article-tab-category').removeClass('am-active');
        $card.find(value == 'category' ? '.config-article-tab-category' : '.config-article-tab-articles').addClass('am-active');
        if (value == 'category') {
            $card.find('.tab-article-category').trigger('chosen:updated');
        }
        return false;
    });
    $article_tabs_form.on('click', '.form-view-choice-container-submit', function () {
        var $card = $(this).closest('.config-goods-tab-card');
        $popup_article_select.data('target-card', $card);
        var article_ids = $card.find('.tab-article-ids').val() || '';
        $popup_article_select.attr('data-article-ids', article_ids);
        LayoutOffcanvasChildOpen($popup_article_select);
        $popup_article_select.modal({ closeViaDimmer: false });
        if ($popup_article_select.find('.article-list-container ul li').length == 0) {
            $popup_article_select.find('.forth-selection-container .search-submit').trigger('click');
        }
    });
});

// 标题模块确认后写回页面
function FormBackModuleConfigTitleHandle (data) {
    // 基础信息
    var doc = $offcanvas_config_title.attr('data-doc') || null;
    if (doc == null) {
        Prompt($layout.data('module-tab-tips') || '模块标记有误');
        return false;
    }

    data.content_title_type = (data.content_title_type === 'image' || data.content_title_type === 'icon') ? data.content_title_type : 'text';
    data.content_title_icon = String(data.content_title_icon || '').replace(/^icon-/, '');
    if (data.content_title_type === 'image') {
        if ((data.content_title_images || null) == null || data.content_title_images === '') {
            Prompt($offcanvas_config_title.attr('data-title-image-empty') || '请上传标题图片');
            return false;
        }
    } else if (data.content_title_type === 'icon') {
        if (data.content_title_icon === '') {
            Prompt($offcanvas_config_title.attr('data-title-icon-empty') || '请选择图标');
            return false;
        }
    } else if ((data.content_title || null) == null || data.content_title === '') {
        Prompt($layout.data('main-title-tips') || '请填写主标题');
        return false;
    }

    // 样式处理
    var style = StyleBaseHandle(data, 'style_');

    // 主标题样式
    data.style_title_bold = LayoutTitleBoldValue($offcanvas_config_title);
    if (data.style_title_align !== 'center' && data.style_title_align !== 'right') {
        data.style_title_align = 'left';
    }
    var style_title_main = StyleBaseHandle(data, 'style_title_') + (data.style_title_bold ? 'font-weight:700;' : 'font-weight:normal;');

    // 副标题样式
    var style_title_vice = StyleBaseHandle(data, 'style_title_vice_');

    // 右侧按钮样式
    var style_title_more = StyleBaseHandle(data, 'style_title_more_');

    // html拼接
    var html = '<div class="module-title-container" style="' + style + '">';
    html += '<div class="module-title-content title-align-' + data.style_title_align + '">';
    html += LayoutModuleTitleMainHtml(data, style_title_main);

    // 副标题
    if ((data.content_title_vice || null) != null) {
        html += '<span class="title-vice" style="' + style_title_vice + '">' + data.content_title_vice + '</span>';
    }

    // 关键字
    var field_first = 'content_item_keywords_';
    var field_first_length = field_first.length;
    var key_temp = [];
    var keywords_list = [];
    for (var i in data) {
        if (i.substr(0, field_first_length) == field_first) {
            keywords_list.push(JSON.parse(decodeURIComponent(data[i])));
            delete data[i];
        }
    }
    data['keywords_list'] = keywords_list;
    if (keywords_list.length > 0 || (data.content_title_more || null) != null) {
        html += '<div class="title-side">';
        if (keywords_list.length > 0) {
            var kw_icon = String(data.content_keywords_icon || 'more-o').replace(/^icon-/, '') || 'more-o';
            var kw_drop = (parseInt(data.content_keywords_drop, 10) === 1) ? ' keywords-mobile-drop' : '';
            var kw_icon_style = LayoutTitleKeywordsIconStyle(data);
            var kw_style = LayoutTitleKeywordsStyle(data);
            var kw_links = '';
            for (var i in keywords_list) {
                var kt_item_style = kw_style;
                if ((keywords_list[i]['style_keywords_color'] || null) != null && keywords_list[i]['style_keywords_color'] !== '') {
                    kt_item_style += 'color:' + keywords_list[i]['style_keywords_color'] + ';';
                }
                kw_links += '<a href="javascript:ModuleToPrompt(\'' + (keywords_list[i]['content_to_name'] || '') + '\');" style="' + kt_item_style + '">' + keywords_list[i]['content_keywords'] + '</a>';
            }
            html += '<div class="keywords-drop' + kw_drop + '">';
            html += '<div class="keywords-inline">' + kw_links + '</div>';
            html += '<a href="javascript:;" class="layout-title-keywords-open"><i class="iconfont icon-' + kw_icon + '" style="' + kw_icon_style + '"></i></a>';
            html += '<div class="am-hide layout-title-keywords-source">' + kw_links + '</div>';
            html += '</div>';
        }
        if ((data.content_title_more || null) != null) {
            html += '<div class="more-content">';
            html += '<a href="javascript:ModuleToPrompt(\'' + (data.content_to_name || '') + '\');" style="' + style_title_more + '">';
            html += '<span>' + data.content_title_more + '</span> ';
            html += '<i class="iconfont icon-angle-right"></i>';
            html += '</a>';
            html += '</div>';
        }
        html += '</div>';
    }
    html += '</div>';
    html += '</div>';

    // 模块容器设置
    var $doc = $(doc);
    $doc.html(html);

    // 数据加入配置
    data['frontend_config'] = {
        style: style,
        style_title_main: style_title_main,
        style_title_vice: style_title_vice,
        style_title_more: style_title_more,
        style_keywords: LayoutTitleKeywordsStyle(data),
        style_keywords_icon: LayoutTitleKeywordsIconStyle(data),
        title_color: data.style_title_color || ''
    }
    LayoutModuleSaveFinish($doc, data);
    $offcanvas_config_title.modal('close');
}

/**
 * 标题模块主标题预览片段
 */
function LayoutModuleTitleMainHtml (data, style_title_main) {
    var title_type = (data.content_title_type === 'image' || data.content_title_type === 'icon') ? data.content_title_type : 'text';
    if (title_type === 'image') {
        if ((data.content_title_images || null) == null || data.content_title_images === '') {
            return '';
        }
        return '<span class="title-main title-main-image" style="' + (style_title_main || '') + '"><img src="' + data.content_title_images + '" alt="" style="' + LayoutTitleImageStyle(data) + '" /></span>';
    }
    if (title_type === 'icon') {
        var icon = String(data.content_title_icon || '').replace(/^icon-/, '');
        if (icon === '') {
            return '';
        }
        return '<span class="title-main title-main-icon" style="' + (style_title_main || '') + '"><i class="iconfont icon-' + icon + '"></i></span>';
    }
    return '<span class="title-main" style="' + (style_title_main || '') + '">' + (data.content_title || '') + '</span>';
}

/**
 * 模块-自定义html处理
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-06-04
 * @desc    description
 * @param   {[object]}        data [表单数据]
 */
function FormBackModuleConfigCustomHandle (data) {
    // 基础信息
    var doc = $offcanvas_config_custom.attr('data-doc') || null;
    if (doc == null) {
        Prompt($layout.data('module-tab-tips') || '模块标记有误');
        return false;
    }

    // 模块容器设置
    // 必须保留 .module-custom-container 外层包装：
    // 与拖入示例、PHP 模板（module_admin.html / module_view.html）、uniapp 前端的 DOM 结构保持一致
    // （容器层承载设计器的背景配置，用户自定义的 HTML 作为内容放在容器内层）
    var $doc = $(doc);
    $doc.html('<div class="module-custom-container">' + (data.custom || '') + '</div>');

    // 数据加入配置
    LayoutModuleSaveFinish($doc, data);
    $offcanvas_config_custom.modal('close');
}

/**
 * 热区列表写入隐藏域
 */
function LayoutHotZoneSyncInput () {
    $offcanvas_config_hot_zone.find('input[name="hot_zone_data_json"]').val(encodeURIComponent(JSON.stringify($layout_hot_zone_state.list || [])));
}

/**
 * 热区图层渲染
 */
function LayoutHotZoneRenderLayer () {
    var $layer = $offcanvas_config_hot_zone.find('.layout-hot-zone-layer');
    $layer.find('.layout-hot-zone-item').remove();
    var list = $layout_hot_zone_state.list || [];
    for (var i = 0; i < list.length; i++) {
        var it = list[i];
        var $item = $('<div class="layout-hot-zone-item" data-index="' + i + '"></div>');
        $item.css({
            left: (parseFloat(it.left) || 0) + '%',
            top: (parseFloat(it.top) || 0) + '%',
            width: Math.max(parseFloat(it.width) || 0, 0.5) + '%',
            height: Math.max(parseFloat(it.height) || 0, 0.5) + '%'
        });
        if ($layout_hot_zone_state.selected === i) {
            $item.addClass('active');
        }
        $layer.append($item);
    }
    LayoutHotZoneSyncInput();
    LayoutHotZoneLinkPanelSync();
}

/**
 * 热区选中后同步链接面板
 */
function LayoutHotZoneLinkPanelSync () {
    var $panel = $offcanvas_config_hot_zone.find('.layout-hot-zone-link-panel');
    var idx = $layout_hot_zone_state.selected;
    var list = $layout_hot_zone_state.list || [];
    if (idx < 0 || !list[idx]) {
        $panel.addClass('am-hide');
        return;
    }
    var it = list[idx];
    $panel.removeClass('am-hide');
    $panel.find('input[name="content_to_type_hotzone"]').val(it.type || '');
    $panel.find('input[name="content_to_name_hotzone"]').val(it.name || '');
    $panel.find('input[name="content_to_value_hotzone"]').val((it.value || null) == null ? '' : (typeof it.value === 'string' ? it.value : encodeURIComponent(JSON.stringify(it.value))));
    $panel.find('.form-view-choice-container-content').html(ModuleConfigImagesToContentHtml(it.name || ''));
}

/**
 * 从链接面板写回当前热区
 */
function LayoutHotZoneSaveSelectedLink () {
    var idx = $layout_hot_zone_state.selected;
    var list = $layout_hot_zone_state.list || [];
    if (idx < 0 || !list[idx]) {
        return;
    }
    var $panel = $offcanvas_config_hot_zone.find('.layout-hot-zone-link-panel');
    list[idx].type = $panel.find('input[name="content_to_type_hotzone"]').val() || '';
    list[idx].name = $panel.find('input[name="content_to_name_hotzone"]').val() || '';
    var raw = $panel.find('input[name="content_to_value_hotzone"]').val() || '';
    if (raw === '') {
        list[idx].value = '';
    } else {
        try {
            list[idx].value = JSON.parse(decodeURIComponent(raw));
        } catch (e) {
            list[idx].value = raw;
        }
    }
    LayoutHotZoneSyncInput();
}

/**
 * 初始化热区编辑器
 */
function LayoutHotZoneEditorInit (images, list) {
    var $editor = $offcanvas_config_hot_zone.find('.layout-hot-zone-editor');
    var $img = $editor.find('img');
    $layout_hot_zone_state.list = $.isArray(list) ? list : [];
    $layout_hot_zone_state.selected = -1;
    $layout_hot_zone_state.drawing = null;
    if ((images || null) == null || images === '') {
        $editor.addClass('am-hide');
        $img.attr('src', '');
        $offcanvas_config_hot_zone.find('.layout-hot-zone-layer').empty();
        $offcanvas_config_hot_zone.find('.layout-hot-zone-link-panel').addClass('am-hide');
        LayoutHotZoneSyncInput();
        return;
    }
    $editor.removeClass('am-hide');
    $img.off('load.layoutHotZone').on('load.layoutHotZone', function () {
        LayoutHotZoneRenderLayer();
    });
    if ($img.attr('src') === images && $img.get(0).complete) {
        LayoutHotZoneRenderLayer();
    } else {
        $img.attr('src', images);
    }
}

/**
 * 热区预览 HTML（写入 module-content）
 * 热区坐标相对图片包裹层，避免模块 padding/边线影响百分比缩放
 */
function ModuleHotZonePreviewHtml (images, list, style, images_style) {
    var html = '<div class="module-hot-zone-container" style="' + (style || '') + '">';
    html += '<div class="module-hot-zone-media">';
    html += '<img src="' + images + '" style="' + (images_style || '') + '" />';
    if ($.isArray(list)) {
        for (var i = 0; i < list.length; i++) {
            var it = list[i];
            html += '<a href="javascript:ModuleToPrompt(\'' + (it.name || '') + '\');" class="module-hot-zone-item" style="left:' + (parseFloat(it.left) || 0) + '%;top:' + (parseFloat(it.top) || 0) + '%;width:' + Math.max(parseFloat(it.width) || 0, 0.5) + '%;height:' + Math.max(parseFloat(it.height) || 0, 0.5) + '%;"></a>';
        }
    }
    html += '</div></div>';
    return html;
}

/**
 * 模块-热区处理
 */
function FormBackModuleConfigHotZoneHandle (data) {
    var doc = $offcanvas_config_hot_zone.attr('data-doc') || null;
    if (doc == null) {
        Prompt($layout.data('module-tab-tips') || '模块标记有误');
        return false;
    }
    if ((data.content_images || null) == null) {
        Prompt($layout.data('upload-images-tips') || '请上传图片');
        return false;
    }
    LayoutHotZoneSaveSelectedLink();
    var list = [];
    try {
        list = JSON.parse(decodeURIComponent(data.hot_zone_data_json || '')) || [];
    } catch (e) {
        list = $layout_hot_zone_state.list || [];
    }
    if (!$.isArray(list) || list.length <= 0) {
        Prompt($offcanvas_config_hot_zone.attr('data-hot-zone-empty') || '请先添加热区');
        return false;
    }
    data.data_list = list;
    delete data.hot_zone_data_json;
    delete data.content_to_type_hotzone;
    delete data.content_to_name_hotzone;
    delete data.content_to_value_hotzone;
    var style = StyleBaseHandle(data, 'style_');
    // 仅图片圆角（style_images_*）
    var images_style = StyleBaseHandle(data, 'style_images_', null, [
        'border-style', 'border-width', 'border-color', 'margin', 'padding',
        'background-color', 'color', 'text-align', 'font-size',
        'height', 'width', 'max-height', 'max-width'
    ]);
    var $doc = $(doc);
    $doc.html(ModuleHotZonePreviewHtml(data.content_images, list, style, images_style));
    data.frontend_config = { style: style, images_style: images_style };
    LayoutModuleSaveFinish($doc, data);
    $offcanvas_config_hot_zone.modal('close');
}

/**
 * 公告文本滚动速度（1慢~10快 → 恒定像素/秒，与文案长短无关）
 */
function ModuleNoticeMarqueePxPerSec (speed) {
    speed = Math.max(1, Math.min(10, parseInt(speed, 10) || 3));
    var map = {1: 15, 2: 25, 3: 40, 4: 55, 5: 75, 6: 95, 7: 120, 8: 150, 9: 180, 10: 220};
    return map[speed] || 40;
}

/**
 * 公告风格类型 / 文本滚动开关切换
 */
function ModuleConfigNoticeStyleTypeToggle () {
    var style_type = $offcanvas_config_notice.find('input[name="content_style_type"]:checked').val() || 'scroll';
    if (style_type === 'text') {
        $offcanvas_config_notice.find('.notice-scroll-config, .notice-list-panel').addClass('am-hide');
        $offcanvas_config_notice.find('.notice-text-config').removeClass('am-hide');
        var is_scroll = $offcanvas_config_notice.find('input[name="content_text_is_scroll"]').is(':checked');
        $offcanvas_config_notice.find('.notice-text-scroll-speed').toggleClass('am-hide', !is_scroll);
    } else {
        $offcanvas_config_notice.find('.notice-scroll-config, .notice-list-panel').removeClass('am-hide');
        $offcanvas_config_notice.find('.notice-text-config').addClass('am-hide');
    }
}

// 文字标题和图标标题共用一个加粗开关，隐藏的那个跟当前显示的保持一致
function LayoutTitleBoldSync ($scope) {
    var $boxes = $scope.find('input[name="style_title_bold"]');
    if ($boxes.length < 2) {
        return;
    }
    var $visible = $boxes.filter(function () {
        return $(this).closest('.am-hide').length === 0;
    });
    var on = ($visible.length ? $visible : $boxes).first().prop('checked');
    $boxes.prop('checked', !!on);
}

// 确认时只看当前显示的加粗开关，图片标题没有开关时沿用已同步的状态
function LayoutTitleBoldValue ($scope) {
    var $boxes = $scope.find('input[name="style_title_bold"]');
    var $visible = $boxes.filter(function () {
        return $(this).closest('.am-hide').length === 0;
    });
    var $use = $visible.length ? $visible : $boxes;
    return $use.length && $use.first().prop('checked') ? 1 : 0;
}

/**
 * 模块标题类型切换（文字 / 图片 / 图标）
 * @param {[object]} $scope [表单容器]
 * @param {[string]} prefix [配置区块 class 前缀，如 notice-title / module-title]
 */
function LayoutModuleTitleTypeToggle ($scope, prefix) {
    $scope = $scope || $();
    prefix = prefix || 'notice-title';
    var title_type = $scope.find('input[name="content_title_type"]:checked').val() || 'text';
    if (title_type !== 'text' && title_type !== 'image' && title_type !== 'icon') {
        title_type = 'text';
    }
    $scope.find('.' + prefix + '-text-config').toggleClass('am-hide', title_type !== 'text');
    $scope.find('.' + prefix + '-image-config').toggleClass('am-hide', title_type !== 'image');
    $scope.find('.' + prefix + '-icon-config').toggleClass('am-hide', title_type !== 'icon');
    LayoutTitleBoldSync($scope);
    var $title_input = $scope.find('input[name="content_title"]');
    if ($title_input.length > 0) {
        if (title_type === 'text') {
            $title_input.attr('required', 'required');
        } else {
            $title_input.removeAttr('required');
        }
    }
}

/**
 * 公告标题类型切换
 */
function ModuleConfigNoticeTitleTypeToggle () {
    LayoutModuleTitleTypeToggle($offcanvas_config_notice, 'notice-title');
}

/**
 * 标题模块主标题类型切换
 */
function ModuleConfigTitleTypeToggle () {
    LayoutModuleTitleTypeToggle($offcanvas_config_title, 'module-title');
}

/**
 * 模块标题图标预览同步
 */
function LayoutModuleIconPreviewRow ($row, icon_class, color) {
    if (!$row || $row.length <= 0) {
        return;
    }
    var field = $row.attr('data-icon-field') || 'content_title_icon';
    var cls = String(icon_class || '').replace(/^icon-/, '');
    $row.find('input[name="' + field + '"]').val(cls);
    var $preview = $row.find('.layout-notice-title-icon-font');
    var extra = $preview.hasClass('layout-search-icon-font') ? ' layout-search-icon-font' : '';
    $preview.attr('class', 'iconfont layout-notice-title-icon-font' + extra + (cls ? (' icon-' + cls) : ''));
    if ((color || null) != null && color !== '') {
        $preview.css('color', color);
    } else {
        $preview.css('color', '');
    }
    $row.find('.layout-notice-title-icon-preview').toggleClass('am-hide', cls === '');
}

/**
 * 模块标题图标预览同步
 */
function LayoutTitleImageStyle (data) {
    data = data || {};
    var height = '1.6rem';
    if ((data.style_title_font_size || '') !== '') {
        var size = parseInt(data.style_title_font_size, 10);
        if (!isNaN(size)) {
            height = size + 'px';
        }
    }
    return 'height:' + height + ';width:auto;max-width:100%;display:inline-block;vertical-align:middle;';
}

function LayoutTitleKeywordsIconStyle (data) {
    data = data || {};
    var style = '';
    if ((data.style_keywords_icon_font_size || '') !== '') {
        var size = parseInt(data.style_keywords_icon_font_size, 10);
        if (!isNaN(size)) {
            style += 'font-size:' + size + 'px;';
        }
    }
    if ((data.style_keywords_icon_color || '') !== '') {
        style += 'color:' + data.style_keywords_icon_color + ';';
    }
    return style;
}

function LayoutTitleKeywordsStyle (data) {
    data = data || {};
    var style = '';
    if ((data.style_keywords_font_size || '') !== '') {
        var size = parseInt(data.style_keywords_font_size, 10);
        if (!isNaN(size)) {
            style += 'font-size:' + size + 'px;';
        }
    }
    if ((data.style_keywords_text_color || '') !== '') {
        style += 'color:' + data.style_keywords_text_color + ';';
    }
    return style;
}

function LayoutModuleTitleIconPreview ($scope, icon_class, color) {
    $scope = $scope || $();
    var $row = $scope.find('.layout-notice-title-icon-row').not('[data-icon-field]').first();
    if ($row.length <= 0) {
        return;
    }
    var $wrap = $row.find('.layout-notice-title-icon-preview');
    var $preview = $wrap.find('.layout-notice-title-icon-font');
    var cls = (icon_class || '').replace(/^icon-/, '');
    $row.find('input[name="content_title_icon"]').val(cls);
    $preview.attr('class', 'iconfont layout-notice-title-icon-font' + (cls ? (' icon-' + cls) : ''));
    // 未选颜色时不赋色，走继承；有颜色才写 inline
    if ((color || null) != null && color !== '') {
        $preview.css('color', color);
    } else {
        $preview.css('color', '');
        if ($preview.length > 0 && $preview[0].style) {
            $preview[0].style.removeProperty('color');
        }
    }
    $wrap.toggleClass('am-hide', cls === '');
}

/**
 * 公告标题图标预览同步
 */
function ModuleConfigNoticeTitleIconPreview (icon_class, color) {
    LayoutModuleTitleIconPreview($offcanvas_config_notice, icon_class, color);
}

/**
 * 图标选择弹窗：解析 iconfont.json 并渲染列表
 */
function LayoutModuleIconSelectRender (keyword) {
    var $list = $modal_module_icon_select.find('.layout-icon-select-list');
    var $empty = $modal_module_icon_select.find('.layout-icon-select-empty');
    var $loading = $modal_module_icon_select.find('.layout-icon-select-loading');
    if ($layout_icon_select_cache == null) {
        return;
    }
    keyword = String(keyword || '').replace(/^\s+|\s+$/g, '').toLowerCase();
    var prefix = $layout_icon_select_cache.prefix || 'icon-';
    var html = '';
    var count = 0;
    for (var i = 0; i < $layout_icon_select_cache.list.length; i++) {
        var item = $layout_icon_select_cache.list[i];
        if (keyword !== '' && item.search.indexOf(keyword) === -1) {
            continue;
        }
        html += '<span class="layout-icon-select-item" data-icon="' + item.font_class + '" title="' + item.name + ' (' + prefix + item.font_class + ')">';
        html += '<i class="iconfont ' + prefix + item.font_class + '"></i>';
        html += '<em>' + item.name + '</em>';
        html += '</span>';
        count++;
    }
    $loading.addClass('am-hide');
    $list.html(html).toggleClass('am-hide', count <= 0);
    $empty.toggleClass('am-hide', count > 0);
}

/**
 * 从页面内嵌 JSON 初始化图标缓存（后端 ResourcesService::IconfontData）
 */
function LayoutModuleIconSelectCacheInit () {
    if ($layout_icon_select_cache != null) {
        return true;
    }
    var $json = $('#layout-iconfont-json');
    if ($json.length <= 0) {
        return false;
    }
    try {
        var data = JSON.parse($.trim($json.text() || '{}')) || {};
        $layout_icon_select_cache = {
            prefix: data.prefix || 'icon-',
            list: $.isArray(data.list) ? data.list : []
        };
        return true;
    } catch (e) {
        $layout_icon_select_cache = { prefix: 'icon-', list: [] };
        return false;
    }
}

/**
 * 打开图标选择弹窗
 * @param {[object]} $scope [写入图标的表单容器]
 */
function LayoutModuleIconSelectOpen ($scope, $origin) {
    if ($modal_module_icon_select.length <= 0) {
        Prompt('图标选择组件未加载');
        return;
    }
    $layout_icon_select_scope = ($scope && $scope.length > 0) ? $scope : $offcanvas_config_notice;
    var $row = ($origin && $origin.length) ? $origin.closest('.layout-notice-title-icon-row') : $();
    if ($row.length <= 0) {
        $row = $layout_icon_select_scope;
    }
    $layout_icon_select_row = $row;
    var field = $row.attr('data-icon-field') || 'content_title_icon';
    var current = ($row.find('input[name="' + field + '"]').val() || '').replace(/^icon-/, '');
    $modal_module_icon_select.find('.layout-icon-select-filter-input').val('');
    // 盖住左侧模块配置弹窗（与页面选择等同层处理）
    LayoutOffcanvasChildOpen($modal_module_icon_select);
    $modal_module_icon_select.modal();
    if (!LayoutModuleIconSelectCacheInit()) {
        Prompt('图标数据未加载');
        return;
    }
    LayoutModuleIconSelectRender('');
    if (current !== '') {
        $modal_module_icon_select.find('.layout-icon-select-item[data-icon="' + current + '"]').addClass('am-active');
    }
}

function ModuleNoticeTitleStyle (data) {
    delete data.style_title_align;
    return StyleBaseHandle(data, 'style_title_') + (parseInt(data.style_title_bold || 0, 10) === 1 ? 'font-weight:700;' : 'font-weight:normal;');
}

function ModuleNoticeTitleImageStyle (data) {
    var size = parseInt(data.style_title_font_size || 0, 10);
    var height = size > 0 ? (size + 'px') : '1.4rem';
    return 'height:' + height + ';width:auto;max-width:100%;display:inline-block;vertical-align:middle;';
}

function ModuleNoticeSizeColorStyle (data, size_key, color_key) {
    var style = '';
    var size = parseInt(data[size_key] || 0, 10);
    if (size > 0) {
        style += 'font-size:' + size + 'px;';
    }
    if ((data[color_key] || '') !== '') {
        style += 'color:' + data[color_key] + ';';
    }
    return style;
}

function ModuleNoticeListStyle (data) {
    var style = ModuleNoticeSizeColorStyle(data, 'style_notice_list_font_size', 'style_notice_list_color');
    if (style.indexOf('color:') < 0 && (data.style_news_color || '') !== '') {
        style += 'color:' + data.style_news_color + ';';
    }
    return style;
}

/**
 * 公告标题预览片段
 */
function ModuleNoticeTitleHtml (data) {
    var title_type = (data.content_title_type === 'image' || data.content_title_type === 'icon') ? data.content_title_type : 'text';
    var title_style = ModuleNoticeTitleStyle(data);
    if (title_type === 'image') {
        if ((data.content_title_images || null) == null || data.content_title_images === '') {
            return '';
        }
        return '<span class="notice-title notice-title-image" style="' + title_style + '"><img src="' + data.content_title_images + '" alt="" style="' + ModuleNoticeTitleImageStyle(data) + '" /></span>';
    }
    if (title_type === 'icon') {
        var icon = String(data.content_title_icon || '').replace(/^icon-/, '');
        if (icon === '') {
            return '';
        }
        return '<span class="notice-title notice-title-icon" style="' + title_style + '"><i class="iconfont icon-' + icon + '"></i></span>';
    }
    if ((data.content_title || null) == null || data.content_title === '') {
        return '';
    }
    return '<span class="notice-title" style="' + title_style + '">' + data.content_title + '</span>';
}

/**
 * 公告条目 HTML
 */
function ModuleConfigNoticeItemContentHtml (data) {
    data = data || {};
    var index = parseInt(Math.random() * 1000001);
    var title = data.title || '';
    var title_i18n = LayoutI18nStableId(data.title_i18n);
    var type = data.type || '';
    var name = data.name || '';
    var value = data.value;
    var placeholder = $offcanvas_config_notice.attr('data-notice-text-empty') || '公告内容';
    var html = '<div class="am-panel am-panel-default am-radius">';
    html += '<a href="javascript:;" class="config-panel-item-del" title="' + ($layout.data('delete-title') || '删除') + '"><i class="iconfont icon-close-line"></i></a>';
    html += '<div class="am-form-group am-form-group-refreshing">';
    html += '<input type="hidden" name="notice_item_i18n_' + index + '" value="' + title_i18n + '" />';
    html += '<input type="text" name="notice_item_title_' + index + '" data-i18n="1" data-i18n-field="design_layout_text_' + title_i18n + '" data-i18n-label="' + placeholder + '" value="' + title.replace(/"/g, '&quot;') + '" maxlength="200" placeholder="' + placeholder + '" class="am-form-field am-radius" required />';
    html += '</div>';
    html += '<div class="am-form-group am-form-group-refreshing">';
    html += '<div class="form-view-choice-container" data-key="' + index + '">';
    html += '<input type="hidden" name="content_to_type_' + index + '" value="' + type + '" />';
    html += '<input type="hidden" name="content_to_name_' + index + '" value="' + (name || '').replace(/"/g, '&quot;') + '" />';
    html += '<input type="hidden" name="content_to_value_' + index + '" value="' + ((value || null) == null ? '' : encodeURIComponent(JSON.stringify(value))) + '" />';
    html += '<div class="form-view-choice-container-content">' + ModuleConfigImagesToContentHtml(name) + '</div>';
    html += '</div></div></div>';
    return html;
}

/**
 * 公告预览 HTML
 */
function ModuleNoticePreviewHtml (data, list, style) {
    var news_style = ModuleNoticeSizeColorStyle(data, 'style_news_font_size', 'style_news_color');
    var list_style = ModuleNoticeListStyle(data);
    var more_style = ModuleNoticeSizeColorStyle(data, 'style_title_more_font_size', 'style_title_more_color');
    var style_type = (data.content_style_type === 'text') ? 'text' : 'scroll';
    var interval = Math.max(1, parseInt(data.content_interval || 3, 10) || 3);
    var direction = (data.content_direction === 'horizontal') ? 'horizontal' : 'vertical';
    var text_is_scroll = parseInt(data.content_text_is_scroll || 0, 10) === 1;
    var scroll_speed = Math.max(1, Math.min(10, parseInt(data.content_scroll_speed || 3, 10) || 3));
    var marquee_px = ModuleNoticeMarqueePxPerSec(scroll_speed);
    var text_raw = data.content_text || '';
    var text_html = text_raw.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    var text_one_line = text_html.replace(/\n/g, ' ');
    var text_multi = text_html.replace(/\n/g, '<br />');
    var content_class = 'module-notice-content';
    if (style_type === 'text' && !text_is_scroll) {
        content_class += ' notice-style-text';
    }
    var html = '<div class="module-notice-container" style="' + (style || '') + '">';
    html += '<div class="' + content_class + '">';
    html += ModuleNoticeTitleHtml(data);
    if (style_type === 'text') {
        if (text_is_scroll) {
            // 仅标记速度；实际 animation-duration 由 ModuleNoticeMarqueeInit 按文案宽度/恒定px速计算
            html += '<div class="notice-marquee" data-speed="' + scroll_speed + '" data-px-per-sec="' + marquee_px + '" style="' + news_style + '">';
            html += '<div class="notice-marquee-track">';
            html += '<span class="notice-marquee-text">' + text_one_line + '</span>';
            html += '<span class="notice-marquee-text">' + text_one_line + '</span>';
            html += '</div></div>';
        } else {
            html += '<div class="notice-text" style="' + news_style + '">' + text_multi + '</div>';
        }
    } else {
        html += '<div class="notice-swiper notice-dir-' + direction + '" data-interval="' + interval + '" data-direction="' + direction + '" style="' + list_style + '">';
        if ($.isArray(list) && list.length > 0) {
            for (var i = 0; i < list.length; i++) {
                html += '<div class="notice-item' + (i === 0 ? ' is-active' : '') + '"><a href="javascript:ModuleToPrompt(\'' + (list[i].name || '') + '\');" style="' + list_style + '">' + (list[i].title || '') + '</a></div>';
            }
        }
        html += '</div>';
    }
    if ((data.content_title_more || null) != null && data.content_title_more !== '') {
        html += '<a href="javascript:ModuleToPrompt(\'' + (data.content_to_name || '') + '\');" class="notice-more" style="' + more_style + '">' + data.content_title_more + ' <i class="iconfont icon-angle-right"></i></a>';
    }
    html += '</div></div>';
    return html;
}

/**
 * 模块-公告处理
 */
function FormBackModuleConfigNoticeHandle (data) {
    var doc = $offcanvas_config_notice.attr('data-doc') || null;
    if (doc == null) {
        Prompt($layout.data('module-tab-tips') || '模块标记有误');
        return false;
    }
    data.content_style_type = (data.content_style_type === 'text') ? 'text' : 'scroll';
    data.content_title_type = (data.content_title_type === 'image' || data.content_title_type === 'icon') ? data.content_title_type : 'text';
    data.content_title_icon = String(data.content_title_icon || '').replace(/^icon-/, '');
    if (data.content_title_type === 'image') {
        if ((data.content_title_images || null) == null || data.content_title_images === '') {
            Prompt($offcanvas_config_notice.attr('data-notice-title-image-empty') || '请上传标题图片');
            return false;
        }
    } else if (data.content_title_type === 'icon') {
        if (data.content_title_icon === '') {
            Prompt($offcanvas_config_notice.attr('data-notice-title-icon-empty') || '请选择图标');
            return false;
        }
    }
    var fields = {
        notice_item_title_: 'title',
        notice_item_i18n_: 'title_i18n',
        content_to_name_: 'name',
        content_to_type_: 'type',
        content_to_value_: 'value'
    };
    var res = FormBackDataListHandle(data, fields);
    data = res.data;
    data.content_style_type = (data.content_style_type === 'text') ? 'text' : 'scroll';
    data.content_title_type = (data.content_title_type === 'image' || data.content_title_type === 'icon') ? data.content_title_type : 'text';
    data.content_title_icon = String(data.content_title_icon || '').replace(/^icon-/, '');
    var data_list = res.data_list || [];
    if (data.content_style_type === 'text') {
        if ((data.content_text || null) == null || String(data.content_text).replace(/^\s+|\s+$/g, '') === '') {
            Prompt($offcanvas_config_notice.attr('data-notice-text-empty') || '请填写公告内容');
            return false;
        }
        data.data_list = [];
        data_list = [];
        data.content_text_is_scroll = (String(data.content_text_is_scroll) === '1' || data.content_text_is_scroll === 1) ? 1 : 0;
        data.content_scroll_speed = Math.max(1, Math.min(10, parseInt(data.content_scroll_speed || 3, 10) || 3));
    } else {
        if (data_list.length <= 0) {
            Prompt($offcanvas_config_notice.attr('data-notice-empty') || '请先添加公告内容');
            return false;
        }
        for (var i in data_list) {
            if ((data_list[i].title || null) == null || data_list[i].title === '') {
                Prompt($offcanvas_config_notice.attr('data-notice-empty') || '请先添加公告内容');
                return false;
            }
        }
        data.data_list = data_list;
        data.content_text_is_scroll = 0;
    }
    data.content_direction = (data.content_direction === 'horizontal') ? 'horizontal' : 'vertical';
    data.content_interval = Math.max(1, parseInt(data.content_interval || 3, 10) || 3);
    data.style_title_bold = LayoutTitleBoldValue($offcanvas_config_notice);
    var style = StyleBaseHandle(data, 'style_');
    var notice_title_style = ModuleNoticeTitleStyle(data);
    var notice_news_style = ModuleNoticeSizeColorStyle(data, 'style_news_font_size', 'style_news_color');
    var notice_list_style = ModuleNoticeListStyle(data);
    var notice_more_style = ModuleNoticeSizeColorStyle(data, 'style_title_more_font_size', 'style_title_more_color');
    var $doc = $(doc);
    $doc.html(ModuleNoticePreviewHtml(data, data_list, style));
    data.frontend_config = {
        style: style,
        style_title: notice_title_style,
        title_color: data.style_title_color || '',
        style_news: notice_news_style,
        style_notice_list: notice_list_style,
        style_more: notice_more_style,
        marquee_px_per_sec: (data.content_style_type === 'text' && parseInt(data.content_text_is_scroll || 0, 10) === 1) ? ModuleNoticeMarqueePxPerSec(data.content_scroll_speed) : 0
    };
    LayoutModuleSaveFinish($doc, data);
    if (typeof ModuleNoticeScrollInit === 'function') {
        ModuleNoticeScrollInit($doc);
    }
    if (typeof ModuleNoticeMarqueeInit === 'function') {
        ModuleNoticeMarqueeInit($doc);
    }
    $offcanvas_config_notice.modal('close');
}

/**
 * 初始化富文本编辑器
 */
function LayoutRichTextEditorInit (html) {
    if (typeof UE === 'undefined' || typeof UE.getEditor !== 'function') {
        $offcanvas_config_rich_text.find('#layout-rich-text-editor').val(html || '');
        return;
    }
    try {
        if ($layout_rich_text_editor) {
            $layout_rich_text_editor.setContent(html || '');
            return;
        }
    } catch (e) {}
    $layout_rich_text_editor = UE.getEditor('layout-rich-text-editor', {
        initialFrameHeight: 280,
        autoHeightEnabled: false,
        maximumWords: 100000
    });
    $layout_rich_text_editor.ready(function () {
        $layout_rich_text_editor.setContent(html || '');
    });
}

/**
 * 模块-富文本处理
 */
function FormBackModuleConfigRichTextHandle (data) {
    var doc = $offcanvas_config_rich_text.attr('data-doc') || null;
    if (doc == null) {
        Prompt($layout.data('module-tab-tips') || '模块标记有误');
        return false;
    }
    var html_content = data.content_html || '';
    if ($layout_rich_text_editor) {
        try {
            html_content = $layout_rich_text_editor.getContent() || '';
        } catch (e) {}
    }
    data.content_html = html_content;
    if ((html_content || null) == null || $.trim($('<div>' + html_content + '</div>').text()) === '') {
        Prompt($offcanvas_config_rich_text.attr('data-rich-text-empty') || '请填写富文本内容');
        return false;
    }
    var style = StyleBaseHandle(data, 'style_');
    var $doc = $(doc);
    $doc.html('<div class="module-rich-text-container" style="' + style + '">' + html_content + '</div>');
    data.frontend_config = { style: style };
    LayoutModuleSaveFinish($doc, data);
    $offcanvas_config_rich_text.modal('close');
}

/**
 * 模块-辅助线处理
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-06-04
 * @desc    description
 * @param   {[object]}        data [表单数据]
 */
function FormBackModuleConfigBorderHandle (data) {
    // 基础信息
    var doc = $offcanvas_config_border.attr('data-doc') || null;
    if (doc == null) {
        Prompt($layout.data('module-tab-tips') || '模块标记有误');
        return false;
    }

    // 边线类型、和大小
    if ((data.style_border_style || null) == null) {
        Prompt($layout.data('border-style-tips') || '请选择边线类型');
        return false;
    }
    if ((data.style_border_width || null) == null) {
        Prompt($layout.data('border-style-max-tips') || '请输入边线、最大10的数字');
        return false;
    }

    // 辅助线只画一根；统一 border-width 会四边都画导致两根线；不再区分上下
    var width = parseInt(data.style_border_width, 10) || 0;
    var bstyle = data.style_border_style;
    var color = data.style_border_color || '';
    data.style_border_position = 'top';
    var style = 'border-top:' + width + 'px ' + bstyle + (color ? (' ' + color) : '') + ';';
    var mt = data.style_margin_top || 0;
    var mr = data.style_margin_right || 0;
    var mb = data.style_margin_bottom || 0;
    var ml = data.style_margin_left || 0;
    if (mt != 0 || mr != 0 || mb != 0 || ml != 0 || (data.style_margin || null) != null) {
        if (StyleHasSideValues(data, 'style_', 'margin')) {
            style += 'margin:' + (parseInt(mt, 10) || 0) + 'px ' + (parseInt(mr, 10) || 0) + 'px ' + (parseInt(mb, 10) || 0) + 'px ' + (parseInt(ml, 10) || 0) + 'px;';
        } else if ((data.style_margin || null) != null) {
            style += 'margin:' + data.style_margin + 'px;';
        }
    }

    // html拼接
    var html = '<div class="module-border-container" style="' + style + '"></div>';

    // 模块容器设置
    var $doc = $(doc);
    $doc.html(html);

    // 数据加入配置
    data['frontend_config'] = {
        style: style
    }
    LayoutModuleSaveFinish($doc, data);
    $offcanvas_config_border.modal('close');
}

/**
 * 模块-辅助空白处理
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-06-04
 * @desc    description
 * @param   {[object]}        data [表单数据]
 */
function FormBackModuleConfigHeightHandle (data) {
    // 基础信息
    var doc = $offcanvas_config_height.attr('data-doc') || null;
    if (doc == null) {
        Prompt($layout.data('module-tab-tips') || '模块标记有误');
        return false;
    }

    // 高度：三档至少填一档，旧的单一高度也算
    if ((data.style_height_sm || null) == null && (data.style_height_md || null) == null && (data.style_height_lg || null) == null && (data.style_height || null) == null) {
        Prompt($layout.data('height-max-tips') || '请输入高度、最大100的数字');
        return false;
    }

    // 样式处理
    var style = StyleBaseHandle(data, 'style_');
    var height_cls = String(style || '').indexOf('--mf-h-') >= 0 ? ' has-screen-h' : '';

    // html拼接
    var html = '<div class="module-height-container' + height_cls + '" style="' + style + '"></div>';

    // 模块容器设置
    var $doc = $(doc);
    $doc.html(html);

    // 数据加入配置
    data['frontend_config'] = {
        style: style
    }
    LayoutModuleSaveFinish($doc, data);
    $offcanvas_config_height.modal('close');
}

/**
 * 搜索条样式和预览
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-12-02
 * @desc    description
 * @param   {[object]}        data [配置]
 */
function LayoutSearchEscape (text) {
    return String(text == null ? '' : text).replace(/[&<>"']/g, function (ch) {
        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
}

function LayoutSearchColor (value, fallback) {
    var color = $.trim(value || '');
    if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(color)) {
        return color;
    }
    return fallback;
}

function LayoutSearchIconClass (value) {
    return String(value || '').replace(/^icon-/, '').replace(/[^A-Za-z0-9_-]/g, '');
}

function LayoutSearchButtonTypeToggle ($scope) {
    $scope = $scope || $offcanvas_config_search;
    var type = $scope.find('input[name="content_button_type"]:checked').val() || 'text';
    if (type !== 'text' && type !== 'icon' && type !== 'image') {
        type = 'text';
    }
    $scope.find('.module-search-button-text-config').toggleClass('am-hide', type !== 'text');
    $scope.find('.module-search-button-icon-config').toggleClass('am-hide', type !== 'icon');
    $scope.find('.module-search-button-image-config').toggleClass('am-hide', type !== 'image');
}

function LayoutSearchButtonInner (data) {
    var type = data.content_button_type || 'text';
    if (type === 'image') {
        if (!data.content_button_images) {
            return '';
        }
        return '<img src="' + LayoutSearchEscape(data.content_button_images) + '" alt="" />';
    }
    if (type === 'icon') {
        var icon = LayoutSearchIconClass(data.content_button_icon);
        if (!icon) {
            return '';
        }
        return '<i class="iconfont icon-' + icon + '"></i>';
    }
    var text = data.content_button_text == null ? '' : data.content_button_text;
    if ($.trim(text) === '') {
        return '';
    }
    return '<span>' + LayoutSearchEscape(text) + '</span>';
}

function LayoutAnimButtonFillStyle (data) {
    data = data || {};
    if ($.trim(data.anim_hover_button || '') !== 'color') {
        return '';
    }
    var bg = $.trim(data.style_anim_hbg_button_background_color || '');
    var color_ok = function (color) {
        return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(color) || /^(rgb|rgba|hsl|hsla)\([0-9.,%\s]+\)$/.test(color);
    };
    if (bg && bg.indexOf(';') < 0 && !/url\s*\(/i.test(bg) && (color_ok(bg) || (bg.length <= 800 && /^(linear|radial)-gradient\(.+\)$/.test(bg)))) {
        return 'background:' + bg + ';';
    }
    var color = $.trim(data.anim_hover_color_button || '');
    if (color_ok(color)) {
        return 'background:' + color + ';';
    }
    return '';
}

function LayoutSearchBgInline (bg) {
    if (bg && bg.indexOf('background-image:') === 0) {
        return 'background:' + bg.substring('background-image:'.length);
    }
    return bg || '';
}

function LayoutSearchBarParts (data) {
    data = data || {};
    var placeholder = data.content_placeholder == null ? '' : data.content_placeholder;
    var icon = data.content_icon == null ? 'search' : LayoutSearchIconClass(data.content_icon);
    var icon_color = LayoutSearchColor(data.style_icon_color, '');
    var icon_style = icon_color ? ('color:' + icon_color + ';') : '';
    var bar_style = 'display:flex;align-items:center;box-sizing:border-box;' + StyleBaseHandle(data, 'style_box_') + LayoutSearchBgInline(LayoutBackgroundColorStyle(data, 'style_box_'));
    var btn_style = 'display:inline-flex;align-items:center;justify-content:center;line-height:1;' + StyleBaseHandle(data, 'style_btn_') + LayoutSearchBgInline(LayoutBackgroundColorStyle(data, 'style_btn_'));
    var inner = LayoutSearchButtonInner(data);
    var html = '<div class="module-search-bar" style="' + bar_style + '">';
    if (icon) {
        html += '<i class="iconfont icon-' + icon + ' module-search-icon" style="' + icon_style + '"></i>';
    }
    html += '<span class="module-search-placeholder">' + LayoutSearchEscape(placeholder) + '</span>';
    if (inner) {
        var fill_style = LayoutAnimButtonFillStyle(data);
        html += '<span class="module-search-btn" style="' + btn_style + '">' + (fill_style ? '<i class="module-search-btn-fill" style="' + fill_style + '"></i>' : '') + inner + '</span>';
    }
    html += '</div>';
    return { html: html, bar_style: bar_style, btn_style: btn_style, icon_style: icon_style };
}

/**
 * 模块-搜索处理
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-12-02
 * @desc    description
 * @param   {[object]}        data [表单数据]
 */
function FormBackModuleConfigSearchHandle (data) {
    var doc = $offcanvas_config_search.attr('data-doc') || null;
    if (doc == null) {
        Prompt($layout.data('module-tab-tips') || '模块标记有误');
        return false;
    }
    if (data.style_box_height === undefined || data.style_box_height === null || data.style_box_height === '') {
        data.style_box_height = 40;
    }
    data.content_icon = LayoutSearchIconClass(data.content_icon);
    data.content_button_icon = LayoutSearchIconClass(data.content_button_icon);
    if (data.content_button_type !== 'icon' && data.content_button_type !== 'image') {
        data.content_button_type = 'text';
    }
    var style = StyleBaseHandle(data, 'style_');
    LayoutBackgroundColorNormalize(data, 'style_anim_hbg_button_');
    var search_bar = LayoutSearchBarParts(data);
    var html = '<div class="module-search-container" style="' + style + '">' + search_bar.html + '</div>';
    var $doc = $(doc);
    $doc.html(html);
    data.frontend_config = {
        style: style,
        search_bar_style: search_bar.bar_style,
        search_btn_style: search_bar.btn_style,
        icon_style: search_bar.icon_style
    };
    LayoutModuleSaveFinish($doc, data);
    $offcanvas_config_search.modal('close');
}

/**
 * 模块-滚动配置处理
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-06-04
 * @desc    description
 * @param   {[object]}        data [表单数据]
 */
function FormBackModuleModalRollingConfigHandle (data) {
    var on = data.is_nav_dot == 1 || data.is_nav_dot === true || data.is_nav_dot === 'on';
    data.is_nav_dot = on ? 1 : 0;
    if (!on || ['dot', 'number', 'line', 'progress'].indexOf(data.nav_style) === -1) {
        data.nav_style = on ? 'dot' : 'none';
    }
    if (data.motion !== 'center') {
        data.motion = 'slide';
    }
    $base_show_style_value_obj.val(encodeURIComponent(JSON.stringify(data)));
    $modal_rolling_config.modal('close');
}
$(function () {
    $modal_rolling_config.on('change switchChange.bootstrapSwitch', 'input[name="is_nav_dot"]', function () {
        LayoutRollingNavDetail();
    });
    $modal_rolling_config.on('change', 'input[name="nav_style"]', function () {
        LayoutNavPresetApply($modal_rolling_config, $(this).val(), '', true);
        LayoutRollingNavDetail();
    });
    $(document).on('change', '#offcanvas-module-config-many-images input[name="view_list_show_style"], #offcanvas-module-config-many-images input[name="carousel_nav_style"], #offcanvas-module-config-many-images input[name="carousel_motion"]', function () {
        var $form = $('#offcanvas-module-config-many-images');
        if ($(this).attr('name') === 'carousel_nav_style') {
            LayoutNavPresetApply($form, $(this).val(), 'carousel_', true);
        }
        LayoutBannerStyleToggle($form);
    });
});

/**
 * 模块-列表配置处理
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-06-04
 * @desc    description
 * @param   {[object]}        data [表单数据]
 */
function FormBackModuleModalListConfigHandle (data) {
    $base_show_style_value_obj.val(encodeURIComponent(JSON.stringify(data)));
    $modal_list_config.modal('close');
}

/**
 * 模块-标题-关键字处理
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-06-04
 * @desc    description
 * @param   {[object]}        data [表单数据]
 */
function FormBackModuleModalTitleKeywordsHandle (data) {
    // 操作类型
    var type = parseInt($modal_title_keywords.attr('data-opt-type') || 0);

    // 获取设置的数据、关键字名称必填
    if ((data.content_keywords || null) == null) {
        $modal_title_keywords.find('input[name="content_keywords"]').focus();
        Prompt($layout.data('keywords-tips') || '请填写关键字');
        return false;
    }

    // 生成数据项
    var params = {
        "content_keywords": data.content_keywords,
        "keywords_i18n": LayoutI18nStableId(data.keywords_i18n),
        "style_keywords_color": data.style_keywords_color || '',
        "content_to_type": data.content_to_type || '',
        "content_to_name": data.content_to_name || '',
        "content_to_value": data.content_to_value || ''
    };
    var html = ModuleConfigTitleKeywordsContentHtml(params);
    // 0添加、1编辑
    if (type == 0) {
        $offcanvas_config_title.find('.config-title-container').append(html);
    } else {
        $base_title_keywords_obj.prop('outerHTML', html);
    }
    $modal_title_keywords.modal('close');
}

/**
 * 模块-弹窗搜索选择回调处理
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-06-04
 * @desc    description
 * @param   {[object]}        data [表单数据]
 */
function FormBackModulePopupGoodsSearchHandle (data) {
    // 参数配置
    var type = $popup_goods_search.find('.am-tabs-nav li.am-active a').data('value');
    var $vb = $popup_goods_search.find('.form-container-' + type);
    var params = {
        "type": type,
        "value": ""
    };
    switch (type) {
        // 商品分类
        case 'category':
            var json = $vb.find('.already-select-tips').attr('data-value') || null;
            if (json != null) {
                json = JSON.parse(decodeURIComponent(json)) || null;
            }
            if (json == null) {
                Prompt($layout.data('before-choice-goods-category-tips') || '请先选择商品分类');
                return false;
            }
            params['value'] = json;
            break;

        // 品牌
        case 'brand':
            var $vbs = $vb.find('ul li.active a');
            if ($vbs.length <= 0) {
                Prompt($layout.data('before-choice-brand-tips') || '请先选择品牌');
                return false;
            }
            params['value'] = {
                "id": $vbs.data('value'),
                "name": $vbs.find('span').text()
            };
            break;

        // 关键字
        case 'keywords':
            var value = $vb.find('input').val() || '';
            if (value == '') {
                $vb.find('input').focus();
                Prompt($layout.data('before-input-keywords-tips') || '请先输入关键字1~30个字符');
                return false;
            }
            // 输入关键字去除引号
            params['value'] = value.replace(new RegExp('"', 'g'), '').replace(new RegExp("'", 'g'), '');
            break;
    }

    // 数据赋值并关闭弹窗
    var show_name = ModuleConfigGoodsSearchPageShowName(params);
    var $page = $modal_pages_select.find('.am-tabs-bd ul li.page-goods_search a');
    $page.find('span').text($page.data('name') + show_name);
    $page.attr('data-json', encodeURIComponent(JSON.stringify(params)));
    $popup_goods_search.modal('close');
}

/**
 * 模块-基础布局处理
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-05-18
 * @desc    description
 * @param   {[object]}        data [表单数据]
 */
function ModuleConfigBaseContentHandle (data) {
    // 默认值处理
    data.style_width_max_limit_value = data.style_width_max_limit_value || '';
    data.style_background_images_no_repeat = data.style_background_images_no_repeat || '';
    data.style_background_images_size_cover = data.style_background_images_size_cover || '';
    data.style_background_images_position_center = data.style_background_images_position_center || '';
    data.style_background_direction = data.style_background_direction || '90deg';
    data.style_background_color_list = data.style_background_color_list || '';
    // 旧勾选 -> 新位置模式
    LayoutBackgroundImagesStyleMigrate(data);
    // 无色板数据时，用旧单色生成一行
    if ((data.style_background_color_list || '') === '' && (data.style_background_color || null) != null && String(data.style_background_color).indexOf('gradient') < 0) {
        data.style_background_color_list = JSON.stringify([{ color: data.style_background_color || '', color_percentage: undefined }]);
    }

    // 图片处理（选择与预览一体）
    var $ul = $offcanvas_layout_config.find('ul.layout-style-background-images-view');
    var $compose = $ul.find('li.plug-file-upload-submit');
    if ($compose.length <= 0) {
        $ul.html('<li class="plug-file-upload-submit" data-view-tag="ul.layout-style-background-images-view"><i class="iconfont icon-add"></i></li>');
        $compose = $ul.find('li.plug-file-upload-submit');
    }
    if ((data.style_background_images || null) == null) {
        $compose.html('<i class="iconfont icon-add"></i>');
    } else {
        $compose.html('<input type="text" name="style_background_images" value="' + data.style_background_images + '" /><img src="' + data.style_background_images + '" /><i class="iconfont icon-close"></i><i class="iconfont icon-eye"></i>');
    }

    return data;
}

/**
 * 模块-图片链接地址生成
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-05-18
 * @desc    description
 * @param   {[string]}        name [显示名称]
 */
function ModuleConfigImagesToContentHtml (name) {
    // 无数据
    if ((name || null) == null) {
        return '<a href="javascript:;" class="form-view-choice-container-submit">' + ($layout.data('choice-url-tips') || '请选择跳转链接') + '</a>';
    }

    // 有数据
    var html = '<span class="form-view-choice-container-submit form-view-choice-container-active am-radius">';
    html += '<span class="am-text-truncate">' + name + '</span>';
    html += '<i class="iconfont icon-close-line am-margin-left-xs"></i>';
    html += '</span>';
    html += '<a href="javascript:;" class="form-view-choice-container-submit am-margin-left-sm">' + ($layout.data('edit-name') || '修改') + '</a>';
    return html;
}

/**
 * 模块-商品分类地址生成
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-05-18
 * @desc    description
 * @param   {[string]}        name [显示名称]
 */
function ModuleConfigGoodsChoiceSubmitHtml (tips) {
    return '<span class="business-operations-submit form-view-choice-container-submit"><i class="iconfont icon-add"></i> ' + (tips || '') + '</span>';
}

/**
 * 模块-商品分类选择展示 HTML
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    未选时显示添加按钮；已选显示名称与修改入口
 * @param   {[string]}        name [分类名称，空则未选]
 */
function LayoutTextEscape (text) {
    return String(text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * 商品分类已选列表
 * 新数据每项带 path；旧数据是一条父到子的路径，只当成一个分类
 */
function LayoutGoodsCategoryListParse (value) {
    if ((value || null) == null || value === '') {
        return [];
    }
    var json = value;
    if (typeof value === 'string') {
        try {
            json = JSON.parse(decodeURIComponent(value));
        } catch (e) {
            return [];
        }
    }
    if (!json || !json.length) {
        return [];
    }
    var list = [];
    if (json[0] && json[0]['path']) {
        for (var i in json) {
            if (json[i] && json[i]['id']) {
                list.push({
                    id: parseInt(json[i]['id'], 10),
                    name: json[i]['name'] || '',
                    path: json[i]['path'] || []
                });
            }
        }
        return list;
    }
    var leaf = json[json.length - 1];
    if (!leaf || !leaf['id']) {
        return [];
    }
    return [{
        id: parseInt(leaf['id'], 10),
        name: leaf['name'] || '',
        path: json
    }];
}

// 已选商品分类显示的名称
function LayoutGoodsCategoryShowName (item) {
    var names = [];
    var path = item.path || [];
    for (var i in path) {
        if (path[i] && path[i]['name']) {
            names.push(path[i]['name']);
        }
    }
    return names.length ? names.join(' / ') : (item.name || '');
}

// 把已选商品分类画到设置里
function LayoutGoodsCategoryRender ($container, list) {
    list = list || [];
    var html = ModuleConfigGoodsChoiceSubmitHtml($layout.data('choice-goods-category-tips') || '请选择商品分类');
    if (list.length > 0) {
        html += '<ul class="config-goods-category-list">';
        for (var i in list) {
            html += '<li data-cid="' + list[i].id + '">';
            html += '<span class="am-text-truncate">' + LayoutTextEscape(LayoutGoodsCategoryShowName(list[i])) + '</span>';
            html += '<a href="javascript:;" class="config-goods-category-del"><i class="iconfont icon-close-line"></i></a>';
            html += '</li>';
        }
        html += '</ul>';
    }
    $container.find('.form-view-choice-container-content').html(html);
    $container.find('input[name="goods_category_value"], input.tab-category-value').first().val(list.length ? encodeURIComponent(JSON.stringify(list)) : '');
}

// 清空商品分类选择器
function LayoutGoodsCategoryPickerReset () {
    $popup_goods_category.find('.form-container-category').find('.goods-category-select-2, .goods-category-select-3').html('').addClass('am-hide');
    $popup_goods_category.find('.form-container-category .already-select-tips').attr('data-value', '').addClass('am-hide').find('strong').text('');
    $popup_goods_category.find('.goods-category-choice-content ul li.active').removeClass('active');
}

// 设置里一条已选商品分类
function ModuleConfigGoodsCategoryContentHtml (name) {
    // 无数据（与图文「添加」同款按钮，避免只剩一行小字不好点）
    if ((name || null) == null) {
        return ModuleConfigGoodsChoiceSubmitHtml($layout.data('choice-goods-category-tips') || '请选择商品分类');
    }

    // 设置数据
    var html = '<span class="form-view-choice-container-submit form-view-choice-container-active am-radius">';
    html += '<span class="am-text-truncate">' + name + '</span>';
    html += '<i class="iconfont icon-close-line am-margin-left-xs"></i>';
    html += '</span>';
    html += '<span class="business-operations-submit form-view-choice-container-submit am-margin-left-sm">' + ($layout.data('edit-name') || '修改') + '</span>';
    return html;
}

/**
 * 商品文字样式（字号、颜色；未设置则留空，沿用默认样式）
 */
function LayoutGoodsPriceTextDefault (key) {
    var map = {
        goods_price_font_size: 14,
        goods_price_color: '#E22C08',
        goods_price_symbol_font_size: 14,
        goods_price_symbol_color: '#E22C08',
        goods_original_price_font_size: 12,
        goods_original_price_color: '#999999',
        goods_original_price_symbol_font_size: 12,
        goods_original_price_symbol_color: '#999999',
        goods_original_price_margin: 8
    };
    return Object.prototype.hasOwnProperty.call(map, key) ? map[key] : '';
}

// 四边数值是不是都还没填
function LayoutListStyleSidesBlank (data, prefix, sides) {
    data = data || {};
    for (var i = 0; i < sides.length; i++) {
        var v = data[prefix + sides[i]];
        if (v !== undefined && v !== null && v !== '') {
            return false;
        }
    }
    return true;
}

// 列表默认：商品/文章项内边距 10，图片圆角 6。滚动模式不补内边距。
function LayoutListStyleApplyDefault (data, padPrefix, radiusPrefix, showStyle) {
    data = data || {};
    var sides = ['top', 'right', 'bottom', 'left'];
    var corners = ['top_left', 'top_right', 'bottom_right', 'bottom_left'];
    if (showStyle != 'rolling' && LayoutListStyleSidesBlank(data, padPrefix + 'padding_', sides)) {
        for (var i = 0; i < sides.length; i++) {
            data[padPrefix + 'padding_' + sides[i]] = 10;
        }
    }
    var legacy = data[radiusPrefix + 'border_radius'];
    if (LayoutListStyleSidesBlank(data, radiusPrefix + 'border_radius_', corners) && (legacy === undefined || legacy === null || legacy === '')) {
        data[radiusPrefix + 'border_radius'] = 6;
        for (var c = 0; c < corners.length; c++) {
            data[radiusPrefix + 'border_radius_' + corners[c]] = 6;
        }
    }
    return data;
}

// 把列表内边距填进四个输入框
function LayoutListStyleSetPadding ($root, prefix, value) {
    if (!$root || !$root.length) {
        return;
    }
    var sides = ['top', 'right', 'bottom', 'left'];
    var $wrap = null;
    for (var i = 0; i < sides.length; i++) {
        var $input = $root.find('input[name="' + prefix + 'padding_' + sides[i] + '"]');
        $input.val(value === '' || value === null || value === undefined ? '' : value);
        if (!$wrap && $input.length) {
            $wrap = $input.closest('.layout-sides-style');
        }
    }
    if ($wrap && $wrap.length) {
        LayoutSidesStyleSyncUnified($wrap);
    }
}

// 四个内边距是不是都空着
function LayoutListStylePaddingBlank ($root, prefix) {
    var sides = ['top', 'right', 'bottom', 'left'];
    for (var i = 0; i < sides.length; i++) {
        var v = $root.find('input[name="' + prefix + 'padding_' + sides[i] + '"]').val();
        if (v !== undefined && v !== null && String(v) !== '') {
            return false;
        }
    }
    return true;
}

// 列表模式补默认内边距，滚动模式清掉
function LayoutListStylePaddingOnShowStyle ($root, prefix, showStyle) {
    if (showStyle == 'rolling') {
        LayoutListStyleSetPadding($root, prefix, '');
        return;
    }
    if (LayoutListStylePaddingBlank($root, prefix)) {
        LayoutListStyleSetPadding($root, prefix, 10);
    }
}

// 售价和原价没填时补上默认字号和颜色
function LayoutGoodsPriceStyleApply (data) {
    data = data || {};
    var keys = ['goods_price_font_size', 'goods_price_color', 'goods_price_symbol_font_size', 'goods_price_symbol_color', 'goods_original_price_font_size', 'goods_original_price_color', 'goods_original_price_symbol_font_size', 'goods_original_price_symbol_color', 'goods_original_price_margin'];
    for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (data[k] === undefined || data[k] === null || data[k] === '') {
            data[k] = LayoutGoodsPriceTextDefault(k);
        }
    }
    return data;
}

// 原价间距，没填时是 8，填 0 就保持 0
function LayoutGoodsOriginalPriceMargin (data) {
    data = data || {};
    var raw = data.goods_original_price_margin;
    if (raw === undefined || raw === null || raw === '') {
        return 8;
    }
    var n = parseInt(raw, 10);
    if (isNaN(n) || n < 0) {
        n = 0;
    }
    if (n > 100) {
        n = 100;
    }
    return n;
}

// 开关是否打开
function LayoutFlagOn (data, key) {
    data = data || {};
    var v = data[key];
    if ($.isArray(v)) {
        v = v[0];
    }
    return parseInt(v || 0, 10) === 1;
}

// 打开时写加粗
function LayoutTextBoldStyle (data, key) {
    return LayoutFlagOn(data, key) ? 'font-weight:700;' : '';
}

// 售价加粗是否打开
function LayoutGoodsPriceBoldOn (data) {
    return LayoutFlagOn(data, 'goods_price_bold');
}

// 加粗按钮
function LayoutBoldButtonHtml (name, on) {
    var title = ($layout && $layout.data('text-bold')) || '加粗';
    return '<label class="layout-price-bold" title="' + title + '"><input type="checkbox" name="' + name + '" value="1"' + (parseInt(on || 0, 10) === 1 ? ' checked' : '') + ' /><span>B</span></label>';
}

// 商品文字的字号和颜色
function ModuleGoodsTextStyle (data, size_key, color_key) {
    data = data || {};
    var style = '';
    var size = parseInt(data[size_key] || 0, 10);
    if (!(size > 0)) {
        size = parseInt(LayoutGoodsPriceTextDefault(size_key) || 0, 10);
    }
    if (size > 0) {
        if (size > 100) {
            size = 100;
        }
        style += 'font-size:' + size + 'px;';
    }
    var color = $.trim(String(data[color_key] || ''));
    if (!/^(#([0-9a-fA-F]{3,8})|(rgb|rgba|hsl|hsla)\([0-9.,%\s]+\))$/.test(color)) {
        color = String(LayoutGoodsPriceTextDefault(color_key) || '');
    }
    if (/^(#([0-9a-fA-F]{3,8})|(rgb|rgba|hsl|hsla)\([0-9.,%\s]+\))$/.test(color)) {
        style += 'color:' + color + ';';
    }
    if (size_key === 'goods_price_font_size' && LayoutGoodsPriceBoldOn(data)) {
        style += 'font-weight:700;';
    }
    if (String(size_key || '').indexOf('original_price') >= 0 || String(color_key || '').indexOf('original_price') >= 0) {
        style += 'text-decoration:line-through;';
    }
    return style;
}

/**
 * 商品标题+价格 HTML（原价开关、价格对齐、价格在上/下、文字大小和颜色）
 */
function ModuleGoodsTitlePriceHtml (item, data) {
    item = item || {};
    data = data || {};
    var align = data.goods_price_align || 'left';
    if (['left', 'center', 'right'].indexOf(align) == -1) {
        align = 'left';
    }
    var show_orig = parseInt(data.goods_is_show_original_price || 0, 10) === 1;
    if ($.isArray(data.goods_is_show_original_price)) {
        show_orig = parseInt(data.goods_is_show_original_price[0] || 0, 10) === 1;
    }
    var price_top = parseInt(data.goods_is_price_top || 0, 10) === 1;
    if ($.isArray(data.goods_is_price_top)) {
        price_top = parseInt(data.goods_is_price_top[0] || 0, 10) === 1;
    }
    var title_line = parseInt(data.goods_title_line || 2, 10) === 1 ? 1 : 2;
    var title_size = parseInt(data.goods_title_font_size || 0, 10);
    var title_align = data.goods_title_align || 'left';
    if (['left', 'center', 'right'].indexOf(title_align) == -1) {
        title_align = 'left';
    }
    var title_class = 'module-title module-title-line-' + title_line + ((title_size > 0) ? ' module-title-custom-size' : '');
    var title_size_style = 'text-align:' + title_align + ';' + ((title_size > 0) ? ('font-size:' + Math.min(title_size, 100) + 'px;') : '') + LayoutTextBoldStyle(data, 'goods_title_bold');
    var title = '<div class="' + title_class + '" style="' + title_size_style + '"><a href="' + (item.goods_url || 'javascript:;') + '" target="_blank" style="' + ModuleGoodsTextStyle(data, '', 'goods_title_color') + '">' + (item.title || '') + '</a></div>';
    var price = '<div class="module-price-box" style="text-align:' + align + ';">';
    var sale = (item.min_price != null && item.min_price !== '') ? item.min_price : (item.price || '');
    price += '<span class="module-price"><span class="module-price-symbol" style="' + ModuleGoodsTextStyle(data, 'goods_price_symbol_font_size', 'goods_price_symbol_color') + '">' + __currency_symbol__ + '</span><span class="module-price-num" style="' + ModuleGoodsTextStyle(data, 'goods_price_font_size', 'goods_price_color') + '">' + sale + '</span></span>';
    var orig = item.original_price;
    if (show_orig && orig != null && orig !== '' && parseFloat(orig) > 0) {
        price += '<span class="module-price-original" style="margin-left:' + LayoutGoodsOriginalPriceMargin(data) + 'px;"><span class="module-price-symbol" style="' + ModuleGoodsTextStyle(data, 'goods_original_price_symbol_font_size', 'goods_original_price_symbol_color') + '">' + __currency_symbol__ + '</span><span class="module-price-num" style="' + ModuleGoodsTextStyle(data, 'goods_original_price_font_size', 'goods_original_price_color') + '">' + orig + '</span></span>';
    }
    price += '</div>';
    return price_top ? (price + title) : (title + price);
}

/**
 * 模块-商品信息生成
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-05-18
 * @desc    description
 * @param   {[object]}        data [商品列表]
 */
function ModuleConfigGoodsItemContentHtml (data) {
    var html = '';
    if ((data || null) != null && data.length > 0) {
        for (var i in data) {
            html += '<li class="am-radius" data-gid="' + data[i]['id'] + '">';
            // 勿用 am-close：侧栏 popup-offcanvas 会全局 display:none 掉 .am-close
            html += '<a href="javascript:;" class="config-goods-item-del" title="' + ($layout.data('delete-title') || '删除') + '"><i class="iconfont icon-close-line"></i></a>';
            html += '<a href="' + data[i]['goods_url'] + '" title="' + data[i]['title'] + '" target="_blank" class="am-block am-padding-xs">';
            html += '<img src="' + data[i]['images'] + '" alt="' + data[i]['title'] + '" class="am-radius" />';
            html += '</a>';
            html += '</li>';
        }
    }
    return html;
}

/**
 * 模块-多图信息生成
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-05-18
 * @desc    description
 * @param   {[string]}        images    [图片地址]
 * @param   {[string]}        type      [类型]
 * @param   {[string]}        name      [名称]
 * @param   {[string]}        value     [数据值]
 */
function ModuleConfigManyImagesItemContentHtml (images, type, name, value) {
    var index = parseInt(Math.random() * 1000001);
    var upload_inner = (images || null) == null
        ? '<input type="text" name="content_images_' + index + '" data-validation-message="' + ($layout.data('upload-images-tips') || '请上传图片') + '" value="" required /><i class="iconfont icon-add"></i>'
        : '<input type="text" name="content_images_' + index + '" data-validation-message="' + ($layout.data('upload-images-tips') || '请上传图片') + '" value="' + images + '" required /><img src="' + images + '" class="am-radius" /><i class="iconfont icon-close"></i><i class="iconfont icon-eye"></i>';
    // 勿用 am-close：侧栏 popup-offcanvas 会全局 display:none 掉 .am-close
    var html = `<div class="am-panel am-panel-default am-radius am-padding-sm">
            <a href="javascript:;" class="config-panel-item-del" title="` + ($layout.data('delete-title') || '删除') + `"><i class="iconfont icon-close-line"></i></a>
            <div class="am-form-group am-form-file am-form-group-refreshing">
                <div class="am-form-file-upload-container">
                    <ul class="plug-file-upload-view am-cf module-slider-type-images-view module-slider-type-images-view-`+ index + `" data-form-name="content_images_` + index + `" data-max-number="1" data-delete="1" data-dialog-type="images" data-is-eye="1">
                        <li class="plug-file-upload-submit am-radius" data-view-tag="ul.module-slider-type-images-view-`+ index + `">
                            ` + upload_inner + `
                        </li>
                    </ul>
                </div>
            </div>
            <div class="am-form-group am-form-group-refreshing">
                <div class="form-view-choice-container" data-key="`+ index + `">
                    <input type="hidden" name="content_to_type_`+ index + `" value="` + (type || '') + `" />
                    <input type="hidden" name="content_to_name_`+ index + `" value="` + (name || '') + `" />
                    <input type="hidden" name="content_to_value_`+ index + `" value="` + ((value || null) == null ? '' : encodeURIComponent(JSON.stringify(value))) + `" />
                    <div class="form-view-choice-container-content">
                        `+ ModuleConfigImagesToContentHtml(name) + `
                    </div>
                </div>
            </div>
        </div>`;
    return html;
}

/**
 * 模块-图文信息生成
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-05-18
 * @desc    description
 * @param   {[object]}        data        [配置数据]
 */
/**
 * 文本对齐图标（居左/居中/居右，DIY 同款）
 */
function LayoutTextAlignIconsHtml (name, value, titles) {
    value = value || 'left';
    titles = titles || {};
    var opts = [
        { v: 'left', icon: 'icon-left', t: titles.left || '居左' },
        { v: 'center', icon: 'icon-center', t: titles.center || '居中' },
        { v: 'right', icon: 'icon-right', t: titles.right || '居右' }
    ];
    var html = '<div class="layout-text-align-icons">';
    for (var i = 0; i < opts.length; i++) {
        html += '<label class="layout-text-align-icon-item" title="' + opts[i].t + '">';
        html += '<input type="radio" name="' + name + '" value="' + opts[i].v + '"' + (value == opts[i].v ? ' checked' : '') + ' />';
        html += '<i class="iconfont ' + opts[i].icon + '"></i>';
        html += '</label>';
    }
    html += '</div>';
    return html;
}

/**
 * 单拉杆字段 HTML（字号等；extra 可拼位置图标等同排内容）
 */
function LayoutSliderFieldHtml (label, name, value, message, max, extra) {
    max = max || 100;
    value = (value === undefined || value === null) ? '' : value;
    var range_val = value === '' ? 0 : value;
    return '<div class="am-form-group am-form-group-refreshing layout-slider-style" data-slider-max="' + max + '">' +
        '<div class="layout-sides-unified">' +
        '<label class="layout-sides-label am-color-grey">' + label + '</label>' +
        '<input type="range" class="layout-slider-range" min="0" max="' + max + '" value="' + range_val + '" />' +
        '<input type="number" data-is-clearout="0" placeholder="' + label + '" name="' + name + '" min="0" max="' + max + '" data-validation-message="' + message + '" value="' + value + '" class="am-form-field am-radius layout-slider-input" />' +
        (extra || '') +
        '</div></div>';
}

/**
 * 四边外边距拉杆 HTML（字段名：prefix + margin_top_ + index）
 */
function LayoutMarginSidesFieldHtml (prefix, index, data, data_prefix, message, max) {
    max = max || 100;
    data = data || {};
    var top = data[data_prefix + 'margin_top'] || '';
    var right = data[data_prefix + 'margin_right'] || '';
    var bottom = data[data_prefix + 'margin_bottom'] || '';
    var left = data[data_prefix + 'margin_left'] || '';
    var label = $layout.data('images-text-margin-title') || '外边距';
    var ph_top = $layout.data('images-text-margin-top') || '外上';
    var ph_right = $layout.data('images-text-margin-right') || '外右';
    var ph_bottom = $layout.data('images-text-margin-bottom') || '外下';
    var ph_left = $layout.data('images-text-margin-left') || '外左';
    return '<div class="am-form-group am-form-group-refreshing layout-sides-style" data-sides-type="margin" data-sides-mode="margin">' +
        '<div class="layout-sides-unified">' +
        '<label class="layout-sides-label am-color-grey">' + label + '</label>' +
        '<input type="range" class="layout-sides-range" min="0" max="' + max + '" value="0" />' +
        '<input type="number" class="am-form-field am-radius layout-sides-unified-input" data-is-clearout="0" placeholder="' + label + '" min="0" max="' + max + '" value="0" />' +
        '<a href="javascript:;" class="layout-sides-toggle"><i class="iconfont icon-alone"></i></a>' +
        '</div>' +
        '<div class="layout-sides-grid">' +
        '<div class="layout-sides-item"><i class="iconfont icon-enter-t"></i><input type="number" data-is-clearout="0" placeholder="' + ph_top + '" name="' + prefix + 'margin_top_' + index + '" min="0" max="' + max + '" data-validation-message="' + message + '" value="' + top + '" class="am-form-field am-radius layout-sides-input" data-side="top" /></div>' +
        '<div class="layout-sides-item"><i class="iconfont icon-enter-b"></i><input type="number" data-is-clearout="0" placeholder="' + ph_bottom + '" name="' + prefix + 'margin_bottom_' + index + '" min="0" max="' + max + '" data-validation-message="' + message + '" value="' + bottom + '" class="am-form-field am-radius layout-sides-input" data-side="bottom" /></div>' +
        '<div class="layout-sides-item"><i class="iconfont icon-enter-l"></i><input type="number" data-is-clearout="0" placeholder="' + ph_left + '" name="' + prefix + 'margin_left_' + index + '" min="0" max="' + max + '" data-validation-message="' + message + '" value="' + left + '" class="am-form-field am-radius layout-sides-input" data-side="left" /></div>' +
        '<div class="layout-sides-item"><i class="iconfont icon-enter-r"></i><input type="number" data-is-clearout="0" placeholder="' + ph_right + '" name="' + prefix + 'margin_right_' + index + '" min="0" max="' + max + '" data-validation-message="' + message + '" value="' + right + '" class="am-form-field am-radius layout-sides-input" data-side="right" /></div>' +
        '</div></div>';
}

/**
 * 图文标题/描述的多语言编号（按条目固定，不跟原文走，避免多条描述共用一条翻译）
 */
function LayoutI18nStableId (val) {
    var n = parseInt(val, 10);
    if (n > 0) {
        return String(n);
    }
    return String(Math.floor(Math.random() * 900000000) + 100000000);
}

// 选项卡名称的多语言编号写在这张卡片上，上下移动不换号
function LayoutTabNameI18nBind ($card, tab) {
    var id = LayoutI18nStableId(tab && tab.name_i18n);
    $card.find('.tab-name-i18n').val(id);
    $card.find('.tab-name').attr('data-i18n-field', 'design_layout_text_' + id).removeAttr('data-i18n-content');
    return id;
}

/**
 * 模块-图文条目编辑面板 HTML
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    图文配置弹层内单条图文表单项
 * @param   {[object]}        data [条目数据]
 */
function ModuleConfigImagesTextItemContentHtml (data) {
    if ((data || null) == null) {
        data = {};
    }
    data.title_i18n = LayoutI18nStableId(data.title_i18n);
    data.desc_i18n = LayoutI18nStableId(data.desc_i18n);
    if (data.desc_i18n === data.title_i18n) {
        data.desc_i18n = LayoutI18nStableId('');
    }
    if ((data.title_style_align || null) == null) {
        data.title_style_align = 'left';
    }
    if ((data.desc_style_align || null) == null) {
        data.desc_style_align = 'left';
    }
    var index = parseInt(Math.random() * 1000001);
    var font_size = $layout.data('images-text-font-size') || '字号';
    var title_message = $layout.data('images-text-margin-title-message') || '标题外边距最大100';
    var desc_message = $layout.data('images-text-margin-desc-message') || '描述外边距最大100';
    var position_left = $layout.data('images-text-position-left') || '居左';
    var position_center = $layout.data('images-text-position-center') || '居中';
    var position_right = $layout.data('images-text-position-right') || '居右';
    var align_titles = { left: position_left, center: position_center, right: position_right };
    // 勿用 am-close：侧栏 popup-offcanvas 会全局 display:none 掉 .am-close
    var html = `<div class="am-panel am-panel-default am-radius am-padding-sm">
                    <a href="javascript:;" class="config-panel-item-del" title="` + ($layout.data('delete-title') || '删除') + `"><i class="iconfont icon-close-line"></i></a>
                    <div class="am-form-group am-form-file am-form-group-refreshing">
                        <div class="am-form-file-upload-container">
                            <ul class="plug-file-upload-view am-cf module-slider-type-images-view module-slider-type-images-view-`+ index + `" data-form-name="content_images_` + index + `" data-max-number="1" data-delete="1" data-dialog-type="images" data-is-eye="1">
                                <li class="plug-file-upload-submit" data-view-tag="ul.module-slider-type-images-view-`+ index + `">
                                    ` + ((data.images || null) == null
                                        ? '<i class="iconfont icon-add"></i>'
                                        : '<input type="text" name="content_images_' + index + '" value="' + data.images + '" /><img src="' + data.images + '" /><i class="iconfont icon-close"></i><i class="iconfont icon-eye"></i>') + `
                                </li>
                            </ul>
                        </div>
                    </div>
                    <div class="am-form-group am-form-group-refreshing">
                    <div class="form-view-choice-container" data-key="`+ index + `">
                        <input type="hidden" name="content_to_type_`+ index + `" value="` + (data.type || '') + `" />
                        <input type="hidden" name="content_to_name_`+ index + `" value="` + (data.name || '') + `" />
                        <input type="hidden" name="content_to_value_`+ index + `" value="` + ((data.value || null) == null ? '' : encodeURIComponent(JSON.stringify(data.value))) + `" />
                        <div class="form-view-choice-container-content">
                            `+ ModuleConfigImagesToContentHtml(data.name) + `
                        </div>
                    </div>
                </div>`;
    // 标题
    var title_style_color = (data.title_style_color || null) == null ? '' : 'background-color:' + data.title_style_color + ';border-color:' + data.title_style_color + ';';
    var title = $layout.data('images-text-title') || '标题';
    html += `<div class="am-form-group am-form-group-refreshing">
                    <label>`+ title + `</label>
                    <div class="layout-text-with-color">
                        <input type="hidden" name="title_i18n_` + index + `" value="` + data.title_i18n + `" />
                        <input type="text" placeholder="`+ title + `" name="content_title_` + index + `" data-i18n="1" data-i18n-field="design_layout_text_` + data.title_i18n + `" data-i18n-label="`+ title + `" value="` + (data.title || '') + `" class="am-form-field am-radius" />
                        ` + LayoutBoldButtonHtml('content_title_style_bold_' + index, data.title_style_bold) + `
                        <input type="hidden" name="content_title_style_color_`+ index + `" value="` + (data.title_style_color || '') + `" />
                        <div class="colorpicker-container colorpicker-simple">
                            <div class="colorpicker-submit module-style-color-images-text-content-title-style-color-`+ index + `" data-position="fixed" data-input-tag=".module-style-color-images-text-content-title-style-color-` + index + `" data-color-tag="input[name='content_title_style_color_` + index + `']" data-color-style="background-color|border-color" style="` + title_style_color + `" data-color="` + (data.title_style_color || '') + `">
                            </div>
                            <img class="imitate-colorpicker-submit" src="`+ __attachment_host__ + `/static/common/images/colorpicker.png" />
                        </div>
                    </div>
                </div>`;
    html += LayoutMarginSidesFieldHtml('content_title_style_', index, data, 'title_style_', title_message, 100);
    html += LayoutSliderFieldHtml(font_size, 'content_title_style_font_size_' + index, data.title_style_font_size || '', ($layout.data('images-text-font-size-title-message') || '标题字体最大100'), 100, LayoutTextAlignIconsHtml('content_title_style_align_' + index, data.title_style_align, align_titles));

    // 描述
    var desc = $layout.data('images-text-desc') || '描述';
    var desc_style_color = (data.desc_style_color || null) == null ? '' : 'background-color:' + data.desc_style_color + ';border-color:' + data.desc_style_color + ';';
    html += `<div class="am-form-group am-form-group-refreshing">
                    <label>`+ desc + `</label>
                    <div class="layout-text-with-color">
                        <input type="hidden" name="desc_i18n_` + index + `" value="` + data.desc_i18n + `" />
                        <input type="text" placeholder="`+ desc + `" name="content_desc_` + index + `" data-i18n="1" data-i18n-field="design_layout_text_` + data.desc_i18n + `" data-i18n-label="`+ desc + `" value="` + (data.desc || '') + `" class="am-form-field am-radius" />
                        <input type="hidden" name="content_desc_style_color_`+ index + `" value="` + (data.desc_style_color || '') + `" />
                        <div class="colorpicker-container colorpicker-simple">
                            <div class="colorpicker-submit module-style-color-images-text-content-desc-style-color-`+ index + `" data-position="fixed" data-input-tag=".module-style-color-images-text-content-desc-style-color-` + index + `" data-color-tag="input[name='content_desc_style_color_` + index + `']" data-color-style="background-color|border-color" style="` + desc_style_color + `" data-color="` + (data.desc_style_color || '') + `">
                            </div>
                            <img class="imitate-colorpicker-submit" src="`+ __attachment_host__ + `/static/common/images/colorpicker.png" />
                        </div>
                    </div>
                </div>`;
    html += LayoutMarginSidesFieldHtml('content_desc_style_', index, data, 'desc_style_', desc_message, 100);
    html += LayoutSliderFieldHtml(font_size, 'content_desc_style_font_size_' + index, data.desc_style_font_size || '', ($layout.data('images-text-font-size-desc-message') || '描述字体最大100'), 100, LayoutTextAlignIconsHtml('content_desc_style_align_' + index, data.desc_style_align, align_titles));
    html += `</div>`;
    return html;
}

/**
 * 图片魔方预设几何（4x4，对齐 DIY）
 */
function LayoutMagicCubePresets () {
    return {
        w2: [{ start: { x: 1, y: 1 }, end: { x: 4, y: 2 } }, { start: { x: 1, y: 3 }, end: { x: 4, y: 4 } }],
        h2: [{ start: { x: 1, y: 1 }, end: { x: 2, y: 4 } }, { start: { x: 3, y: 1 }, end: { x: 4, y: 4 } }],
        h3: [{ start: { x: 1, y: 1 }, end: { x: 1, y: 4 } }, { start: { x: 2, y: 1 }, end: { x: 3, y: 4 } }, { start: { x: 4, y: 1 }, end: { x: 4, y: 4 } }],
        t2b1: [{ start: { x: 1, y: 1 }, end: { x: 2, y: 2 } }, { start: { x: 3, y: 1 }, end: { x: 4, y: 2 } }, { start: { x: 1, y: 3 }, end: { x: 4, y: 4 } }],
        t1b2: [{ start: { x: 1, y: 1 }, end: { x: 4, y: 2 } }, { start: { x: 1, y: 3 }, end: { x: 2, y: 4 } }, { start: { x: 3, y: 3 }, end: { x: 4, y: 4 } }],
        l1r2: [{ start: { x: 1, y: 1 }, end: { x: 2, y: 4 } }, { start: { x: 3, y: 1 }, end: { x: 4, y: 2 } }, { start: { x: 3, y: 3 }, end: { x: 4, y: 4 } }],
        l2r1: [{ start: { x: 1, y: 1 }, end: { x: 2, y: 2 } }, { start: { x: 1, y: 3 }, end: { x: 2, y: 4 } }, { start: { x: 3, y: 1 }, end: { x: 4, y: 4 } }],
        g4: [{ start: { x: 1, y: 1 }, end: { x: 2, y: 2 } }, { start: { x: 3, y: 1 }, end: { x: 4, y: 2 } }, { start: { x: 1, y: 3 }, end: { x: 2, y: 4 } }, { start: { x: 3, y: 3 }, end: { x: 4, y: 4 } }],
        t2b3: [{ start: { x: 1, y: 1 }, end: { x: 2, y: 2 } }, { start: { x: 3, y: 1 }, end: { x: 4, y: 2 } }, { start: { x: 1, y: 3 }, end: { x: 1, y: 4 } }, { start: { x: 2, y: 3 }, end: { x: 3, y: 4 } }, { start: { x: 4, y: 3 }, end: { x: 4, y: 4 } }],
        l1rt1rb2: [{ start: { x: 1, y: 1 }, end: { x: 2, y: 4 } }, { start: { x: 3, y: 1 }, end: { x: 4, y: 2 } }, { start: { x: 3, y: 3 }, end: { x: 3, y: 4 } }, { start: { x: 4, y: 3 }, end: { x: 4, y: 4 } }],
        g1: [{ start: { x: 1, y: 1 }, end: { x: 4, y: 4 } }],
        free: []
    };
}

/**
 * 旧魔方模式 → 新预设
 */
function LayoutMagicCubeLegacyStyleMap (style) {
    var map = {
        g1: 'g1', v2: 'h2', v3: 'h3', v4: 'h3', h2: 'w2', h3: 'w2', h4: 'w2',
        lr12: 'l1r2', lr13: 'l1rt1rb2', lr21: 'l2r1', lr31: 'l2r1',
        tb12: 't1b2', tb13: 't2b3', tb21: 't2b1', tb31: 't2b1',
        lrv2h2: 'l1rt1rb2', lrh2v2: 'l1r2', g4: 'g4', free: 'free',
        w2: 'w2', h2: 'h2', h3: 'h3', t2b1: 't2b1', t1b2: 't1b2',
        l1r2: 'l1r2', l2r1: 'l2r1', t2b3: 't2b3', l1rt1rb2: 'l1rt1rb2'
    };
    return map[style] || 'g1';
}

/**
 * 规范化图片魔方单块数据（坐标 + 图 + 链接）
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    description
 * @param   {[object]}        item [原始块数据]
 */
function LayoutMagicCubeNormalizeItem (item) {
    item = item || {};
    var start = item.start || {};
    var end = item.end || {};
    var row = {
        start: { x: parseInt(item.start_x || start.x || 1, 10), y: parseInt(item.start_y || start.y || 1, 10) },
        end: { x: parseInt(item.end_x || end.x || 1, 10), y: parseInt(item.end_y || end.y || 1, 10) },
        images: item.images || '',
        name: item.name || '',
        type: item.type || '',
        value: item.value || null,
        url: item.url || ''
    };
    if (item.data_type) { row.data_type = item.data_type; }
    if (item.video) { row.video = item.video; }
    if (item.goods_ids) { row.goods_ids = item.goods_ids; }
    if (item.goods_items && item.goods_items.length) {
        row.goods_items = item.goods_items;
        if (item.goods_list && item.goods_list.length) {
            var goods_by_id = {};
            for (var gi = 0; gi < item.goods_list.length; gi++) {
                goods_by_id[String(item.goods_list[gi].id)] = item.goods_list[gi];
            }
            for (var gj = 0; gj < row.goods_items.length; gj++) {
                var goods_src = goods_by_id[String(row.goods_items[gj].id)];
                if (goods_src && (row.goods_items[gj].original_price === undefined || row.goods_items[gj].original_price === null || row.goods_items[gj].original_price === '')) {
                    row.goods_items[gj].original_price = goods_src.original_price;
                }
                if (goods_src && (row.goods_items[gj].min_price === undefined || row.goods_items[gj].min_price === null || row.goods_items[gj].min_price === '')) {
                    row.goods_items[gj].min_price = goods_src.min_price;
                }
            }
        }
    }
    if (item.article_ids) { row.article_ids = item.article_ids; }
    if (item.article_items && item.article_items.length) { row.article_items = item.article_items; }
    if (item.goods_show_style) { row.goods_show_style = item.goods_show_style; }
    if (item.article_show_style) { row.article_show_style = item.article_show_style; }
    if (item.goods_rolling_value) { row.goods_rolling_value = item.goods_rolling_value; }
    if (item.article_rolling_value) { row.article_rolling_value = item.article_rolling_value; }
    if (item.content) { row.content = item.content; }
    if (item.content_i18n) { row.content_i18n = item.content_i18n; }
    if (item.cell_style && typeof item.cell_style === 'object') { row.cell_style = item.cell_style; }
    if (item.cell_view && typeof item.cell_view === 'object') { row.cell_view = item.cell_view; }
    return row;
}

/**
 * 打开配置时迁移旧数据到坐标块
 */
function LayoutMagicCubeMigrateData (data) {
    data = data || {};
    data.view_list_show_style = LayoutMagicCubeLegacyStyleMap(data.view_list_show_style || 'g1');
    data.magic_cube_density = parseInt(data.magic_cube_density || 4, 10) || 4;
    if ([4, 6, 8].indexOf(data.magic_cube_density) == -1) {
        data.magic_cube_density = 4;
    }
    var list = data.data_list || [];
    var has_coords = list.length > 0 && list.every(function (it) {
        return (it && ((it.start && it.start.x) || it.start_x));
    });
    if (!has_coords) {
        var presets = LayoutMagicCubePresets()[data.view_list_show_style] || LayoutMagicCubePresets().g1;
        if (data.view_list_show_style == 'free') {
            data.data_list = list.map(function (it, i) {
                var n = LayoutMagicCubeNormalizeItem(it);
                if (!it.start && !it.start_x) {
                    n.start = { x: 1, y: Math.min(i + 1, data.magic_cube_density) };
                    n.end = { x: data.magic_cube_density, y: Math.min(i + 1, data.magic_cube_density) };
                }
                return n;
            });
        } else {
            data.data_list = presets.map(function (geo, i) {
                var n = LayoutMagicCubeNormalizeItem(list[i] || {});
                n.start = { x: geo.start.x, y: geo.start.y };
                n.end = { x: geo.end.x, y: geo.end.y };
                return n;
            });
        }
    } else {
        data.data_list = list.map(LayoutMagicCubeNormalizeItem);
    }
    // 旧版把圆角写在 style_item_*，迁移到整体 style_*
    var radius_keys = ['border_radius', 'border_radius_top_left', 'border_radius_top_right', 'border_radius_bottom_right', 'border_radius_bottom_left'];
    for (var ri = 0; ri < radius_keys.length; ri++) {
        var rk = radius_keys[ri];
        var old_k = 'style_item_' + rk;
        var new_k = 'style_' + rk;
        if ((data[new_k] || '') === '' && (data[old_k] || '') !== '') {
            data[new_k] = data[old_k];
        }
    }
    // 旧版块间距用 style_margin，迁移到 magic_cube_gap（避免与外边距四边字段冲突）
    if ((data.magic_cube_gap == null || data.magic_cube_gap === '') && data.style_margin != null && data.style_margin !== '' && (data.style_margin_top == null || data.style_margin_top === '')) {
        data.magic_cube_gap = data.style_margin;
        delete data.style_margin;
    }
    return data;
}

/**
 * 从隐藏域读取魔方块列表
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    description
 */
function LayoutMagicCubeReadListFromForm () {
    var raw = LayoutMagicCubeBox().find('input[name="magic_cube_data_json"]').val() || '[]';
    try {
        var list = JSON.parse(decodeURIComponent(raw));
        if (!$.isArray(list)) {
            list = [];
        }
        return list.map(LayoutMagicCubeNormalizeItem);
    } catch (e) {
        return [];
    }
}

/**
 * 魔方块列表写入隐藏域
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    description
 * @param   {[array]}         list [块列表]
 */
function LayoutMagicCubeWriteListToForm (list) {
    list = (list || []).map(LayoutMagicCubeNormalizeItem);
    var $input = LayoutMagicCubeBox().find('input[name="magic_cube_data_json"]');
    if ($input.length == 0) {
        LayoutMagicCubeBox().find('.config-images-magic-cube-container').html('<input type="hidden" name="magic_cube_data_json" value="" />');
        $input = LayoutMagicCubeBox().find('input[name="magic_cube_data_json"]');
    }
    $input.val(encodeURIComponent(JSON.stringify(list)));
}

/**
 * 当前选中块编辑器内容同步回列表隐藏域
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    description
 */
function LayoutMagicCubeSyncEditorToForm () {
    var idx = $layout_magic_cube_state.selected;
    var list = LayoutMagicCubeReadListFromForm();
    if (idx < 0 || !list[idx]) {
        return list;
    }
    var $ed = LayoutMagicCubeBox().find('.config-images-magic-cube-editor');
    if (LayoutDataMagicIs()) {
        LayoutDataMagicStyleCapture(list[idx]);
        var dtype_now = $ed.find('input[name="dmc_data_type"]:checked').val() || list[idx].data_type || 'images';
        if (dtype_now == 'video') {
            var $poster = $ed.find('input[name="dmc_poster"]');
            list[idx].images = $poster.length ? ($poster.val() || '') : '';
        } else if (dtype_now == 'images') {
            var $pic_box = $ed.find('.layout-data-magic-panel[data-panel="images"] ul.plug-file-upload-view');
            if ($pic_box.length) {
                var $pic = $pic_box.find('input[name="content_images_' + idx + '"]');
                list[idx].images = $pic.length ? ($pic.val() || '') : '';
            }
        }
    } else {
        var $img_box = $ed.find('ul.plug-file-upload-view');
        if ($img_box.length) {
            var $img = $img_box.find('input[name="content_images_' + idx + '"]');
            list[idx].images = $img.length ? ($img.val() || '') : '';
        }
    }
    var $choice = $ed.find('.form-view-choice-container');
    if ($choice.length) {
        list[idx].type = $choice.find('input[name="content_to_type_' + idx + '"]').val() || '';
        list[idx].name = $choice.find('input[name="content_to_name_' + idx + '"]').val() || '';
        var v = $choice.find('input[name="content_to_value_' + idx + '"]').val() || '';
        try {
            list[idx].value = v ? (JSON.parse(decodeURIComponent(v)) || null) : null;
        } catch (e) {
            list[idx].value = null;
        }
    }
    if (LayoutDataMagicIs()) {
        var dtype = $ed.find('input[name="dmc_data_type"]:checked').val() || list[idx].data_type || 'images';
        list[idx].data_type = dtype;
        var $video_box = $ed.find('ul.module-dmc-video-view');
        if ($video_box.length) {
            var $video = $video_box.find('input[name="dmc_video"]');
            list[idx].video = $video.length ? ($video.val() || '') : '';
        }
        list[idx].goods_ids = $ed.find('.data-magic-goods-ids').val() || list[idx].goods_ids || '';
        list[idx].article_ids = $ed.find('.data-magic-article-ids').val() || list[idx].article_ids || '';
        var gstyle = $ed.find('input[name="dmc_goods_show_style"]:checked').val();
        if (gstyle) { list[idx].goods_show_style = gstyle; }
        var astyle = $ed.find('input[name="dmc_article_show_style"]:checked').val();
        if (astyle) { list[idx].article_show_style = astyle; }
        var $roll_panel = $ed.find('.layout-data-magic-panel:visible');
        var $roll = $roll_panel.find('input[name="dmc_rolling_value"]');
        if ($roll.length && $roll_panel.attr('data-panel') == 'goods') { list[idx].goods_rolling_value = $roll.val() || ''; }
        if ($roll.length && $roll_panel.attr('data-panel') == 'article') { list[idx].article_rolling_value = $roll.val() || ''; }
        var content_i18n = $ed.find('input[name="dmc_content_i18n"]').val() || '';
        if (content_i18n) { list[idx].content_i18n = content_i18n; }
        if ($layout_data_magic_rich_editor && $ed.find('.layout-data-magic-panel[data-panel="rich-text"]:visible').length) {
            try { list[idx].content = $layout_data_magic_rich_editor.getContent() || ''; } catch (e) {}
        } else {
            var $content = $ed.find('.layout-data-magic-panel:visible textarea[name="dmc_content"]');
            if ($content.length && !$content.is('#layout-dmc-rich-text')) { list[idx].content = $content.val() || ''; }
        }
    }
    LayoutMagicCubeWriteListToForm(list);
    return list;
}

/**
 * 魔方块坐标 → CSS grid 定位
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    description
 * @param   {[object]}        start [{x,y} 起点 1-based]
 * @param   {[object]}        end   [{x,y} 终点 1-based]
 */
function LayoutMagicCubeGridStyle (start, end) {
    return 'grid-column:' + start.x + ' / ' + (end.x + 1) + ';grid-row:' + start.y + ' / ' + (end.y + 1) + ';';
}

/**
 * 从侧栏表单读取媒体固定配置（铺满 class + 单图圆角等）
 */
function LayoutMagicCubeMediaFixedFromForm () {
    var data = {};
    var arr = ['width', 'height', 'auto', 'cover'];
    for (var i = 0; i < arr.length; i++) {
        var name = 'style_media_fixed_is_' + arr[i];
        var $el = LayoutMagicCubeBox().find('input[name="' + name + '"]');
        data[name] = ($el.length && $el.is(':checked')) ? 1 : 0;
    }
    // 单图圆角等尺寸字段
    LayoutMagicCubeBox().find('input[name^="style_media_fixed_"]').each(function () {
        var n = $(this).attr('name');
        if (n.indexOf('_is_') >= 0) {
            return;
        }
        data[n] = $(this).val();
    });
    return MediaFixedHandle(data);
}

// 商品或文章有没有选到真实数据
function LayoutDataMagicHasRealId (ids, items, list) {
    var parts = String(ids || '').split(',');
    for (var i = 0; i < parts.length; i++) {
        if (parseInt(parts[i], 10) > 0) {
            return true;
        }
    }
    var pools = [items || [], list || []];
    for (var p = 0; p < pools.length; p++) {
        for (var j = 0; j < pools[p].length; j++) {
            if (parseInt(pools[p][j] && pools[p][j].id, 10) > 0) {
                return true;
            }
        }
    }
    return false;
}

// 数据魔方格子上的已配置、未配置提示
function LayoutDataMagicBlockState (it) {
    var type = (it && it.data_type) || 'images';
    var $box = LayoutMagicCubeBox();
    var done = $box.attr('data-state-done') || '已配置';
    var empty = $box.attr('data-state-empty') || '未配置';
    if (type == 'goods') {
        return LayoutDataMagicHasRealId(it.goods_ids, it.goods_items, it.goods_list) ? done : empty;
    }
    if (type == 'article') {
        return LayoutDataMagicHasRealId(it.article_ids, it.article_items, it.article_list) ? done : empty;
    }
    if (type == 'video') {
        var has_video = !!(it.video);
        var has_cover = !!(it.images);
        if (has_video && has_cover) {
            return '';
        }
        if (has_video) {
            return done;
        }
        if (has_cover) {
            return $box.attr('data-state-video-empty') || '视频未配置';
        }
        return empty;
    }
    return '';
}

/**
 * 管理端预览网格
 */
function LayoutMagicCubeRenderPreview () {
    var style = LayoutMagicCubeBox().find('input[name="' + LayoutMagicCubeStyleInputName() + '"]:checked').val() || '';
    var density = parseInt(LayoutMagicCubeBox().find('input[name="magic_cube_density"]').val() || 4, 10) || 4;
    var list = LayoutMagicCubeReadListFromForm();
    var $preview = LayoutMagicCubeBox().find('.layout-magic-cube-preview');
    var default_img = LayoutMagicCubeBox().attr('data-default-images') || '';
    var gap = parseInt(LayoutMagicCubeBox().find('input[name="magic_cube_gap"]').val() || 0, 10) || 0;
    var media_fixed = LayoutMagicCubeMediaFixedFromForm();
    var media_ent = media_fixed.media_ent || '';
    var media_style = media_fixed.media_container_style || '';
    $preview.attr('data-density', density).css({
        'grid-template-columns': 'repeat(' + density + ', minmax(0, 1fr))',
        'grid-template-rows': 'repeat(' + density + ', minmax(0, 1fr))',
        'gap': gap + 'px'
    });
    var html = '';
    // 自由组合底层格子
    if (style == 'free') {
        for (var y = 1; y <= density; y++) {
            for (var x = 1; x <= density; x++) {
                html += '<div class="layout-magic-cube-cell" data-x="' + x + '" data-y="' + y + '" style="grid-column:' + x + ';grid-row:' + y + ';"></div>';
            }
        }
    }
    for (var i = 0; i < list.length; i++) {
        var it = list[i];
        var active = ($layout_magic_cube_state.selected == i) ? ' is-active' : '';
        var has_upload = !!(it.images);
        var use_placeholder = !LayoutDataMagicIs() || (it.data_type || 'images') == 'images';
        var img = it.images || (use_placeholder ? default_img : '');
        html += '<div class="layout-magic-cube-block' + active + '" data-index="' + i + '" style="' + LayoutMagicCubeGridStyle(it.start, it.end) + '">';
        if (style == 'free') {
            html += '<i class="iconfont icon-close layout-magic-cube-block-del" data-index="' + i + '" title="' + (LayoutMagicCubeBox().attr('data-delete-block') || '删除此块') + '"></i>';
        }
        var block_type = it.data_type || 'images';
        var hide_block_img = LayoutDataMagicIs() && (block_type == 'goods' || block_type == 'article' || (block_type == 'video' && !it.images));
        if (img && !hide_block_img) {
            html += '<img src="' + img + '" alt="" class="' + (has_upload ? media_ent : 'is-placeholder') + '" style="' + (has_upload ? media_style : '') + '" />';
        }
        if (LayoutDataMagicIs()) {
            var type_name = LayoutMagicCubeBox().attr('data-type-' + block_type) || block_type;
            html += '<span class="layout-data-magic-type-tag">' + type_name + '</span>';
            var block_state = LayoutDataMagicBlockState(it);
            if (block_state) {
                html += '<span class="layout-data-magic-state">' + LayoutDataMagicEscape(block_state) + '</span>';
            }
        }
        html += '</div>';
    }
    $preview.html(html);
    LayoutMagicCubeBox().find('.layout-magic-cube-density-row').toggleClass('am-hide', style != 'free');
    LayoutMagicCubeBox().find('.tips-msg').addClass('am-hide');
}

/**
 * 当前选中块编辑器
 */
function LayoutMagicCubeRenderEditor () {
    if (LayoutDataMagicIs()) {
        LayoutDataMagicRenderEditor();
        return;
    }
    var list = LayoutMagicCubeReadListFromForm();
    var idx = $layout_magic_cube_state.selected;
    var $editor = LayoutMagicCubeBox().find('.config-images-magic-cube-editor');
    if (list.length <= 0 || idx < 0 || idx >= list.length) {
        $editor.html('<p class="am-text-grey am-text-center">' + (LayoutMagicCubeBox().attr('data-block-empty') || '请先选择布局块') + '</p>');
        return;
    }
    var item = list[idx];
    var style = LayoutMagicCubeBox().find('input[name="' + LayoutMagicCubeStyleInputName() + '"]:checked').val() || '';
    var del_btn = style == 'free'
        ? '<a href="javascript:;" class="am-text-danger layout-magic-cube-delete-block am-fr">' + (LayoutMagicCubeBox().attr('data-delete-block') || '删除此块') + '</a>'
        : '';
    var val = (item.value || null) == null ? '' : encodeURIComponent(JSON.stringify(item.value));
    var html = '<div class="am-panel am-panel-default am-radius am-padding-sm layout-magic-cube-editor-panel" data-index="' + idx + '">' +
        '<div class="am-cf am-margin-bottom-xs"><span class="am-color-grey">#' + (idx + 1) + '</span> ' + del_btn + '</div>' +
        '<div class="am-form-group am-form-file am-form-group-refreshing">' +
        '<div class="am-form-file-upload-container">' +
        '<ul class="plug-file-upload-view am-cf module-slider-type-images-view module-slider-type-images-view-magic-' + idx + '" data-form-name="content_images_' + idx + '" data-max-number="1" data-delete="1" data-dialog-type="images" data-is-eye="1">' +
        '<li class="plug-file-upload-submit" data-view-tag="ul.module-slider-type-images-view-magic-' + idx + '">' +
        ((item.images || null) == null || item.images === ''
            ? '<input type="text" name="content_images_' + idx + '" value="" /><i class="iconfont icon-add"></i>'
            : '<input type="text" name="content_images_' + idx + '" value="' + item.images + '" /><img src="' + item.images + '" /><i class="iconfont icon-close"></i><i class="iconfont icon-eye"></i>') +
        '</li></ul></div></div>' +
        '<div class="am-form-group am-form-group-refreshing">' +
        '<div class="form-view-choice-container" data-key="' + idx + '">' +
        '<input type="hidden" name="content_to_type_' + idx + '" value="' + (item.type || '') + '" />' +
        '<input type="hidden" name="content_to_name_' + idx + '" value="' + (item.name || '') + '" />' +
        '<input type="hidden" name="content_to_value_' + idx + '" value="' + val + '" />' +
        '<div class="form-view-choice-container-content">' + ModuleConfigImagesToContentHtml(item.name) + '</div>' +
        '</div></div></div>';
    $editor.html(html);
}

// 数据魔方这一块的类型名称
function LayoutDataMagicTypeLabel (type) {
    return LayoutMagicCubeBox().attr('data-type-' + type) || type;
}

// 写进页面时转义文字
function LayoutDataMagicEscape (text) {
    return String(text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// 数据魔方商品、文章的展示方式
function LayoutDataMagicShowStyleHtml ($box, name, current, rollingValue) {
    var styles = ['routine', 'leftright', 'rolling'];
    var html = '<div class="layout-data-magic-show-style config-view-show-style">';
    html += '<span>' + ($box.attr('data-show-style') || '显示方式') + '</span>';
    current = current || 'routine';
    for (var i = 0; i < styles.length; i++) {
        var st = styles[i];
        html += '<label class="am-radio-inline"><input type="radio" name="' + name + '" value="' + st + '" data-am-ucheck' + (current == st ? ' checked' : '') + ' /> ' + ($box.attr('data-style-' + st) || st) + '</label>';
    }
    html += '<input type="hidden" name="dmc_rolling_value" value="' + LayoutDataMagicEscape(rollingValue || '') + '" />';
    html += '</div>';
    return html;
}

// 数据魔方一行显示几个
function LayoutDataMagicRowNumberHtml ($box, prefix, style) {
    style = style || {};
    function num (key, def) {
        var v = style[prefix + 'view_list_number_' + key];
        return (v === undefined || v === null || v === '') ? def : v;
    }
    var html = '<div class="am-form-group am-form-group-refreshing layout-data-magic-row-number">';
    html += '<div class="layout-sides-unified">';
    html += '<label class="layout-sides-label">' + ($box.attr('data-row-number') || '行展示数量') + '</label>';
    html += '<div class="am-input-group am-input-group-sm group-list-number-width">';
    html += '<input type="number" data-is-clearout="0" placeholder="' + ($box.attr('data-row-sm') || '小屏') + '" name="' + prefix + 'view_list_number_sm" min="0" max="12" value="' + num('sm', 1) + '" class="am-form-field" />';
    html += '<input type="number" data-is-clearout="0" placeholder="' + ($box.attr('data-row-md') || '中屏') + '" name="' + prefix + 'view_list_number_md" min="0" max="12" value="' + num('md', 2) + '" class="am-form-field" />';
    html += '<input type="number" data-is-clearout="0" placeholder="' + ($box.attr('data-row-lg') || '大屏') + '" name="' + prefix + 'view_list_number_lg" min="0" max="12" value="' + num('lg', 2) + '" class="am-form-field" />';
    html += '<span class="am-input-group-label am-radius">' + ($box.attr('data-row-unit') || '个') + '</span>';
    html += '</div></div></div>';
    return html;
}

// 这一类数据自己的样式字段前缀
function LayoutDataMagicStylePrefixes (type) {
    if (type == 'images') {
        return [['style_dmc_img_', 'style_media_fixed_']];
    }
    if (type == 'video') {
        return [['style_dmc_video_', 'style_media_fixed_']];
    }
    if (type == 'goods') {
        return [
            ['style_dmc_gmod_', 'style_module_'],
            ['style_dmc_gmedia_', 'style_media_fixed_'],
            ['style_dmc_gitem_', 'style_'],
            ['dmc_goods_view_list_number_', 'view_list_number_']
        ];
    }
    if (type == 'article') {
        return [
            ['style_dmc_amod_', 'style_module_'],
            ['style_dmc_amedia_', 'style_media_fixed_'],
            ['style_dmc_aitem_', 'style_'],
            ['dmc_article_view_list_number_', 'view_list_number_']
        ];
    }
    return [];
}

// 图片或视频铺满配置的字段前缀
function LayoutDataMagicMediaPrefix (type) {
    return type == 'video' ? 'style_dmc_video_' : 'style_dmc_img_';
}

// 图片、视频拖入时默认铺满
function LayoutDataMagicDefaultMediaStyle (type) {
    var prefix = LayoutDataMagicMediaPrefix(type);
    var style = {};
    var keys = ['width', 'height', 'auto', 'cover'];
    for (var i = 0; i < keys.length; i++) {
        style[prefix + 'is_' + keys[i]] = 1;
    }
    return style;
}

// 这一块还没设铺满时补上默认
function LayoutDataMagicEnsureMediaStyle (item) {
    if (!item) {
        return item;
    }
    var type = item.data_type || 'images';
    if (type != 'images' && type != 'video') {
        return item;
    }
    if (!item.cell_style || typeof item.cell_style !== 'object' || $.isArray(item.cell_style)) {
        item.cell_style = {};
    }
    var style = item.cell_style[type];
    if (!style || typeof style !== 'object' || $.isArray(style)) {
        item.cell_style[type] = LayoutDataMagicDefaultMediaStyle(type);
        return item;
    }
    var prefix = LayoutDataMagicMediaPrefix(type);
    var keys = ['width', 'height', 'auto', 'cover'];
    for (var i = 0; i < keys.length; i++) {
        var key = prefix + 'is_' + keys[i];
        if (!Object.prototype.hasOwnProperty.call(style, key)) {
            style[key] = 1;
        }
    }
    return item;
}

// 把数据魔方自己的样式字段换成页面用的字段
function LayoutDataMagicRemapStyle (item) {
    var type = (item && item.data_type) || 'images';
    var src = (item && item.cell_style && item.cell_style[type]) || {};
    var maps = LayoutDataMagicStylePrefixes(type);
    var data = {};
    for (var k in src) {
        if (!Object.prototype.hasOwnProperty.call(src, k)) {
            continue;
        }
        var mapped = false;
        for (var i = 0; i < maps.length; i++) {
            if (k.indexOf(maps[i][0]) === 0) {
                data[maps[i][1] + k.substring(maps[i][0].length)] = src[k];
                mapped = true;
                break;
            }
        }
        if (mapped) {
            continue;
        }
        data[k] = src[k];
    }
    return data;
}

// 从当前样式表单读出这一块的样式
function LayoutDataMagicStyleCollect ($root) {
    var style = {};
    $root.find('input, select, textarea').each(function () {
        var $el = $(this);
        var name = $el.attr('name');
        if (!name || $el.closest('.layout-dmc-anim-whole').length) {
            return;
        }
        var type = ($el.attr('type') || '').toLowerCase();
        if (type == 'range' || type == 'file' || type == 'button' || type == 'submit') {
            return;
        }
        if (type == 'radio') {
            if ($el.prop('checked')) {
                style[name] = $el.val();
            }
            return;
        }
        if (type == 'checkbox') {
            style[name] = $el.prop('checked') ? 1 : 0;
            return;
        }
        style[name] = $el.val();
    });
    return style;
}

// 确认前把当前块的样式写回数据
function LayoutDataMagicStyleCapture (item) {
    if (!item || !LayoutDataMagicIs()) {
        return;
    }
    var $panel = $('#offcanvas-module-config-data-magic-cube .layout-dmc-type-style:visible');
    if ($panel.length <= 0) {
        return;
    }
    var type = $panel.attr('data-type') || '';
    if (!type) {
        return;
    }
    if (!item.cell_style || typeof item.cell_style !== 'object' || $.isArray(item.cell_style)) {
        item.cell_style = {};
    }
    item.cell_style[type] = LayoutDataMagicStyleCollect($panel);
    var $row = $('#offcanvas-module-config-data-magic-cube .layout-data-magic-panel:visible .layout-data-magic-row-number');
    if ($row.length && $row.closest('.layout-data-magic-panel').attr('data-panel') == type) {
        $.extend(item.cell_style[type], LayoutDataMagicStyleCollect($row));
    }
}

// 只显示当前数据类型对应的样式
function LayoutDataMagicStyleToggle (type) {
    var $root = $('#offcanvas-module-config-data-magic-cube');
    var $all = $root.find('.layout-dmc-type-style');
    $all.hide().find(':input').prop('disabled', true);
    $root.find('.layout-dmc-data-style-empty').toggle(!type);
    if (!type) {
        return;
    }
    $all.filter('[data-type="' + type + '"]').show().find(':input').prop('disabled', false);
}

// 打开一块时把已保存的样式填回表单
function LayoutDataMagicStyleFill (item) {
    var type = (item && item.data_type) || '';
    if (['images', 'video', 'goods', 'article', 'rich-text', 'custom'].indexOf(type) < 0) {
        LayoutDataMagicStyleToggle('');
        return;
    }
    LayoutDataMagicStyleToggle(type);
    var $panel = $('#offcanvas-module-config-data-magic-cube .layout-dmc-type-style[data-type="' + type + '"]');
    if ($panel.length <= 0) {
        return;
    }
    LayoutDataMagicEnsureMediaStyle(item);
    if (type == 'goods') {
        if (!item.cell_style || typeof item.cell_style !== 'object' || $.isArray(item.cell_style)) {
            item.cell_style = {};
        }
        if (!item.cell_style.goods || typeof item.cell_style.goods !== 'object' || $.isArray(item.cell_style.goods)) {
            item.cell_style.goods = {};
        }
        LayoutGoodsPriceStyleApply(item.cell_style.goods);
        LayoutListStyleApplyDefault(item.cell_style.goods, 'style_dmc_gitem_', 'style_dmc_gmedia_', item.goods_show_style || 'routine');
        LayoutGoodsItemBgEnsure(item.cell_style.goods, 'style_dmc_gitem_');
    }
    if (type == 'article') {
        if (!item.cell_style || typeof item.cell_style !== 'object' || $.isArray(item.cell_style)) {
            item.cell_style = {};
        }
        if (!item.cell_style.article || typeof item.cell_style.article !== 'object' || $.isArray(item.cell_style.article)) {
            item.cell_style.article = {};
        }
        LayoutListStyleApplyDefault(item.cell_style.article, 'style_dmc_aitem_', 'style_dmc_amedia_', item.article_show_style || 'routine');
        LayoutGoodsItemBgEnsure(item.cell_style.article, 'style_dmc_aitem_');
    }
    var style = (item && item.cell_style && item.cell_style[type]) || {};
    $panel.find('input, select, textarea').each(function () {
        if ($(this).closest('.layout-dmc-anim-whole').length) {
            return;
        }
        var input_type = (this.type || '').toLowerCase();
        if (input_type == 'radio' || input_type == 'checkbox') {
            this.checked = this.defaultChecked;
        } else if (input_type != 'range' && input_type != 'file' && input_type != 'button' && input_type != 'submit') {
            $(this).val(this.defaultValue || '');
        }
    });
    $panel.find('input, select, textarea').each(function () {
        var $el = $(this);
        if ($el.closest('.layout-dmc-anim-whole').length) {
            return;
        }
        var name = $el.attr('name');
        if (!name || !Object.prototype.hasOwnProperty.call(style, name)) {
            return;
        }
        var input_type = ($el.attr('type') || '').toLowerCase();
        if (input_type == 'radio') {
            $el.prop('checked', String($el.val()) === String(style[name]));
            return;
        }
        if (input_type == 'checkbox') {
            $el.prop('checked', parseInt(style[name], 10) === 1 || style[name] === true);
            return;
        }
        if (input_type == 'range' || input_type == 'file') {
            return;
        }
        $el.val(style[name] == null ? '' : style[name]);
    });
    $panel.find('.layout-slider-input').each(function () {
        $(this).closest('.layout-slider-style').find('.layout-slider-range').val($(this).val() || 0);
    });
    $panel.find('.colorpicker-submit').each(function () {
        var $input = $(this).parent().find('input').first();
        var color = $input.length ? ($input.val() || '') : '';
        if (color) {
            $(this).css('background-color', color);
        } else {
            $(this).css('background-color', '');
        }
    });
    $panel.find('input[data-am-switch]').each(function () {
        var on = $(this).prop('checked');
        if ($.fn.switch && $(this).hasClass('am-switch-already')) {
            try { $(this).switch().toggleSwitch(!!on); } catch (e) {}
        }
    });
    if ($.fn.uCheck) {
        $panel.find('input[data-am-ucheck]').each(function () {
            try {
                $(this).uCheck($(this).prop('checked') ? 'check' : 'uncheck');
            } catch (e) {}
        });
    }
    if (typeof LayoutBackgroundColorFormInit === 'function') {
        LayoutBackgroundColorFormInit($panel);
    }
    if (type == 'goods' || type == 'article') {
        LayoutBackgroundImagesFormFill($panel, style, type == 'goods' ? 'style_dmc_gmod_' : 'style_dmc_amod_');
    }
    LayoutSidesStyleInit($panel);
    LayoutAnimPartSpeedSync($panel);
}

// 数据魔方商品或文章列表用的配置
function LayoutDataMagicListData (it, kind) {
    var style = (kind == 'article' ? it.article_show_style : it.goods_show_style) || 'routine';
    var data = {
        view_list_show_style: style,
        view_list_number_sm: 1,
        view_list_number_md: 2,
        view_list_number_lg: 2,
        style_margin: 0,
        goods_title_line: 2,
        goods_price_align: 'left',
        goods_title_align: 'left',
        article_is_show_cover: 1,
        article_is_show_time: 1,
        article_title_line: 2,
        article_title_align: 'left'
    };
    var extra = LayoutDataMagicRemapStyle(it);
    for (var k in extra) {
        if (!Object.prototype.hasOwnProperty.call(extra, k)) {
            continue;
        }
        if (extra[k] !== '' && extra[k] != null) {
            data[k] = extra[k];
        } else if (k === 'style_background_color' || k === 'style_background_color_list') {
            data[k] = extra[k];
        }
    }
    data.view_list_show_style = style;
    data.style_margin = 0;
    if (style == 'leftright') {
        if (!parseInt(data.style_media_fixed_width || 0, 10)) {
            data.style_media_fixed_width = 72;
        }
        if (!parseInt(data.style_media_fixed_height || 0, 10)) {
            data.style_media_fixed_height = 72;
        }
    }
    if (style == 'rolling') {
        var rolling_raw = (kind == 'article' ? it.article_rolling_value : it.goods_rolling_value) || '';
        var rolling = rolling_raw ? ViewRollingShowStyleValueHandle(rolling_raw) : { item_width: 200, item_margin: 20, is_auto_play: 0, auto_play_interval: 3, is_nav_dot: 0, nav_inset: 10 };
        data.view_list_show_style_value = rolling_raw || encodeURIComponent(JSON.stringify({
            item_width: rolling.item_width,
            item_margin: rolling.item_margin,
            is_auto_play: rolling.is_auto_play ? 1 : 0,
            auto_play_interval: rolling.auto_play_interval,
            is_nav_dot: rolling.is_nav_dot ? 1 : 0,
            nav_inset: isNaN(parseInt(rolling.nav_inset, 10)) ? 10 : rolling.nav_inset
        }));
        data.view_list_show_style_value_arr = {
            item_width: rolling.item_width,
            item_margin: rolling.item_margin,
            is_auto_play: rolling.is_auto_play ? 1 : 0,
            auto_play_interval: rolling.auto_play_interval,
            is_nav_dot: rolling.is_nav_dot ? 1 : 0,
            nav_inset: isNaN(parseInt(rolling.nav_inset, 10)) ? 10 : rolling.nav_inset
        };
    }
    return data;
}

// 数据魔方滚动外层，带上宽度配置
function LayoutDataMagicSliderHtml (built) {
    var html = (built && built.html) ? built.html : '';
    var opt = built && built.option;
    if (!opt || !opt.itemWidth) {
        return html;
    }
    var margin = parseInt(opt.itemMargin, 10);
    if (isNaN(margin)) {
        margin = 0;
    }
    var flex = '{itemWidth:' + (parseInt(opt.itemWidth, 10) || 200)
        + ',itemMargin:' + margin
        + ',slideshow:' + (opt.slideshow ? 'true' : 'false')
        + ',slideshowSpeed:' + (parseInt(opt.slideshowSpeed, 10) || 3000)
        + ',controlNav:' + (opt.controlNav ? 'true' : 'false') + '}';
    return html.replace('<div class="am-slider', '<div data-am-flexslider="' + flex + '" style="--dmc-roll-img:' + (parseInt(opt.itemWidth, 10) || 200) + 'px" class="am-slider');
}

// 读出滚动容器上保存的宽度和间距
function LayoutDataMagicFlexOption (raw) {
    raw = String(raw || '');
    var num = function (key, def) {
        var m = raw.match(new RegExp(key + '\\s*:\\s*(-?\\d+)'));
        return m ? parseInt(m[1], 10) : def;
    };
    var flag = function (key) {
        var m = raw.match(new RegExp(key + '\\s*:\\s*(true|false)'));
        return !!(m && m[1] === 'true');
    };
    var margin = num('itemMargin', 0);
    return {
        itemWidth: num('itemWidth', 200) || 200,
        itemMargin: isNaN(margin) ? 0 : margin,
        slideshow: flag('slideshow'),
        slideshowSpeed: num('slideshowSpeed', 3000) || 3000,
        controlNav: flag('controlNav')
    };
}

// 数据魔方常规、滚动的图按格子收成正方形
function LayoutDataMagicFitPhotos ($root) {
    var $scope = ($root && $root.find) ? $root : $(document);
    $scope.find('.item-data-magic .data-magic-module .module-item').each(function () {
        var item = this;
        if ($(item).closest('.is-leftright').length) {
            return;
        }
        var anchor = item.querySelector('a');
        if (!anchor || !anchor.querySelector('img')) {
            return;
        }
        var img = anchor.querySelector('img');
        var col = item.parentNode;
        var width = col ? col.clientWidth : 0;
        if (!(width > 8)) {
            width = item.clientWidth || 0;
        }
        if (!(width > 8)) {
            return;
        }
        var side = Math.floor(width);
        var cell = $(item).closest('.item-data-magic')[0];
        var text = $(item).children('.item-bottom').outerHeight(true) || 0;
        if (cell && cell.clientHeight > text + 48) {
            var room = Math.floor(cell.clientHeight - text - 8);
            if (room > 48 && room < side) {
                side = room;
            }
        }
        anchor.style.setProperty('position', 'relative', 'important');
        anchor.style.setProperty('display', 'block', 'important');
        anchor.style.setProperty('float', 'none', 'important');
        anchor.style.setProperty('width', '100%', 'important');
        anchor.style.setProperty('height', side + 'px', 'important');
        anchor.style.setProperty('max-height', side + 'px', 'important');
        anchor.style.setProperty('padding', '0', 'important');
        anchor.style.setProperty('margin', '0', 'important');
        anchor.style.setProperty('overflow', 'hidden', 'important');
        anchor.style.setProperty('box-sizing', 'border-box', 'important');
        img.style.setProperty('position', 'absolute', 'important');
        img.style.setProperty('left', '0', 'important');
        img.style.setProperty('top', '0', 'important');
        img.style.setProperty('width', '100%', 'important');
        img.style.setProperty('height', '100%', 'important');
        img.style.setProperty('max-width', 'none', 'important');
        img.style.setProperty('max-height', 'none', 'important');
        img.style.setProperty('object-fit', 'cover', 'important');
        img.style.setProperty('object-position', 'center center', 'important');
    });
}

// 数据魔方滚动再量一次高度。不要调用 flexslider.resize，它绑在 window.resize 上，会把本函数再次叫进来
function LayoutDataMagicReflowSliders ($root) {
    if (LayoutDataMagicReflowSliders.running) {
        return;
    }
    LayoutDataMagicReflowSliders.running = true;
    try {
        var $scope = ($root && $root.find) ? $root : $(document);
        $scope.find('.item-data-magic .am-slider').each(function () {
            var slide = this.querySelector('.am-slides > li');
            var viewport = this.querySelector('.am-viewport');
            if (slide && viewport && slide.offsetHeight > 0) {
                viewport.style.setProperty('height', slide.offsetHeight + 'px', 'important');
            }
        });
    } finally {
        LayoutDataMagicReflowSliders.running = false;
    }
}

// 页面上的数据魔方滚动初始化
function LayoutDataMagicInitSliders ($root) {
    if ($root && $.fn.flexslider) {
        $root.find('.item-data-magic .am-slider').each(function () {
            var $slider = $(this);
            if ($slider.data('flexslider')) {
                return;
            }
            var option = LayoutDataMagicFlexOption($slider.attr('data-am-flexslider'));
            $slider.flexslider(option);
            if (option.controlNav === false) {
                var fs = $slider.data('flexslider');
                if (fs && fs.controlNav) {
                    $(fs.controlNav).hide();
                }
            }
        });
    }
    setTimeout(function () {
        var $box = ($root && $root.find) ? $root : $(document);
        LayoutDataMagicFitPhotos($box);
        LayoutDataMagicReflowSliders($box);
        LayoutDataMagicFitPhotos($box);
        LayoutDataMagicReflowSliders($box);
    }, 280);
}

$(function () {
    var fitting = false;
    var fit = function () {
        if (fitting) {
            return;
        }
        fitting = true;
        try {
            LayoutDataMagicFitPhotos($(document));
            LayoutDataMagicReflowSliders($(document));
        } finally {
            fitting = false;
        }
    };
    fit();
    setTimeout(fit, 500);
    $(window).on('resize.dmcPhoto', fit);
});

// 数据魔方内容区的背景、边距样式
function LayoutDataMagicModuleStyle (data) {
    return (StyleBaseHandle(data, 'style_module_') || '') + (LayoutBackgroundColorStyle(data, 'style_module_') || '') + (LayoutBackgroundImageStyle(data, 'style_module_') || '');
}

// 一块商品或文章在页面上要用的样式
function LayoutDataMagicBuildCellView (it) {
    it = it || {};
    var type = it.data_type || 'images';
    var mapped = LayoutDataMagicRemapStyle(it);
    var view = {
        module_style: '',
        media: { media_container_ent: '', media_container_style: '', media_ent: '' },
        list_ent: '',
        item_style: '',
        item_right_style: '',
        title_style: '',
        price_style: '',
        original_style: '',
        show_cover: 1,
        show_time: 0,
        show_access: 0,
        show_original: 0,
        config: null
    };
    if (type == 'goods') {
        if (!it.cell_style || typeof it.cell_style !== 'object' || $.isArray(it.cell_style)) {
            it.cell_style = {};
        }
        if (!it.cell_style.goods || typeof it.cell_style.goods !== 'object' || $.isArray(it.cell_style.goods)) {
            it.cell_style.goods = {};
        }
        LayoutGoodsPriceStyleApply(it.cell_style.goods);
        var gdata = LayoutDataMagicListData(it, 'goods');
        var prepared = ModuleGoodsViewPrepare(gdata);
        var built = ModuleGoodsListInnerHtml(it.goods_items || it.goods_list || [], prepared);
        view.module_style = LayoutDataMagicModuleStyle(gdata);
        view.media = prepared.media_fixed || view.media;
        view.list_ent = built.list_ent || '';
        view.item_style = prepared.item_style || '';
        view.item_right_style = built.item_right_style || '';
        view.title_style = 'text-align:' + (gdata.goods_title_align || 'left') + ';' + ModuleGoodsTextStyle(gdata, 'goods_title_font_size', 'goods_title_color') + LayoutTextBoldStyle(gdata, 'goods_title_bold');
        view.price_style = 'text-align:' + (gdata.goods_price_align || 'left') + ';' + ModuleGoodsTextStyle(gdata, 'goods_price_font_size', 'goods_price_color');
        view.original_style = ModuleGoodsTextStyle(gdata, 'goods_original_price_font_size', 'goods_original_price_color');
        view.show_original = parseInt(gdata.goods_is_show_original_price || 0, 10) === 1 ? 1 : 0;
        gdata.frontend_config = ModuleGoodsFrontendConfig(prepared, built);
        view.config = gdata;
    } else if (type == 'article') {
        var adata = LayoutDataMagicListData(it, 'article');
        var abuilt = ModuleArticleTabsContentHtml(it.article_items || it.article_list || [], adata);
        view.module_style = LayoutDataMagicModuleStyle(adata);
        view.media = abuilt.media_fixed || view.media;
        view.list_ent = abuilt.list_ent || '';
        view.item_style = abuilt.item_style || '';
        view.item_right_style = abuilt.item_right_style || '';
        view.title_style = 'text-align:' + (adata.article_title_align || 'left') + ';' + ModuleGoodsTextStyle(adata, 'article_title_font_size', 'article_title_color') + LayoutTextBoldStyle(adata, 'article_title_bold');
        view.show_cover = parseInt(adata.article_is_show_cover || 0, 10) === 1 ? 1 : 0;
        view.show_time = parseInt(adata.article_is_show_time || 0, 10) === 1 ? 1 : 0;
        view.show_access = parseInt(adata.article_is_show_access || 0, 10) === 1 ? 1 : 0;
        adata.frontend_config = {
            list_ent: abuilt.list_ent || '',
            item_style: abuilt.item_style || '',
            item_right_style: abuilt.item_right_style || '',
            nav_dot_ent: abuilt.nav_dot_ent || '',
            media_fixed: abuilt.media_fixed || view.media
        };
        view.config = adata;
    } else if (type == 'images' || type == 'video') {
        LayoutDataMagicEnsureMediaStyle(it);
        mapped = LayoutDataMagicRemapStyle(it);
        view.media = MediaFixedHandle(mapped);
    }
    return view;
}

// 商品、文章格子补上页面用的样式。拖入后没打开设置就保存时，前台也要读到这套样式
function LayoutDataMagicEnsureCellViews (data) {
    if (!data || !data.data_list || !data.data_list.length) {
        return false;
    }
    var changed = false;
    for (var i = 0; i < data.data_list.length; i++) {
        var it = data.data_list[i];
        var type = it.data_type || '';
        if ((type === 'goods' || type === 'article') && (!it.cell_view || !it.cell_view.config)) {
            it.cell_view = LayoutDataMagicBuildCellView(it);
            changed = true;
        }
    }
    return changed;
}

// 设计页打开时，把缺样式的数据魔方商品、文章格子补上并刷新预览
function LayoutDataMagicRepairSavedCellViews () {
    $('.module-content-type-data-magic-cube').each(function () {
        var $doc = $(this);
        var raw = $doc.attr('data-json') || '';
        if (!raw) {
            return;
        }
        var data = null;
        try {
            data = JSON.parse(CryptoJS.enc.Base64.parse(decodeURIComponent(raw)).toString(CryptoJS.enc.Utf8));
        } catch (e) {
            return;
        }
        if (!LayoutDataMagicEnsureCellViews(data)) {
            return;
        }
        var media_fixed = (data.frontend_config && data.frontend_config.media_fixed) || {};
        var density = parseInt(data.magic_cube_density || 4, 10) || 4;
        var gap = parseInt(data.magic_cube_gap != null && data.magic_cube_gap !== '' ? data.magic_cube_gap : 0, 10) || 0;
        var show_style = data.view_list_show_style || 'g4';
        var style = (data.frontend_config && data.frontend_config.style) || '';
        var html = '<div class="module-data-magic-cube-container" style="' + style + '">';
        html += '<div class="layout-module-images-magic-cube layout-module-data-magic-cube layout-module-images-magic-cube-grid layout-module-images-magic-cube-' + show_style + '" style="display:grid;grid-template-columns:repeat(' + density + ',minmax(0,1fr));grid-template-rows:repeat(' + density + ',minmax(0,1fr));gap:' + gap + 'px;">';
        for (var n = 0; n < data.data_list.length; n++) {
            html += LayoutDataMagicCellHtml(data.data_list[n], media_fixed);
        }
        html += '</div></div>';
        $doc.html(html);
        LayoutDataMagicInitSliders($doc);
        LayoutWriteDataJson($doc, data);
        if (window.LayoutAnimBind) {
            window.LayoutAnimBind($doc[0], true);
        }
    });
}

// 关掉数据魔方里的富文本编辑器
function LayoutDataMagicRichTextDestroy () {
    try {
        if ($layout_data_magic_rich_editor) {
            $layout_data_magic_rich_editor.destroy();
        }
    } catch (e) {}
    $layout_data_magic_rich_editor = null;
    try {
        if (typeof UE !== 'undefined' && UE.delEditor) {
            UE.delEditor('layout-dmc-rich-text');
        }
    } catch (e) {}
    $('#offcanvas-module-config-data-magic-cube .layout-data-magic-panel[data-panel="rich-text"] .edui-editor').remove();
}

// 打开数据魔方里的富文本编辑器
function LayoutDataMagicRichTextInit (html) {
    if ($layout_data_magic_rich_editor) {
        return;
    }
    if (typeof UE === 'undefined' || typeof UE.getEditor !== 'function') {
        return;
    }
    var $area = $('#layout-dmc-rich-text');
    if ($area.length <= 0) {
        return;
    }
    $layout_data_magic_rich_editor = UE.getEditor('layout-dmc-rich-text', {
        initialFrameHeight: 280,
        autoHeightEnabled: false,
        maximumWords: 100000
    });
    $layout_data_magic_rich_editor.ready(function () {
        $layout_data_magic_rich_editor.setContent(html || '');
    });
}

// 数据魔方右侧当前这一块的编辑区
function LayoutDataMagicRenderEditor () {
    LayoutDataMagicRichTextDestroy();
    var list = LayoutMagicCubeReadListFromForm();
    var idx = $layout_magic_cube_state.selected;
    var $editor = LayoutMagicCubeBox().find('.config-images-magic-cube-editor');
    var $box = LayoutMagicCubeBox();
    if (list.length <= 0 || idx < 0 || idx >= list.length) {
        $editor.html('<p class="am-text-grey am-text-center">' + ($box.attr('data-block-empty') || '请先选择布局块') + '</p>');
        LayoutDataMagicStyleToggle('');
        return;
    }
    var item = list[idx];
    var style = $box.find('input[name="' + LayoutMagicCubeStyleInputName() + '"]:checked').val() || '';
    var del_btn = style == 'free'
        ? '<a href="javascript:;" class="am-text-danger layout-magic-cube-delete-block am-fr">' + ($box.attr('data-delete-block') || '删除此块') + '</a>'
        : '';
    var dtype = item.data_type || 'images';
    var types = ['images', 'video', 'goods', 'article', 'rich-text', 'custom'];
    var radios = '';
    for (var ti = 0; ti < types.length; ti++) {
        var tp = types[ti];
        radios += '<label class="am-radio-inline"><input type="radio" name="dmc_data_type" value="' + tp + '" data-am-ucheck' + (dtype == tp ? ' checked' : '') + ' /> ' + LayoutDataMagicTypeLabel(tp) + '</label>';
    }
    var val = (item.value || null) == null ? '' : encodeURIComponent(JSON.stringify(item.value));
    var html = '<div class="am-panel am-panel-default am-radius am-padding-sm layout-magic-cube-editor-panel" data-index="' + idx + '">';
    html += '<div class="am-cf am-margin-bottom-xs"><span class="am-color-grey">#' + (idx + 1) + '</span> ' + del_btn + '</div>';
    html += '<div class="layout-data-magic-types">' + radios + '</div>';
    html += '<div class="layout-data-magic-panel" data-panel="images"' + (dtype == 'images' ? '' : ' style="display:none"') + '>';
    html += '<div class="am-form-group am-form-file am-form-group-refreshing"><div class="am-form-file-upload-container">';
    html += '<ul class="plug-file-upload-view am-cf module-slider-type-images-view module-slider-type-images-view-magic-' + idx + '" data-form-name="content_images_' + idx + '" data-max-number="1" data-delete="1" data-dialog-type="images" data-is-eye="1">';
    html += '<li class="plug-file-upload-submit" data-view-tag="ul.module-slider-type-images-view-magic-' + idx + '">';
    html += ((item.images || '') === ''
        ? '<input type="text" name="content_images_' + idx + '" value="" /><i class="iconfont icon-add"></i>'
        : '<input type="text" name="content_images_' + idx + '" value="' + item.images + '" /><img src="' + item.images + '" /><i class="iconfont icon-close"></i><i class="iconfont icon-eye"></i>');
    html += '</li></ul></div></div>';
    html += '<div class="form-view-choice-container" data-key="' + idx + '">';
    html += '<input type="hidden" name="content_to_type_' + idx + '" value="' + (item.type || '') + '" />';
    html += '<input type="hidden" name="content_to_name_' + idx + '" value="' + (item.name || '') + '" />';
    html += '<input type="hidden" name="content_to_value_' + idx + '" value="' + val + '" />';
    html += '<div class="form-view-choice-container-content">' + ModuleConfigImagesToContentHtml(item.name) + '</div></div></div>';
    html += '<div class="layout-data-magic-panel" data-panel="video"' + (dtype == 'video' ? '' : ' style="display:none"') + '>';
    html += '<div class="am-form-group am-form-file am-form-group-refreshing"><label class="am-block layout-dmc-media-label">' + ($box.attr('data-video-label') || '视频') + '</label><div class="am-form-file-upload-container">';
    html += '<ul class="plug-file-upload-view am-cf plug-file-upload-view-video module-dmc-video-view" data-form-name="dmc_video" data-max-number="1" data-dialog-type="video" data-delete="1" data-is-eye="1">';
    html += '<li class="plug-file-upload-submit" data-view-tag="ul.module-dmc-video-view">';
    html += ((item.video || '') === ''
        ? '<input type="text" name="dmc_video" value="" /><i class="iconfont icon-add"></i>'
        : '<input type="text" name="dmc_video" value="' + item.video + '" /><video src="' + item.video + '" controls></video><i class="iconfont icon-close"></i><i class="iconfont icon-eye"></i>');
    html += '</li></ul></div></div>';
    html += '<div class="am-form-group am-form-file am-form-group-refreshing"><label class="am-block layout-dmc-media-label">' + ($box.attr('data-cover-label') || '封面') + '</label><div class="am-form-file-upload-container">';
    html += '<ul class="plug-file-upload-view am-cf module-dmc-video-cover" data-form-name="dmc_poster" data-max-number="1" data-dialog-type="images" data-delete="1" data-is-eye="1">';
    html += '<li class="plug-file-upload-submit" data-view-tag="ul.module-dmc-video-cover">';
    html += ((item.images || '') === ''
        ? '<input type="text" name="dmc_poster" value="" /><i class="iconfont icon-add"></i>'
        : '<input type="text" name="dmc_poster" value="' + item.images + '" /><img src="' + item.images + '" /><i class="iconfont icon-close"></i><i class="iconfont icon-eye"></i>');
    html += '</li></ul></div></div></div>';
    html += '<div class="layout-data-magic-panel" data-panel="goods"' + (dtype == 'goods' ? '' : ' style="display:none"') + '>';
    html += LayoutDataMagicShowStyleHtml($box, 'dmc_goods_show_style', item.goods_show_style || 'routine', item.goods_rolling_value || '');
    html += LayoutDataMagicRowNumberHtml($box, 'dmc_goods_', (item.cell_style && item.cell_style.goods) || {});
    html += '<input type="hidden" class="data-magic-goods-ids" value="' + (item.goods_ids || '') + '" />';
    html += '<button type="button" class="am-btn am-btn-default am-radius am-btn-xs data-magic-choice-goods">' + ($box.attr('data-choice-goods') || '请选择商品') + '</button>';
    html += '<ul class="config-goods-list am-cf am-margin-top-sm">' + ModuleConfigGoodsItemContentHtml(item.goods_items || []) + '</ul></div>';
    html += '<div class="layout-data-magic-panel" data-panel="article"' + (dtype == 'article' ? '' : ' style="display:none"') + '>';
    html += LayoutDataMagicShowStyleHtml($box, 'dmc_article_show_style', item.article_show_style || 'routine', item.article_rolling_value || '');
    html += LayoutDataMagicRowNumberHtml($box, 'dmc_article_', (item.cell_style && item.cell_style.article) || {});
    html += '<input type="hidden" class="data-magic-article-ids" value="' + (item.article_ids || '') + '" />';
    html += '<button type="button" class="am-btn am-btn-default am-radius am-btn-xs data-magic-choice-article">' + ($box.attr('data-choice-article') || '请选择文章') + '</button>';
    html += '<ul class="config-article-list am-margin-top-sm">' + ModuleConfigArticleItemContentHtml(item.article_items || []) + '</ul></div>';
    var content_i18n = LayoutI18nStableId(item.content_i18n);
    html += '<input type="hidden" name="dmc_content_i18n" value="' + content_i18n + '" />';
    html += '<div class="layout-data-magic-panel" data-panel="rich-text"' + (dtype == 'rich-text' ? '' : ' style="display:none"') + '>';
    html += '<div class="am-form-group"><textarea id="layout-dmc-rich-text" name="dmc_content" rows="12" data-is-clearout="0" data-i18n="1" data-i18n-field="design_layout_html_' + content_i18n + '" data-i18n-type="editor">' + (dtype == 'rich-text' ? LayoutDataMagicEscape(item.content || '') : '') + '</textarea></div></div>';
    html += '<div class="layout-data-magic-panel" data-panel="custom"' + (dtype == 'custom' ? '' : ' style="display:none"') + '>';
    html += '<div class="am-form-group"><textarea name="dmc_content" rows="15" class="am-radius" data-i18n="1" data-i18n-field="design_layout_html_' + content_i18n + '">' + (dtype == 'custom' ? LayoutDataMagicEscape(item.content || '') : '') + '</textarea></div></div>';
    html += '</div>';
    $editor.html(html);
    var $checks = $editor.find('.layout-data-magic-types input[type="radio"], .layout-data-magic-show-style input[type="radio"]');
    if ($.fn.uCheck) {
        $checks.uCheck();
    }
    if (dtype == 'rich-text') {
        LayoutDataMagicRichTextInit(item.content || '');
    }
    LayoutDataMagicStyleFill(item);
}

/**
 * 切换魔方预设布局并重建块列表
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    free 模式从其它预设切入时清空，便于用户拖选
 * @param   {[string]}        style       [预设 key]
 * @param   {[boolean]}       keep_images [是否尽量保留原图]
 * @param   {[string]}        prev_style  [切换前预设]
 */
function LayoutMagicCubeApplyStyle (style, keep_images, prev_style) {
    LayoutMagicCubeSyncEditorToForm();
    style = LayoutMagicCubeLegacyStyleMap(style || 'g1');
    prev_style = LayoutMagicCubeLegacyStyleMap(prev_style || '');
    var old = keep_images ? LayoutMagicCubeReadListFromForm() : [];
    var list = [];
    if (style == 'free') {
        // 从其他模式切到自由组合：清空，让用户自行拖选；已在自由组合内则保留
        list = (prev_style == 'free') ? old : [];
    } else {
        var geos = LayoutMagicCubePresets()[style] || LayoutMagicCubePresets().g1;
        list = geos.map(function (geo, i) {
            var n = LayoutMagicCubeNormalizeItem(old[i] || {});
            n.start = { x: geo.start.x, y: geo.start.y };
            n.end = { x: geo.end.x, y: geo.end.y };
            return n;
        });
        LayoutMagicCubeBox().find('input[name="magic_cube_density"]').val(4);
        LayoutMagicCubeBox().find('input[name="' + LayoutMagicCubeDensityUiName() + '"]').prop('checked', false);
        LayoutMagicCubeBox().find('input[name="' + LayoutMagicCubeDensityUiName() + '"][value="4"]').prop('checked', true);
        if ($.fn.uCheck) {
            LayoutMagicCubeBox().find('input[name="' + LayoutMagicCubeDensityUiName() + '"]').uCheck('uncheck');
            LayoutMagicCubeBox().find('input[name="' + LayoutMagicCubeDensityUiName() + '"][value="4"]').uCheck('check');
        }
    }
    if (LayoutDataMagicIs()) {
        for (var di = 0; di < list.length; di++) {
            if (!list[di].data_type) { list[di].data_type = 'images'; }
            LayoutDataMagicEnsureMediaStyle(list[di]);
        }
    }
    LayoutMagicCubeWriteListToForm(list);
    // 自由组合不默认选中，需用户自行点选/拖选
    if (style == 'free') {
        $layout_magic_cube_state.selected = -1;
    } else {
        $layout_magic_cube_state.selected = list.length > 0 ? 0 : -1;
    }
    LayoutMagicCubeBox().data('magic-cube-last-style', style);
    LayoutMagicCubeRenderPreview();
    LayoutMagicCubeRenderEditor();
}

/**
 * 模块-图片魔方信息生成（打开编辑时）
 */
function ModuleConfigImagesMagicCubeItemContentHtml (data) {
    data = LayoutMagicCubeMigrateData(data || {});
    if (LayoutMagicCubeBox().find('input[name="magic_cube_data_json"]').length == 0) {
        LayoutMagicCubeBox().find('.config-images-magic-cube-container').html('<input type="hidden" name="magic_cube_data_json" value="" />');
    }
    LayoutMagicCubeWriteListToForm(data.data_list || []);
    LayoutMagicCubeBox().find('input[name="magic_cube_density"]').val(data.magic_cube_density || 4);
    if ($.fn.uCheck) {
        LayoutMagicCubeBox().find('input[name="' + LayoutMagicCubeDensityUiName() + '"]').uCheck('uncheck');
        LayoutMagicCubeBox().find('input[name="' + LayoutMagicCubeDensityUiName() + '"][value="' + (data.magic_cube_density || 4) + '"]').uCheck('check');
    }
    var style = data.view_list_show_style || '';
    if (style == 'free') {
        $layout_magic_cube_state.selected = -1;
    } else {
        $layout_magic_cube_state.selected = (data.data_list || []).length > 0 ? 0 : -1;
    }
    LayoutMagicCubeBox().data('magic-cube-last-style', style || '');
    LayoutMagicCubeRenderPreview();
    LayoutMagicCubeRenderEditor();
    LayoutMagicCubeBox().find('.tips-msg').addClass('am-hide');
    return '';
}

/**
 * 模块-标题关键字
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-06-12
 * @desc    description
 * @param   {[object]}        data [关键字数据项配置]
 */
function ModuleConfigTitleKeywordsContentHtml (data) {
    var index = parseInt(Math.random() * 1000001);
    var html = '<li>';
    html += '<input type="hidden" name="content_item_keywords_' + index + '" value="' + (((data || null) == null) ? '' : encodeURIComponent(JSON.stringify(data))) + '" />';
    html += '<span class="am-text-truncate am-block">' + (data.content_keywords || '') + '</span>';
    html += '<a href="javascript:;" class="config-title-keywords-edit"><i class="iconfont icon-edit"></i></a>';
    html += '<a href="javascript:;" class="config-title-keywords-remove"><i class="iconfont icon-close-line"></i></a>';
    html += '</li>';
    return html;
}

/**
 * 模块-标题关键字打开弹窗
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-06-12
 * @desc    description
 * @param   {[int]}        type [操作类型（0添加、 1编辑）]
 * @param   {[object]}     data [关键字数据项配置]
 */
function ModuleConfigTitleKeywordsOpen (type, data) {
    // 数据处理
    if ((data || null) != null) {
        data = JSON.parse(decodeURIComponent(data)) || null;
    }
    if ((data || null) == null) {
        data = {
            "content_keywords": "",
            "keywords_i18n": "",
            "style_keywords_color": "",
            "content_to_name": "",
            "content_to_type": "",
            "content_to_value": ""
        };
    }
    data.keywords_i18n = LayoutI18nStableId(data.keywords_i18n);

    // 表单数据赋值
    FormDataFill(data, '#modal-module-title-keywords');
    $modal_title_keywords.find('input[name="content_keywords"]').attr('data-i18n-field', 'design_layout_text_' + data.keywords_i18n).removeAttr('data-i18n-content');

    // 链接地址
    $modal_title_keywords.find('.form-view-choice-container-content').html(ModuleConfigImagesToContentHtml(data.content_to_name));

    // 关键字颜色
    var color = data.style_keywords_color || '';
    $modal_title_keywords.find('.module-style-color_keywords').css({ "background-color": color, "border-color": color, "color": color });

    // 开启标题关键字配置弹窗（从左侧打开时盖住左侧）
    LayoutOffcanvasChildOpen($modal_title_keywords);
    $modal_title_keywords.modal({
        width: 360,
        closeViaDimmer: false
    });
    $modal_title_keywords.attr('data-opt-type', type || 0);
}

/**
 * 模块商品搜索-页面展示名称
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-05-20
 * @desc    description
 * @param   {[string]}          data -> type  [类型]
 * @param   {[string|object]}   data -> value [选择的数据值]
 */
function ModuleConfigGoodsSearchPageShowName (data) {
    var name = '';
    if ((data || null) != null && (data.type || null) != null && (data.value || null) != null) {
        var value = data['value'];
        switch (data.type) {
            // 商品分类
            case 'category':
                name = ($layout.data('goods-category-name') || '商品分类') + '-' + value[value.length - 1]['name'];
                break;

            // 品牌
            case 'brand':
                name = ($layout.data('brand-name') || '品牌') + '-' + value['name'];
                break;

            // 关键字
            case 'keywords':
                name = ($layout.data('keywords-name') || '关键字') + '-' + value;
                break;
        }
    }
    return (name || null) == null ? '' : '（' + name + '）';
}

/**
 * 左侧商品配置商品id
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-06-06
 * @desc    description
 */
function OffcanvasModuleConfigGoodsIds () {
    return $('#offcanvas-module-config-goods input[name="goods_ids"]').val() || '';
}

/**
 * 滚动数据参数处理
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-06-12
 * @desc    description
 * @param   {[object]}        data [配置数据]
 */
function LayoutCarouselCssVars (value) {
    value = value || {};
    var css = '';
    var color = LayoutCssColor(value.nav_color);
    var active = LayoutCssColor(value.nav_active_color);
    var text = LayoutCssColor(value.nav_text_color);
    var text_active = LayoutCssColor(value.nav_text_active_color);
    if (color) {
        css += '--roll-nav-color:' + color + ';';
    }
    if (active) {
        css += '--roll-nav-active:' + active + ';';
    }
    if (text) {
        css += '--roll-nav-text:' + text + ';';
    }
    if (text_active) {
        css += '--roll-nav-text-active:' + text_active + ';';
    }
    var border_color = LayoutCssColor(value.nav_border_color);
    if (border_color) {
        css += '--roll-nav-border-color:' + border_color + ';';
    }
    var map = {
        nav_size: ['--roll-nav-size', 2, 40],
        nav_width: ['--roll-nav-w', 1, 600],
        nav_height: ['--roll-nav-h', 1, 200],
        nav_gap: ['--roll-nav-gap', 0, 24],
        nav_radius: ['--roll-nav-radius', 0, 100],
        nav_pad: ['--roll-nav-pad', 0, 40],
        nav_border_width: ['--roll-nav-border', 0, 10],
        nav_inset: ['--roll-nav-inset', 0, 80],
        nav_font_size: ['--roll-nav-font', 10, 40],
        nav_font_active_size: ['--roll-nav-font-active', 10, 40]
    };
    for (var key in map) {
        if (!Object.prototype.hasOwnProperty.call(map, key)) {
            continue;
        }
        var n = parseInt(value[key], 10);
        if (key === 'nav_inset' && isNaN(n)) {
            n = 10;
        }
        if (isNaN(n)) {
            continue;
        }
        if ((key === 'nav_width' || key === 'nav_height') && n < 1) {
            continue;
        }
        n = Math.max(map[key][1], Math.min(map[key][2], n));
        css += map[key][0] + ':' + n + 'px;';
    }
    var speed = parseInt(value.play_speed, 10);
    if (!isNaN(speed) && speed >= 200 && speed <= 6000) {
        css += '--roll-speed:' + speed + ';';
    }
    var wait = parseInt(value.auto_play_interval, 10);
    if (!isNaN(wait) && wait >= 1 && wait <= 30) {
        css += '--roll-wait:' + (wait * 1000) + ';';
    }
    if (value.is_auto_play === true || value.is_auto_play === 1 || value.is_auto_play === '1') {
        css += '--roll-auto:1;';
    } else if (value.is_auto_play === false || value.is_auto_play === 0 || value.is_auto_play === '0') {
        css += '--roll-auto:0;';
    }
    return css;
}

function LayoutNavPosition (value, nav) {
    var pos = value && value.nav_position;
    if (['tl', 'tc', 'tr', 'ml', 'mr', 'bl', 'bc', 'br'].indexOf(pos) === -1) {
        pos = nav === 'number' ? 'br' : 'bc';
    }
    return pos;
}

function LayoutRollingNavPack (value) {
    value = value || {};
    var nav = value.nav_style;
    if (['dot', 'number', 'line', 'progress', 'none'].indexOf(nav) === -1) {
        nav = value.is_nav_dot ? 'dot' : 'none';
    }
    if (!value.is_nav_dot) {
        nav = 'none';
    } else if (nav === 'none') {
        nav = 'dot';
    }
    var motion = value.motion === 'center' ? 'center' : 'slide';
    var cls = nav === 'none' ? 'slides-rolling-not-dot' : ('layout-nav-' + nav);
    if (motion === 'center') {
        cls += ' layout-motion-center';
    }
    if (nav !== 'none') {
        cls += ' layout-nav-pos-' + LayoutNavPosition(value, nav);
    }
    return { cls: cls, css: LayoutCarouselCssVars(value), control: nav !== 'none', motion: motion };
}

function LayoutBannerNavPack (data) {
    data = data || {};
    var nav = data.carousel_nav_style || 'dot';
    if (['none', 'dot', 'number', 'line', 'progress'].indexOf(nav) === -1) {
        nav = 'dot';
    }
    var stage = ['fade', 'flip', 'zoom', 'rise', 'cover', 'cube', 'card'];
    var motion = data.carousel_motion || 'slide';
    if (['slide'].concat(stage).indexOf(motion) === -1) {
        motion = 'slide';
    }
    var cls = nav === 'none' ? 'slides-rolling-not-dot' : ('layout-nav-' + nav);
    if (stage.indexOf(motion) >= 0) {
        cls += ' layout-motion-' + motion;
        if (motion === 'flip' && data.carousel_flip_dir === 'y') {
            cls += ' layout-flip-y';
        }
        if (['cover', 'cube', 'card'].indexOf(motion) >= 0) {
            var dir = data.carousel_motion_dir || 'rtl';
            if (['ltr', 'rtl', 'ttb', 'btt'].indexOf(dir) === -1) {
                dir = 'rtl';
            }
            cls += ' layout-dir-' + dir;
        }
    }
    var nav_value = {
        nav_style: nav,
        nav_color: data.carousel_nav_color,
        nav_active_color: data.carousel_nav_active_color,
        nav_size: data.carousel_nav_size,
        nav_width: data.carousel_nav_width,
        nav_height: data.carousel_nav_height,
        nav_gap: data.carousel_nav_gap,
        nav_radius: data.carousel_nav_radius,
        nav_pad: data.carousel_nav_pad,
        nav_border_width: data.carousel_nav_border_width,
        nav_border_color: data.carousel_nav_border_color,
        nav_position: data.carousel_nav_position,
        nav_inset: data.carousel_nav_inset,
        nav_text_color: data.carousel_nav_text_color,
        nav_text_active_color: data.carousel_nav_text_active_color,
        nav_font_size: data.carousel_nav_font_size,
        nav_font_active_size: data.carousel_nav_font_active_size,
        is_auto_play: (data.carousel_autoplay === 0 || data.carousel_autoplay === '0') ? 0 : 1,
        auto_play_interval: (function () {
            var n = parseInt(data.carousel_interval, 10);
            if (isNaN(n) || n < 1 || n > 30) {
                n = 3;
            }
            return n;
        })(),
        play_speed: data.carousel_speed || 600
    };
    if (nav !== 'none') {
        cls += ' layout-nav-pos-' + LayoutNavPosition(nav_value, nav);
    }
    var opt = { directionNav: false };
    var slide_direction = 'horizontal';
    var slide_reverse = false;
    if (stage.indexOf(motion) >= 0) {
        opt.animation = 'fade';
    } else {
        var slide_dir = data.carousel_motion_dir || 'rtl';
        if (['ltr', 'rtl', 'ttb', 'btt'].indexOf(slide_dir) === -1) {
            slide_dir = 'rtl';
        }
        if (slide_dir === 'ttb' || slide_dir === 'btt') {
            slide_direction = 'vertical';
            opt.direction = 'vertical';
        }
        if (slide_dir === 'ltr' || slide_dir === 'ttb') {
            slide_reverse = true;
            opt.reverse = true;
        }
    }
    opt.slideshow = nav_value.is_auto_play === 1;
    opt.slideshowSpeed = (parseInt(nav_value.auto_play_interval, 10) || 3) * 1000;
    opt.animationSpeed = parseInt(nav_value.play_speed, 10) || 600;
    return {
        cls: cls,
        css: LayoutCarouselCssVars(nav_value),
        opt: JSON.stringify(opt),
        animation: opt.animation || 'slide',
        slideDirection: slide_direction,
        slideReverse: slide_reverse,
        control: nav !== 'none',
        slideshow: opt.slideshow,
        slideshowSpeed: opt.slideshowSpeed,
        animationSpeed: opt.animationSpeed
    };
}

function LayoutNavPreset (style) {
    if (style === 'number') {
        return {
            nav_radius: 20,
            nav_pad: 6,
            nav_color: '#666666',
            nav_text_color: '#dddddd',
            nav_text_active_color: '#ffffff',
            nav_font_size: 12,
            nav_font_active_size: 14,
            nav_border_width: 1,
            nav_border_color: '#ffffff',
            nav_position: 'br'
        };
    }
    if (style === 'line') {
        return { nav_width: 14, nav_height: 3, nav_gap: 4, nav_radius: 2, nav_color: '#c8c8c8', nav_active_color: '#e22c08', nav_position: 'bc' };
    }
    if (style === 'progress') {
        return { nav_width: 120, nav_height: 3, nav_radius: 2, nav_color: '#d9d9d9', nav_active_color: '#e22c08', nav_position: 'bc' };
    }
    if (style === 'dot') {
        return { nav_size: 8, nav_gap: 4, nav_radius: 8, nav_color: '#c8c8c8', nav_active_color: '#e22c08', nav_position: 'bc' };
    }
    return null;
}

function LayoutNavPresetApply ($box, style, prefix, force) {
    var preset = LayoutNavPreset(style);
    if (!preset || !$box || $box.length <= 0) {
        return;
    }
    $.each(preset, function (key, val) {
        var $input = $box.find('[name="' + prefix + key + '"]');
        if ($input.length <= 0) {
            return;
        }
        if ($input.attr('type') === 'radio') {
            if (!force && $input.filter(':checked').length > 0) {
                return;
            }
            $input.prop('checked', false);
            $input.filter('[value="' + val + '"]').prop('checked', true);
            return;
        }
        if (!force && ($input.val() || '') !== '') {
            return;
        }
        $input.val(val);
        var $wrap = $input.closest('.layout-slider-style');
        if ($wrap.length > 0) {
            LayoutSliderStyleSync($wrap);
        }
    });
    if (typeof ModuleColorpickerHandle === 'function') {
        ModuleColorpickerHandle($box);
    }
}

function LayoutNavFieldsToggle ($box, style, attr, on) {
    $box.find('[' + attr + ']').each(function () {
        var allow = String($(this).attr(attr) || '').split(',');
        var show = on && allow.indexOf(style) >= 0;
        $(this).toggleClass('am-hide', !show);
    });
}

function LayoutRollingNavDetail () {
    var on = $modal_rolling_config.find('input[name="is_nav_dot"]').is(':checked');
    $modal_rolling_config.find('.layout-rolling-nav-detail').toggleClass('am-hide', !on);
    var style = $modal_rolling_config.find('input[name="nav_style"]:checked').val() || 'dot';
    LayoutNavFieldsToggle($modal_rolling_config, style, 'data-nav-for', on);
}

function LayoutBannerStyleToggle ($form) {
    if (!$form || $form.length <= 0) {
        return;
    }
    var show = $form.find('input[name="view_list_show_style"]:checked').val() || 'routine';
    $form.find('.layout-banner-style').toggleClass('am-hide', show !== 'routine');
    var nav = $form.find('input[name="carousel_nav_style"]:checked').val() || 'dot';
    $form.find('.layout-banner-nav-detail').toggleClass('am-hide', nav === 'none');
    LayoutNavFieldsToggle($form, nav, 'data-banner-nav-for', nav !== 'none');
    var motion = $form.find('input[name="carousel_motion"]:checked').val() || 'slide';
    $form.find('[data-banner-motion-for]').each(function () {
        var allow = String($(this).attr('data-banner-motion-for') || '').split(',');
        $(this).toggleClass('am-hide', allow.indexOf(motion) < 0);
    });
    // 轮播一张铺满，每一项悬停会被滑块裁掉，这项配置只留给滚动和列表
    $form.find('.layout-anim-part[data-anim-part="item"]').toggleClass('am-hide', show === 'routine');
}

function ViewRollingShowStyleValueHandle (data) {
    // 数据处理
    var value = ((data || null) == null) ? {} : (JSON.parse(decodeURIComponent(data)) || {});

    // 宽度
    value['item_width'] = parseInt(value['item_width'] || 200);

    // 数据项间距：未设置默认 20，用户设为 0 保留
    value['item_margin'] = LayoutShowStyleMarginValue(value['item_margin'], 20);

    // 是否自动播放
    value['is_auto_play'] = ((value.is_auto_play || 0) == 0) ? false : true;

    // 自动播放间隔（秒），默认 3，最大 30
    var auto_play_interval = parseInt(value.auto_play_interval || 3, 10);
    if (isNaN(auto_play_interval) || auto_play_interval < 1) {
        auto_play_interval = 3;
    }
    if (auto_play_interval > 30) {
        auto_play_interval = 30;
    }
    value['auto_play_interval'] = auto_play_interval;

    // 是否展示指示器
    value['is_nav_dot'] = ((value.is_nav_dot || 0) == 0) ? false : true;
    if (['dot', 'number', 'line', 'progress', 'none'].indexOf(value.nav_style) === -1) {
        value.nav_style = value.is_nav_dot ? 'dot' : 'none';
    }
    if (!value.is_nav_dot) {
        value.nav_style = 'none';
    } else if (value.nav_style === 'none') {
        value.nav_style = 'dot';
    }
    if (value.motion !== 'center') {
        value.motion = 'slide';
    }
    if (['tl', 'tc', 'tr', 'ml', 'mr', 'bl', 'bc', 'br'].indexOf(value.nav_position) === -1) {
        value.nav_position = value.nav_style === 'number' ? 'br' : 'bc';
    }
    var nav_inset = parseInt(value.nav_inset, 10);
    if (isNaN(nav_inset)) {
        nav_inset = 10;
    }
    value.nav_inset = Math.max(0, Math.min(80, nav_inset));
    var play_speed = parseInt(value.play_speed || 600, 10);
    if (isNaN(play_speed) || play_speed < 200) {
        play_speed = 600;
    }
    if (play_speed > 6000) {
        play_speed = 6000;
    }
    value.play_speed = play_speed;

    return value;
}

/**
 * 列表数据参数处理
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-06-12
 * @desc    description
 * @param   {[object]}        data [配置数据]
 */
function ViewListShowStyleValueHandle (data) {
    // 数据处理
    var value = ((data || null) == null) ? {} : (JSON.parse(decodeURIComponent(data)) || {});

    // 小屏
    value['view_list_number_sm'] = parseInt(value['view_list_number_sm'] || 2);

    // 中屏
    value['view_list_number_md'] = parseInt(value['view_list_number_md'] || 5);

    // 大屏
    value['view_list_number_lg'] = parseInt(value['view_list_number_lg'] || 5);

    // 数据项间距：未设置默认 20，用户设为 0 保留
    value['style_margin'] = LayoutShowStyleMarginValue(value['style_margin'], 20);

    return value;
}

/**
 * 左侧配置 - 页面选择
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-06-10
 * @desc    description
 * @param   {[object]}        obj   [当前对象]
 * @param   {[object]}        event [事件]
 */
function OffcanvasConfigPagesChoice (obj, event) {
    // 当前选择页面的链接位置对象
    $page_parent_obj = obj.parent();

    // 获取已选择的数据
    var $parent = $page_parent_obj.parents('.form-view-choice-container');
    var key = $parent.data('key');
    var index = (key == undefined) ? '' : '_' + key;
    var to_type = $parent.find('input[name="content_to_type' + index + '"]').val() || null;
    var to_name = $parent.find('input[name="content_to_name' + index + '"]').val() || null;
    var to_value = $parent.find('input[name="content_to_value' + index + '"]').val() || null;

    // 所有处理
    $modal_pages_select.find('.am-tabs-bd ul li').each(function (k, v) {
        $(this).removeClass('active');
        $(this).find('a span').text($(this).find('a').data('name'));
    });
    $modal_pages_select.find('.am-tabs-bd ul li').removeClass('active');
    $modal_pages_select.find('.am-tabs-bd ul li a').attr('data-json', '');

    // 自定义链接地址
    if (to_type == 'pages-custom-url') {
        var form_doc = '.pages-custom-url-container';
        if ((to_value || null) == null) {
            to_value = GetFormVal(form_doc, true);
        } else {
            to_value = JSON.parse(decodeURIComponent(to_value));
        }
        FormDataFill(to_value, form_doc);
        var index = 2;

        // 常规页面选择
    } else {
        // 当前选中的数据
        var $active_obj = $modal_pages_select.find('.am-tabs-bd ul li.page-' + to_type);
        $active_obj.addClass('active');
        $active_obj.find('a span').text(to_name);
        $active_obj.find('a').attr('data-json', to_value);

        // 当前选中的索引值
        var index = $active_obj.parents('.am-tab-panel').index();
        if (index == -1) {
            index = 0;
        }
    }

    // tab切换
    $modal_pages_select.find('.am-tabs-nav li').removeClass('am-active');
    $modal_pages_select.find('.am-tabs-nav li').eq(index).addClass('am-active');
    $modal_pages_select.find('.am-tabs-bd .am-tab-panel').removeClass('am-active');
    $modal_pages_select.find('.am-tabs-bd .am-tab-panel').eq(index).addClass('am-active');

    // 开启页面选择弹窗（最小弹窗）；若从左侧模块弹窗打开则盖住并禁用左侧
    LayoutPagesSelectFilterReset();
    LayoutPagesSelectOverOffcanvasOpen();
    $modal_pages_select.modal({ closeViaDimmer: false });
}

/**
 * 左侧配置 - 页面移除
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-06-10
 * @desc    description
 * @param   {[object]}        obj   [当前对象]
 * @param   {[object]}        event [事件]
 */
function OffcanvasConfigPagesRemove (obj, event) {
    var $parent = obj.parents('.form-view-choice-container');
    var $content = $parent.find('.form-view-choice-container-content');
    var key = $parent.data('key');
    var index = (key == undefined) ? '' : '_' + key;
    $content.html(ModuleConfigImagesToContentHtml());
    $parent.find('input[name="content_to_type' + index + '"]').val('');
    $parent.find('input[name="content_to_name' + index + '"]').val('');
    $parent.find('input[name="content_to_value' + index + '"]').val('');
    event.stopPropagation();
}

/**
 * 模块背景色组件处理
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-06-09
 * @desc    description
 * @param   {[object]}        e  [模块对象]
 */
function ModuleColorpickerHandle (e) {
    e.find('.colorpicker-submit').each(function () {
        var $el = $(this);
        // 优先读当前表单绑定隐藏域（避免同名 input 串色）
        // 有绑定隐藏域时：空值就是未设置，显示透明棋盘，绝不回退 data-color
        var color = '';
        if (typeof ColorPickerBoundInput === 'function') {
            var $bound = ColorPickerBoundInput($el);
            if ($bound.length > 0) {
                color = $bound.val() || '';
            } else {
                color = $el.attr('data-color') || '';
            }
        } else if ($el.data('color-tag')) {
            color = $($el.data('color-tag')).val() || '';
        } else {
            color = $el.prev('input').val() || '';
        }
        var apply_bg = function ($target, val) {
            // 空值清掉 inline，露出 CSS 棋盘透明底
            if (val === '' || val == null) {
                $target.css('background', '');
            } else {
                $target.css('background', val);
            }
        };
        var style = $el.data('color-style') || null;
        if (style != null) {
            var arr = String(style).split('|');
            for (var i = 0; i < arr.length; i++) {
                var prop = $.trim(arr[i]);
                if (!prop) {
                    continue;
                }
                // 预览块 CSS 自带棋盘 background 渐变；只设 background-color 会透出白块
                // 手动选色走 background 整项覆盖，回填时需同样处理
                if (prop === 'background-color' || prop === 'background') {
                    apply_bg($el, color);
                    apply_bg($el.find('.fcolorpicker-curbox'), color);
                } else if (color === '' || color == null) {
                    $el.css(prop, '');
                    $el.find('.fcolorpicker-curbox').css(prop, '');
                } else {
                    $el.css(prop, color);
                    $el.find('.fcolorpicker-curbox').css(prop, color);
                }
            }
        } else {
            apply_bg($el, color);
            apply_bg($el.find('.fcolorpicker-curbox'), color);
        }
        $el.attr('data-color', color);
    });
}

/**
 * 布局页面配置获取
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-06-16
 * @desc    description
 */
function LayoutViewConfig () {
    // 循环读取布局
    var data = [];
    $('.layout-container .layout-view').each(function (k, v) {
        // 布局数据
        var json = $(this).find('.layout-content-children').attr('data-json') || null;
        var layout_temp = {
            value: $(this).data('value').toString(),
            status: ($(this).find('.layout-content-submit input[type="checkbox"]:checked').val() == 'on') ? 1 : 0,
            config: (json == null) ? {} : JSON.parse(CryptoJS.enc.Base64.parse(decodeURIComponent(json)).toString(CryptoJS.enc.Utf8)),
            children: []
        };

        // 模块容器
        $(this).find('.layout-content-container').each(function (ks, vs) {
            // 容器数据
            var json = $(this).attr('data-json') || null;
            var content_temp = {
                config: (json == null) ? {} : JSON.parse(CryptoJS.enc.Base64.parse(decodeURIComponent(json)).toString(CryptoJS.enc.Utf8)),
                children: []
            };

            // 模块
            $(this).find('.layout-content .module-view').each(function (kss, vss) {
                // 模块数据
                var json = $(this).find('.module-content').attr('data-json') || null;
                var value = $(this).find('.module-view-submit-container').data('value');
                var $module_switch = $(this).find('.module-view-submit-container input[type="checkbox"]');
                var module_config = {
                    value: value,
                    name: layout_module_type_arr[value],
                    status: ($module_switch.length === 0 || $module_switch.is(':checked')) ? 1 : 0,
                    config: (json == null) ? {} : JSON.parse(CryptoJS.enc.Base64.parse(decodeURIComponent(json)).toString(CryptoJS.enc.Utf8))
                };
                // 商品模块移除商品列表
                if (value == 'goods') {
                    delete module_config.config.data_list;
                }
                if (value == 'data-magic-cube') {
                    LayoutDataMagicEnsureCellViews(module_config.config);
                }
                if ((value == 'goods-tabs' || value == 'article-tabs') && module_config.config) {
                    delete module_config.config.data_list;
                    if (module_config.config.tabs && module_config.config.tabs.length) {
                        for (var ti in module_config.config.tabs) {
                            delete module_config.config.tabs[ti].data_list;
                            delete module_config.config.tabs[ti].is_sample;
                        }
                    }
                }
                content_temp.children.push(module_config);
            });

            // 容器加入布局
            layout_temp.children.push(content_temp);
        });

        // 加入数据列表
        data.push(layout_temp);
    });
    return data;
}

/**
 * 状态切换组件初始化
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-06-18
 * @desc    description
 */
function LayoutSwitchInit () {
    SwitchInit ();
}


/**
 * 兼容历史误包：内容从背景图层拆出
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    保证 .layout-bg-image-layer 永远是空兄弟节点；设计页初始化时调用
 */
function LayoutMigrateBgImageLayersEmpty () {
    if (!$layout || $layout.length <= 0) {
        return;
    }
    $layout.find('.layout-view, .layout-content-container, [class*="module-"][class*="-container"]').each(function () {
        var $box = $(this);
        var $wrapped = $box.children('.layout-bg-image-layer').filter(function () {
            return $(this).children().length > 0;
        });
        if ($wrapped.length <= 0) {
            return;
        }
        var image_style = $wrapped.first().attr('style') || '';
        $wrapped.each(function () {
            $(this).children().unwrap();
        });
        LayoutEnsureEmptyBgImageLayer(
            $box,
            $box.hasClass('layout-view') ? '.layout-content-submit' : ($box.hasClass('layout-content-container') ? '.layout-content-submit-container' : null)
        ).attr('style', image_style);
    });
}

// 页面设计模块文案：把多语言标记挂到模块表单上（首页布局没有 data-i18n-table，不挂）
function LayoutI18nBindForms () {
    var $op = $('.layout-operate-container');
    var table = $op.attr('data-i18n-table') || '';
    var id = $op.attr('data-i18n-id') || '';
    if (table === '' || id === '') {
        return;
    }
    var $forms = $('.form-validation-module-offcanvas-search, .form-validation-module-offcanvas-title, .form-validation-module-offcanvas-notice, .form-validation-module-offcanvas-images-text, .form-validation-module-offcanvas-goods-tabs, .form-validation-module-offcanvas-article-tabs, .form-validation-module-offcanvas-rich-text, .form-validation-module-offcanvas-custom, .form-validation-module-offcanvas-data-magic-cube, .form-validation-module-offcanvas-coupon, .form-validation-module-modal-title-keywords');
    $forms.attr('data-i18n-table', table).attr('data-i18n-id', id);
    if (typeof window.$I18nRescan === 'function') {
        window.$I18nRescan();
    }
}

// 各模块表单里已确认的翻译，合并后随页面保存提交
function LayoutI18nPayload () {
    var $op = $('.layout-operate-container');
    var table = $op.attr('data-i18n-table') || '';
    if (table === '') {
        return null;
    }
    var merged = {};
    var has = false;
    $('form[data-i18n-table="' + table + '"] input.i18n-data-input').each(function () {
        var obj = {};
        try {
            obj = JSON.parse($(this).val() || '{}') || {};
        } catch (e) {}
        for (var k in obj) {
            if (/_r\d+$/.test(k)) {
                continue;
            }
            merged[k] = obj[k];
            has = true;
        }
    });
    return has ? JSON.stringify(merged) : null;
}

$(function () {
    // 设计器页签不用位移动画，避免切走后一直等动画结束，再也切不回来
    $('.module-offcanvas-container .am-tabs-d2 > .am-tabs-bd').addClass('am-tabs-bd-ofv');
    // 关闭/保存并入吸顶区，与「布局/模块」同一行靠右
    var $layout_sticky_operate = $('.layout-sticky-operate');
    var $layout_operate_move = $('.layout-operate-container');
    if ($layout_sticky_operate.length > 0 && $layout_operate_move.length > 0) {
        $layout_sticky_operate.append($layout_operate_move);
        $layout_sticky_operate.closest('.layout-sticky-head').addClass('layout-sticky-head-has-operate');
    }
    LayoutI18nBindForms();
    LayoutI18nOwnersEnsureAll();
    LayoutI18nModalStackInit();

    // 背景图层统一为空兄弟节点（色在外层、图在绝对定位层）
    LayoutMigrateBgImageLayersEmpty();
    LayoutShowTimePaint();
    document.addEventListener('submit', function (e) {
        var form = e.target;
        if (!form || !form.closest || !form.closest('.module-offcanvas-container')) {
            return;
        }
        var $box = $(form).find('.layout-show-time');
        if ($box.length <= 0 || $box.hasClass('am-hide')) {
            return;
        }
        var start_text = $.trim($box.find('[name="time_start"]').val() || '');
        var end_text = $.trim($box.find('[name="time_end"]').val() || '');
        if (!start_text || !end_text) {
            return;
        }
        var start = Date.parse(start_text.replace(/-/g, '/'));
        var end = Date.parse(end_text.replace(/-/g, '/'));
        if (!isNaN(start) && !isNaN(end) && start <= end) {
            return;
        }
        e.preventDefault();
        e.stopPropagation();
        Prompt(($layout && $layout.data('show-time-invalid')) || '开始时间不能晚于结束时间');
    }, true);
    try {
        LayoutDataMagicRepairSavedCellViews();
    } catch (e) {}

    // 开关变化：只认各自操作条里的开关，避免模块开关把整行布局一起关掉
    $(document).on('change', '.layout-view > .layout-content-submit .am-switch input[type="checkbox"]', function () {
        $(this).closest('.layout-view').toggleClass('layout-view-hidden', !$(this).is(':checked'));
    });
    $(document).on('change', '.module-view > .module-view-submit-container .am-switch input[type="checkbox"]', function () {
        $(this).closest('.module-view').toggleClass('module-view-hidden', !$(this).is(':checked'));
    });
    // 布局不再拖拽排序，清理可能残留的 dragsort
    $layout.trigger('dragsort-uninit').removeAttr('data-listidx');

    // ---------- 多色背景色板事件 ----------
    // 加色
    $(document).on('click', '.layout-bg-color-add', function () {
        var $group = $(this).closest('.layout-background-color-group');
        var style_key = $group.attr('data-style-key') || 'style_';
        var index = $group.find('.layout-bg-color-item').length;
        $group.find('.layout-bg-color-list').append(LayoutBackgroundColorRowHtml(style_key, index, { color: '', color_percentage: undefined }));
        LayoutBackgroundColorSyncGroup($group);
        if (typeof ColorPickerInit === 'function') {
            ColorPickerInit();
        }
        ModuleColorpickerHandle($group);
        return false;
    });
    // 删色
    $(document).on('click', '.layout-bg-color-del', function () {
        var $group = $(this).closest('.layout-background-color-group');
        $(this).closest('.layout-bg-color-item').remove();
        LayoutBackgroundColorRebuild($group);
        return false;
    });
    // 重置色板为一行空色
    $(document).on('click', '.layout-bg-color-reset', function () {
        var $group = $(this).closest('.layout-background-color-group');
        var style_key = $group.attr('data-style-key') || 'style_';
        $group.find('.layout-bg-color-list').html(LayoutBackgroundColorRowHtml(style_key, 0, { color: '', color_percentage: undefined }));
        LayoutBackgroundColorSyncGroup($group);
        if (typeof ColorPickerInit === 'function') {
            ColorPickerInit();
        }
        ModuleColorpickerHandle($group);
        return false;
    });
    // 百分比 / 方向 / 色值变更 → 同步隐藏域
    $(document).on('change input', '.layout-background-color-group input[type="number"], .layout-background-color-group input[name$="_background_direction"], .layout-background-color-group .colorpicker-container > input[type="hidden"]', function () {
        LayoutBackgroundColorSyncGroup($(this).closest('.layout-background-color-group'));
    });
    // 取色器确认后同步（插件改 hidden 后再兜底）
    $(document).on('click', '.layout-background-color-group .colorpicker-submit, .layout-background-color-group .imitate-colorpicker-submit', function () {
        var $group = $(this).closest('.layout-background-color-group');
        setTimeout(function () {
            LayoutBackgroundColorSyncGroup($group);
        }, 0);
    });

    // ---------- 模块拖拽：同容器排序 + 跨容器移动 ----------
    ModuleDragSortInit();
    // 按住拖拽手柄开始拖模块
    $(document).on('mousedown', '.module-view-submit-drag', function (e) {
        if (e.which !== 1) {
            return;
        }
        e.preventDefault();
        e.stopPropagation();

        var $module = $(this).closest('.module-view');
        var $source = $module.closest('.layout-content');
        var $view = $module.closest('.layout-view');
        var source_el = $source.get(0);
        // fixed 定位必须用视口坐标；pageX/pageY 含滚动，内容越高/页越长越容易离鼠标很远
        var start_x = e.clientX;
        var start_y = e.clientY;
        var module_rect = $module[0].getBoundingClientRect();
        var offset_x = e.clientX - module_rect.left;
        var offset_y = e.clientY - module_rect.top;
        var started = false;
        var $ghost = null;

        // 超过移动阈值后创建幽灵节点并进入拖拽态
        function start_drag (ev) {
            if (started) {
                return;
            }
            started = true;
            LayoutDropHereTipsAttrSync();
            $layout.addClass('is-module-dragging');
            $view.addClass('layout-view-module-dragging');

            var width = $module.outerWidth();
            var height = $module.outerHeight();
            $ghost = $module.clone(false);
            $ghost.addClass('module-view-drag-ghost')
                .removeAttr('style')
                .css({
                    position: 'fixed',
                    left: ev.clientX - offset_x,
                    top: ev.clientY - offset_y,
                    width: width,
                    height: height,
                    margin: 0,
                    zIndex: 10000,
                    opacity: 0.9,
                    pointerEvents: 'none'
                });
            $ghost.find('.module-view-submit-container').remove();
            $('body').append($ghost);

            // 原模块仍占文档流，仅弱化显示，便于同容器判断插入位置
            $module.addClass('module-view-cross-dragging').css({
                opacity: 0.35,
                pointerEvents: 'none'
            });
        }

        // 拖拽移动：更新幽灵位置与落点高亮
        function on_move (ev) {
            if (!started) {
                if (Math.abs(ev.clientX - start_x) + Math.abs(ev.clientY - start_y) < 6) {
                    return;
                }
                start_drag(ev);
            }
            if ($ghost) {
                $ghost.css({
                    left: ev.clientX - offset_x,
                    top: ev.clientY - offset_y
                });
                $ghost.hide();
                LayoutModuleDropHoverByPoint(ev.clientX, ev.clientY, source_el, $module);
                $ghost.show();
            }
        }

        // 松开鼠标：按落点插入并清理拖拽态
        function on_up (ev) {
            $(document).off('.moduleCrossDrag');
            if (!started) {
                return;
            }
            var $before = $('.module-view.module-view-sort-before').first();
            var $after = $('.module-view.module-view-sort-after').first();
            var $empty_target = $('.layout-content.layout-content-drop-hover').first();
            if ($ghost) {
                $ghost.remove();
                $ghost = null;
            }
            $module.removeClass('module-view-cross-dragging').css({
                opacity: '',
                pointerEvents: ''
            });
            // 优先按插入线落点（同容器排序 / 跨容器插到指定位置）
            if ($before.length > 0) {
                $before.closest('.layout-content').children('.layout-content-tips').remove();
                $module.insertBefore($before);
            } else if ($after.length > 0) {
                $after.closest('.layout-content').children('.layout-content-tips').remove();
                $module.insertAfter($after);
            } else if ($empty_target.length > 0 && $empty_target[0] !== source_el) {
                // 空的其他容器：追加到末尾
                $empty_target.children('.layout-content-tips').remove();
                $empty_target.append($module);
            }
            ModuleCrossDragCleanup($module);
        }

        // 绑定本次拖拽的移动（命名空间便于一次性 off）
        $(document).on('mousemove.moduleCrossDrag', on_move);
        // 绑定本次拖拽的松开
        $(document).on('mouseup.moduleCrossDrag', on_up);
    });

    // 开关初始化
    LayoutSwitchInit();

    // 四边距控件初始化
    LayoutSidesStyleInit();

    // 布局/模块切换事件
    $('.renovation-tabs .am-tabs-nav a').on('click', function () {
        $(this).parent('li').addClass('am-active').siblings('li').removeClass('am-active');
        $('.renovation-tabs .am-tabs-bd .renovation-panel').addClass('am-hide');
        $($(this).attr('href')).removeClass('am-hide');
    });

    // 自定义布局：悬停后调整列宽，再拖入页面
    LayoutStructureCustomInit();
    // 布局/模块单行横滑，避免换行挤占设计区
    LayoutToolScrollInit();

    // 布局拖放
    $(document).on('dragstart', '.structure-drag button', function (e) {
        // 布局配置。用属性值，避免自定义改过比例后还读到旧缓存
        var drag_value = $(this).attr('data-value');

        // 拖拽过程中经过的元素
        $(document).on('dragenter', '.layout-view, .layout-container-tips', function (e) {
            // 当前是否在布局模式下操作
            if ($('.renovation-tabs .am-tabs-nav li.am-active').data('value') == 'structure') {
                $('.layout-view, .layout-container-tips').removeClass('layout-view-dragenter');
                // 布局插入在目标上方
                LayoutDropHereTipsAttr($(this), LayoutDropAboveTipsText()).addClass('layout-view-dragenter');
            }
        });
        // 拖拽离开元素移除过程中添加的样式
        $(document).on('dragleave', '.structure-drag button', function (e) {
            $('.layout-view,.layout-container-tips').removeClass('layout-view-dragenter');
        });
        // 拖拽结束
        $(document).on('dragend', '.structure-drag button', function (e) {
            // 移除过程中添加的样式
            $('.layout-view,.layout-container-tips').removeClass('layout-view-dragenter');

            // 关闭事件
            $('.layout-view, .layout-container-tips').off('dragover');
            $('.layout-view, .layout-container-tips').off('dragenter');
            $('.layout-view, .layout-container-tips').off('drop');
        });
        // 拖拽过程中一直在元素内、并阻止默认事件
        $(document).on('dragover', '.layout-container', function (e) {
            e.preventDefault();
            e.stopPropagation();
        });

        // 拖放接收事件
        $('.layout-view, .layout-container-tips').on('drop', function (e) {
            // 添加布局
            $(this).before(StructureDragHtmlCreate(drag_value));

            // 新的元素新增样式
            var $new = $(this).prev();
            var $new_children = $new.children('.layout-content-children');
            if ($new_children.length) {
                LayoutNodeI18nId($new_children);
            }
            $new.find('.layout-content-container').each(function () {
                LayoutNodeI18nId($(this));
            });
            $new.addClass('layout-view-new');
            setTimeout(function () {
                $new.removeClass('layout-view-new');
            }, 1500);

            // 模块拖拽
            ModuleDragSortInit($new.find('.layout-content'));

            // 关闭事件
            $('.layout-view, .layout-container-tips').off('dragover');
            $('.layout-view, .layout-container-tips').off('dragenter');
            $('.layout-view, .layout-container-tips').off('drop');

            // 开关初始化
            LayoutSwitchInit();

            // 移除布局提示
            $('.layout-container-tips').remove();
        });
    });

    // 布局设置
    $(document).on('click', '.layout-submit-set', function () {
        // 布局对象（必须落在 layout-content-children，不能落在背景图层）
        $layout_content_obj = LayoutResolveContentChildren($(this));

        // 配置数据
        var config_doc = '#offcanvas-layout-config';
        var json = LayoutReadContentChildrenJson($layout_content_obj);
        // 获取表单字段并赋空值
        if ((json || null) == null) {
            json = GetFormVal(config_doc, true);
            for (var i in json) {
                json[i] = '';
            }
        }
        // 节点数据处理
        json = ModuleConfigBaseContentHandle(json);
        json = LayoutStyleSidesMigrateData(json);

        // 多列布局才显示「手机模式不独行」；兼容旧字段 is_mobile_stack
        var layout_value = String($layout_content_obj.closest('.layout-view').attr('data-value') || '');
        var $mobile_stack = $offcanvas_layout_config.find('.layout-config-mobile-stack-group');
        if (layout_value.indexOf(':') >= 0) {
            if ((json.is_mobile_no_stack === '' || json.is_mobile_no_stack === undefined || json.is_mobile_no_stack === null) &&
                json.is_mobile_stack !== '' && json.is_mobile_stack !== undefined && json.is_mobile_stack !== null) {
                json.is_mobile_no_stack = parseInt(json.is_mobile_stack) == 0 ? 1 : 0;
            }
            $mobile_stack.removeClass('am-hide');
        } else {
            $mobile_stack.addClass('am-hide');
        }

        // 表单赋值
        json = LayoutBackgroundColorDataPrepare(json);
        json = LayoutShowTimeFormOpen($offcanvas_layout_config, json, true);
        LayoutBorderStyleIconsReset($offcanvas_layout_config);
        FormDataFill(json, config_doc);
        LayoutRadioCheckFirst($offcanvas_layout_config, '.layout-border-style-icon-item input[type="radio"]');
        LayoutOffcanvasBackgroundImagesFill($offcanvas_layout_config, json);

        // 单选框初始化（边线类型图标单选 / 背景图位置按钮不走 uCheck）
        $offcanvas_layout_config.find('input[type="checkbox"], input[type="radio"]').not('.layout-border-style-icon-item input').not('.layout-bg-images-style-btns input').uCheck();

        // 多色背景色板 + 取色器
        LayoutBackgroundColorFormInit($offcanvas_layout_config);
        ModuleColorpickerHandle($offcanvas_layout_config);

        // 四边距控件同步
        LayoutSidesStyleInit($offcanvas_layout_config);

        // 指定操作类型
        $offcanvas_layout_config.attr('data-ent', 'layout-content-children');

        // 弹窗标题
        LayoutOffcanvasSetTitle($offcanvas_layout_config, $layout.data('layout-set-title') || '布局设置');

        // 打开配置（禁止点击遮罩关闭，仅右上角关闭）
        $offcanvas_layout_config.modal({ closeViaDimmer: false });
    });

    // 布局移除
    $(document).on('click', '.layout-submit-del', function () {
        var $this = $(this);
        AMUI.dialog.confirm({
            title: $layout.data('layout-reminder-title') || '温馨提示',
            content: $layout.data('layout-reminder-msg') || '移除后不可恢复、确定继续吗？',
            onConfirm: function (e) {
                // 移除布局
                $this.parents('.layout-view').remove();

                // 无布局则添加提示信息
                if ($('.layout-container .layout-view').length <= 0) {
                    $layout.html('<div class="layout-container-tips">' + ($layout.data('layout-container-tips') || '布局拖放到该区域松开鼠标即可') + '</div>');
                } else {
                    // 刷新模块跨容器拖拽列表
                    ModuleDragSortInit();
                }
            }
        });
    });

    // 布局复制
    $(document).on('click', '.layout-submit-copy', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (LayoutViewCopy($(this).closest('.layout-view'))) {
            Prompt(window['lang_copy_success'] || $layout.data('copy-success-tips') || '复制成功', 'success');
        }
        return false;
    });

    // 布局容器设置
    $(document).on('click', '.layout-content-submit-set', function () {
        // 容器内容对象
        $layout_content_obj = $(this).parents('.layout-content-container');

        // 配置数据
        var config_doc = '#offcanvas-layout-config';
        var json = $layout_content_obj.attr('data-json') || null;
        if (json != null) {
            // 数据解析
            json = JSON.parse(CryptoJS.enc.Base64.parse(decodeURIComponent(json)).toString(CryptoJS.enc.Utf8)) || null;
        }
        // 获取表单字段并赋空值
        if ((json || null) == null) {
            json = GetFormVal(config_doc, true);
            for (var i in json) {
                json[i] = '';
            }
        }
        // 节点数据处理
        json = ModuleConfigBaseContentHandle(json);
        json = LayoutStyleSidesMigrateData(json);
        json = LayoutBackgroundColorDataPrepare(json);

        // 表单赋值
        json = LayoutShowTimeFormOpen($offcanvas_layout_config, json, false);
        LayoutBorderStyleIconsReset($offcanvas_layout_config);
        FormDataFill(json, config_doc);
        LayoutRadioCheckFirst($offcanvas_layout_config, '.layout-border-style-icon-item input[type="radio"]');
        LayoutOffcanvasBackgroundImagesFill($offcanvas_layout_config, json);
        // 单选框初始化（边线类型图标单选 / 背景图位置按钮不走 uCheck）
        $offcanvas_layout_config.find('input[type="checkbox"], input[type="radio"]').not('.layout-border-style-icon-item input').not('.layout-bg-images-style-btns input').uCheck();

        // 多色背景色板 + 取色器
        LayoutBackgroundColorFormInit($offcanvas_layout_config);
        ModuleColorpickerHandle($offcanvas_layout_config);

        // 四边距控件同步
        LayoutSidesStyleInit($offcanvas_layout_config);

        // 指定操作类型
        $offcanvas_layout_config.attr('data-ent', 'layout-content-container');

        // 容器设置不展示手机独行开关
        $offcanvas_layout_config.find('.layout-config-mobile-stack-group').addClass('am-hide');

        // 弹窗标题
        LayoutOffcanvasSetTitle($offcanvas_layout_config, $layout.data('layout-content-set-tips') || '容器设置');

        // 打开配置（禁止点击遮罩关闭，仅右上角关闭）
        $offcanvas_layout_config.modal({ closeViaDimmer: false });
    });

    // 模块拖放
    $(document).on('dragstart', '.renovation-drag button', function (e) {
        // 布局配置
        var drag_value = $(this).data('value');

        // 拖拽过程中经过的元素：仅当前容器提示
        $(document).on('dragenter', '.layout-content', function (e) {
            if ($('.renovation-tabs .am-tabs-nav li.am-active').data('value') == 'module') {
                LayoutModuleDropEnterClear();
                if (!$(this).hasClass('.layout-content-tips')) {
                    LayoutDropHereTipsAttr($(this)).addClass('layout-content-dragenter');
                }
            }
        });
        // 拖拽离开元素移除过程中添加的样式
        $(document).on('dragleave', '.renovation-drag button', function (e) {
            LayoutModuleDropEnterClear();
        });
        // 拖拽结束
        $(document).on('dragend', '.renovation-drag button', function (e) {
            LayoutModuleDropEnterClear();

            // 关闭事件
            $('.layout-content').off('dragover');
            $('.layout-content').off('dragenter');
            $('.layout-content').off('drop');
        });

        // 拖拽过程中一直在元素内、并阻止默认事件
        $(document).on('dragover', '.layout-content', function (event) {
            event.preventDefault();
            event.stopPropagation();
        });

        // 拖放接收事件
        $('.layout-content').on('drop', function (e) {
            // 生成模块html
            var html = RenovationModuleDragHtmlCreate(drag_value);
            if (html != false) {
                // 添加模块
                $(this).find('.layout-content-tips').remove();
                $(this).append(html);
                LayoutNodeI18nId($(this).children('.module-view').last().children('.module-content'));

                // 重新绑定跨容器拖拽
                ModuleDragSortInit();
                LayoutSwitchInit();
            }

            // 关闭事件
            $('.layout-content').off('dragover');
            $('.layout-content').off('dragenter');
            $('.layout-content').off('drop');
        });
    });

    // 布局上移
    $(document).on('click', '.layout-submit-up', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var $view = $(this).closest('.layout-view');
        var $prev = $view.prevAll('.layout-view').first();
        if ($prev.length > 0) {
            $view.insertBefore($prev);
        }
        return false;
    });

    // 布局下移
    $(document).on('click', '.layout-submit-down', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var $view = $(this).closest('.layout-view');
        var $next = $view.nextAll('.layout-view').first();
        if ($next.length > 0) {
            $view.insertAfter($next);
        }
        return false;
    });

    // 同容器内上移
    $(document).on('click', '.module-view-submit-up', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var $module = $(this).closest('.module-view');
        var $prev = $module.prevAll('.module-view').first();
        if ($prev.length > 0) {
            $module.insertBefore($prev);
        }
        return false;
    });

    // 同容器内下移
    $(document).on('click', '.module-view-submit-down', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var $module = $(this).closest('.module-view');
        var $next = $module.nextAll('.module-view').first();
        if ($next.length > 0) {
            $module.insertAfter($next);
        }
        return false;
    });

    // 模块移除
    $(document).on('click', '.module-view-submit-del', function () {
        var $this = $(this);
        AMUI.dialog.confirm({
            title: $layout.data('layout-reminder-title') || '温馨提示',
            content: $layout.data('layout-reminder-msg') || '移除后不可恢复、确定继续吗？',
            onConfirm: function (e) {
                // 模块容器
                var $module_view = $this.parents('.layout-content');

                // 移除模块
                $this.parents('.module-view').remove();

                // 无模块则添加提示信息
                if ($module_view.find('.module-view').length <= 0) {
                    $module_view.html('<div class="layout-content-tips">' + ($layout.data('layout-content-tips') || '模块内容区域') + '</div>');
                }

                // 刷新模块跨容器拖拽列表
                ModuleDragSortInit();
            }
        });
    });

    // 模块复制
    $(document).on('click', '.module-view-submit-copy', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (ModuleViewCopy($(this).closest('.module-view'))) {
            Prompt(window['lang_copy_success'] || $layout.data('copy-success-tips') || '复制成功', 'success');
        }
        return false;
    });

    // 模块设置
    $(document).on('click', '.module-view-submit-set', function () {
        // 基础
        var $parent = $(this).parents('.module-view-submit-container');
        var value = $parent.data('value') || null;
        var index = $parent.data('index') || null;
        var doc = $parent.data('doc') || null;
        if (value == null || index == null || doc == null) {
            Prompt($layout.data('module-attr-tips') || '模块属性有误');
            return false;
        }

        // 公共数据
        var json = $(doc).attr('data-json') || null;
        if (json != null) {
            // 数据解析
            json = JSON.parse(CryptoJS.enc.Base64.parse(decodeURIComponent(json)).toString(CryptoJS.enc.Utf8)) || null;
        }

        // 配置模块
        var config_doc = '#offcanvas-module-config-' + value;
        var $config = $(config_doc);
        $config.attr('data-value', value);
        $config.attr('data-index', index);
        $config.attr('data-doc', doc);
        LayoutModuleI18nFieldsBind($config, value, LayoutNodeI18nId($(doc)));

        // 是否首次设置（模块尚无 data-json）
        var is_first_config = (json || null) == null;
        $config.data('layout-is-first-config', is_first_config ? 1 : 0);

        // 获取表单字段并赋空值
        if (is_first_config) {
            var fields_dv = {
                goods_order_by_type: 0,
                goods_order_by_rule: 0,
                view_list_show_style: 'routine',
                view_list_number_sm: 2,
                view_list_number_md: 5,
                view_list_number_lg: 5,
                goods_data_type: "goods",
                article_data_type: "article",
                article_is_show_cover: 0,
                article_is_only_cover: 0,
                article_is_show_info: 0,
                article_is_show_time: 0,
                article_is_show_access: 0,
                article_order_by_type: 0,
                article_order_by_rule: 0,
                article_order_limit_number: 10,
                content_style_type: 'scroll',
                content_direction: 'vertical',
                content_interval: 3,
                content_title: '公告',
                content_title_type: 'text'
            };
            json = GetFormVal(config_doc, true);
            for (var i in json) {
                json[i] = (fields_dv[i] == undefined) ? '' : fields_dv[i];
            }
        }

        // 展示模式默认值处理、默认常规模式
        if ((json.view_list_show_style || null) == null) {
            json['view_list_show_style'] = 'routine';
        }

        // 设置弹窗按模块类型共用。先清空，再用当前模块配置覆盖，避免带上一次的样式
        LayoutOffcanvasFormReset($config);

        // 根据模块类型处理
        switch (value) {
            // 图片模块
            case 'images':
                var images_html = '<li class="plug-file-upload-submit" data-view-tag="ul.module-images-type-images-view">';
                if ((json.content_images || null) == null) {
                    images_html += '<input type="text" name="content_images" value="" data-validation-message="' + ($layout.data('upload-images-tips') || '请上传图片') + '" required /><i class="iconfont icon-add"></i>';
                } else {
                    images_html += '<input type="text" name="content_images" value="' + json.content_images + '" data-validation-message="' + ($layout.data('upload-images-tips') || '请上传图片') + '" required /><img src="' + json.content_images + '" /><i class="iconfont icon-close"></i><i class="iconfont icon-eye"></i>';
                }
                images_html += '</li>';
                $config.find('ul.module-images-type-images-view').html(images_html);

                // 链接地址处理
                $config.find('.form-view-choice-container-content').html(ModuleConfigImagesToContentHtml(json.content_to_name || ''));
                break;

            // 多图
            case 'many-images':
                var html = '';
                if ((json.data_list || null) != null && json.data_list.length > 0) {
                    for (var i in json.data_list) {
                        html += ModuleConfigManyImagesItemContentHtml(json.data_list[i]['images'], json.data_list[i]['type'], json.data_list[i]['name'], json.data_list[i]['value']);
                    }
                }
                $config.find('.config-many-images-container').html(html);
                break;

            // 图文
            case 'images-text':
                var html = '';
                if ((json.data_list || null) != null && json.data_list.length > 0) {
                    for (var i in json.data_list) {
                        html += ModuleConfigImagesTextItemContentHtml(json.data_list[i]);
                    }
                }
                $config.find('.config-images-text-container').html(html);
                // 展示模式默认空，必须要选择
                if ((json.view_list_show_style || null) == null) {
                    json['view_list_show_style'] = '';
                }
                break;

            // 图片魔方
            case 'images-magic-cube':
                json = LayoutMagicCubeMigrateData(json);
                if ((json.view_list_show_style || null) == null) {
                    json['view_list_show_style'] = '';
                }
                // FormDataFill 后再初始化预览编辑器
                $config.data('magic-cube-init-json', json);
                break;

            // 数据魔方
            case 'data-magic-cube':
                json = LayoutMagicCubeMigrateData(json);
                if ((json.view_list_show_style || null) == null) {
                    json['view_list_show_style'] = '';
                }
                $config.data('magic-cube-init-json', json);
                break;

            // 视频
            case 'video':
                // 视频地址
                var video_html = '<li class="plug-file-upload-submit" data-view-tag="ul.module-video-type-view-video">';
                if ((json.content_video || null) == null) {
                    video_html += '<input type="text" name="content_video" data-validation-message="' + ($layout.data('upload-video-tips') || '请上传视频') + '" value="" required /><i class="iconfont icon-add"></i>';
                } else {
                    video_html += '<input type="text" name="content_video" value="' + json.content_video + '" required /><video src="' + json.content_video + '" controls>your browser does not support the video tag</video><i class="iconfont icon-close"></i><i class="iconfont icon-eye"></i>';
                }
                video_html += '</li>';
                $config.find('ul.module-video-type-view-video').html(video_html);

                // 封面图片
                var cover_html = '<li class="plug-file-upload-submit" data-view-tag="ul.module-video-type-view-images">';
                if ((json.content_images || null) == null) {
                    cover_html += '<i class="iconfont icon-add"></i>';
                } else {
                    cover_html += '<input type="text" name="content_images" value="' + json.content_images + '" /><img src="' + json.content_images + '" /><i class="iconfont icon-close"></i><i class="iconfont icon-eye"></i>';
                }
                cover_html += '</li>';
                $config.find('ul.module-video-type-view-images').html(cover_html);
                break;

            // 文章模块
            case 'article':
                $(document).trigger('layout-module-config-fill-article', [$config, json]);
                break;

            // 商品选项卡
            case 'goods-tabs':
                LayoutGoodsTabsFormFill($config, json);
                break;

            case 'article-tabs':
                LayoutArticleTabsFormFill($config, json);
                break;

            // 商品模块
            case 'goods':
                var goods_data_type = json.goods_data_type || 'goods';
                switch (goods_data_type) {
                    // 商品
                    case 'goods':
                        $config.find('.config-goods-list').html(ModuleConfigGoodsItemContentHtml(json.data_list));

                        // 清空分类选择
                        LayoutGoodsCategoryRender($config.find('.offcanvas-config-goods-category-container'), []);
                        break;

                    // 商品分类
                    case 'category':
                        LayoutGoodsCategoryRender($config.find('.offcanvas-config-goods-category-container'), LayoutGoodsCategoryListParse(json.goods_category_value));

                        // 清空商品列表
                        $config.find('.config-goods-list').html('');
                        $config.find('input[name="goods_ids"]').val('');
                        break;

                    // 未定义
                    default:
                        console.info(($layout.data('module-assembly-not-exist-tips') || '模块组件未定义') + '[' + goods_data_type + ']')
                }

                // tab处理
                var index = 0;
                $config.find('.am-tabs-nav li').each(function (k, v) {
                    if ($(this).find('a').data('value') == goods_data_type) {
                        index = k;
                    }
                });
                $config.find('.am-tabs-nav li').removeClass('am-active');
                $config.find('.am-tabs-nav li').eq(index).addClass('am-active');
                $config.find('.am-tabs-bd .am-tab-panel').removeClass('am-active');
                $config.find('.am-tabs-bd .am-tab-panel').eq(index).addClass('am-active');
                break;

            // 标题
            case 'title':
                // 关键字
                var html = '';
                if ((json.keywords_list || null) != null && json.keywords_list.length > 0) {
                    for (var i in json.keywords_list) {
                        html += ModuleConfigTitleKeywordsContentHtml(json.keywords_list[i]);
                    }
                }
                $config.find('.config-title-container').html(html);

                if (json.content_title_type !== 'image' && json.content_title_type !== 'icon') {
                    json.content_title_type = 'text';
                }
                json.content_title_icon = String(json.content_title_icon || '').replace(/^icon-/, '');
                json.content_keywords_icon = String(json.content_keywords_icon || 'more-o').replace(/^icon-/, '') || 'more-o';
                json.content_keywords_drop = (parseInt(json.content_keywords_drop, 10) === 1) ? 1 : 0;
                var title_images_html = '<li class="plug-file-upload-submit" data-view-tag="ul.module-title-main-images-view">';
                if ((json.content_title_images || null) == null || json.content_title_images === '') {
                    title_images_html += '<input type="text" name="content_title_images" value="" data-validation-message="' + ($offcanvas_config_title.attr('data-title-image-empty') || '请上传标题图片') + '" /><i class="iconfont icon-add"></i>';
                } else {
                    title_images_html += '<input type="text" name="content_title_images" value="' + json.content_title_images + '" data-validation-message="' + ($offcanvas_config_title.attr('data-title-image-empty') || '请上传标题图片') + '" /><img src="' + json.content_title_images + '" /><i class="iconfont icon-close"></i><i class="iconfont icon-eye"></i>';
                }
                title_images_html += '</li>';
                $config.find('ul.module-title-main-images-view').html(title_images_html);
                LayoutModuleTitleIconPreview($config, json.content_title_icon, json.style_title_color || '');

                // 链接地址处理
                $config.find('.form-view-choice-container-content').html(ModuleConfigImagesToContentHtml(json.content_to_name || ''));
                break;

            case 'search':
                if (json.content_button_type !== 'icon' && json.content_button_type !== 'image') {
                    json.content_button_type = 'text';
                }
                json.content_icon = LayoutSearchIconClass(json.content_icon == null ? 'search' : json.content_icon);
                json.content_button_icon = LayoutSearchIconClass(json.content_button_icon);
                var search_btn_images_html = '<li class="plug-file-upload-submit" data-view-tag="ul.module-search-button-images-view">';
                if ((json.content_button_images || null) == null || json.content_button_images === '') {
                    search_btn_images_html += '<input type="text" name="content_button_images" value="" data-validation-message="' + ($offcanvas_config_search.attr('data-button-image-empty') || '请上传图片') + '" /><i class="iconfont icon-add"></i>';
                } else {
                    search_btn_images_html += '<input type="text" name="content_button_images" value="' + json.content_button_images + '" data-validation-message="' + ($offcanvas_config_search.attr('data-button-image-empty') || '请上传图片') + '" /><img src="' + json.content_button_images + '" /><i class="iconfont icon-close"></i><i class="iconfont icon-eye"></i>';
                }
                search_btn_images_html += '</li>';
                $config.find('ul.module-search-button-images-view').html(search_btn_images_html);
                break;

            // 热区
            case 'hot-zone':
                var hot_images_html = '<li class="plug-file-upload-submit" data-view-tag="ul.module-hot-zone-images-view">';
                if ((json.content_images || null) == null) {
                    hot_images_html += '<input type="text" name="content_images" value="" data-validation-message="' + ($layout.data('upload-images-tips') || '请上传图片') + '" required /><i class="iconfont icon-add"></i>';
                } else {
                    hot_images_html += '<input type="text" name="content_images" value="' + json.content_images + '" data-validation-message="' + ($layout.data('upload-images-tips') || '请上传图片') + '" required /><img src="' + json.content_images + '" /><i class="iconfont icon-close"></i><i class="iconfont icon-eye"></i>';
                }
                hot_images_html += '</li>';
                $config.find('ul.module-hot-zone-images-view').html(hot_images_html);
                $config.data('hot-zone-init-list', json.data_list || []);
                break;

            // 公告
            case 'notice':
                var notice_html = '';
                if ((json.data_list || null) != null && json.data_list.length > 0) {
                    for (var ni in json.data_list) {
                        notice_html += ModuleConfigNoticeItemContentHtml(json.data_list[ni]);
                    }
                }
                $config.find('.config-notice-container').html(notice_html);
                // 仅首次设置写入默认值；再次编辑保留用户清空后的内容（含空标题、空边距）
                if ($config.data('layout-is-first-config') == 1) {
                    if (json.content_style_type === undefined || json.content_style_type === null || json.content_style_type === '') {
                        json.content_style_type = 'scroll';
                    }
                    if (json.content_direction === undefined || json.content_direction === null || json.content_direction === '') {
                        json.content_direction = 'vertical';
                    }
                    if (json.content_interval === undefined || json.content_interval === null || json.content_interval === '') {
                        json.content_interval = 3;
                    }
                    if (json.content_title === undefined || json.content_title === null || json.content_title === '') {
                        json.content_title = '公告';
                    }
                    if (json.content_scroll_speed === undefined || json.content_scroll_speed === null || json.content_scroll_speed === '') {
                        json.content_scroll_speed = 3;
                    }
                    if (json.content_title_type === undefined || json.content_title_type === null || json.content_title_type === '') {
                        json.content_title_type = 'text';
                    }
                }
                if (json.content_title_type !== 'image' && json.content_title_type !== 'icon') {
                    json.content_title_type = 'text';
                }
                json.content_title_icon = String(json.content_title_icon || '').replace(/^icon-/, '');
                // 标题图片回填
                var notice_title_images_html = '<li class="plug-file-upload-submit" data-view-tag="ul.module-notice-title-images-view">';
                if ((json.content_title_images || null) == null || json.content_title_images === '') {
                    notice_title_images_html += '<input type="text" name="content_title_images" value="" data-validation-message="' + ($offcanvas_config_notice.attr('data-notice-title-image-empty') || '请上传标题图片') + '" /><i class="iconfont icon-add"></i>';
                } else {
                    notice_title_images_html += '<input type="text" name="content_title_images" value="' + json.content_title_images + '" data-validation-message="' + ($offcanvas_config_notice.attr('data-notice-title-image-empty') || '请上传标题图片') + '" /><img src="' + json.content_title_images + '" /><i class="iconfont icon-close"></i><i class="iconfont icon-eye"></i>';
                }
                notice_title_images_html += '</li>';
                $config.find('ul.module-notice-title-images-view').html(notice_title_images_html);
                ModuleConfigNoticeTitleIconPreview(json.content_title_icon, json.style_title_color || '');
                // 开关回填：缺省按关闭，避免沿用上一次弹窗状态
                if (json.content_text_is_scroll === undefined || json.content_text_is_scroll === null || json.content_text_is_scroll === '') {
                    json.content_text_is_scroll = 0;
                }
                // 更多按钮链接（无 data-key）
                $config.find('.form-view-choice-container').not('[data-key]').find('.form-view-choice-container-content').html(ModuleConfigImagesToContentHtml(json.content_to_name || ''));
                break;

            // 富文本
            case 'rich-text':
                $config.data('rich-text-html', json.content_html || '');
                break;

            default:
                if ($config.length == 0) {
                    Prompt(($layout.data('base-module-not-config-tips') || '模块未配置') + '(' + value + ')');
                    return false;
                }
        }

        // 旧统一边距迁移到四边
        json = LayoutStyleSidesMigrateData(json);
        json = LayoutBackgroundColorDataPrepare(json);

        // 表单数据赋值
        LayoutBorderStyleIconsReset($config);
        if (value == 'goods' || value == 'goods-tabs') {
            LayoutGoodsPriceStyleApply(json);
            LayoutGoodsItemBgEnsure(json, 'style_');
        }
        if (value == 'article' || value == 'article-tabs') {
            LayoutGoodsItemBgEnsure(json, 'style_');
        }
        if (value == 'many-images') {
            var banner_inset = parseInt(json.carousel_nav_inset, 10);
            json.carousel_nav_inset = isNaN(banner_inset) ? 10 : Math.max(0, Math.min(80, banner_inset));
        }
        json = LayoutHeightScreenFormFill(json);
        json = LayoutAnimLegacyParts(json);
        if ((json.anim_hover_tab || '') === 'color' && !$.trim(json.anim_hover_text_tab || '') && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test($.trim(json.anim_hover_color_tab || ''))) {
            json.anim_hover_text_tab = $.trim(json.anim_hover_color_tab);
            json.anim_hover_color_tab = '';
        }
        if ((json.anim_hover_button || '') === 'color') {
            var btn_bg = $.trim(json.style_anim_hbg_button_background_color || '');
            var btn_list = json.style_anim_hbg_button_background_color_list || '';
            var btn_old = $.trim(json.anim_hover_color_button || '');
            if ((!btn_list || btn_list === '[]') && btn_bg === '' && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(btn_old)) {
                json.style_anim_hbg_button_background_color = btn_old;
                json.style_anim_hbg_button_background_color_list = JSON.stringify([{ color: btn_old }]);
                json.style_anim_hbg_button_background_direction = json.style_anim_hbg_button_background_direction || '90deg';
            }
        }
        json = LayoutShowTimeFormOpen($config, json, true);
        FormDataFill(json, config_doc);
        var anim_seen = {};
        $config.find('input[type="radio"][name^="anim_"]').each(function () {
            anim_seen[this.name] = true;
        });
        $.each(anim_seen, function (name) {
            var fallback = /speed/.test(name) ? 'mid' : '';
            var $anim_radios = $config.find('input[type="radio"][name="' + name + '"]');
            if ($anim_radios.length && $anim_radios.filter(':checked').length === 0) {
                var $anim_hit = $anim_radios.filter(function () {
                    return String($(this).val()) === String(fallback);
                });
                if (!$anim_hit.length) {
                    $anim_hit = $anim_radios.first();
                }
                $anim_hit.prop('checked', true);
            }
            if ($.fn.uCheck) {
                $anim_radios.each(function () {
                    $(this).uCheck($(this).prop('checked') ? 'check' : 'uncheck');
                });
            }
        });
        $config.off('change.layoutanimpart').on('change.layoutanimpart', 'input[name*="anim_enter_"], input[name*="anim_hover_"]', function () {
            if (/speed/.test(this.name)) {
                return;
            }
            LayoutAnimPartSpeedSync($config);
        });
        LayoutAnimPartSpeedSync($config);
        if (value == 'title') {
            LayoutModuleIconPreviewRow($config.find('.layout-keywords-icon-row'), json.content_keywords_icon || 'more-o', json.style_keywords_icon_color || '');
        }
        if (value == 'many-images') {
            LayoutNavPresetApply($config, json.carousel_nav_style || 'dot', 'carousel_', false);
            LayoutBannerStyleToggle($config);
            LayoutSliderStyleInit($config);
            if ($config.find('input[name="carousel_autoplay"]').length > 0) {
                var auto_on = !(json.carousel_autoplay === 0 || json.carousel_autoplay === '0' || json.carousel_autoplay === false);
                $config.find('input[name="carousel_autoplay"]').switch().toggleSwitch(auto_on);
            }
        }
        if (value == 'goods-tabs') {
            $config.data('goods-tabs-style-current', json.goods_tabs_style || 'line');
            LayoutGoodsTabsStyleFields($config, json.goods_tabs_style || 'line');
        }
        if (value == 'article-tabs') {
            $config.data('article-tabs-style-current', json.article_tabs_style || 'line');
            LayoutGoodsTabsStyleFields($config, json.article_tabs_style || 'line');
        }
        LayoutRadioCheckFirst($config, '.layout-border-style-icon-item input[type="radio"]');
        LayoutRadioCheckFirst($config, 'input[type="radio"][name="carousel_motion"], input[type="radio"][name="carousel_motion_dir"], input[type="radio"][name="carousel_nav_style"]');
        LayoutOffcanvasBackgroundImagesFill($config, json);

        // 多色背景色板（会重建取色器节点）
        LayoutBackgroundColorFormInit($config);
        // 先同步颜色预览（基于 FormDataFill 后的值），再做全局初始化（不再覆盖已有值）
        ModuleColorpickerHandle($config);
        ColorPickerInit();
        ModuleColorpickerHandle($config);

        // 单选框初始化（边线/对齐/魔方风格图标单选不走 uCheck）
        $config.find('input[type="checkbox"], input[type="radio"]').not('.layout-border-style-icon-item input, .layout-text-align-icon-item input, .layout-magic-cube-style-item input, .layout-price-bold input').not('.layout-bg-images-style-btns input').uCheck();

        // 更新选择组件
        $config.find('.chosen-select').trigger('chosen:updated');
        // 文章分类多选：FormDataFill 会把 "1,2" 写进下拉，多选对不上选项，这里再勾一次
        if (value == 'article') {
            LayoutArticleCategorySelectFill($config, json);
        }

        // 四边距控件同步
        LayoutSidesStyleInit($config);

        // 图片魔方：FormDataFill 后初始化布局预览
        if (value == 'images-magic-cube') {
            LayoutMagicCubeUse($offcanvas_config_images_magic_cube);
            var magic_json = $config.data('magic-cube-init-json') || json;
            if ((magic_json.view_list_show_style || null) != null && magic_json.view_list_show_style !== '') {
                ModuleConfigImagesMagicCubeItemContentHtml(magic_json);
            } else {
                $config.find('.config-images-magic-cube-container').html('<input type="hidden" name="magic_cube_data_json" value="' + encodeURIComponent('[]') + '" />');
                $config.find('.config-images-magic-cube-editor').html('');
                $config.find('.layout-magic-cube-preview').empty();
                $config.find('.tips-msg').removeClass('am-hide');
            }
            $config.find('input[name="view_list_show_style"]').not('.layout-magic-cube-style-item input').uCheck();
            $config.find('.layout-magic-cube-style-item input').each(function () {
                // 对齐图标单选不走 uCheck
            });
        }

        if (value == 'data-magic-cube') {
            LayoutMagicCubeUse($offcanvas_config_data_magic_cube);
            var data_magic_json = $config.data('magic-cube-init-json') || json;
            var data_magic_style = data_magic_json.view_list_show_style || '';
            if (data_magic_style !== '') {
                $config.find('input[name="dmc_view_list_show_style"]').prop('checked', false);
                $config.find('input[name="dmc_view_list_show_style"][value="' + data_magic_style + '"]').prop('checked', true);
                ModuleConfigImagesMagicCubeItemContentHtml(data_magic_json);
            } else {
                $config.find('.config-images-magic-cube-container').html('<input type="hidden" name="magic_cube_data_json" value="' + encodeURIComponent('[]') + '" />');
                $config.find('.config-images-magic-cube-editor').html('');
                $config.find('.layout-magic-cube-preview').empty();
                $config.find('.tips-msg').removeClass('am-hide');
            }
        }

        // 热区：FormDataFill 后初始化编辑器
        if (value == 'hot-zone') {
            LayoutHotZoneEditorInit(json.content_images || '', $config.data('hot-zone-init-list') || []);
        }

        // 富文本：初始化编辑器
        if (value == 'rich-text') {
            setTimeout(function () {
                LayoutRichTextEditorInit($config.data('rich-text-html') || '');
            }, 200);
        }

        // 公告：风格切换 + 标题类型 + 拉杆同步
        if (value == 'notice') {
            ModuleConfigNoticeStyleTypeToggle();
            ModuleConfigNoticeTitleTypeToggle();
            ModuleConfigNoticeTitleIconPreview(
                $config.find('input[name="content_title_icon"]').val() || '',
                $config.find('input[name="style_title_color"]').val() || ''
            );
            LayoutSliderStyleInit($config);
        }

        // 标题：主标题类型切换
        if (value == 'title') {
            ModuleConfigTitleTypeToggle();
            LayoutModuleTitleIconPreview(
                $config,
                $config.find('input[name="content_title_icon"]').val() || '',
                $config.find('input[name="style_title_color"]').val() || ''
            );
        }

        if (value == 'search') {
            LayoutSliderStyleInit($config);
            LayoutSearchButtonTypeToggle($config);
            $config.find('.layout-notice-title-icon-row').each(function () {
                var $row = $(this);
                var field = $row.attr('data-icon-field') || 'content_icon';
                var color_field = $row.attr('data-color-field') || 'style_icon_color';
                var color = $config.find('input[name="' + color_field + '"]').val() || '';
                LayoutModuleIconPreviewRow($row, $row.find('input[name="' + field + '"]').val() || '', color);
            });
        }

        $(document).trigger('layout-module-config-fill', [$config, json, value]);

        // 弹窗标题（模块设置 - 组件名）
        LayoutOffcanvasSetTitle($config, LayoutModuleSetTitle(value));

        // 打开弹窗（禁止点击遮罩关闭，仅右上角关闭）
        $config.modal({ closeViaDimmer: false });
    });

    // 配置图片 - 选择页面事件
    $offcanvas_config_images.on('click', '.form-view-choice-container-submit', function (e) {
        OffcanvasConfigPagesChoice($(this), e);
    });

    // 配置图片 - 选择页面 - 移除
    $offcanvas_config_images.on('click', '.form-view-choice-container-active i.icon-close-line', function (e) {
        OffcanvasConfigPagesRemove($(this), e);
    });

    // 页面选择 tab 切换事件
    $modal_pages_select.on('click', '.am-tabs-nav a', function () {
        // 所有处理
        $modal_pages_select.find('.am-tabs-bd ul li').removeClass('active');
        $modal_pages_select.find('.am-tabs-bd ul li a').attr('data-json', '');

        // 名称还原
        $modal_pages_select.find('.am-tabs-bd ul li').each(function (k, v) {
            var $o = $(this).find('a');
            $o.attr('data-json', '');
            $o.find('span').text($o.data('name'));
        });

        // 自定义链接清空
        $('.pages-custom-url-container input').val('');

        // 切换 tab 后按当前关键字重筛，自定义链接隐藏筛选框
        setTimeout(function () {
            LayoutPagesSelectFilterBarToggle();
            LayoutPagesSelectFilter($modal_pages_select.find('.pages-select-filter-input').val());
        }, 0);
    });

    // 链接弹窗本地筛选（含清空叉号：input / change / search）
    $modal_pages_select.on('input change search', '.pages-select-filter-input', function () {
        LayoutPagesSelectFilter($(this).val());
    });

    // 页面选择切换
    $modal_pages_select.on('click', '.am-tabs-bd ul li a', function () {
        // 选中状态
        var $parent = $(this).parents('.am-tab-panel');
        $parent.find('li').removeClass('active');
        $(this).parent().addClass('active');

        // 参数值
        var value = $(this).data('value') || null;
        var name = $(this).data('name') || null;
        var json = $(this).attr('data-json') || null;
        if (value == null || name == null) {
            Prompt($layout.data('params-tips') || '参数值有误');
            return false;
        }
        if (json != null) {
            json = JSON.parse(decodeURIComponent(json)) || null;
        }

        // 根据类型处理
        switch (value) {
            // 单一商品
            case 'goods':
                // 弹窗数据设置并打开
                var goods_ids = (json == null || (json.id || null) == null) ? '' : json.id;
                $popup_goods_select.attr('data-goods-ids', goods_ids);
                $popup_goods_select.attr('data-type', 'single-goods');
                $popup_goods_select.attr('data-is-single-choice', 1);
                LayoutPagesSelectChildOpen($popup_goods_select);
                // 弹窗没有商品内容则触发搜索
                if($popup_goods_select.find('.goods-list-container ul li').length == 0)
                {
                    $popup_goods_select.find('.forth-selection-container .search-submit').trigger('click');
                }
                break;

            // 搜索页面
            case 'goods_search':
                var index = 0;
                var type = 'category';
                var value = null;
                if (json != null && (json.type || null) != null) {
                    // 基础参数
                    var arr = ['category', 'brand', 'keywords', 'other'];
                    index = arr.indexOf(json.type);
                    type = json.type;
                    value = json.value || null;
                }

                // tab导航和容器
                $popup_goods_search.find('.am-tabs-nav li').removeClass('am-active');
                $popup_goods_search.find('.am-tabs-nav li').eq(index).addClass('am-active');
                $popup_goods_search.find('.am-tabs-bd .am-tab-panel').removeClass('am-active');
                $popup_goods_search.find('.am-tabs-bd .am-tab-panel').eq(index).addClass('am-active');

                // 数据处理
                $popup_goods_search.find('.form-container-category').find('.goods-category-select-2, .goods-category-select-3').html('').addClass('am-hide');
                $popup_goods_search.find('.form-container-category .already-select-tips').attr('data-value', '').addClass('am-hide').find('strong').text('');
                $popup_goods_search.find('.goods-category-choice-content ul li.active').removeClass('active');
                $popup_goods_search.find('.form-container-keywords input').val('');

                // 数据选中
                if (value != null) {
                    switch (type) {
                        // 商品分类
                        case 'category':
                            for (var i in value) {
                                var $gcs = $popup_goods_search.find('.form-container-category .goods-category-select-' + (parseInt(i) + 1));
                                if ($gcs.length > 0 && $gcs.find('li').length > 0) {
                                    $gcs.find('li').each(function (k, v) {
                                        if ($(this).find('a').data('value') == value[i]['id']) {
                                            $(this).find('a').trigger('click');
                                        }
                                    });
                                }
                            }
                            break;

                        // 品牌
                        case 'brand':
                            $popup_goods_search.find('.form-container-brand ul li').each(function (k, v) {
                                if ($(this).find('a').data('value') == value.id) {
                                    $(this).addClass('active');
                                }
                            });
                            break;

                        // 关键字
                        case 'keywords':
                            $popup_goods_search.find('.form-container-keywords input').val(value);
                            break;
                    }
                }

                LayoutPagesSelectChildOpen($popup_goods_search);
                break;
        }
    });

    // 链接弹窗内子弹窗关闭后恢复外层可点
    $popup_goods_select.on('closed.modal.amui', function () {
        LayoutPagesSelectChildClose($popup_goods_select);
        LayoutOffcanvasChildClose($popup_goods_select);
    });
    $popup_goods_search.on('closed.modal.amui', function () {
        LayoutPagesSelectChildClose($popup_goods_search);
        LayoutOffcanvasChildClose($popup_goods_search);
    });
    $popup_goods_category.on('closed.modal.amui', function () {
        LayoutOffcanvasChildClose($popup_goods_category);
    });
    $modal_pages_select.on('closed.modal.amui', function () {
        LayoutPagesSelectOverOffcanvasClose();
    });
    // 展示模式小弹窗（滚动/列表）及标题关键字关闭后恢复左侧可点
    $modal_rolling_config.on('closed.modal.amui', function () {
        LayoutOffcanvasChildClose($modal_rolling_config);
    });
    $modal_list_config.on('closed.modal.amui', function () {
        LayoutOffcanvasChildClose($modal_list_config);
    });
    $modal_title_keywords.on('closed.modal.amui', function () {
        LayoutOffcanvasChildClose($modal_title_keywords);
    });

    // 页面选择确认事件
    $modal_pages_select.on('click', '.pages-confirm-submit', function () {
        // 选中tab
        var index = $modal_pages_select.find('.am-tabs-nav li.am-active').index();

        // 参数值、自定义链接、常规页面选择
        if (index == 2) {
            var to_type = 'pages-custom-url';
            var to_name = $layout.data('custom-url-name') || '自定义链接';
            var to_value = GetFormVal('.pages-custom-url-container', true);
            var count = 0;
            for (var i in to_value) {
                if ((to_value[i] || null) == null) {
                    count++;
                }
            }
            if (count >= Object.keys(to_value).length) {
                Prompt($layout.data('custom-url-tips') || '请至少填写一个地址');
                return false;
            }
            to_value = encodeURIComponent(JSON.stringify(to_value));
        } else {
            var $obj = $modal_pages_select.find('.am-tab-panel.am-active ul li.active a');
            var to_type = $obj.data('value') || '';
            var to_name = $obj.data('name') || '';
            var to_value = $obj.attr('data-json') || '';
            var json = null;
            if (to_value != '') {
                json = JSON.parse(decodeURIComponent(to_value)) || null;
            }
            if (to_type == '' || to_name == '') {
                Prompt($layout.data('before-choice-page-tips') || '请先选择页面');
                return false;
            }

            // 根据类型处理
            switch (to_type) {
                // 单一商品
                case 'goods':
                    if (json == null) {
                        Prompt($layout.data('choice-goods-tips') || '请选择商品');
                        return false;
                    }

                    // 选择位置是否存在
                    if ($page_parent_obj == null) {
                        Prompt($layout.data('before-choice-url-position-tips') || '请先选择链接位置');
                        return false;
                    }

                    // 显示名称
                    to_name += '（' + json['title'] + '）';
                    break;

                // 搜索页面
                case 'goods_search':
                    if (json == null) {
                        Prompt($layout.data('before-config-goods-search-tips') || '请先配置商品搜索');
                        return false;
                    }

                    // 显示名称
                    to_name += ModuleConfigGoodsSearchPageShowName(json);
                    break;
            }
        }

        // 设置数据
        var $parent = $page_parent_obj.parents('.form-view-choice-container');
        var key = $parent.data('key');
        var index = (key == undefined) ? '' : '_' + key;
        $parent.find('input[name="content_to_type' + index + '"]').val(to_type);
        $parent.find('input[name="content_to_name' + index + '"]').val(to_name);
        $parent.find('input[name="content_to_value' + index + '"]').val(to_value);
        $page_parent_obj.html(ModuleConfigImagesToContentHtml(to_name));
        $modal_pages_select.modal('close');
    });

    // 商品配置-选择商品和分类
    $offcanvas_config_goods.on('click', '.form-view-choice-container-submit', function () {
        layout_goods_choice_root = $offcanvas_config_goods;
        var value = $(this).parents('.form-view-choice-container').data('value');
        switch (value) {
            // 商品
            case 'goods':
                // 弹窗数据设置并打开
                var goods_ids = OffcanvasModuleConfigGoodsIds();
                $popup_goods_select.attr('data-goods-ids', goods_ids);
                $popup_goods_select.attr('data-type', 'list-goods');
                $popup_goods_select.attr('data-is-single-choice', 0);
                LayoutOffcanvasChildOpen($popup_goods_select);
                $popup_goods_select.modal({ closeViaDimmer: false });
                // 弹窗没有商品内容则触发搜索
                if($popup_goods_select.find('.goods-list-container ul li').length == 0)
                {
                    $popup_goods_select.find('.forth-selection-container .search-submit').trigger('click');
                }
                break;

            // 商品分类：每次打开都是再选一个，已选分类留在外面
            case 'category':
                LayoutGoodsCategoryPickerReset();
                LayoutOffcanvasChildOpen($popup_goods_category);
                $popup_goods_category.modal({ closeViaDimmer: false });
                break;

            default:
                Prompt(($layout.data('type-event-not-exist-tips') || '类型事件未定义') + '[' + value + ']')
        }
    });

    // 商品配置-商品选择-移除
    $(document).on('click', '#offcanvas-module-config-goods .config-goods-list li a.config-goods-item-del, #offcanvas-module-config-goods-tabs .config-goods-list li a.config-goods-item-del', function () {
        var value = $(this).parent().data('gid');
        var $root = $(this).closest('.config-goods-tab-card');
        if ($root.length <= 0) {
            $root = $offcanvas_config_goods;
        }
        var $input = $root.find('input[name="goods_ids"], input.tab-goods-ids').first();
        var goods_ids = $input.val() || null;
        if (goods_ids != null) {
            goods_ids = goods_ids.split(',');
            for (var i in goods_ids) {
                if (goods_ids[i] == value) {
                    goods_ids.splice(i, 1);
                }
            }
            goods_ids = (goods_ids.length > 0) ? goods_ids.join(',') : '';
        }
        $input.val(goods_ids || '');
        $(this).parent().remove();
    });

    // 商品配置-分类选择确认
    $popup_goods_category.on('click', '.confirm-submit', function () {
        // 分类数据
        var json = $popup_goods_category.find('.already-select-tips').attr('data-value') || null;
        if (json != null) {
            json = JSON.parse(decodeURIComponent(json)) || null;
        }
        if (json == null) {
            Prompt($layout.data('before-choice-goods-category-tips') || '请先选择商品分类');
            return false;
        }

        // 当前选择的节点，追加到已选列表，不覆盖之前的
        var leaf = json[json.length - 1];
        var $offcanvas_category = LayoutGoodsChoiceRoot().find('.offcanvas-config-goods-category-container').first();
        var category_list = LayoutGoodsCategoryListParse($offcanvas_category.find('input[name="goods_category_value"], input.tab-category-value').first().val());
        var leaf_id = parseInt(leaf['id'], 10);
        for (var i in category_list) {
            if (category_list[i].id == leaf_id) {
                Prompt($layout.data('goods-category-exist-tips') || '该分类已选择');
                return false;
            }
        }
        var names = [];
        for (var n in json) {
            if (json[n] && json[n]['name']) {
                names.push(json[n]['name']);
            }
        }
        category_list.push({
            id: leaf_id,
            name: names.length ? names.join(' / ') : (leaf['name'] || ''),
            path: json
        });
        LayoutGoodsCategoryRender($offcanvas_category, category_list);
        LayoutGoodsCategoryPickerReset();
        $popup_goods_category.modal('close');
    });

    // 商品配置-移除已选分类
    $(document).on('click', '#offcanvas-module-config-goods .config-goods-category-del, #offcanvas-module-config-goods-tabs .config-goods-category-del', function () {
        var cid = $(this).closest('li').data('cid');
        var $box = $(this).closest('.offcanvas-config-goods-category-container');
        var category_list = LayoutGoodsCategoryListParse($box.find('input[name="goods_category_value"], input.tab-category-value').first().val());
        var next = [];
        for (var i in category_list) {
            if (category_list[i].id != cid) {
                next.push(category_list[i]);
            }
        }
        LayoutGoodsCategoryRender($box, next);
        return false;
    });

    // 商品配置-tab切换
    $offcanvas_config_goods.on('click', '.am-tabs-nav a', function () {
        $offcanvas_config_goods.find('input[name="goods_data_type"]').val($(this).data('value') || 'goods');
    });


    // 商品搜索选择
    // 分页
    $popup_goods_select.find('.goods-page-container').html(PageLibrary());

    // 搜索商品
    $(document).on('click', '#popup-module-goods-select .forth-selection-container .search-submit, .pagelibrary li a', function () {
        // 分页处理
        var is_active = $(this).data('is-active') || 0;
        if (is_active == 1) {
            return false;
        }
        var page = $(this).data('page') || 1;

        // 请求参数
        var url = $popup_goods_select.find('.forth-selection-container').data('search-url');
        var category_field = $popup_goods_select.find('.forth-selection-container').find('input[name="category_field"]').val() || '';
        var category_id = $popup_goods_select.find('.forth-selection-form-category').val();
        var keywords = $popup_goods_select.find('.forth-selection-form-keywords').val();
        var goods_ids = $popup_goods_select.attr('data-goods-ids') || '';

        var $this = $(this);
        if ($this.hasClass('search-submit')) {
            $this.button('loading');
        }
        $('.goods-list-container ul.am-gallery').html('<div class="table-no"><i class="am-icon-spinner am-icon-pulse"></i> ' + ($('.goods-list-container').data('loading-msg')) + '</div>');
        $.ajax({
            url: RequestUrlHandle(url),
            type: 'post',
            data: LayoutBusinessParams({ "page": page, "category_field": category_field, "category_id": category_id, "keywords": keywords, "goods_ids": goods_ids }),
            dataType: 'json',
            success: function (res) {
                $this.button('reset');
                if (res.code == 0) {
                    $('.goods-list-container').attr('data-is-init', 0);
                    $('.goods-list-container ul.am-gallery').html(res.data.data);
                    $('.goods-page-container').html(PageLibrary(res.data.total, res.data.page_size, res.data.page, 4));
                } else {
                    Prompt(res.msg);
                    $('.goods-list-container ul.am-gallery').html('<div class="table-no"><i class="am-icon-warning"></i> ' + res.msg + '</div>');
                }
            },
            error: function (res) {
                $this.button('reset');
                var msg = HtmlToString(xhr.responseText) || (window['lang_error_text'] || '异常错误');
                Prompt(msg, null, 30);
                $('.goods-list-container ul.am-gallery').html('<div class="table-no"><i class="am-icon-warning"></i> ' + msg + '</div>');
            }
        });
    });

    // 商品添加/删除
    $(document).on('click', '.goods-list-container .goods-add-submit, .goods-list-container .goods-del-submit', function () {
        // 基础参数
        var is_single_choice = parseInt($popup_goods_select.attr('data-is-single-choice')) || 0;
        var goods_ids = $popup_goods_select.attr('data-goods-ids') || null;
        goods_ids = (goods_ids == null) ? [] : goods_ids.split(',');

        // 商品信息
        var $this = $(this);
        var type = $this.data('type');
        var $parent = $this.parents('li');
        var goods_id = $parent.data('gid');
        var goods_title = $parent.data('title');
        var goods_url = $parent.data('url');
        var goods_img = $parent.data('img');

        // 是否单选
        if (is_single_choice == 1) {
            // 还原选项
            $popup_goods_select.find('.goods-list-container li').each(function (k, v) {
                $(this).find('.icon-submit-container').html($(this).data('add-html'));
            });

            if (type == 'add') {
                goods_ids = [goods_id];
                $parent.find('.icon-submit-container').html($parent.data('del-html'));
            } else {
                goods_ids = [];
            }
        } else {
            // 商品是否已经添加
            var index = goods_ids.indexOf(goods_id.toString());
            if (index == -1) {
                goods_ids.push(goods_id);
            } else {
                goods_ids.splice(index, 1);
            }
            var icon_html = $parent.data((type == 'add' ? 'del' : 'add') + '-html');
            $this.parent().html(icon_html);
        }

        // 选择的商品id赋值
        $popup_goods_select.attr('data-goods-ids', goods_ids.join(','));
    });

    // 商品选择确认事件
    $popup_goods_select.on('click', '.confirm-submit', function () {
        // 已选商品
        var goods_ids = $popup_goods_select.attr('data-goods-ids') || null;
        if (goods_ids == null) {
            Prompt($layout.data('before-choice-goods-tips') || '请先选择商品');
            return false;
        }

        // 基础参数
        var $this = $(this);
        var url = $popup_goods_select.find('.forth-selection-container').data('data-url');
        var type = $popup_goods_select.attr('data-type') || null;
        var is_single_choice = parseInt($popup_goods_select.attr('data-is-single-choice')) || 0;

        // 获取商品
        $this.button('loading');
        $.ajax({
            url: RequestUrlHandle(url),
            type: 'post',
            data: LayoutBusinessParams({ "goods_ids": goods_ids }),
            dataType: 'json',
            success: function (res) {
                $this.button('reset');
                if (res['code'] == 0) {
                    if ((res.data || null) != null && res.data.length > 0) {
                        // 根据类型处理不同业务逻辑
                        var data = res.data;
                        switch (type) {
                            // 单一商品选择
                            case 'single-goods':
                                var $single_goods = $modal_pages_select.find('.am-tabs-bd ul li.page-goods a');
                                $single_goods.find('span').text($single_goods.data('name') + '（' + data[0]['title'] + '）');
                                $single_goods.attr('data-json', encodeURIComponent(JSON.stringify(data[0])));
                                break;

                            // 列表商品
                            case 'list-goods':
                                var $choice = LayoutGoodsChoiceRoot();
                                var goods_ids = data.map(function (e) { return e.id; }).join(',');
                                $choice.find('input[name="goods_ids"], input.tab-goods-ids').first().val(goods_ids);
                                $choice.find('.config-goods-list').first().html(ModuleConfigGoodsItemContentHtml(data));
                                break;

                            case 'data-magic-goods':
                                LayoutMagicCubeUse($offcanvas_config_data_magic_cube);
                                var magic_goods = data.map(function (e) {
                                    return { id: e.id, title: e.title, images: e.images, price: e.price, min_price: e.min_price, original_price: e.original_price, goods_url: e.goods_url || 'javascript:;' };
                                });
                                var magic_idx = $layout_magic_cube_state.selected;
                                var magic_list = LayoutMagicCubeReadListFromForm();
                                if (magic_list[magic_idx]) {
                                    magic_list[magic_idx].goods_ids = magic_goods.map(function (e) { return e.id; }).join(',');
                                    magic_list[magic_idx].goods_items = magic_goods;
                                    magic_list[magic_idx].data_type = 'goods';
                                    LayoutMagicCubeWriteListToForm(magic_list);
                                }
                                LayoutDataMagicRenderEditor();
                                LayoutMagicCubeRenderPreview();
                                break;
                        }

                        // 关闭商品窗口
                        $popup_goods_select.modal('close');

                        // 清空选择的商品id
                        $popup_goods_select.attr('data-goods-ids', '');
                    } else {
                        Prompt($layout.data('goods-data-empty-tips') || '商品信息为空');
                    }
                } else {
                    Prompt(res.msg);
                }
            },
            error: function (res) {
                $this.button('reset');
                var msg = HtmlToString(xhr.responseText) || (window['lang_error_text'] || '异常错误');
                Prompt(msg, null, 30);
            }
        });
    });

    // 商品搜索tab类型切换事件
    $popup_goods_search.on('click', '.am-tabs-nav a', function () {
        $popup_goods_search.find('.form-container-category').find('.goods-category-select-2, .goods-category-select-3').html('').addClass('am-hide');
        $popup_goods_search.find('.form-container-category .already-select-tips').attr('data-value', '').addClass('am-hide').find('strong').text('');
        $popup_goods_search.find('.goods-category-choice-content ul li.active').removeClass('active');
        $popup_goods_search.find('.form-container-keywords input').val('');
    });

    // 分类选择切换
    $(document).on('click', '.layout-category-choice .goods-category-choice-content ul li a', function () {
        // 父级
        var $parents = $(this).parents('.goods-category-choice');

        // 选中
        $(this).parent().addClass('active').siblings().removeClass('active');

        // 分类数据
        var data = $(this).find('span.data-json').text() || null;
        if (data != null) {
            data = JSON.parse(CryptoJS.enc.Base64.parse(decodeURIComponent(data)).toString(CryptoJS.enc.Utf8))
        }

        // 参数
        var level = $(this).parents('ul').data('level') || 1;
        var level_next = level + 1;

        // 拼接html
        if (data != null && level < 3) {
            var html = '';
            for (var i in data) {
                var json = ((data[i]['items'] || null) == null || data[i]['items'].length == 0) ? '' : encodeURIComponent(CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(JSON.stringify(data[i]['items']))));
                html += '<li><a href="javascript:;" data-value="' + data[i]['id'] + '">';
                html += '<span class="data-name">' + data[i]['name'] + '</span>';
                html += '<span class="data-json am-hide">' + json + '</span>';
                if ((data[i]['items'] || null) != null && data[i]['items'].length > 0) {
                    html += '<i class="iconfont icon-angle-right am-fr"></i>';
                }
                html += '</a></li>';
            }
            $parents.find('.goods-category-select-' + level_next).html(html).removeClass('am-hide');
        }

        // 级别数据处理
        if (data == null) {
            $parents.find('.goods-category-select-' + level_next).addClass('am-hide').html('');
        } else {
            $parents.find('.goods-category-select-' + level_next).removeClass('am-hide');
        }

        // 选择第一级的时候隐藏第三级
        if (level == 1) {
            $parents.find('.goods-category-select-3').addClass('am-hide').html('');
        }

        // 提示信息展示
        var text = '';
        var value = [];
        $parents.find('ul li.active').each(function (k, v) {
            if (k > 0) {
                text += ' > ';
            }
            var name = $(this).find('a span.data-name').text();
            value.push({ "id": $(this).find('a').data('value'), "name": name });
            text += name;
        });
        var $tips = $parents.find('.already-select-tips');
        $tips.removeClass('am-hide');
        $tips.find('strong').text(text);

        // 选择数据
        $tips.attr('data-value', encodeURIComponent(JSON.stringify(value)));
    });

    // 左侧配置 - 多图- 多图添加图片
    $offcanvas_config_many_images.on('click', '.config-many-images-item-add', function () {
        $offcanvas_config_many_images.find('.config-many-images-container').append(ModuleConfigManyImagesItemContentHtml());
    });

    // 配置多图 - 选择页面事件
    $offcanvas_config_many_images.on('click', '.form-view-choice-container-submit', function (e) {
        OffcanvasConfigPagesChoice($(this), e);
    });

    // 左侧配置 - 配置多图 - 链接地址 - 移除
    $offcanvas_config_many_images.on('click', '.form-view-choice-container-active i.icon-close-line', function (e) {
        OffcanvasConfigPagesRemove($(this), e);
    });

    // 左侧配置 - 配置多图 - 移除
    $(document).on('click', '#offcanvas-module-config-many-images .config-many-images-container .am-panel a.config-panel-item-del', function () {
        $(this).parent().remove();
    });

    // 配置多图 - 展示模式切换
    $(document).on('click', '#offcanvas-module-config-many-images input[name="view_list_show_style"]', function () {
        $base_show_style_value_obj = $(this).parents('.config-view-show-style').find('input[name="view_list_show_style_value"]');
        switch ($(this).val()) {
            // 滚动
            case 'rolling':
                LayoutRollingConfigModalOpen(ViewRollingShowStyleValueHandle($base_show_style_value_obj.val()));
                break;

            // 列表
            case 'list':
                LayoutListConfigModalOpen(ViewListShowStyleValueHandle($base_show_style_value_obj.val()));
                break;

            default:
                $base_show_style_value_obj.val('');
        }
    });


    // 左侧配置 - 图文- 图文添加
    $offcanvas_config_images_text.on('click', '.config-images-text-item-add', function () {
        $offcanvas_config_images_text.find('.config-images-text-container').append(ModuleConfigImagesTextItemContentHtml());
        // 单选框初始化（对齐/边线图标单选不走 uCheck）
        $offcanvas_config_images_text.find('input[type="checkbox"], input[type="radio"]').not('.layout-border-style-icon-item input, .layout-text-align-icon-item input, .layout-price-bold input').uCheck();
        // 颜色选择器初始化
        ColorPickerInit();
        // 拉杆控件同步
        LayoutSidesStyleInit($offcanvas_config_images_text);
    });

    // 配置图文 - 选择页面事件
    $offcanvas_config_images_text.on('click', '.form-view-choice-container-submit', function (e) {
        OffcanvasConfigPagesChoice($(this), e);
    });

    // 左侧配置 - 配置图文 - 链接地址 - 移除
    $offcanvas_config_images_text.on('click', '.form-view-choice-container-active i.icon-close-line', function (e) {
        OffcanvasConfigPagesRemove($(this), e);
    });

    // 左侧配置 - 配置图文 - 移除
    $(document).on('click', '#offcanvas-module-config-images-text .config-images-text-container .am-panel a.config-panel-item-del', function () {
        $(this).parent().remove();
    });

    // 配置图文 - 展示模式切换
    $(document).on('click', '#offcanvas-module-config-images-text input[name="view_list_show_style"]', function () {
        $base_show_style_value_obj = $(this).parents('.config-view-show-style').find('input[name="view_list_show_style_value"]');
        var show_style = $(this).val();
        var $media_width = $offcanvas_config_images_text.find('input[name="style_media_fixed_width"]');
        var $media_height = $offcanvas_config_images_text.find('input[name="style_media_fixed_height"]');
        // 左图右文：图片宽高为空时默认 100；切回其它模式则清掉
        if (show_style == 'leftright') {
            if (!parseInt($media_width.val() || 0)) {
                $media_width.val(100);
                LayoutSliderStyleInit($media_width.closest('.layout-slider-style'));
            }
            if (!parseInt($media_height.val() || 0)) {
                $media_height.val(100);
                LayoutSliderStyleInit($media_height.closest('.layout-slider-style'));
            }
        } else {
            $media_width.val('');
            $media_height.val('');
            LayoutSliderStyleInit($media_width.closest('.layout-slider-style'));
            LayoutSliderStyleInit($media_height.closest('.layout-slider-style'));
        }
        switch (show_style) {
            // 滚动
            case 'rolling':
                LayoutRollingConfigModalOpen(ViewRollingShowStyleValueHandle($base_show_style_value_obj.val()));
                break;

            // 默认
            default:
                LayoutListConfigModalOpen(ViewListShowStyleValueHandle($base_show_style_value_obj.val()));
        }
    });


    // 配置图片魔方 - 选择页面事件
    $offcanvas_config_images_magic_cube.add($offcanvas_config_data_magic_cube).on('click', '.form-view-choice-container-submit', function (e) {
        LayoutMagicCubeUse($(this).closest('.module-offcanvas-container'));
        OffcanvasConfigPagesChoice($(this), e);
    });

    // 左侧配置 - 配置图片魔方 - 链接地址 - 移除
    $offcanvas_config_images_magic_cube.add($offcanvas_config_data_magic_cube).on('click', '.form-view-choice-container-active i.icon-close-line', function (e) {
        LayoutMagicCubeUse($(this).closest('.module-offcanvas-container'));
        OffcanvasConfigPagesRemove($(this), e);
    });

    // 配置图片魔方 - 展示模式切换
    $(document).on('click', '#offcanvas-module-config-images-magic-cube .layout-magic-cube-style-item input[name="view_list_show_style"], #offcanvas-module-config-data-magic-cube .layout-magic-cube-style-item input[name="dmc_view_list_show_style"]', function () {
        LayoutMagicCubeUse($(this).closest('.module-offcanvas-container'));
        var prev = LayoutMagicCubeBox().data('magic-cube-last-style') || '';
        LayoutMagicCubeApplyStyle($(this).val(), true, prev);
    });

    // 图片魔方 - 密度
    $(document).on('click', '#offcanvas-module-config-images-magic-cube input[name="magic_cube_density_ui"], #offcanvas-module-config-data-magic-cube input[name="dmc_magic_cube_density_ui"]', function () {
        LayoutMagicCubeUse($(this).closest('.module-offcanvas-container'));
        LayoutMagicCubeSyncEditorToForm();
        LayoutMagicCubeBox().find('input[name="magic_cube_density"]').val($(this).val());
        LayoutMagicCubeRenderPreview();
    });

    // 图片魔方 - 点击布局块
    $(document).on('click', '#offcanvas-module-config-images-magic-cube .layout-magic-cube-block, #offcanvas-module-config-data-magic-cube .layout-magic-cube-block', function (e) {
        e.stopPropagation();
        LayoutMagicCubeUse($(this).closest('.module-offcanvas-container'));
        LayoutMagicCubeSyncEditorToForm();
        $layout_magic_cube_state.selected = parseInt($(this).attr('data-index'), 10);
        LayoutMagicCubeRenderPreview();
        LayoutMagicCubeRenderEditor();
    });

    // 图片魔方 - 删除块（自由组合：预览角标 / 编辑区链接）
    $(document).on('click', '#offcanvas-module-config-images-magic-cube .layout-magic-cube-block-del, #offcanvas-module-config-images-magic-cube .layout-magic-cube-delete-block, #offcanvas-module-config-data-magic-cube .layout-magic-cube-block-del, #offcanvas-module-config-data-magic-cube .layout-magic-cube-delete-block', function (e) {
        e.preventDefault();
        e.stopPropagation();
        LayoutMagicCubeUse($(this).closest('.module-offcanvas-container'));
        LayoutMagicCubeSyncEditorToForm();
        var list = LayoutMagicCubeReadListFromForm();
        var idx = parseInt($(this).attr('data-index'), 10);
        if (isNaN(idx)) {
            idx = $layout_magic_cube_state.selected;
        }
        if (idx >= 0 && idx < list.length) {
            list.splice(idx, 1);
            LayoutMagicCubeWriteListToForm(list);
            if ($layout_magic_cube_state.selected == idx) {
                $layout_magic_cube_state.selected = -1;
            } else if ($layout_magic_cube_state.selected > idx) {
                $layout_magic_cube_state.selected -= 1;
            }
            LayoutMagicCubeRenderPreview();
            LayoutMagicCubeRenderEditor();
        }
        return false;
    });

    // 图片魔方 - 自由组合：按下格子开始框选
    $(document).on('mousedown', '#offcanvas-module-config-images-magic-cube .layout-magic-cube-cell, #offcanvas-module-config-data-magic-cube .layout-magic-cube-cell', function (e) {
        LayoutMagicCubeUse($(this).closest('.module-offcanvas-container'));
        if (LayoutMagicCubeBox().find('input[name="' + LayoutMagicCubeStyleInputName() + '"]:checked').val() != 'free') {
            return;
        }
        e.preventDefault();
        $layout_magic_cube_state.drag = {
            x1: parseInt($(this).attr('data-x'), 10),
            y1: parseInt($(this).attr('data-y'), 10),
            x2: parseInt($(this).attr('data-x'), 10),
            y2: parseInt($(this).attr('data-y'), 10)
        };
        $(this).addClass('is-selecting');
    });
    // 图片魔方 - 自由组合：拖过格子更新选区高亮
    $(document).on('mouseenter', '#offcanvas-module-config-images-magic-cube .layout-magic-cube-cell, #offcanvas-module-config-data-magic-cube .layout-magic-cube-cell', function () {
        if (!$layout_magic_cube_state.drag) {
            return;
        }
        $layout_magic_cube_state.drag.x2 = parseInt($(this).attr('data-x'), 10);
        $layout_magic_cube_state.drag.y2 = parseInt($(this).attr('data-y'), 10);
        var d = $layout_magic_cube_state.drag;
        var minx = Math.min(d.x1, d.x2), maxx = Math.max(d.x1, d.x2);
        var miny = Math.min(d.y1, d.y2), maxy = Math.max(d.y1, d.y2);
        LayoutMagicCubeBox().find('.layout-magic-cube-cell').each(function () {
            var x = parseInt($(this).attr('data-x'), 10);
            var y = parseInt($(this).attr('data-y'), 10);
            $(this).toggleClass('is-selecting', x >= minx && x <= maxx && y >= miny && y <= maxy);
        });
    });
    // 图片魔方 - 自由组合：松开鼠标生成新块
    $(document).on('mouseup', function () {
        if (!$layout_magic_cube_state.drag) {
            return;
        }
        var d = $layout_magic_cube_state.drag;
        $layout_magic_cube_state.drag = null;
        LayoutMagicCubeBox().find('.layout-magic-cube-cell').removeClass('is-selecting');
        if (!d) {
            return;
        }
        LayoutMagicCubeSyncEditorToForm();
        var list = LayoutMagicCubeReadListFromForm();
        list.push(LayoutMagicCubeNormalizeItem({
            start: { x: Math.min(d.x1, d.x2), y: Math.min(d.y1, d.y2) },
            end: { x: Math.max(d.x1, d.x2), y: Math.max(d.y1, d.y2) }
        }));
        if (LayoutDataMagicIs()) {
            var added = list[list.length - 1];
            if (!added.data_type) { added.data_type = 'images'; }
            LayoutDataMagicEnsureMediaStyle(added);
        }
        LayoutMagicCubeWriteListToForm(list);
        $layout_magic_cube_state.selected = list.length - 1;
        LayoutMagicCubeRenderPreview();
        LayoutMagicCubeRenderEditor();
    });

    // 图片魔方 - 编辑区改图后实时同步上方预览
    var $magic_cube_editor = LayoutMagicCubeBox().find('.config-images-magic-cube-editor');
    var magic_cube_preview_timer = null;
    // 防抖刷新预览（上传插件改 DOM / 改 value 都会触发）
    function LayoutMagicCubeRefreshPreviewFromEditor () {
        if (magic_cube_preview_timer) {
            clearTimeout(magic_cube_preview_timer);
        }
        magic_cube_preview_timer = setTimeout(function () {
            LayoutMagicCubeSyncEditorToForm();
            LayoutMagicCubeRenderPreview();
        }, 30);
    }
    if (window.MutationObserver && $magic_cube_editor.length) {
        (new MutationObserver(function () {
            LayoutMagicCubeUse($offcanvas_config_images_magic_cube);
            LayoutMagicCubeRefreshPreviewFromEditor();
        })).observe($magic_cube_editor[0], {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['src', 'value']
        });
    }
    var $data_magic_editor = $offcanvas_config_data_magic_cube.find('.config-images-magic-cube-editor');
    if (window.MutationObserver && $data_magic_editor.length) {
        (new MutationObserver(function (mutations) {
            for (var mi = 0; mi < mutations.length; mi++) {
                if ($(mutations[mi].target).closest('.layout-data-magic-panel[data-panel="rich-text"], .edui-editor').length) {
                    return;
                }
            }
            LayoutMagicCubeUse($offcanvas_config_data_magic_cube);
            LayoutMagicCubeRefreshPreviewFromEditor();
        })).observe($data_magic_editor[0], {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['src', 'value']
        });
    }
    $(document).on('opened.tabs.amui', '#offcanvas-module-config-data-magic-cube .layout-dmc-style-tabs a', function () {
        var href = $(this).attr('href') || '';
        var $panel = href ? $('#offcanvas-module-config-data-magic-cube').find(href) : $();
        if ($panel.length <= 0) {
            return;
        }
        LayoutBackgroundColorFormInit($panel);
        LayoutSidesStyleInit($panel);
        LayoutSliderStyleInit($panel);
        if (typeof ModuleColorpickerHandle === 'function') {
            ModuleColorpickerHandle($panel);
        }
        if (typeof ColorPickerInit === 'function') {
            ColorPickerInit();
        }
    });
    $(document).on('change', '#offcanvas-module-config-data-magic-cube input[name="dmc_data_type"]', function () {
        LayoutMagicCubeUse($offcanvas_config_data_magic_cube);
        var dtype = $(this).val();
        var $ed = LayoutMagicCubeBox().find('.config-images-magic-cube-editor');
        LayoutMagicCubeSyncEditorToForm();
        var list = LayoutMagicCubeReadListFromForm();
        var idx = $layout_magic_cube_state.selected;
        if (list[idx]) {
            list[idx].data_type = dtype;
            LayoutMagicCubeWriteListToForm(list);
        }
        $ed.find('.layout-data-magic-panel').hide();
        var $panel = $ed.find('.layout-data-magic-panel[data-panel="' + dtype + '"]');
        $panel.show();
        if (dtype == 'custom' && list[idx]) {
            $panel.find('textarea[name="dmc_content"]').val(list[idx].content || '');
        }
        if (dtype == 'rich-text') {
            if (!$layout_data_magic_rich_editor) {
                LayoutDataMagicRichTextInit((list[idx] && list[idx].content) || '');
            } else {
                try {
                    $layout_data_magic_rich_editor.setShow();
                    $layout_data_magic_rich_editor.setHeight(280);
                } catch (e) {}
            }
        } else if ($layout_data_magic_rich_editor) {
            try { $layout_data_magic_rich_editor.setHide(); } catch (e) {}
        }
        if (list[idx]) {
            LayoutDataMagicStyleFill(list[idx]);
        }
        LayoutMagicCubeRenderPreview();
    });
    $(document).on('change click', '#offcanvas-module-config-data-magic-cube input[name="dmc_goods_show_style"], #offcanvas-module-config-data-magic-cube input[name="dmc_article_show_style"]', function (e) {
        LayoutMagicCubeUse($offcanvas_config_data_magic_cube);
        var dmc_show_style = $(this).val();
        var dmc_is_goods = $(this).attr('name') == 'dmc_goods_show_style';
        LayoutListStylePaddingOnShowStyle(
            $('#offcanvas-module-config-data-magic-cube .layout-dmc-type-style[data-type="' + (dmc_is_goods ? 'goods' : 'article') + '"]'),
            dmc_is_goods ? 'style_dmc_gitem_' : 'style_dmc_aitem_',
            dmc_show_style
        );
        LayoutMagicCubeSyncEditorToForm();
        if (e.type == 'click' && dmc_show_style == 'rolling') {
            $base_show_style_value_obj = $(this).closest('.config-view-show-style').find('input[name="dmc_rolling_value"]');
            LayoutRollingConfigModalOpen(ViewRollingShowStyleValueHandle($base_show_style_value_obj.val()));
        }
        LayoutMagicCubeRenderPreview();
    });
    $(document).on('click', '#offcanvas-module-config-data-magic-cube .data-magic-choice-goods', function () {
        LayoutMagicCubeUse($offcanvas_config_data_magic_cube);
        LayoutMagicCubeSyncEditorToForm();
        var goods_ids = LayoutMagicCubeBox().find('.data-magic-goods-ids').val() || '';
        $popup_goods_select.attr('data-goods-ids', goods_ids);
        $popup_goods_select.attr('data-type', 'data-magic-goods');
        $popup_goods_select.attr('data-is-single-choice', 0);
        LayoutOffcanvasChildOpen($popup_goods_select);
        $popup_goods_select.modal({ closeViaDimmer: false });
        if ($popup_goods_select.find('.goods-list-container ul li').length == 0) {
            $popup_goods_select.find('.forth-selection-container .search-submit').trigger('click');
        }
    });
    $(document).on('click', '#offcanvas-module-config-data-magic-cube .data-magic-choice-article', function () {
        LayoutMagicCubeUse($offcanvas_config_data_magic_cube);
        LayoutMagicCubeSyncEditorToForm();
        var $panel = $(this).closest('.layout-magic-cube-editor-panel');
        $popup_article_select.data('target-card', $panel);
        $popup_article_select.data('target-magic', 1);
        $popup_article_select.attr('data-article-ids', $panel.find('.data-magic-article-ids').val() || '');
        LayoutOffcanvasChildOpen($popup_article_select);
        $popup_article_select.modal({ closeViaDimmer: false });
        if ($popup_article_select.find('.article-list-container ul li').length == 0) {
            $popup_article_select.find('.forth-selection-container .search-submit').trigger('click');
        }
    });
    $(document).on('click', '#offcanvas-module-config-data-magic-cube .config-goods-item-del', function () {
        LayoutMagicCubeUse($offcanvas_config_data_magic_cube);
        var gid = String($(this).closest('li').data('gid'));
        var list = LayoutMagicCubeReadListFromForm();
        var idx = $layout_magic_cube_state.selected;
        if (list[idx]) {
            list[idx].goods_items = (list[idx].goods_items || []).filter(function (g) { return String(g.id) != gid; });
            list[idx].goods_ids = list[idx].goods_items.map(function (g) { return g.id; }).join(',');
            LayoutMagicCubeWriteListToForm(list);
            LayoutMagicCubeBox().find('.data-magic-goods-ids').val(list[idx].goods_ids);
        }
        $(this).closest('li').remove();
        LayoutMagicCubeRenderPreview();
    });
    $(document).on('click', '#offcanvas-module-config-data-magic-cube .config-article-item-del', function () {
        LayoutMagicCubeUse($offcanvas_config_data_magic_cube);
        var aid = String($(this).closest('li').data('aid'));
        var list = LayoutMagicCubeReadListFromForm();
        var idx = $layout_magic_cube_state.selected;
        if (list[idx]) {
            list[idx].article_items = (list[idx].article_items || []).filter(function (a) { return String(a.id) != aid; });
            list[idx].article_ids = list[idx].article_items.map(function (a) { return a.id; }).join(',');
            LayoutMagicCubeWriteListToForm(list);
            LayoutMagicCubeBox().find('.data-magic-article-ids').val(list[idx].article_ids);
        }
        $(this).closest('li').remove();
        LayoutMagicCubeRenderPreview();
    });
    // 图片字段 change/input → 刷新预览
    $(document).on('change input', '#offcanvas-module-config-images-magic-cube .config-images-magic-cube-editor input[name^="content_images_"], #offcanvas-module-config-data-magic-cube .config-images-magic-cube-editor input, #offcanvas-module-config-data-magic-cube .config-images-magic-cube-editor textarea', function () {
        LayoutMagicCubeUse($(this).closest('.module-offcanvas-container'));
        LayoutMagicCubeRefreshPreviewFromEditor();
    });

    // 图片魔方 - 间距 / 媒体尺寸变更 → 刷新预览
    $(document).on('input change', '#offcanvas-module-config-images-magic-cube input[name="magic_cube_gap"], #offcanvas-module-config-images-magic-cube input[name^="style_media_fixed_"], #offcanvas-module-config-data-magic-cube input[name="magic_cube_gap"], #offcanvas-module-config-data-magic-cube input[name^="style_media_fixed_"]', function () {
        LayoutMagicCubeUse($(this).closest('.module-offcanvas-container'));
        LayoutMagicCubeRenderPreview();
    });
    // 图片魔方 - 铺满等开关变更 → 刷新预览
    $(document).on('switchChange.bootstrapSwitch change', '#offcanvas-module-config-images-magic-cube input[name^="style_media_fixed_is_"], #offcanvas-module-config-data-magic-cube input[name^="style_media_fixed_is_"]', function () {
        LayoutMagicCubeUse($(this).closest('.module-offcanvas-container'));
        LayoutMagicCubeRenderPreview();
    });

    // 配置商品 - 展示模式切换（左图右文补图片宽高默认值，其它模式清掉，与图文一致）
    $(document).on('click', '#offcanvas-module-config-goods input[name="view_list_show_style"], #offcanvas-module-config-goods-tabs input[name="view_list_show_style"]', function () {
        $base_show_style_value_obj = $(this).parents('.config-view-show-style').find('input[name="view_list_show_style_value"]');
        var show_style = $(this).val();
        var $root = $(this).closest('.module-offcanvas-container');
        LayoutListStylePaddingOnShowStyle($root, 'style_', show_style);
        var $media_width = $root.find('input[name="style_media_fixed_width"]');
        var $media_height = $root.find('input[name="style_media_fixed_height"]');
        if (show_style == 'leftright') {
            if (!parseInt($media_width.val() || 0)) {
                $media_width.val(100);
                LayoutSliderStyleInit($media_width.closest('.layout-slider-style'));
            }
            if (!parseInt($media_height.val() || 0)) {
                $media_height.val(100);
                LayoutSliderStyleInit($media_height.closest('.layout-slider-style'));
            }
        } else {
            $media_width.val('');
            $media_height.val('');
            LayoutSliderStyleInit($media_width.closest('.layout-slider-style'));
            LayoutSliderStyleInit($media_height.closest('.layout-slider-style'));
        }
        switch (show_style) {
            // 滚动
            case 'rolling':
                LayoutRollingConfigModalOpen(ViewRollingShowStyleValueHandle($base_show_style_value_obj.val()));
                break;
        }
    });


    // 左侧配置 - 标题 - 右侧按钮 - 选择页面事件
    $offcanvas_config_title.on('click', '.form-view-choice-container-submit', function (e) {
        OffcanvasConfigPagesChoice($(this), e);
    });

    // 热区 - 链接选择 / 删除 / 绘制
    $offcanvas_config_hot_zone.on('click', '.form-view-choice-container-submit', function (e) {
        OffcanvasConfigPagesChoice($(this), e);
    });
    $offcanvas_config_hot_zone.on('click', '.form-view-choice-container-active i.icon-close-line', function (e) {
        OffcanvasConfigPagesRemove($(this), e);
        LayoutHotZoneSaveSelectedLink();
    });
    $offcanvas_config_hot_zone.on('click', '.layout-hot-zone-item-del', function () {
        var idx = $layout_hot_zone_state.selected;
        if (idx < 0) {
            return;
        }
        $layout_hot_zone_state.list.splice(idx, 1);
        $layout_hot_zone_state.selected = -1;
        LayoutHotZoneRenderLayer();
    });
    // 上传图变更后刷新编辑器（插件替换 li 内容）
    if ($offcanvas_config_hot_zone.find('.module-hot-zone-images-view').length > 0) {
        var hot_zone_upload_el = $offcanvas_config_hot_zone.find('.module-hot-zone-images-view').get(0);
        if (hot_zone_upload_el && typeof MutationObserver !== 'undefined' && !hot_zone_upload_el._hotZoneObs) {
            var hot_zone_obs = new MutationObserver(function () {
                var img_val = $offcanvas_config_hot_zone.find('input[name="content_images"]').val() || '';
                if (!img_val) {
                    $layout_hot_zone_state.list = [];
                }
                LayoutHotZoneEditorInit(img_val, $layout_hot_zone_state.list);
            });
            hot_zone_obs.observe(hot_zone_upload_el, { childList: true, subtree: true });
            hot_zone_upload_el._hotZoneObs = hot_zone_obs;
        }
    }
    // 热区：在图层上拖拽绘制新热区矩形
    $offcanvas_config_hot_zone.on('mousedown', '.layout-hot-zone-layer', function (e) {
        if ($(e.target).hasClass('layout-hot-zone-item')) {
            return;
        }
        e.preventDefault();
        var $layer = $(this);
        var rect = $layer.get(0).getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) {
            return;
        }
        var start_x = ((e.clientX - rect.left) / rect.width) * 100;
        var start_y = ((e.clientY - rect.top) / rect.height) * 100;
        $layout_hot_zone_state.drawing = { x: start_x, y: start_y };
        $layout_hot_zone_state.selected = -1;
        LayoutHotZoneRenderLayer();
        $layer.find('.layout-hot-zone-drawing').remove();
        $layer.append('<div class="layout-hot-zone-drawing"></div>');
        // 热区绘制中：移动更新矩形
        $(document).on('mousemove.layoutHotZone', function (ev) {
            if (!$layout_hot_zone_state.drawing) {
                return;
            }
            var cur_x = Math.min(100, Math.max(0, ((ev.clientX - rect.left) / rect.width) * 100));
            var cur_y = Math.min(100, Math.max(0, ((ev.clientY - rect.top) / rect.height) * 100));
            var left = Math.min($layout_hot_zone_state.drawing.x, cur_x);
            var top = Math.min($layout_hot_zone_state.drawing.y, cur_y);
            var width = Math.abs(cur_x - $layout_hot_zone_state.drawing.x);
            var height = Math.abs(cur_y - $layout_hot_zone_state.drawing.y);
            $layer.find('.layout-hot-zone-drawing').css({
                left: left + '%',
                top: top + '%',
                width: width + '%',
                height: height + '%'
            });
        });
        // 热区绘制结束：写入列表
        $(document).on('mouseup.layoutHotZone', function (ev) {
            $(document).off('.layoutHotZone');
            if (!$layout_hot_zone_state.drawing) {
                return;
            }
            var end_x = Math.min(100, Math.max(0, ((ev.clientX - rect.left) / rect.width) * 100));
            var end_y = Math.min(100, Math.max(0, ((ev.clientY - rect.top) / rect.height) * 100));
            var left = Math.min($layout_hot_zone_state.drawing.x, end_x);
            var top = Math.min($layout_hot_zone_state.drawing.y, end_y);
            var width = Math.abs(end_x - $layout_hot_zone_state.drawing.x);
            var height = Math.abs(end_y - $layout_hot_zone_state.drawing.y);
            $layout_hot_zone_state.drawing = null;
            $layer.find('.layout-hot-zone-drawing').remove();
            if (width < 1 || height < 1) {
                return;
            }
            $layout_hot_zone_state.list.push({
                left: Math.round(left * 100) / 100,
                top: Math.round(top * 100) / 100,
                width: Math.round(width * 100) / 100,
                height: Math.round(height * 100) / 100,
                type: '',
                name: '',
                value: ''
            });
            $layout_hot_zone_state.selected = $layout_hot_zone_state.list.length - 1;
            LayoutHotZoneRenderLayer();
        });
    });
    $offcanvas_config_hot_zone.on('click', '.layout-hot-zone-item', function (e) {
        e.preventDefault();
        e.stopPropagation();
        LayoutHotZoneSaveSelectedLink();
        $layout_hot_zone_state.selected = parseInt($(this).attr('data-index'), 10);
        LayoutHotZoneRenderLayer();
    });
    // 页面选择确认后，若当前在热区链接面板则写回
    $modal_pages_select.on('closed.modal.amui.hotZone', function () {
        if ($offcanvas_config_hot_zone.hasClass('am-modal-active') || $offcanvas_config_hot_zone.is(':visible')) {
            LayoutHotZoneSaveSelectedLink();
        }
    });

    // 公告 - 风格切换 / 标题类型 / 添加 / 删除 / 链接
    $offcanvas_config_notice.on('change', 'input[name="content_style_type"]', function () {
        ModuleConfigNoticeStyleTypeToggle();
    });
    $offcanvas_config_notice.on('change', 'input[name="content_title_type"]', function () {
        ModuleConfigNoticeTitleTypeToggle();
    });
    $offcanvas_config_notice.on('change', 'input[name="style_title_bold"]', function () {
        LayoutTitleBoldSync($offcanvas_config_notice);
    });
    $offcanvas_config_notice.on('change switchChange.bootstrapSwitch', 'input[name="content_text_is_scroll"]', function () {
        ModuleConfigNoticeStyleTypeToggle();
    });
    $offcanvas_config_notice.on('click', '.layout-title-icon-choice', function () {
        LayoutModuleIconSelectOpen($offcanvas_config_notice);
    });
    $offcanvas_config_notice.on('click', '.layout-notice-title-icon-clear', function (e) {
        e.preventDefault();
        e.stopPropagation();
        ModuleConfigNoticeTitleIconPreview('', '');
    });
    $offcanvas_config_notice.on('click', '.config-notice-item-add', function () {
        $offcanvas_config_notice.find('.config-notice-container').append(ModuleConfigNoticeItemContentHtml());
    });
    $offcanvas_config_notice.on('click', '.config-notice-container .config-panel-item-del', function () {
        $(this).closest('.am-panel').remove();
    });
    $offcanvas_config_notice.on('click', '.form-view-choice-container-submit', function (e) {
        OffcanvasConfigPagesChoice($(this), e);
    });
    $offcanvas_config_notice.on('click', '.form-view-choice-container-active i.icon-close-line', function (e) {
        OffcanvasConfigPagesRemove($(this), e);
    });

    // 图标选择弹窗 - 搜索 / 选中 / 关闭还原左侧
    $modal_module_icon_select.on('closed.modal.amui', function () {
        LayoutOffcanvasChildClose($modal_module_icon_select);
    });
    $modal_module_icon_select.on('input change search', '.layout-icon-select-filter-input', function () {
        var keyword = $(this).val();
        if ($layout_icon_select_filter_timer) {
            clearTimeout($layout_icon_select_filter_timer);
        }
        $layout_icon_select_filter_timer = setTimeout(function () {
            LayoutModuleIconSelectRender(keyword);
        }, 120);
    });
    $modal_module_icon_select.on('click', '.layout-icon-select-item', function () {
        var icon = $(this).attr('data-icon') || '';
        var $scope = ($layout_icon_select_scope && $layout_icon_select_scope.length > 0) ? $layout_icon_select_scope : $offcanvas_config_notice;
        var $row = ($layout_icon_select_row && $layout_icon_select_row.length > 0) ? $layout_icon_select_row : $scope;
        if ($row.attr('data-icon-field')) {
            var color_field = $row.attr('data-color-field') || 'style_title_color';
            var row_color = $row.find('input[name="' + color_field + '"]').val() || $scope.find('input[name="' + color_field + '"]').val() || '';
            LayoutModuleIconPreviewRow($row, icon, row_color);
        } else {
            var color = $scope.find('input[name="style_title_color"]').val() || '';
            LayoutModuleTitleIconPreview($scope, icon, color);
        }
        $modal_module_icon_select.modal('close');
    });

    // 标题模块 - 主标题类型 / 图标选择
    $offcanvas_config_title.on('change', 'input[name="content_title_type"]', function () {
        ModuleConfigTitleTypeToggle();
    });
    $offcanvas_config_title.on('change', 'input[name="style_title_bold"]', function () {
        LayoutTitleBoldSync($offcanvas_config_title);
    });
    $offcanvas_config_title.on('click', '.layout-title-icon-choice', function () {
        LayoutModuleIconSelectOpen($offcanvas_config_title, $(this));
    });
    $offcanvas_config_title.on('click', '.layout-keywords-icon-choice', function () {
        LayoutModuleIconSelectOpen($offcanvas_config_title, $(this));
    });
    $offcanvas_config_title.on('click', '.layout-keywords-icon-clear', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var $kw_row = $(this).closest('.layout-notice-title-icon-row');
        LayoutModuleIconPreviewRow($kw_row, 'more-o', $kw_row.closest('form').find('input[name="style_keywords_icon_color"]').val() || '');
    });
    $offcanvas_config_title.on('click', '.layout-notice-title-icon-clear', function (e) {
        e.preventDefault();
        e.stopPropagation();
        LayoutModuleTitleIconPreview($offcanvas_config_title, '', '');
    });

    $offcanvas_config_search.on('change', 'input[name="content_button_type"]', function () {
        LayoutSearchButtonTypeToggle($offcanvas_config_search);
    });
    $offcanvas_config_search.on('click', '.layout-title-icon-choice', function () {
        LayoutModuleIconSelectOpen($offcanvas_config_search, $(this));
    });
    $offcanvas_config_search.on('click', '.layout-notice-title-icon-clear', function (e) {
        e.preventDefault();
        e.stopPropagation();
        LayoutModuleIconPreviewRow($(this).closest('.layout-notice-title-icon-row'), '', '');
    });

    // 左侧配置 - 标题 - 右侧按钮 - 移除
    $offcanvas_config_title.on('click', '.form-view-choice-container-active i.icon-close-line', function (e) {
        OffcanvasConfigPagesRemove($(this), e);
    });

    // 左侧配置 - 标题 - 添加关键字
    $offcanvas_config_title.on('click', '.config-title-item-add', function () {
        ModuleConfigTitleKeywordsOpen();
    });

    // 左侧配置 - 标题 - 关键字 - 编辑
    $(document).on('click', '#offcanvas-module-config-title .config-title-container li a.config-title-keywords-edit', function () {
        var $parent = $(this).parent();
        $base_title_keywords_obj = $parent;
        ModuleConfigTitleKeywordsOpen(1, $parent.find('input').val() || null);
    });

    // 左侧配置 - 标题 - 关键字 - 移除
    $(document).on('click', '#offcanvas-module-config-title .config-title-container li a.config-title-keywords-remove', function () {
        $(this).parents('li').remove();
    });

    // 左侧配置 - 标题 - 关键字 - 选择页面事件
    $modal_title_keywords.on('click', '.form-view-choice-container-submit', function (e) {
        OffcanvasConfigPagesChoice($(this), e);
    });

    // 左侧配置 - 标题 - 关键字 - 移除
    $modal_title_keywords.on('click', '.form-view-choice-container-active i.icon-close-line', function (e) {
        OffcanvasConfigPagesRemove($(this), e);
    });


    // 页面布局数据保存
    // data-save-success: view=仅提示不跳转(默认) | reload=刷新 | url=跳转关闭/取消链接
    var $layout_operate_container = $('.layout-operate-container');
    $layout_operate_container.on('click', 'button', function () {
        // 基础配置
        var data = $layout_operate_container.attr('data-json') || null;
        if (data != null) {
            data = JSON.parse(decodeURIComponent(data)) || null;
        }
        if (data == null) {
            data = {};
        }

        // 设计配置
        data['config'] = JSON.stringify(LayoutViewConfig());

        // 模块文案翻译（与名称/SEO 分开提交）
        var layout_i18n = LayoutI18nPayload();
        if (layout_i18n != null) {
            data['layout_i18n_data'] = layout_i18n;
        }

        // 保存数据
        var $this = $(this);
        $this.button('loading');
        $.ajax({
            url: RequestUrlHandle($layout_operate_container.data('save-url')),
            type: 'post',
            data: data,
            dataType: 'json',
            success: function (res) {
                if (res['code'] == 0) {
                    Prompt(res.msg, 'success');
                    var success_type = $layout_operate_container.attr('data-save-success') || 'view';
                    if (success_type == 'reload') {
                        setTimeout(function () {
                            window.location.reload();
                        }, 1500);
                    } else if (success_type == 'url') {
                        setTimeout(function () {
                            var url = $layout_operate_container.find('a').attr('href') || null;
                            if (url == null || url == 'javascript:;') {
                                window.location.reload();
                            } else {
                                window.location.href = url;
                            }
                        }, 1500);
                    } else {
                        // view：不刷新、不跳转
                        $this.button('reset');
                    }
                } else {
                    $this.button('reset');
                    Prompt(res.msg);
                }
            },
            error: function (xhr, type) {
                $this.button('reset');
                var msg = HtmlToString(xhr.responseText) || (window['lang_error_text'] || '异常错误');
                Prompt(msg, null, 30);
            }
        });
    });
});


/**
 * 读取文章配置弹层已选 article_ids
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    description
 */
function OffcanvasModuleConfigArticleIds () {
    return $offcanvas_config_article.find('input[name="article_ids"]').val() || '';
}

/**
 * 模块-文章已选列表项 HTML
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    配置弹层内文章列表预览
 * @param   {[array]}         data [文章列表]
 */
function ModuleConfigArticleItemContentHtml (data) {
    var html = '';
    if ((data || null) != null && data.length > 0) {
        for (var i in data) {
            var cover = data[i]['cover'] || '';
            // 有真实封面才展示，占位图不算
            if (!cover && (data[i]['images'] || null) != null && String(data[i]['images']).indexOf('default-images') == -1) {
                cover = data[i]['images'];
            }
            var url = data[i]['article_url'] || data[i]['url'] || 'javascript:;';
            var title = data[i]['title'] || '';
            var title_style = ((data[i]['title_color'] || null) == null) ? '' : 'color:' + data[i]['title_color'] + ';';
            html += '<li class="am-radius" data-aid="' + data[i]['id'] + '">';
            html += '<div class="config-article-item am-cf">';
            if (cover) {
                html += '<a href="' + url + '" target="_blank" class="config-article-cover" title="' + title + '"><img src="' + cover + '" alt="' + title + '" class="am-radius" /></a>';
            }
            html += '<div class="config-article-body">';
            html += '<a href="' + url + '" target="_blank" class="config-article-title am-text-truncate" title="' + title + '" style="' + title_style + '">' + title + '</a>';
            if ((data[i]['add_time'] || null) != null) {
                html += '<p class="config-article-time am-text-truncate">' + data[i]['add_time'] + '</p>';
            }
            html += '</div>';
            html += '<a href="javascript:;" class="config-article-item-del" title="' + ($layout.data('delete-title') || '删除') + '"><i class="iconfont icon-close-line"></i></a>';
            html += '</div></li>';
        }
    }
    return html;
}

/**
 * 文章模块标题+元信息 HTML（时间/阅读量）
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    开关控制元信息是否与标题同行及是否展示
 * @param   {[object]}        item [文章项]
 * @param   {[object]}        data [模块配置]
 */
function ModuleArticleTitleHtml (item, data) {
    data = data || {};
    var link = item['article_url'] || item['url'] || 'javascript:;';
    // 开关控制是否与标题同行；勾选控制是否展示
    var show_info = ModuleArticleFlagValue(data, 'article_is_show_info');
    var show_time = ModuleArticleFlagValue(data, 'article_is_show_time');
    var show_access = ModuleArticleFlagValue(data, 'article_is_show_access');
    var has_meta = (show_time == 1 || show_access == 1);
    var title_line = parseInt(data.article_title_line || 1, 10) === 2 ? 2 : 1;
    var title_size = parseInt(data.article_title_font_size || 0, 10);
    var title_align = data.article_title_align || 'left';
    if (['left', 'center', 'right'].indexOf(title_align) == -1) {
        title_align = 'left';
    }
    var title_class = 'module-article-title ' + ((title_line === 2) ? 'module-article-title-line-2' : 'am-text-truncate');
    if (title_size > 0) {
        title_class += ' module-article-title-custom-size';
    }
    var title_size_style = 'text-align:' + title_align + ';' + ((title_size > 0) ? ('font-size:' + Math.min(title_size, 100) + 'px;line-height:1.4;') : '') + LayoutTextBoldStyle(data, 'article_title_bold');
    var title_color_style = ModuleGoodsTextStyle(data, '', 'article_title_color');
    if (title_color_style.indexOf('color:') < 0 && (item['title_color'] || null) != null && /^(#([0-9a-fA-F]{3,8})|(rgb|rgba|hsl|hsla)\([0-9.,%\s]+\))$/.test($.trim(String(item['title_color'])))) {
        title_color_style += 'color:' + $.trim(String(item['title_color'])) + ';';
    }
    var time_style = ModuleArticleMetaTextStyle(data, 'article_time_font_size', 'article_time_color');
    var access_style = ModuleArticleMetaTextStyle(data, 'article_access_font_size', 'article_access_color');
    var meta_class = 'module-article-meta';
    if (has_meta) {
        meta_class += (show_info == 1) ? ' module-article-meta-with-info' : ' module-article-meta-info-alone';
    }
    var html = '<div class="' + meta_class + '">';
    html += '<p class="' + title_class + '" style="' + title_size_style + '"><a href="' + link + '" target="_blank" style="' + title_color_style + '">' + (item['title'] || '') + '</a></p>';
    if (has_meta) {
        html += '<div class="module-article-meta-row">';
        if (show_time == 1) {
            html += '<span class="module-article-time" style="' + time_style + '">' + (item['add_time'] || '') + '</span>';
        }
        if (show_access == 1) {
            html += '<span class="module-article-access" style="' + access_style + '"><i class="iconfont icon-eye" style="' + access_style + '"></i><em style="' + access_style + '">' + (item['access_count'] || 0) + '</em></span>';
        }
        html += '</div>';
    }
    html += '</div>';
    return html;
}

/**
 * 文章时间、浏览数文字样式（字号变大时行高跟着变）
 */
function ModuleArticleMetaTextStyle (data, size_key, color_key) {
    var style = ModuleGoodsTextStyle(data, size_key, color_key);
    if (style.indexOf('font-size:') >= 0 && style.indexOf('line-height:') < 0) {
        style += 'line-height:1.4;';
    }
    return style;
}

/**
 * 文章模块开关字段取值（0/1）
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    checkbox 可能是数组；未配置默认关闭
 * @param   {[object]}        data [配置]
 * @param   {[string]}        key  [字段名]
 */
function ModuleArticleFlagValue (data, key) {
    var v = data[key];
    if ($.isArray(v)) {
        v = v[0];
    }
    // 未配置默认关闭
    if (v === undefined || v === null || v === '') {
        return 0;
    }
    return parseInt(v || 0, 10) === 1 ? 1 : 0;
}

/**
 * 是否展示文章封面
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    description
 * @param   {[object]}        data [配置]
 */
function ModuleArticleIsShowCover (data) {
    return ModuleArticleFlagValue(data, 'article_is_show_cover');
}

/**
 * 是否仅取有封面的文章
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    description
 * @param   {[object]}        data [配置]
 */
function ModuleArticleIsOnlyCover (data) {
    return ModuleArticleFlagValue(data, 'article_is_only_cover');
}

/**
 * 文章封面图 HTML
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    占位图不算有效封面
 * @param   {[object]}        item         [文章项]
 * @param   {[object]}        media_fixed  [媒体固定样式]
 * @param   {[string]}        link         [跳转链接]
 * @param   {[string]}        extra_class  [额外 class，如 am-fl]
 */
function ModuleArticleCoverHtml (item, media_fixed, link, extra_class, opt) {
    var cover = item['cover'] || '';
    if (!cover && (item['images'] || null) != null && String(item['images']).indexOf('default-images') == -1) {
        cover = item['images'];
    }
    if (!cover) {
        return '';
    }
    opt = opt || {};
    var style = media_fixed.media_container_style || '';
    var box_cls = (extra_class || '') + ' ' + (media_fixed.media_container_ent || '');
    var img_cls = media_fixed.media_ent || '';
    var img_style = style;
    if (opt.isolate_photo === true && extra_class !== 'am-fl') {
        style = String(style).replace(/(^|;)\s*(max-)?(width|height)\s*:[^;]*/ig, '');
        style += 'position:relative;display:block;width:100%;height:0;padding-bottom:100%;overflow:hidden;box-sizing:content-box;';
        img_style = 'position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:center center;';
        box_cls = 'dmc-photo-box';
        img_cls = 'dmc-photo';
    }
    return '<a href="' + (link || 'javascript:;') + '" target="_blank" class="' + $.trim(box_cls) + '" style="' + style + '">' +
        '<img src="' + cover + '" alt="' + (item['title'] || '') + '" class="' + img_cls + '" style="' + img_style + '" />' +
        '</a>';
}

/**
 * 模块-文章处理（保存）
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2026-11-24
 * @desc    按指定文章/分类拉数据，生成列表/滚动/左图右文预览并写入 frontend_config
 * @param   {[object]}        data [表单数据]
 */
function FormBackModuleConfigArticleHandle (data) {
    var doc = $offcanvas_config_article.attr('data-doc') || null;
    if (doc == null) {
        Prompt($layout.data('module-tab-tips') || '模块标记有误');
        return false;
    }

    var article_ids = '';
    var category_id = 0;
    switch (data.article_data_type) {
        case 'article':
            if ((data.article_ids || null) == null) {
                Prompt($layout.data('choice-article-tips') || '请选择文章');
                return false;
            }
            article_ids = data.article_ids;
            break;
        case 'category':
            var $article_cat = $offcanvas_config_article.find('select[name="article_category_id"]');
            var article_cat_ids = $article_cat.val() || [];
            if (!$.isArray(article_cat_ids)) {
                article_cat_ids = (article_cat_ids === '' || article_cat_ids == null) ? [] : [article_cat_ids];
            }
            var article_cat_list = [];
            $article_cat.find('option:selected').each(function () {
                var aid = parseInt($(this).val(), 10);
                if (aid > 0) {
                    article_cat_list.push({ id: aid, name: $(this).data('name') || $(this).text() || '' });
                }
            });
            if (!article_cat_list.length) {
                Prompt($layout.data('choice-article-category-tips') || '请选择文章分类');
                return false;
            }
            var article_id_list = [];
            for (var ai in article_cat_list) {
                article_id_list.push(article_cat_list[ai].id);
            }
            category_id = article_id_list.join(',');
            data.article_category_id = category_id;
            data.article_category_value = encodeURIComponent(JSON.stringify(article_cat_list));
            $offcanvas_config_article.find('input[name="article_category_value"]').val(data.article_category_value);
            break;
        default:
            Prompt(($layout.data('data-type-tips') || '数据类型有误') + '[' + data.article_data_type + ']');
            return false;
    }

    data.article_is_show_cover = ModuleArticleIsShowCover(data);
    data.article_is_only_cover = ModuleArticleIsOnlyCover(data);
    data.article_is_show_info = ModuleArticleFlagValue(data, 'article_is_show_info');
    data.article_is_show_time = ModuleArticleFlagValue(data, 'article_is_show_time');
    data.article_is_show_access = ModuleArticleFlagValue(data, 'article_is_show_access');
    data.article_title_line = parseInt(data.article_title_line || 1, 10) === 2 ? 2 : 1;
    data.article_title_bold = ModuleArticleFlagValue(data, 'article_title_bold');
    if (['left', 'center', 'right'].indexOf(data.article_title_align || '') == -1) {
        data.article_title_align = 'left';
    }

    var $this = $offcanvas_config_article.find('button[type="submit"]');
    var url = $offcanvas_config_article.data('data-url');
    $this.button('loading');
    $.ajax({
        url: RequestUrlHandle(url),
        type: 'post',
        data: LayoutBusinessParams({
            "data_type": data.article_data_type,
            "article_ids": article_ids,
            "category_id": category_id,
            "order_by_type": data.article_order_by_type || 0,
            "order_by_rule": data.article_order_by_rule || 0,
            "order_limit_number": data.article_order_limit_number || 10,
            "is_only_cover": data.article_is_only_cover
        }),
        dataType: 'json',
        success: function (res) {
            $this.button('reset');
            if (res['code'] == 0) {
                if ((res.data || null) != null && res.data.length > 0) {
                    var list = res.data;
                    var sm = data.view_list_number_sm || 2;
                    var md = data.view_list_number_md || 5;
                    var lg = data.view_list_number_lg || 5;
                    var margin = data.style_margin || 0;
                    var style = StyleBaseHandle(data, 'style_module_');
                    var rules = {
                        margin: { value: "{var}px 0 0 {var}px", var: "{var}" }
                    };
                    var item_style = StyleBaseHandle(data, 'style_', rules) + LayoutGoodsItemBackgroundStyle(data);
                    var show_style = data.view_list_show_style || 'routine';
                    var show_cover = data.article_is_show_cover;
                    if (show_cover == 1 && show_style == 'leftright') {
                        if (!parseInt(data.style_media_fixed_width || 0)) {
                            data.style_media_fixed_width = 100;
                        }
                        if (!parseInt(data.style_media_fixed_height || 0)) {
                            data.style_media_fixed_height = 100;
                        }
                    }
                    var media_fixed = MediaFixedHandle(data);
                    var $doc = $(doc);
                    var item_html = '';
                    for (var i in list) {
                        var link = list[i]['article_url'] || list[i]['url'] || 'javascript:;';
                        var cover_html = show_cover == 1 ? ModuleArticleCoverHtml(list[i], media_fixed, link, '') : '';
                        item_html += '<li><div class="module-item" style="' + item_style + '">' +
                            cover_html +
                            '<div class="item-bottom">' + ModuleArticleTitleHtml(list[i], data) + '</div>' +
                            '</div></li>';
                    }

                    var html = '<div class="module-article-container" style="' + style + '">';
                    var option = {};
                    var nav_dot_ent = ''; var nav_pack_css = '';
                    var list_ent = '';
                    var item_right_style = '';
                    switch (show_style) {
                        case 'rolling':
                            var show_style_value = ViewRollingShowStyleValueHandle(data.view_list_show_style_value);
                            var nav_pack = LayoutRollingNavPack(show_style_value);
            nav_dot_ent = nav_pack.cls;
            nav_pack_css = nav_pack.css;
                            html += '<div class="am-slider am-slider-default am-slider-carousel module-article-content ' + nav_dot_ent + '" style="' + (nav_pack_css || '') + '">';
                            html += '<ul class="am-slides module-list-content">';
                            html += item_html;
                            html += '</ul></div>';
                            option = {
                                itemWidth: show_style_value.item_width,
                                itemMargin: show_style_value.item_margin,
                                slideshow: show_style_value.is_auto_play,
                                slideshowSpeed: (parseInt(show_style_value.auto_play_interval || 3, 10) || 3) * 1000,
                                controlNav: nav_pack.control
                            };
                            break;
                        case 'leftright':
                            var style_media_fixed_width = parseInt(data.style_media_fixed_width || 0);
                            item_right_style = (show_cover == 1 && style_media_fixed_width > 0)
                                ? ('margin-left:10px;width: calc(100% - ' + (style_media_fixed_width + 10) + 'px);')
                                : '';
                            var avg_lr = (margin > 0) ? 'module-list-content-avg-' + margin : '';
                            list_ent = avg_lr + ' module-list-sm-' + sm + ' module-list-md-' + md + ' module-list-lg-' + lg + ' ';
                            html += '<ul class="module-article-content module-list-content is-leftright ' + list_ent + '">';
                            for (var j in list) {
                                var link2 = list[j]['article_url'] || list[j]['url'] || 'javascript:;';
                                var cover_html2 = show_cover == 1 ? ModuleArticleCoverHtml(list[j], media_fixed, link2, 'am-fl') : '';
                                html += '<li><div class="module-item" style="' + item_style + '">' +
                                    cover_html2 +
                                    '<div class="' + (cover_html2 ? 'am-fl' : '') + '" style="' + item_right_style + '">' + ModuleArticleTitleHtml(list[j], data) + '</div>' +
                                    '</div></li>';
                            }
                            html += '</ul>';
                            break;
                        default:
                            var avg = (margin > 0) ? 'module-list-content-avg-' + margin : '';
                            list_ent = avg + ' module-list-sm-' + sm + ' module-list-md-' + md + ' module-list-lg-' + lg + ' ';
                            html += '<ul class="module-article-content module-list-content ' + list_ent + '">';
                            html += item_html;
                            html += '</ul>';
                            break;
                    }
                    html += '</div>';

                    if (data.article_data_type == 'article') {
                        data['data_list'] = list;
                    }
                    $doc.html(html);
                    data['frontend_config'] = {
                        style: style + (nav_pack_css || ''),
                        item_style: item_style,
                        item_right_style: item_right_style,
                        nav_dot_ent: nav_dot_ent,
                        nav_css: nav_pack_css || '',
                        list_ent: list_ent,
                        media_fixed: media_fixed,
                        article_title_line: data.article_title_line,
                        article_title_align: data.article_title_align,
                        article_title_font_size: data.article_title_font_size || '',
                        article_title_color: data.article_title_color || '',
                        article_title_bold: data.article_title_bold,
                        article_time_font_size: data.article_time_font_size || '',
                        article_time_color: data.article_time_color || '',
                        article_access_font_size: data.article_access_font_size || '',
                        article_access_color: data.article_access_color || ''
                    };
                    LayoutModuleSaveFinish($doc, data);
                    if (JSON.stringify(option) !== '{}') {
                        $doc.find('.am-slider').flexslider(option);
                    }
                    $offcanvas_config_article.modal('close');
                } else {
                    Prompt($layout.data('article-data-empty-tips') || '文章信息为空');
                }
            } else {
                Prompt(res.msg);
            }
        },
        error: function () {
            $this.button('reset');
            Prompt(window['lang_error_text'] || '异常错误');
        }
    });
}

/**
 * 从已保存配置里取出文章分类 id
 * article_category_value 优先；没有时再用逗号分隔的 article_category_id
 */
function LayoutArticleCategoryIds (json) {
    var ids = [];
    if (!json) {
        return ids;
    }
    if ((json.article_category_value || null) != null && json.article_category_value !== '') {
        var category = null;
        var raw = json.article_category_value;
        if (typeof raw === 'string') {
            try {
                category = JSON.parse(decodeURIComponent(raw));
            } catch (e1) {
                try {
                    category = JSON.parse(raw);
                } catch (e2) {
                    category = null;
                }
            }
        } else if ($.isArray(raw)) {
            category = raw;
        }
        if (category && category.length) {
            for (var i in category) {
                if (category[i] && category[i]['id']) {
                    ids.push(String(category[i]['id']));
                }
            }
        }
    }
    if (!ids.length && (json.article_category_id || null) != null && json.article_category_id !== '') {
        var raw_ids = json.article_category_id;
        if ($.isArray(raw_ids)) {
            for (var j in raw_ids) {
                ids.push(String(raw_ids[j]));
            }
        } else {
            ids = String(raw_ids).split(',');
        }
    }
    var clean = [];
    for (var k in ids) {
        var id = String(ids[k] || '').replace(/^\s+|\s+$/g, '');
        if (id !== '' && id !== '0') {
            clean.push(id);
        }
    }
    return clean;
}

/**
 * 把已选文章分类勾回多选下拉
 * 必须在 FormDataFill 之后调用，否则会被逗号字符串覆盖
 */
function LayoutArticleCategorySelectFill ($config, json) {
    if (!$config || $config.length <= 0 || !json || (json.article_data_type || 'article') != 'category') {
        return;
    }
    var $cat = $config.find('select[name="article_category_id"]');
    if ($cat.length <= 0) {
        return;
    }
    var ids = LayoutArticleCategoryIds(json);
    $cat.find('option').prop('selected', false);
    for (var i in ids) {
        $cat.find('option').filter(function () {
            return String($(this).val()) === String(ids[i]);
        }).prop('selected', true);
    }
    $cat.trigger('chosen:updated');
}

// ---------- 文章模块：弹层回填与选择交互 ----------
$(function () {
    // 打开模块配置时回填文章/分类数据与 tab
    $(document).on('layout-module-config-fill-article', function (e, $config, json) {
        var article_data_type = json.article_data_type || 'article';
        var $cat = $config.find('select[name="article_category_id"]');
        switch (article_data_type) {
            case 'article':
                $config.find('.config-article-list').html(ModuleConfigArticleItemContentHtml(json.data_list));
                $cat.find('option').prop('selected', false);
                $config.find('input[name="article_category_value"]').val('');
                break;
            case 'category':
                LayoutArticleCategorySelectFill($config, json);
                $config.find('.config-article-list').html('');
                $config.find('input[name="article_ids"]').val('');
                break;
        }
        if (article_data_type != 'category') {
        $cat.trigger('chosen:updated');
        }

        var index = 0;
        $config.find('.am-tabs-nav li').each(function (k) {
            if ($(this).find('a').data('value') == article_data_type) {
                index = k;
            }
        });
        $config.find('.am-tabs-nav li').removeClass('am-active');
        $config.find('.am-tabs-nav li').eq(index).addClass('am-active');
        $config.find('.am-tabs-bd .am-tab-panel').removeClass('am-active');
        $config.find('.am-tabs-bd .am-tab-panel').eq(index).addClass('am-active');
    });

    // 打开文章选择弹窗
    $offcanvas_config_article.on('click', '.form-view-choice-container-submit', function () {
        $popup_article_select.removeData('target-card');
        var value = $(this).parents('.form-view-choice-container').data('value');
        if (value == 'article') {
            var article_ids = OffcanvasModuleConfigArticleIds();
            $popup_article_select.attr('data-article-ids', article_ids);
            LayoutOffcanvasChildOpen($popup_article_select);
            $popup_article_select.modal({ closeViaDimmer: false });
            if ($popup_article_select.find('.article-list-container ul li').length == 0) {
                $popup_article_select.find('.forth-selection-container .search-submit').trigger('click');
            }
        }
    });

    // 分类下拉同步到 article_category_value 隐藏域
    $offcanvas_config_article.on('change', 'select[name="article_category_id"]', function () {
        var list = [];
        $(this).find('option:selected').each(function () {
            var id = parseInt($(this).val(), 10);
            if (id > 0) {
                list.push({ id: id, name: $(this).data('name') || $(this).text() || '' });
            }
        });
        $offcanvas_config_article.find('input[name="article_category_value"]').val(list.length ? encodeURIComponent(JSON.stringify(list)) : '');
    });

    // 移除已选文章并同步 article_ids
    $(document).on('click', '#offcanvas-module-config-article .config-article-list li a.config-article-item-del, #offcanvas-module-config-article-tabs .config-article-list li a.config-article-item-del', function () {
        var value = $(this).closest('li').data('aid');
        var $card = $(this).closest('.config-goods-tab-card');
        var $input = $card.length ? $card.find('.tab-article-ids') : $offcanvas_config_article.find('input[name="article_ids"]');
        var article_ids = $input.val() || null;
        if (article_ids != null) {
            article_ids = article_ids.split(',');
            for (var i in article_ids) {
                if (article_ids[i] == value) {
                    article_ids.splice(i, 1);
                }
            }
            article_ids = (article_ids.length > 0) ? article_ids.join(',') : '';
        }
        $input.val(article_ids || '');
        $(this).closest('li').remove();
    });

    // 指定文章 / 分类 tab 切换
    $offcanvas_config_article.on('click', '.am-tabs-nav a', function () {
        $offcanvas_config_article.find('input[name="article_data_type"]').val($(this).data('value') || 'article');
        if ($(this).data('value') == 'category') {
            $offcanvas_config_article.find('select[name="article_category_id"]').trigger('chosen:updated');
        }
    });

    // 展示模式：滚动弹窗 / 左图右文补默认宽高
    $(document).on('click', '#offcanvas-module-config-article input[name="view_list_show_style"], #offcanvas-module-config-article-tabs input[name="view_list_show_style"]', function () {
        $base_show_style_value_obj = $(this).parents('.config-view-show-style').find('input[name="view_list_show_style_value"]');
        var $root = $(this).closest('.module-offcanvas-container');
        var article_show_style = $(this).val();
        LayoutListStylePaddingOnShowStyle($root, 'style_', article_show_style);
        var $media_width = $root.find('input[name="style_media_fixed_width"]');
        var $media_height = $root.find('input[name="style_media_fixed_height"]');
        switch (article_show_style) {
            case 'rolling':
                LayoutRollingConfigModalOpen(ViewRollingShowStyleValueHandle($base_show_style_value_obj.val()));
                break;
            case 'leftright':
                if (!parseInt($media_width.val() || 0)) {
                    $media_width.val(100);
                }
                if (!parseInt($media_height.val() || 0)) {
                    $media_height.val(100);
                }
                break;
            default:
                $base_show_style_value_obj.val('');
        }
    });

    // 文章选择弹窗分页容器初始化
    $popup_article_select.find('.article-page-container').html(PageLibrary());
    // 文章选择弹窗：搜索 / 翻页请求列表
    $(document).on('click', '#popup-module-article-select .forth-selection-container .search-submit, #popup-module-article-select .pagelibrary li a', function () {
        var is_active = $(this).data('is-active') || 0;
        if (is_active == 1) {
            return false;
        }
        var page = $(this).data('page') || 1;
        var url = $popup_article_select.find('.forth-selection-container').data('search-url');
        var category_id = $popup_article_select.find('.forth-selection-form-category').val();
        var keywords = $popup_article_select.find('.forth-selection-form-keywords').val();
        var article_ids = $popup_article_select.attr('data-article-ids') || '';
        var $this = $(this);
        if ($this.hasClass('search-submit')) {
            $this.button('loading');
        }
        $('.article-list-container ul.article-select-list').html('<div class="table-no"><i class="am-icon-spinner am-icon-pulse"></i> ' + ($('.article-list-container').data('loading-msg')) + '</div>');
        $.ajax({
            url: RequestUrlHandle(url),
            type: 'post',
            data: LayoutBusinessParams({ "page": page, "category_id": category_id, "keywords": keywords, "article_ids": article_ids }),
            dataType: 'json',
            success: function (res) {
                $this.button('reset');
                if (res.code == 0) {
                    $('.article-list-container ul.article-select-list').html(res.data.data);
                    $('.article-page-container').html(PageLibrary(res.data.total, res.data.page_size, res.data.page, 4));
                } else {
                    Prompt(res.msg);
                    $('.article-list-container ul.article-select-list').html('<div class="table-no"><i class="am-icon-warning"></i> ' + res.msg + '</div>');
                }
            },
            error: function (xhr) {
                $this.button('reset');
                var msg = HtmlToString(xhr.responseText) || (window['lang_error_text'] || '异常错误');
                Prompt(msg, null, 30);
                $('.article-list-container ul.article-select-list').html('<div class="table-no"><i class="am-icon-warning"></i> ' + msg + '</div>');
            }
        });
    });

    // 文章选择弹窗：列表项加选 / 取消
    $(document).on('click', '.article-list-container .article-add-submit, .article-list-container .article-del-submit', function () {
        var article_ids = $popup_article_select.attr('data-article-ids') || null;
        article_ids = (article_ids == null) ? [] : article_ids.split(',');
        var $this = $(this);
        var type = $this.data('type');
        var $parent = $this.parents('li');
        var article_id = $parent.data('aid');
        var index = article_ids.indexOf(article_id.toString());
        if (index == -1) {
            article_ids.push(article_id);
        } else {
            article_ids.splice(index, 1);
        }
        $parent.find('.icon-submit-container').html($parent.data((type == 'add' ? 'del' : 'add') + '-html'));
        $popup_article_select.attr('data-article-ids', article_ids.join(','));
    });

    // 文章选择弹窗：确认回写到配置侧栏
    $popup_article_select.on('click', '.confirm-submit', function () {
        var article_ids = $popup_article_select.attr('data-article-ids') || null;
        if (article_ids == null || article_ids === '') {
            Prompt($layout.data('choice-article-tips') || '请选择文章');
            return false;
        }
        var $this = $(this);
        var url = $popup_article_select.find('.forth-selection-container').data('data-url');
        $this.button('loading');
        $.ajax({
            url: RequestUrlHandle(url),
            type: 'post',
            data: LayoutBusinessParams({ "data_type": "article", "article_ids": article_ids }),
            dataType: 'json',
            success: function (res) {
                $this.button('reset');
                if (res['code'] == 0) {
                    if ((res.data || null) != null && res.data.length > 0) {
                        var data = res.data;
                        var ids = data.map(function (e) { return e.id; }).join(',');
                        if ($popup_article_select.data('target-magic')) {
                            LayoutMagicCubeUse($offcanvas_config_data_magic_cube);
                            var magic_articles = data.map(function (e) {
                                return { id: e.id, title: e.title, cover: e.cover || '', images: e.images || '', article_url: e.article_url || e.url || 'javascript:;' };
                            });
                            var article_idx = $layout_magic_cube_state.selected;
                            var article_list = LayoutMagicCubeReadListFromForm();
                            if (article_list[article_idx]) {
                                article_list[article_idx].article_ids = ids;
                                article_list[article_idx].article_items = magic_articles;
                                article_list[article_idx].data_type = 'article';
                                LayoutMagicCubeWriteListToForm(article_list);
                            }
                            LayoutDataMagicRenderEditor();
                            LayoutMagicCubeRenderPreview();
                            $popup_article_select.removeData('target-magic');
                            $popup_article_select.removeData('target-card');
                            $popup_article_select.modal('close');
                            $popup_article_select.attr('data-article-ids', '');
                            return;
                        }
                        var $target = $popup_article_select.data('target-card');
                        if ($target && $target.length) {
                            $target.find('.tab-article-ids').val(ids);
                            $target.find('.config-article-list').html(ModuleConfigArticleItemContentHtml(data));
                        } else {
                        $offcanvas_config_article.find('input[name="article_ids"]').val(ids);
                        $offcanvas_config_article.find('.config-article-list').html(ModuleConfigArticleItemContentHtml(data));
                        }
                        $popup_article_select.removeData('target-card');
                        $popup_article_select.modal('close');
                        $popup_article_select.attr('data-article-ids', '');
                    } else {
                        Prompt($layout.data('article-data-empty-tips') || '文章信息为空');
                    }
                } else {
                    Prompt(res.msg);
                }
            },
            error: function (xhr) {
                $this.button('reset');
                Prompt(HtmlToString(xhr.responseText) || (window['lang_error_text'] || '异常错误'));
            }
        });
    });

    $popup_article_select.on('closed.modal.amui', function () {
        $popup_article_select.removeData('target-card');
        LayoutOffcanvasChildClose($popup_article_select);
    });
});

// request-value 别名（模板用不带 Handle 后缀的方法名）
var FormBackLayoutConfig = FormBackLayoutConfigHandle;
var FormBackModuleConfigImages = FormBackModuleConfigImagesHandle;
var FormBackModuleConfigManyImages = FormBackModuleConfigManyImagesHandle;
var FormBackModuleConfigImagesText = FormBackModuleConfigImagesTextHandle;
var FormBackModuleConfigImagesMagicCube = FormBackModuleConfigImagesMagicCubeHandle;
var FormBackModuleConfigDataMagicCube = FormBackModuleConfigDataMagicCubeHandle;
var FormBackModuleConfigVideo = FormBackModuleConfigVideoHandle;
var FormBackModuleConfigGoods = FormBackModuleConfigGoodsHandle;
var FormBackModuleConfigArticle = FormBackModuleConfigArticleHandle;
var FormBackModuleConfigArticleTabs = FormBackModuleConfigArticleTabsHandle;
var FormBackModuleConfigTitle = FormBackModuleConfigTitleHandle;
var FormBackModuleConfigCustom = FormBackModuleConfigCustomHandle;
var FormBackModuleConfigHotZone = FormBackModuleConfigHotZoneHandle;
var FormBackModuleConfigNotice = FormBackModuleConfigNoticeHandle;
var FormBackModuleConfigRichText = FormBackModuleConfigRichTextHandle;
var FormBackModuleConfigBorder = FormBackModuleConfigBorderHandle;
var FormBackModuleConfigHeight = FormBackModuleConfigHeightHandle;
var FormBackModuleConfigSearch = FormBackModuleConfigSearchHandle;
var FormBackModuleModalRollingConfig = FormBackModuleModalRollingConfigHandle;
var FormBackModuleModalListConfig = FormBackModuleModalListConfigHandle;
var FormBackModuleModalTitleKeywords = FormBackModuleModalTitleKeywordsHandle;
var FormBackModulePopupGoodsSearch = FormBackModulePopupGoodsSearchHandle;
