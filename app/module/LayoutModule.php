<?php
// +----------------------------------------------------------------------
// | ShopXO 国内领先企业级B2C免费开源电商系统
// +----------------------------------------------------------------------
// | Copyright (c) 2011~2099 http://shopxo.net All rights reserved.
// +----------------------------------------------------------------------
// | Licensed ( https://opensource.org/licenses/mit-license.php )
// +----------------------------------------------------------------------
// | Author: Devil
// +----------------------------------------------------------------------
namespace app\module;

use think\facade\Db;
use app\service\ResourcesService;
use app\service\GoodsService;
use app\service\GoodsCategoryService;
use app\service\ArticleService;
use app\service\I18nService;

/**
 * 布局自动化服务层
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2020-05-25
 * @desc    description
 */
class LayoutModule
{
    // 页面设计业务来源。默认 system，多商户页面赋值为 shop
    private static $layout_business = 'system';
    private static $layout_business_id = 0;

    /**
     * 写入当前这次页面处理的业务来源
     * @param   [array]          $params [layout_business, layout_business_id]
     */
    public static function LayoutBusinessContext($params = [])
    {
        $business = empty($params['layout_business']) ? 'system' : strval($params['layout_business']);
        self::$layout_business = ($business === 'shop') ? 'shop' : 'system';
        self::$layout_business_id = (self::$layout_business === 'shop') ? intval(empty($params['layout_business_id']) ? 0 : $params['layout_business_id']) : 0;
    }

    /**
     * 当前页面设计业务来源
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-12-08
     * @desc    description
     */
    public static function LayoutBusiness()
    {
        return self::$layout_business;
    }

    /**
     * 当前页面设计业务编号（多商户为店铺 id）
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-12-08
     * @desc    description
     */
    public static function LayoutBusinessId()
    {
        return intval(self::$layout_business_id);
    }

    /**
     * 取数参数补上业务来源
     * 编号只使用页面处理时写入的上下文，不采用请求里另行提交的编号
     * @param   [array]          $params [输入参数]
     */
    private static function LayoutBusinessFill(&$params)
    {
        $business = (isset($params['layout_business']) && $params['layout_business'] !== '') ? strval($params['layout_business']) : strval(input('layout_business'));
        if($business === '')
        {
            $business = self::$layout_business;
        }
        $params['layout_business'] = ($business === 'shop') ? 'shop' : 'system';
        $params['layout_business_id'] = intval(self::$layout_business_id);
    }

    /**
     * 静态配置数据
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2023-03-23
     * @desc    description
     * @param   [string]          $key [配置key]
     */
    public static function ConstData($key)
    {
        $lang_border = MyLang('layout.border_style_type_list');
        $lang_goods_view = MyLang('layout.goods_view_list_show_style');
        $lang_article_view = MyLang('layout.article_view_list_show_style');
        $lang_many_images_view = MyLang('layout.many_images_view_list_show_style');
        $lang_images_text_view = MyLang('layout.images_text_view_list_show_style');
        $lang_images_magic_cube_view = MyLang('layout.images_magic_cube_view_list_show_style');
        $data = [
            // 边线样式类型
            'border_style_type_list' => [
                'solid'     => $lang_border['solid'],
                'dashed'    => $lang_border['dashed'],
                'dotted'    => $lang_border['dotted'],
                'double'    => $lang_border['double'],
            ],
            // 商品样式类型
            'goods_view_list_show_style' => [
                'routine'   => $lang_goods_view['routine'],
                'leftright' => $lang_goods_view['leftright'],
                'rolling'   => $lang_goods_view['rolling'],
            ],
            // 文章样式类型（对齐商品：常规 / 左图右文 / 滚动）
            'article_view_list_show_style' => [
                'routine'   => empty($lang_article_view['routine']) ? $lang_goods_view['routine'] : $lang_article_view['routine'],
                'leftright' => empty($lang_article_view['leftright']) ? $lang_goods_view['leftright'] : $lang_article_view['leftright'],
                'rolling'   => empty($lang_article_view['rolling']) ? $lang_goods_view['rolling'] : $lang_article_view['rolling'],
            ],
            // 多图样式类型
            'many_images_view_list_show_style' => [
                'routine'   => $lang_many_images_view['routine'],
                'rolling'   => $lang_many_images_view['rolling'],
                'list'      => $lang_many_images_view['list'],
            ],
            // 图文样式类型
            'images_text_view_list_show_style' => [
                'updown'    => $lang_images_text_view['updown'],
                'leftright' => $lang_images_text_view['leftright'],
                'rolling'   => $lang_images_text_view['rolling'],
            ],
            // 图片魔方样式类型（对齐 DIY：iconfont 预设 + 自由组合）
            'images_magic_cube_view_list_show_style' => [
                'w2'       => $lang_images_magic_cube_view['w2'],
                'h2'       => $lang_images_magic_cube_view['h2'],
                'h3'       => $lang_images_magic_cube_view['h3'],
                't2b1'     => $lang_images_magic_cube_view['t2b1'],
                't1b2'     => $lang_images_magic_cube_view['t1b2'],
                'l1r2'     => $lang_images_magic_cube_view['l1r2'],
                'l2r1'     => $lang_images_magic_cube_view['l2r1'],
                'g4'       => $lang_images_magic_cube_view['g4'],
                't2b3'     => $lang_images_magic_cube_view['t2b3'],
                'l1rt1rb2' => $lang_images_magic_cube_view['l1rt1rb2'],
                'g1'       => $lang_images_magic_cube_view['g1'],
                'free'     => $lang_images_magic_cube_view['free'],
            ],
            // 图片魔方 iconfont 映射
            'images_magic_cube_view_list_show_style_icon' => [
                'w2'       => 'icon-magic-w-2',
                'h2'       => 'icon-magic-h-2',
                'h3'       => 'icon-magic-h-3',
                't2b1'     => 'icon-magic-t2-b1',
                't1b2'     => 'icon-magic-t1-b2',
                'l1r2'     => 'icon-magic-l1-r2',
                'l2r1'     => 'icon-magic-l2-r1',
                'g4'       => 'icon-magic-2x2',
                't2b3'     => 'icon-magic-t2-b3',
                'l1rt1rb2' => 'icon-magic-l1-rt1-rb2',
                'g1'       => 'icon-magic-1',
                'free'     => 'icon-magic-4x4',
            ],

        ];
        return isset($data[$key]) ? $data[$key] : [];
    }

    /**
     * 轮播指示器和切换效果
     * rolling：图文/商品/文章滚动。banner：多图单张轮播
     */
    public static function CarouselNavPack($arr = [], $kind = 'rolling')
    {
        $arr = is_array($arr) ? $arr : [];
        $styles = ['none', 'dot', 'number', 'line', 'progress'];
        $nav = isset($arr['nav_style']) ? strval($arr['nav_style']) : '';
        $on = isset($arr['is_nav_dot']) && !in_array($arr['is_nav_dot'], [0, '0', false, '', null], true);
        if(!in_array($nav, $styles, true))
        {
            $nav = ($kind === 'banner') ? 'dot' : ($on ? 'dot' : 'none');
        }
        if($kind !== 'banner')
        {
            if(!$on)
            {
                $nav = 'none';
            }
            else if($nav === 'none')
            {
                $nav = 'dot';
            }
        }
        $stage = ['fade', 'flip', 'zoom', 'rise', 'cover', 'cube', 'card'];
        $motions = ($kind === 'banner') ? array_merge(['slide'], $stage) : ['slide', 'center'];
        $motion = isset($arr['motion']) ? strval($arr['motion']) : 'slide';
        if(!in_array($motion, $motions, true))
        {
            $motion = 'slide';
        }
        $cls = [];
        if($nav === 'none')
        {
            $cls[] = 'slides-rolling-not-dot';
        }
        else
        {
            $cls[] = 'layout-nav-'.$nav;
        }
        if($motion === 'center')
        {
            $cls[] = 'layout-motion-center';
        }
        if(in_array($motion, $stage, true))
        {
            $cls[] = 'layout-motion-'.$motion;
            if($motion === 'flip')
            {
                $flip = isset($arr['flip_dir']) ? strval($arr['flip_dir']) : 'x';
                if($flip === 'y')
                {
                    $cls[] = 'layout-flip-y';
                }
            }
            if(in_array($motion, ['cover', 'cube', 'card'], true))
            {
                $dir = isset($arr['motion_dir']) ? strval($arr['motion_dir']) : 'rtl';
                if(!in_array($dir, ['ltr', 'rtl', 'ttb', 'btt'], true))
                {
                    $dir = 'rtl';
                }
                $cls[] = 'layout-dir-'.$dir;
            }
        }
        $positions = ['tl', 'tc', 'tr', 'ml', 'mr', 'bl', 'bc', 'br'];
        $pos = isset($arr['nav_position']) ? strval($arr['nav_position']) : '';
        if(!in_array($pos, $positions, true))
        {
            $pos = ($nav === 'number') ? 'br' : 'bc';
        }
        if($nav !== 'none')
        {
            $cls[] = 'layout-nav-pos-'.$pos;
        }
        return [
            'class'     => implode(' ', $cls),
            'css'       => self::CarouselNavCssVars($arr),
            'control'   => $nav !== 'none',
            'motion'    => $motion,
            'animation' => in_array($motion, $stage, true) ? 'fade' : 'slide',
        ];
    }

    public static function CarouselBannerPack($config = [])
    {
        $config = is_array($config) ? $config : [];
        $nav = isset($config['carousel_nav_style']) ? strval($config['carousel_nav_style']) : 'dot';
        return self::CarouselNavPack([
            'nav_style'         => $nav,
            'is_nav_dot'        => ($nav === 'none') ? 0 : 1,
            'motion'            => isset($config['carousel_motion']) ? $config['carousel_motion'] : 'slide',
            'nav_color'         => isset($config['carousel_nav_color']) ? $config['carousel_nav_color'] : '',
            'nav_active_color'  => isset($config['carousel_nav_active_color']) ? $config['carousel_nav_active_color'] : '',
            'nav_size'          => isset($config['carousel_nav_size']) ? $config['carousel_nav_size'] : '',
            'nav_width'         => isset($config['carousel_nav_width']) ? $config['carousel_nav_width'] : '',
            'nav_height'        => isset($config['carousel_nav_height']) ? $config['carousel_nav_height'] : '',
            'nav_gap'           => isset($config['carousel_nav_gap']) ? $config['carousel_nav_gap'] : '',
            'nav_radius'        => isset($config['carousel_nav_radius']) ? $config['carousel_nav_radius'] : '',
            'nav_pad'           => isset($config['carousel_nav_pad']) ? $config['carousel_nav_pad'] : '',
            'nav_border_width'  => isset($config['carousel_nav_border_width']) ? $config['carousel_nav_border_width'] : '',
            'nav_border_color'  => isset($config['carousel_nav_border_color']) ? $config['carousel_nav_border_color'] : '',
            'nav_position'      => isset($config['carousel_nav_position']) ? $config['carousel_nav_position'] : '',
            'nav_inset'         => (isset($config['carousel_nav_inset']) && $config['carousel_nav_inset'] !== '' && is_numeric($config['carousel_nav_inset'])) ? $config['carousel_nav_inset'] : 10,
            'nav_text_color'    => isset($config['carousel_nav_text_color']) ? $config['carousel_nav_text_color'] : '',
            'nav_text_active_color' => isset($config['carousel_nav_text_active_color']) ? $config['carousel_nav_text_active_color'] : '',
            'nav_font_size'     => isset($config['carousel_nav_font_size']) ? $config['carousel_nav_font_size'] : '',
            'nav_font_active_size' => isset($config['carousel_nav_font_active_size']) ? $config['carousel_nav_font_active_size'] : '',
            'is_auto_play'      => isset($config['carousel_autoplay']) ? $config['carousel_autoplay'] : 1,
            'auto_play_interval'=> self::CarouselInterval($config),
            'play_speed'        => isset($config['carousel_speed']) ? $config['carousel_speed'] : 600,
            'flip_dir'          => (isset($config['carousel_flip_dir']) && $config['carousel_flip_dir'] === 'y') ? 'y' : 'x',
            'motion_dir'        => (isset($config['carousel_motion_dir']) && in_array($config['carousel_motion_dir'], ['ltr', 'rtl', 'ttb', 'btt'], true)) ? $config['carousel_motion_dir'] : 'rtl',
        ], 'banner');
    }

    public static function CarouselBannerClass($config = [])
    {
        return self::CarouselBannerPack($config)['class'];
    }

    public static function CarouselBannerCss($config = [])
    {
        return self::CarouselBannerPack($config)['css'];
    }

    public static function CarouselBannerAnimation($config = [])
    {
        return self::CarouselBannerPack($config)['animation'];
    }

    public static function CarouselInterval($config = [])
    {
        $config = is_array($config) ? $config : [];
        $interval = isset($config['carousel_interval']) ? intval($config['carousel_interval']) : 3;
        if($interval < 1 || $interval > 30)
        {
            $interval = 3;
        }
        return $interval;
    }

    public static function CarouselBannerOption($config = [])
    {
        $config = is_array($config) ? $config : [];
        $pack = self::CarouselBannerPack($config);
        $speed = isset($config['carousel_speed']) ? intval($config['carousel_speed']) : 600;
        if($speed < 200 || $speed > 6000)
        {
            $speed = 600;
        }
        $auto = !isset($config['carousel_autoplay']) || !in_array($config['carousel_autoplay'], [0, '0', false], true);
        $opt = [
            'directionNav'    => false,
            'slideshow'       => $auto,
            'slideshowSpeed'  => self::CarouselInterval($config) * 1000,
            'animationSpeed'  => $speed,
            'animationLoop'   => true,
        ];
        if($pack['animation'] === 'fade')
        {
            $opt['animation'] = 'fade';
        }
        else
        {
            $dir = (isset($config['carousel_motion_dir']) && in_array($config['carousel_motion_dir'], ['ltr', 'rtl', 'ttb', 'btt'], true)) ? $config['carousel_motion_dir'] : 'rtl';
            if($dir === 'ttb' || $dir === 'btt')
            {
                $opt['direction'] = 'vertical';
            }
            if($dir === 'ltr' || $dir === 'ttb')
            {
                $opt['reverse'] = true;
            }
        }
        return json_encode($opt, JSON_UNESCAPED_UNICODE);
    }

    public static function CarouselNavClass($arr = [])
    {
        $pack = self::CarouselNavPack($arr);
        return $pack['class'];
    }

    /**
     * 模块动画 class
     * 悬停和循环由样式按电脑指针判断，手机网页只留下入场
     * @param   [array]          $config [模块配置]
     */
    public static function AnimClass($config = [])
    {
        if(!is_array($config))
        {
            return '';
        }
        $pick = function($value, $allow)
        {
            $value = is_string($value) ? trim($value) : '';
            return in_array($value, $allow, true) ? $value : '';
        };
        $enter_allow = ['fade', 'up', 'down', 'left', 'right', 'zoomin', 'zoomout', 'flip', 'bounce', 'unfold'];
        $hover_allow = ['zoom', 'zoomout', 'float', 'press', 'shake', 'rotate', 'flip', 'tilt', 'shine', 'border', 'underline', 'color'];
        $loop = $pick(isset($config['anim_loop']) ? $config['anim_loop'] : '', ['breath', 'float', 'swing', 'shine']);
        $parts = ['module', 'tab', 'item', 'image', 'title', 'desc', 'vice', 'button'];
        $speeds = ['fast', 'mid', 'slow'];
        $hover_part_allow = [
            'module' => ['zoom', 'zoomout', 'float', 'press', 'shake', 'rotate', 'flip', 'tilt', 'shine'],
            'item'   => ['zoom', 'zoomout', 'float', 'press', 'shake', 'rotate', 'flip', 'tilt', 'shine', 'border'],
            'image'  => ['zoom', 'zoomout', 'float', 'press', 'shake', 'rotate', 'flip', 'tilt', 'shine'],
            'title'  => ['zoom', 'zoomout', 'float', 'press', 'shake', 'rotate', 'flip', 'tilt', 'underline', 'color'],
            'desc'   => ['zoom', 'zoomout', 'float', 'press', 'shake', 'rotate', 'flip', 'tilt', 'underline', 'color'],
            'vice'   => ['zoom', 'zoomout', 'float', 'press', 'shake', 'rotate', 'flip', 'tilt', 'underline', 'color'],
            'button' => ['zoom', 'zoomout', 'float', 'press', 'shake', 'rotate', 'flip', 'tilt', 'shine', 'border', 'color'],
            'tab'    => ['zoom', 'zoomout', 'float', 'press', 'shake', 'rotate', 'flip', 'tilt', 'shine', 'underline', 'color', 'border'],
        ];
        $has_part = false;
        foreach($parts as $part)
        {
            if(array_key_exists('anim_enter_'.$part, $config) || array_key_exists('anim_hover_'.$part, $config))
            {
                $has_part = true;
                break;
            }
        }
        $moves = [];
        if($has_part)
        {
            foreach($parts as $part)
            {
                $moves[] = [
                    'part'        => $part,
                    'enter'       => $pick(isset($config['anim_enter_'.$part]) ? $config['anim_enter_'.$part] : '', $enter_allow),
                    'hover'       => $pick(isset($config['anim_hover_'.$part]) ? $config['anim_hover_'.$part] : '', isset($hover_part_allow[$part]) ? $hover_part_allow[$part] : []),
                    'enter_speed' => $pick(isset($config['anim_enter_speed_'.$part]) ? $config['anim_enter_speed_'.$part] : '', $speeds),
                    'hover_speed' => $pick(isset($config['anim_hover_speed_'.$part]) ? $config['anim_hover_speed_'.$part] : '', $speeds),
                ];
            }
        } else {
            $legacy_scope = $pick(isset($config['anim_scope']) ? $config['anim_scope'] : '', ['module', 'item']);
            $legacy_speed = $pick(isset($config['anim_speed']) ? $config['anim_speed'] : '', $speeds);
            $enter = $pick(isset($config['anim_enter']) ? $config['anim_enter'] : '', $enter_allow);
            $hover = $pick(isset($config['anim_hover']) ? $config['anim_hover'] : '', $hover_allow);
            $enter_scope = $pick(isset($config['anim_enter_scope']) ? $config['anim_enter_scope'] : '', $parts);
            $hover_scope = $pick(isset($config['anim_hover_scope']) ? $config['anim_hover_scope'] : '', $parts);
            $enter_speed = $pick(isset($config['anim_enter_speed']) ? $config['anim_enter_speed'] : '', $speeds);
            $hover_speed = $pick(isset($config['anim_hover_speed']) ? $config['anim_hover_speed'] : '', $speeds);
            if($enter_scope === '')
            {
                $enter_scope = ($legacy_scope !== '') ? $legacy_scope : 'module';
            }
            if($hover_scope === '')
            {
                if(in_array($hover, ['underline', 'color'], true))
                {
                    $hover_scope = 'title';
                } elseif(in_array($hover, ['zoom', 'zoomout', 'shine'], true))
                {
                    $hover_scope = 'image';
                } elseif($hover === 'border')
                {
                    $hover_scope = 'item';
                } else {
                    $hover_scope = ($legacy_scope === 'item') ? 'item' : 'title';
                }
            }
            if($enter !== '')
            {
                $moves[] = [
                    'part'        => $enter_scope,
                    'enter'       => $enter,
                    'hover'       => '',
                    'enter_speed' => ($enter_speed !== '') ? $enter_speed : (($legacy_speed !== '') ? $legacy_speed : 'mid'),
                    'hover_speed' => 'mid',
                ];
            }
            if($hover !== '' && isset($hover_part_allow[$hover_scope]) && in_array($hover, $hover_part_allow[$hover_scope], true))
            {
                $moves[] = [
                    'part'        => $hover_scope,
                    'enter'       => '',
                    'hover'       => $hover,
                    'enter_speed' => 'mid',
                    'hover_speed' => ($hover_speed !== '') ? $hover_speed : (($legacy_speed !== '') ? $legacy_speed : 'mid'),
                ];
            }
        }
        $class = [];
        $any_enter = false;
        $any_unfold = false;
        // 多图轮播一张铺满视口，每一项的位移动画会被滑块裁掉
        $banner_item_off = isset($config['view_list_show_style']) && $config['view_list_show_style'] === 'routine' && isset($config['carousel_motion']) && $config['carousel_motion'] !== '';
        foreach($moves as $move)
        {
            if($banner_item_off && $move['part'] === 'item')
            {
                continue;
            }
            if($move['enter'] !== '')
            {
                $any_enter = true;
                if($move['enter'] === 'unfold')
                {
                    $any_unfold = true;
                }
                $class[] = 'layout-anim-e-'.$move['part'].'-'.$move['enter'];
                $class[] = 'layout-anim-es-'.$move['part'].'-'.($move['enter_speed'] !== '' ? $move['enter_speed'] : 'mid');
            }
            if($move['hover'] !== '')
            {
                $class[] = 'layout-anim-h-'.$move['part'].'-'.$move['hover'];
                $class[] = 'layout-anim-hs-'.$move['part'].'-'.($move['hover_speed'] !== '' ? $move['hover_speed'] : 'mid');
            }
        }
        if($any_enter)
        {
            $class[] = 'layout-anim-enter';
            if($any_unfold)
            {
                $style = isset($config['view_list_show_style']) ? $config['view_list_show_style'] : '';
                $class[] = ($style === 'leftright') ? 'layout-anim-unfold-x' : 'layout-anim-unfold-y';
            }
        }
        if($loop !== '')
        {
            $class[] = 'layout-anim-loop-'.$loop;
        }
        // 每一项已经有边线时，悬停只改这条边线的颜色，不再另加一圈
        if(in_array('layout-anim-h-item-border', $class, true) && self::AnimItemHasBorder($config))
        {
            $class[] = 'layout-anim-own-border';
        }
        // 选项名称已经有边线时，悬停只改这条边线的颜色
        if(in_array('layout-anim-h-tab-border', $class, true) && self::AnimTabHasBorder($config))
        {
            $class[] = 'layout-anim-tab-own-border';
        }
        return implode(' ', $class);
    }

    /**
     * 每一项样式里是否已经有可见边线
     * @param   [array]          $config [模块配置]
     */
    public static function AnimItemHasBorder($config = [])
    {
        $style = '';
        if(is_array($config) && !empty($config['frontend_config']['item_style']))
        {
            $style = strval($config['frontend_config']['item_style']);
        }
        if($style === '' || stripos($style, 'border-width') === false || preg_match('/border-style\s*:\s*none/i', $style))
        {
            return false;
        }
        if(!preg_match('/border-width\s*:\s*([^;]+)/i', $style, $match))
        {
            return false;
        }
        return preg_match('/[1-9]/', $match[1]) === 1;
    }

    /**
     * 选项名称是否已经有可见边线。卡片样式默认有边线，线型、按钮、分段没有
     * @param   [array]          $config [模块配置]
     */
    public static function AnimTabHasBorder($config = [])
    {
        if(!is_array($config))
        {
            return false;
        }
        $pairs = [
            ['goods_tabs_style', 'goods_tabs_border_width'],
            ['article_tabs_style', 'article_tabs_border_width'],
        ];
        foreach($pairs as $pair)
        {
            if(!isset($config[$pair[0]]) || $config[$pair[0]] === '')
            {
                continue;
            }
            if($config[$pair[0]] !== 'card')
            {
                return false;
            }
            if(!isset($config[$pair[1]]) || $config[$pair[1]] === '')
            {
                return true;
            }
            return intval($config[$pair[1]]) > 0;
        }
        return false;
    }

    /**
     * 数据魔方某一块自己的动画。字段带类型前缀，这里还原成整块那套再出 class
     * @param   [array]          $style      [这一块的样式]
     * @param   [string]         $show_style [展示模式，展开方向用]
     * @param   [string]         $item_style [每一项样式，判断原有边线]
     */
    public static function DataMagicCellAnim($style = [], $show_style = '', $item_style = '')
    {
        $config = [
            'view_list_show_style' => $show_style,
            'frontend_config'      => ['item_style' => $item_style],
        ];
        if(is_array($style))
        {
            foreach($style as $k => $v)
            {
                if(is_string($k) && preg_match('/^dmc_[a-z0-9]+_(anim_.+)$/', $k, $match))
                {
                    $config[$match[1]] = $v;
                }
            }
        }
        return [
            'class' => self::AnimClass($config),
            'style' => self::AnimStyle($config),
        ];
    }

    /**
     * 搜索按钮悬停铺色。渐变直接写在节点上，和按钮自己的背景同一条路
     * @param   [array]          $config [模块配置]
     */
    public static function AnimButtonFill($config = [])
    {
        if(!is_array($config) || !isset($config['anim_hover_button']) || trim(strval($config['anim_hover_button'])) !== 'color')
        {
            return '';
        }
        $bg = self::AnimBackground(isset($config['style_anim_hbg_button_background_color']) ? $config['style_anim_hbg_button_background_color'] : '');
        if($bg === '')
        {
            $bg = self::AnimColor(isset($config['anim_hover_color_button']) ? $config['anim_hover_color_button'] : '');
        }
        if($bg === '')
        {
            return '';
        }
        return 'background:'.$bg.';';
    }

    /**
     * 悬停边线、变色使用的颜色，写成容器上的变量
     * @param   [array]          $config [模块配置]
     */
    public static function AnimStyle($config = [])
    {
        if(!is_array($config))
        {
            return '';
        }
        $css = '';
        $fill_parts = ['button'];
        foreach(['module', 'tab', 'item', 'image', 'title', 'desc', 'vice', 'button'] as $part)
        {
            $hover = isset($config['anim_hover_'.$part]) ? trim(strval($config['anim_hover_'.$part])) : '';
            $color = self::AnimColor(isset($config['anim_hover_color_'.$part]) ? $config['anim_hover_color_'.$part] : '');
            if($color !== '' && ($hover === 'border' || ($hover === 'color' && !in_array($part, ['button', 'tab'], true))))
            {
                $css .= '--layout-anim-hc-'.$part.':'.$color.';';
            }
            if($hover !== 'color')
            {
                continue;
            }
            $bg = self::AnimBackground(isset($config['style_anim_hbg_'.$part.'_background_color']) ? $config['style_anim_hbg_'.$part.'_background_color'] : '');
            if($bg === '' && in_array($part, $fill_parts, true))
            {
                $bg = $color;
            }
            if($bg !== '')
            {
                $css .= '--layout-anim-hbg-'.$part.':'.$bg.';';
            }
            $text = self::AnimColor(isset($config['anim_hover_text_'.$part]) ? $config['anim_hover_text_'.$part] : '');
            if($text === '' && $part === 'tab' && $bg === '')
            {
                $text = $color;
            }
            if($text !== '')
            {
                $css .= '--layout-anim-htx-'.$part.':'.$text.';';
            }
        }
        return $css;
    }

    /**
     * 只收十六进制和 rgb/hsl，避免颜色写进样式时带进别的内容
     * @param   [string]         $value [颜色]
     */
    public static function AnimColor($value = '')
    {
        $value = is_string($value) ? trim($value) : '';
        if(preg_match('/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/', $value))
        {
            return $value;
        }
        if(preg_match('/^(rgb|rgba|hsl|hsla)\([0-9.,%\s]+\)$/', $value))
        {
            return $value;
        }
        return '';
    }

    /**
     * 悬停背景：单色或线性渐变
     * @param   [string]         $value [背景值]
     */
    public static function AnimBackground($value = '')
    {
        $value = is_string($value) ? trim($value) : '';
        if($value === '' || strpos($value, ';') !== false || stripos($value, 'url(') !== false)
        {
            return '';
        }
        if(self::AnimColor($value) !== '')
        {
            return $value;
        }
        if(strlen($value) <= 800 && preg_match('/^(linear|radial)-gradient\(.+\)$/', $value))
        {
            return $value;
        }
        return '';
    }

    public static function CarouselNavCss($arr = [])
    {
        $pack = self::CarouselNavPack($arr);
        return $pack['css'];
    }

    public static function CarouselNavCssVars($arr = [])
    {
        $arr = is_array($arr) ? $arr : [];
        $css = '';
        $color = self::CarouselCssColor(isset($arr['nav_color']) ? $arr['nav_color'] : '');
        $active = self::CarouselCssColor(isset($arr['nav_active_color']) ? $arr['nav_active_color'] : '');
        $text = self::CarouselCssColor(isset($arr['nav_text_color']) ? $arr['nav_text_color'] : '');
        $text_active = self::CarouselCssColor(isset($arr['nav_text_active_color']) ? $arr['nav_text_active_color'] : '');
        if($color !== '')
        {
            $css .= '--roll-nav-color:'.$color.';';
        }
        if($active !== '')
        {
            $css .= '--roll-nav-active:'.$active.';';
        }
        if($text !== '')
        {
            $css .= '--roll-nav-text:'.$text.';';
        }
        if($text_active !== '')
        {
            $css .= '--roll-nav-text-active:'.$text_active.';';
        }
        $border_color = self::CarouselCssColor(isset($arr['nav_border_color']) ? $arr['nav_border_color'] : '');
        if($border_color !== '')
        {
            $css .= '--roll-nav-border-color:'.$border_color.';';
        }
        $map = [
            'nav_size'             => ['--roll-nav-size', 2, 40],
            'nav_width'            => ['--roll-nav-w', 1, 600],
            'nav_height'           => ['--roll-nav-h', 1, 200],
            'nav_gap'              => ['--roll-nav-gap', 0, 24],
            'nav_radius'           => ['--roll-nav-radius', 0, 100],
            'nav_pad'              => ['--roll-nav-pad', 0, 40],
            'nav_border_width'     => ['--roll-nav-border', 0, 10],
            'nav_inset'            => ['--roll-nav-inset', 0, 80],
            'nav_font_size'        => ['--roll-nav-font', 10, 40],
            'nav_font_active_size' => ['--roll-nav-font-active', 10, 40],
        ];
        foreach($map as $key => $rule)
        {
            if($key === 'nav_inset' && (!isset($arr[$key]) || $arr[$key] === '' || !is_numeric($arr[$key])))
            {
                $n = 10;
            }
            else if(!isset($arr[$key]) || $arr[$key] === '' || !is_numeric($arr[$key]))
            {
                continue;
            }
            else
            {
                $n = intval($arr[$key]);
            }
            if(in_array($key, ['nav_width', 'nav_height'], true) && $n < 1)
            {
                continue;
            }
            if($n < $rule[1]) { $n = $rule[1]; }
            if($n > $rule[2]) { $n = $rule[2]; }
            $css .= $rule[0].':'.$n.'px;';
        }
        $speed = isset($arr['play_speed']) ? intval($arr['play_speed']) : 0;
        if($speed >= 200 && $speed <= 6000)
        {
            $css .= '--roll-speed:'.$speed.';';
        }
        $wait = isset($arr['auto_play_interval']) ? intval($arr['auto_play_interval']) : 0;
        if($wait >= 1 && $wait <= 30)
        {
            $css .= '--roll-wait:'.($wait * 1000).';';
        }
        if(isset($arr['is_auto_play']))
        {
            $css .= '--roll-auto:'.(empty($arr['is_auto_play']) ? '0' : '1').';';
        }
        return $css;
    }

    public static function CarouselCssColor($value)
    {
        $text = trim(strval($value));
        if(preg_match('/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/', $text) || preg_match('/^(rgb|rgba|hsl|hsla)\([0-9a-zA-Z\s.,%\/%]+\)$/', $text))
        {
            return $text;
        }
        return '';
    }

    /**
     * 配置处理-保存
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2021-06-17
     * @desc    description
     * @param   [array]          $config [配置信息]
     * @param   [array]          $params [输入参数]
     */
    public static function ConfigSaveHandle($config, $params = [])
    {
        $config = empty($config) ? [] : (is_array($config) ? $config : json_decode(htmlspecialchars_decode($config), true));
        if(!empty($config) && is_array($config))
        {
            foreach($config as &$v)
            {
                // 配置信息处理
                if(!empty($v['config']))
                {
                    $v['config'] = self::ConfigSaveFieldHandle($v['config']);
                }

                // 布局
                if(!empty($v['children']) && is_array($v['children']))
                {
                    foreach($v['children'] as &$vs)
                    {
                        // 配置信息处理
                        if(!empty($vs['config']))
                        {
                            $vs['config'] = self::ConfigSaveFieldHandle($vs['config']);
                        }

                        // 容器
                        if(!empty($vs['children']) && is_array($vs['children']))
                        {
                            // 模块
                            foreach($vs['children'] as &$vss)
                            {
                                if(!empty($vss['value']) && !empty($vss['config']))
                                {
                                    // 配置信息处理
                                    $vss['config'] = self::ConfigSaveFieldHandle($vss['config']);

                                    // 根据模块类型处理
                                    switch($vss['value'])
                                    {
                                        // 视频 video
                                        case 'video' :
                                            $vss['config']['content_video'] = ResourcesService::AttachmentPathHandle(empty($vss['config']['content_video']) ? '' : $vss['config']['content_video']);
                                            break;

                                        // 单图 images
                                        case 'images' :
                                            $vss['config']['content_images'] = ResourcesService::AttachmentPathHandle(empty($vss['config']['content_images']) ? '' : $vss['config']['content_images']);
                                            break;

                                        // 多图 many-images
                                        case 'many-images' :
                                            if(!empty($vss['config']['data_list']) && is_array($vss['config']['data_list']))
                                            {
                                                foreach($vss['config']['data_list'] as &$mil)
                                                {
                                                    $mil['images'] = ResourcesService::AttachmentPathHandle(empty($mil['images']) ? '' : $mil['images']);
                                                }
                                                unset($mil);
                                            }
                                            $key = 'content_images_';
                                            foreach($vss['config'] as $mik=>$miv)
                                            {
                                                if(substr($mik, 0, strlen($key)) == $key)
                                                {
                                                    $vss['config'][$mik] = ResourcesService::AttachmentPathHandle($miv);
                                                }
                                            }
                                            break;

                                        // 图文 images-text
                                        case 'images-text' :
                                            if(!empty($vss['config']['data_list']) && is_array($vss['config']['data_list']))
                                            {
                                                foreach($vss['config']['data_list'] as &$itl)
                                                {
                                                    $itl['images'] = ResourcesService::AttachmentPathHandle(empty($itl['images']) ? '' : $itl['images']);
                                                }
                                                unset($itl);
                                            }
                                            $key = 'content_images_';
                                            foreach($vss['config'] as $mik=>$miv)
                                            {
                                                if(substr($mik, 0, strlen($key)) == $key)
                                                {
                                                    $vss['config'][$mik] = ResourcesService::AttachmentPathHandle($miv);
                                                }
                                            }
                                            break;

                                        // 图片魔方 / 数据魔方
                                        case 'images-magic-cube' :
                                        case 'data-magic-cube' :
                                            if(!empty($vss['config']['data_list']) && is_array($vss['config']['data_list']))
                                            {
                                                foreach($vss['config']['data_list'] as &$imc)
                                                {
                                                    $imc['images'] = ResourcesService::AttachmentPathHandle(empty($imc['images']) ? '' : $imc['images']);
                                                    if(!empty($imc['video']))
                                                    {
                                                        $imc['video'] = ResourcesService::AttachmentPathHandle($imc['video']);
                                                    }
                                                }
                                                unset($imc);
                                            }
                                            $key = 'content_images_';
                                            foreach($vss['config'] as $mik=>$miv)
                                            {
                                                if(substr($mik, 0, strlen($key)) == $key)
                                                {
                                                    $vss['config'][$mik] = ResourcesService::AttachmentPathHandle($miv);
                                                }
                                            }
                                            break;

                                        // 热区 hot-zone
                                        case 'hot-zone' :
                                            if(!empty($vss['config']['content_images']))
                                            {
                                                $vss['config']['content_images'] = ResourcesService::AttachmentPathHandle($vss['config']['content_images']);
                                            }
                                            break;

                                        // 商品 goods（示例数据保留 data_list 供前台/设计页展示）
                                        case 'goods' :
                                            if(empty($vss['config']['is_sample']))
                                            {
                                                unset($vss['config']['data_list']);
                                            }
                                            break;

                                        // 文章 article
                                        case 'article' :
                                            if(empty($vss['config']['is_sample']))
                                            {
                                                unset($vss['config']['data_list']);
                                            }
                                            break;

                                        case 'article-tabs' :
                                            unset($vss['config']['data_list']);
                                            if(!empty($vss['config']['tabs']) && is_array($vss['config']['tabs']))
                                            {
                                                foreach($vss['config']['tabs'] as &$at_tab)
                                                {
                                                    if(is_array($at_tab))
                                                    {
                                                        unset($at_tab['data_list'], $at_tab['is_sample']);
                                                    }
                                                }
                                                unset($at_tab);
                                            }
                                            break;

                                        // 其它模块的 data_list 图片地址处理
                                        default :
                                            if(!empty($vss['config']['data_list']) && is_array($vss['config']['data_list']))
                                            {
                                                foreach($vss['config']['data_list'] as &$dl)
                                                {
                                                    if(is_array($dl) && !empty($dl['images']))
                                                    {
                                                        $dl['images'] = ResourcesService::AttachmentPathHandle($dl['images']);
                                                    }
                                                }
                                                unset($dl);
                                            }
                                            break;
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
        return empty($config) ? '' : json_encode($config, JSON_UNESCAPED_UNICODE);
    }

    /**
     * 页面设计模块图标地址
     * @param   [string]          $key    [模块标识]
     * @param   [boolean]         $active [悬停用的蓝色图]
     */
    public static function ModuleIcon($key, $active = false)
    {
        $name = $key.($active ? '-active' : '').'.png';
        return ResourcesService::AttachmentPathViewHandle('/static/layout/images/module/'.$name);
    }

    /**
     * 插件注册的页面设计模块
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-12-04
     * @desc    系统模块名优先，同名插件模块丢弃
     */
    public static function PluginModuleList()
    {
        $data = [];
        $hook_name = 'plugins_layout_service_module_list';
        MyEventTrigger($hook_name, [
            'hook_name'  => $hook_name,
            'is_backend' => true,
            'data'       => &$data,
        ]);
        $list = [];
        $used = array_keys(is_array(MyLang('layout.view_base_module_list')) ? MyLang('layout.view_base_module_list') : []);
        if(!empty($data) && is_array($data))
        {
            foreach($data as $v)
            {
                if(empty($v['value']) || empty($v['name']) || in_array($v['value'], $used, true) || isset($list[$v['value']]))
                {
                    continue;
                }
                $used[] = $v['value'];
                $list[$v['value']] = $v;
            }
        }
        return $list;
    }

    /**
     * 插件模块的前台或设计页 HTML
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-12-04
     * @desc    description
     * @param   [array]          $module   [模块]
     * @param   [int]            $is_admin [1 设计页]
     */
    public static function PluginModuleView($module, $is_admin = 0)
    {
        $html = '';
        if(empty($module['value']))
        {
            return $html;
        }
        $hook_name = 'plugins_layout_service_module_view';
        MyEventTrigger($hook_name, [
            'hook_name'            => $hook_name,
            'is_backend'           => true,
            'is_admin'             => intval($is_admin),
            'layout_business'      => self::$layout_business,
            'layout_business_id'   => self::$layout_business_id,
            'module'               => $module,
            'html'                 => &$html,
        ]);
        return $html;
    }

    /**
     * 配置处理-管理
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2021-06-17
     * @desc    description
     * @param   [array]          $config [配置信息]
     * @param   [array]          $params [输入参数]
     */
    public static function ConfigAdminHandle($config, $params = [])
    {
        self::LayoutBusinessContext($params);
        if(!empty($config))
        {
            // 是否数组
            if(!is_array($config))
            {
                $config = json_decode($config, true);
            }
            if(!empty($config))
            {
                foreach($config as &$v)
                {
                    // 配置信息处理
                    if(!empty($v['config']))
                    {
                        $v['config'] = self::ScreenStyleApply($v['config'], 'outer_style');
                        $v['config'] = self::ConfigViewFieldHandle($v['config']);
                    }

                    // 布局类型
                    $v['value_arr'] = empty($v['value']) ? [] : explode(':', $v['value']);

                    // 布局
                    if(!empty($v['children']) && is_array($v['children']))
                    {
                        foreach($v['children'] as &$vs)
                        {
                            // 配置信息处理
                            if(!empty($vs['config']))
                            {
                                $vs['config'] = self::ScreenStyleApply($vs['config'], 'style');
                                $vs['config'] = self::ConfigViewFieldHandle($vs['config']);
                            }

                            // 容器
                            if(!empty($vs['children']) && is_array($vs['children']))
                            {
                                // 模块
                                foreach($vs['children'] as &$vss)
                                {
                                    if(!empty($vss['value']) && !empty($vss['config']))
                                    {
                                        // 配置信息处理
                                        $vss['config'] = self::ConfigViewFieldHandle($vss['config']);

                                        // 示例数据填充（用户已配置内容优先，未配置补示例）
                                        $vss['config'] = self::ModuleSampleConfigHandle($vss['value'], $vss['config']);

                                        // 根据模块类型处理
                                        switch($vss['value'])
                                        {
                                            // 视频 video
                                            case 'video' :
                                                $vss['config']['content_video'] = ResourcesService::AttachmentPathViewHandle(empty($vss['config']['content_video']) ? '' : $vss['config']['content_video']);
                                                break;

                                            // 单图 images
                                            case 'images' :
                                                $vss['config']['content_images'] = ResourcesService::AttachmentPathViewHandle(empty($vss['config']['content_images']) ? '' : $vss['config']['content_images']);
                                                break;

                                            // 多图 many-images
                                            case 'many-images' :
                                                if(!empty($vss['config']['data_list']) && is_array($vss['config']['data_list']))
                                                {
                                                    foreach($vss['config']['data_list'] as &$mil)
                                                    {
                                                        $mil['images'] = ResourcesService::AttachmentPathViewHandle(empty($mil['images']) ? '' : $mil['images']);
                                                    }
                                                    unset($mil);
                                                }
                                                $key = 'content_images_';
                                                foreach($vss['config'] as $mik=>$miv)
                                                {
                                                    if(substr($mik, 0, strlen($key)) == $key)
                                                    {
                                                        $vss['config'][$mik] = ResourcesService::AttachmentPathViewHandle($miv);
                                                    }
                                                }
                                                break;

                                            // 图文 images-text
                                            case 'images-text' :
                                                if(!empty($vss['config']['data_list']) && is_array($vss['config']['data_list']))
                                                {
                                                    foreach($vss['config']['data_list'] as &$itl)
                                                    {
                                                        $itl['images'] = ResourcesService::AttachmentPathViewHandle($itl['images']);
                                                    }
                                                    unset($itl);
                                                }
                                                $key = 'content_images_';
                                                foreach($vss['config'] as $mik=>$miv)
                                                {
                                                    if(substr($mik, 0, strlen($key)) == $key)
                                                    {
                                                        $vss['config'][$mik] = ResourcesService::AttachmentPathViewHandle($miv);
                                                    }
                                                }
                                                break;

                                            // 图片魔方 images-magic-cube
                                            case 'images-magic-cube' :
                                                if(!empty($vss['config']['data_list']) && is_array($vss['config']['data_list']))
                                                {
                                                    foreach($vss['config']['data_list'] as &$imc)
                                                    {
                                                        $imc['images'] = ResourcesService::AttachmentPathViewHandle($imc['images']);
                                                    }
                                                    unset($imc);
                                                }
                                                $key = 'content_images_';
                                                foreach($vss['config'] as $mik=>$miv)
                                                {
                                                    if(substr($mik, 0, strlen($key)) == $key)
                                                    {
                                                        $vss['config'][$mik] = ResourcesService::AttachmentPathViewHandle($miv);
                                                    }
                                                }
                                                break;

                                            case 'data-magic-cube' :
                                                self::DataMagicCubeFill($vss['config'], false);
                                                break;

                                            // 热区 hot-zone
                                            case 'hot-zone' :
                                                if(!empty($vss['config']['content_images']))
                                                {
                                                    $vss['config']['content_images'] = ResourcesService::AttachmentPathViewHandle($vss['config']['content_images']);
                                                }
                                                break;

                                            // 商品：无真实数据时回落示例列表（设计页拖入示意）
                                            case 'goods' :
                                                self::GoodsModuleDataListFill($vss['config'], false);
                                                break;

                                            // 商品选项卡：每个选项卡单独取数
                                            case 'goods-tabs' :
                                                self::GoodsTabsModuleDataListFill($vss['config'], false);
                                                break;

                                            case 'article-tabs' :
                                                self::ArticleTabsModuleDataListFill($vss['config']);
                                                break;

                                            // 文章：无真实数据时回落示例
                                            case 'article' :
                                                $sample_list = self::ModuleSampleDataListKeep($vss['config']);
                                                $article_list = self::ArticleModuleDataListBuild($vss['config']);
                                                if(!empty($article_list) && is_array($article_list))
                                                {
                                                    $vss['config']['data_list'] = $article_list;
                                                    unset($vss['config']['is_sample']);
                                                } else {
                                                    $vss['config']['data_list'] = empty($sample_list) ? self::ModuleSampleDataList('article') : $sample_list;
                                                    $vss['config']['is_sample'] = 1;
                                                }
                                                break;

                                            case 'search' :
                                                if(!empty($vss['config']['content_button_images']))
                                                {
                                                    $vss['config']['content_button_images'] = ResourcesService::AttachmentPathViewHandle($vss['config']['content_button_images']);
                                                }
                                                break;
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
        return $config;
    }

    public static $show_time_cache_expire = 3600;

    /**
     * 配置处理-展示使用
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2021-06-17
     * @desc    description
     * @param   [array]          $config [配置信息]
     * @param   [array]          $params [输入参数]
     */
    public static function ConfigHandle($config, $params = [])
    {
        self::$show_time_cache_expire = 3600;
        self::LayoutBusinessContext($params);
        if(!empty($config))
        {
            // 是否数组
            if(!is_array($config))
            {
                $config = json_decode($config, true);
            }
            if(!empty($config) && is_array($config))
            {
                // 先按完整配置算下次变点，再去掉未到或已过的布局
                self::$show_time_cache_expire = self::ShowTimeCacheSeconds($config);
                $config = array_values(array_filter($config, function($layout) {
                    if(!is_array($layout))
                    {
                        return false;
                    }
                    $layout_config = (isset($layout['config']) && is_array($layout['config'])) ? $layout['config'] : [];
                    return self::ShowTimeOn($layout_config);
                }));

                // 页面设计模块文案（仅前台非默认语言；管理端预览走 ConfigAdminHandle，不替换）
                if(!empty($params['i18n_table']) && isset($params['i18n_id']))
                {
                    I18nService::DesignLayoutConfigHandle($config, $params['i18n_table'], $params['i18n_id']);
                }
                foreach($config as &$v)
                {
                    // 配置信息处理
                    if(!empty($v['config']))
                    {
                        $v['config'] = self::ScreenStyleApply($v['config'], 'outer_style');
                        $v['config'] = self::ConfigViewFieldHandle($v['config'], true);
                    }

                    // 布局类型
                    $v['value_arr'] = empty($v['value']) ? [] : explode(':', $v['value']);

                    // 布局
                    if(!empty($v['children']) && is_array($v['children']))
                    {
                        foreach($v['children'] as &$vs)
                        {
                            // 配置信息处理
                            if(!empty($vs['config']))
                            {
                                $vs['config'] = self::ScreenStyleApply($vs['config'], 'style');
                                $vs['config'] = self::ConfigViewFieldHandle($vs['config'], true);
                            }

                            // 容器
                            if(!empty($vs['children']) && is_array($vs['children']))
                            {
                                // 明确关闭、或未到/已过显示时间的模块不给前台
                                $vs['children'] = array_values(array_filter($vs['children'], function($module) {
                                    $module_config = (is_array($module) && isset($module['config']) && is_array($module['config'])) ? $module['config'] : [];
                                    return self::ModuleStatusOn($module) && self::ShowTimeOn($module_config);
                                }));

                                // 模块
                                foreach($vs['children'] as &$vss)
                                {
                                    if(!empty($vss['value']) && !empty($vss['config']))
                                    {
                                        // 配置信息处理
                                        $vss['config'] = self::ConfigViewFieldHandle($vss['config'], true);

                                        // 示例数据填充（用户已配置内容优先，未配置补示例）
                                        $vss['config'] = self::ModuleSampleConfigHandle($vss['value'], $vss['config']);

                                        // 根据模块类型处理
                                        switch($vss['value'])
                                        {
                                            // 视频 video
                                            case 'video' :
                                                $vss['config']['video'] = ResourcesService::AttachmentPathViewHandle($vss['config']['content_video']);
                                                unset($vss['config']['content_video']);
                                                break;

                                            // 单图 images
                                            case 'images' :
                                                // 配置重新组合
                                                $vss['config'] = [
                                                    'frontend_config'   => $vss['config']['frontend_config'],
                                                    'images'            => ResourcesService::AttachmentPathViewHandle($vss['config']['content_images']),
                                                    'url'               => self::LayoutUrlValueHandle($vss['config']['content_to_type'], $vss['config']['content_to_value']),
                                                ];
                                                break;

                                            // 多图 many-images
                                            case 'many-images' :
                                                if(!empty($vss['config']['data_list']) && is_array($vss['config']['data_list']))
                                                {
                                                    foreach($vss['config']['data_list'] as &$mil)
                                                    {
                                                        $mil = [
                                                            'images'    => ResourcesService::AttachmentPathViewHandle(empty($mil['images']) ? '' : $mil['images']),
                                                            'url'       => self::LayoutUrlValueHandle(empty($mil['type']) ? '' : $mil['type'], empty($mil['value']) ? '' : $mil['value']),
                                                        ];
                                                    }
                                                    unset($mil);
                                                }
                                                break;

                                            // 图文 images-text
                                            case 'images-text' :
                                                if(!empty($vss['config']['data_list']) && is_array($vss['config']['data_list']))
                                                {
                                                    foreach($vss['config']['data_list'] as &$itl)
                                                    {
                                                        $itl['images'] = ResourcesService::AttachmentPathViewHandle(empty($itl['images']) ? '' : $itl['images']);
                                                        $itl['url'] = self::LayoutUrlValueHandle(empty($itl['type']) ? '' : $itl['type'], empty($itl['value']) ? '' : $itl['value']);
                                                    }
                                                    unset($itl);
                                                }
                                                break;

                                            // 图片魔方 images-magic-cube
                                            case 'images-magic-cube' :
                                                if(!empty($vss['config']['data_list']) && is_array($vss['config']['data_list']))
                                                {
                                                    foreach($vss['config']['data_list'] as &$imc)
                                                    {
                                                        $imc['images'] = ResourcesService::AttachmentPathViewHandle(empty($imc['images']) ? '' : $imc['images']);
                                                        $imc['url'] = self::LayoutUrlValueHandle(empty($imc['type']) ? '' : $imc['type'], empty($imc['value']) ? '' : $imc['value']);
                                                    }
                                                    unset($imc);
                                                }
                                                break;

                                            case 'data-magic-cube' :
                                                self::DataMagicCubeFill($vss['config'], true);
                                                break;

                                            // 商品：有真实数据用真实；否则回落示例（对齐 DIY）
                                            case 'goods' :
                                                self::GoodsModuleDataListFill($vss['config'], true);
                                                break;

                                            // 商品选项卡
                                            case 'goods-tabs' :
                                                self::GoodsTabsModuleDataListFill($vss['config'], true);
                                                break;

                                            case 'article-tabs' :
                                                self::ArticleTabsModuleDataListFill($vss['config']);
                                                break;

                                            // 文章：有真实数据用真实；否则回落示例
                                            case 'article' :
                                                $sample_list = self::ModuleSampleDataListKeep($vss['config']);
                                                $article_list = self::ArticleModuleDataListBuild($vss['config']);
                                                if(!empty($article_list) && is_array($article_list))
                                                {
                                                    $vss['config']['data_list'] = $article_list;
                                                    unset($vss['config']['is_sample']);
                                                } else {
                                                    $vss['config']['data_list'] = empty($sample_list) ? self::ModuleSampleDataList('article') : $sample_list;
                                                    $vss['config']['is_sample'] = 1;
                                                }
                                                break;

                                            // 标题
                                            case 'title' :
                                                // 关键字
                                                $keywords_list = [];
                                                if(!empty($vss['config']['keywords_list']))
                                                {
                                                    foreach($vss['config']['keywords_list'] as $wd)
                                                    {
                                                        $keywords_list[] = [
                                                    'keywords'  => empty($wd['content_keywords']) ? '' : $wd['content_keywords'],
                                                    'color'     => empty($wd['style_keywords_color']) ? '' : $wd['style_keywords_color'],
                                                    'url'       => self::LayoutUrlValueHandle(empty($wd['content_to_type']) ? '' : $wd['content_to_type'], empty($wd['content_to_value']) ? '' : $wd['content_to_value']),
                                                        ];
                                                    }
                                                }
                                                $title_type = (isset($vss['config']['content_title_type']) && in_array($vss['config']['content_title_type'], ['image', 'icon'])) ? $vss['config']['content_title_type'] : 'text';
                                                $title_icon = empty($vss['config']['content_title_icon']) ? '' : preg_replace('/^icon-/', '', $vss['config']['content_title_icon']);
                                                $title_align = (isset($vss['config']['style_title_align']) && in_array($vss['config']['style_title_align'], ['center', 'right'], true)) ? $vss['config']['style_title_align'] : 'left';
                                                $title_image_height = '';
                                                $title_main_style = empty($vss['config']['frontend_config']['style_title_main']) ? '' : $vss['config']['frontend_config']['style_title_main'];
                                                if(preg_match('/font-size:\s*(\d+)px/i', $title_main_style, $title_image_match))
                                                {
                                                    $title_image_height = $title_image_match[1].'px';
                                                }

                                                // 配置重新组合
                                                $vss['config'] = [
                                                    'frontend_config'   => $vss['config']['frontend_config'],
                                                    'title'             => empty($vss['config']['content_title']) ? '' : $vss['config']['content_title'],
                                                    'title_type'        => $title_type,
                                                    'title_images'      => empty($vss['config']['content_title_images']) ? '' : $vss['config']['content_title_images'],
                                                    'title_icon'        => $title_icon,
                                                    'title_align'       => $title_align,
                                                    'title_image_height'=> $title_image_height,
                                                    'title_color'       => empty($vss['config']['style_title_color']) ? '' : $vss['config']['style_title_color'],
                                                    'title_vice'        => empty($vss['config']['content_title_vice']) ? '' : $vss['config']['content_title_vice'],
                                                    'title_more'        => empty($vss['config']['content_title_more']) ? '' : $vss['config']['content_title_more'],
                                                    'title_more_url'    => self::LayoutUrlValueHandle($vss['config']['content_to_type'], $vss['config']['content_to_value']),
                                                    'keywords_list'     => $keywords_list,
                                                    'keywords_drop'     => (isset($vss['config']['content_keywords_drop']) && intval($vss['config']['content_keywords_drop']) == 1) ? 1 : 0,
                                                    'keywords_icon'     => empty($vss['config']['content_keywords_icon']) ? 'more-o' : preg_replace('/^icon-/', '', $vss['config']['content_keywords_icon']),
                                                ];
                                                break;

                                            // 热区
                                            case 'hot-zone' :
                                                $hot_list = [];
                                                if(!empty($vss['config']['data_list']) && is_array($vss['config']['data_list']))
                                                {
                                                    foreach($vss['config']['data_list'] as $hz)
                                                    {
                                                        $hot_list[] = [
                                                            'left'      => isset($hz['left']) ? floatval($hz['left']) : 0,
                                                            'top'       => isset($hz['top']) ? floatval($hz['top']) : 0,
                                                            'width'     => isset($hz['width']) ? floatval($hz['width']) : 0,
                                                            'height'    => isset($hz['height']) ? floatval($hz['height']) : 0,
                                                            'url'       => self::LayoutUrlValueHandle(empty($hz['type']) ? '' : $hz['type'], empty($hz['value']) ? '' : $hz['value']),
                                                        ];
                                                    }
                                                }
                                                $vss['config'] = [
                                                    'frontend_config'   => empty($vss['config']['frontend_config']) ? [] : $vss['config']['frontend_config'],
                                                    'images'            => ResourcesService::AttachmentPathViewHandle(empty($vss['config']['content_images']) ? '' : $vss['config']['content_images']),
                                                    'data_list'         => $hot_list,
                                                ];
                                                break;

                                            // 公告
                                            case 'notice' :
                                                $notice_list = [];
                                                if(!empty($vss['config']['data_list']) && is_array($vss['config']['data_list']))
                                                {
                                                    foreach($vss['config']['data_list'] as $nt)
                                                    {
                                                        $notice_list[] = [
                                                            'title' => empty($nt['title']) ? '' : $nt['title'],
                                                            'url'   => self::LayoutUrlValueHandle(empty($nt['type']) ? '' : $nt['type'], empty($nt['value']) ? '' : $nt['value']),
                                                        ];
                                                    }
                                                }
                                                $notice_scroll_speed = empty($vss['config']['content_scroll_speed']) ? 3 : max(1, min(10, intval($vss['config']['content_scroll_speed'])));
                                                $notice_text_is_scroll = (isset($vss['config']['content_text_is_scroll']) && intval($vss['config']['content_text_is_scroll']) == 1) ? 1 : 0;
                                                $notice_frontend = empty($vss['config']['frontend_config']) ? [] : $vss['config']['frontend_config'];
                                                if($notice_text_is_scroll == 1)
                                                {
                                                    // 恒定像素速度，与文案长短无关（与 ModuleNoticeMarqueePxPerSec 一致）
                                                    $notice_px_map = [1 => 15, 2 => 25, 3 => 40, 4 => 55, 5 => 75, 6 => 95, 7 => 120, 8 => 150, 9 => 180, 10 => 220];
                                                    $notice_frontend['marquee_px_per_sec'] = isset($notice_px_map[$notice_scroll_speed]) ? $notice_px_map[$notice_scroll_speed] : 40;
                                                    unset($notice_frontend['marquee_duration']);
                                                }
                                                $notice_title_type = (isset($vss['config']['content_title_type']) && in_array($vss['config']['content_title_type'], ['image', 'icon'])) ? $vss['config']['content_title_type'] : 'text';
                                                $notice_title_icon = empty($vss['config']['content_title_icon']) ? '' : preg_replace('/^icon-/', '', $vss['config']['content_title_icon']);
                                                $notice_title_color = empty($vss['config']['style_title_color']) ? '' : $vss['config']['style_title_color'];
                                                $notice_title_image_height = '';
                                                $notice_title_style = empty($notice_frontend['style_title']) ? '' : $notice_frontend['style_title'];
                                                if(preg_match('/font-size:\s*(\d+)px/i', $notice_title_style, $notice_image_match))
                                                {
                                                    $notice_title_image_height = $notice_image_match[1].'px';
                                                }
                                                $vss['config'] = [
                                                    'frontend_config'   => $notice_frontend,
                                                    'title'             => empty($vss['config']['content_title']) ? '' : $vss['config']['content_title'],
                                                    'title_type'        => $notice_title_type,
                                                    'title_images'      => empty($vss['config']['content_title_images']) ? '' : $vss['config']['content_title_images'],
                                                    'title_icon'        => $notice_title_icon,
                                                    'title_color'       => $notice_title_color,
                                                    'title_image_height'=> $notice_title_image_height,
                                                    'style_type'        => (isset($vss['config']['content_style_type']) && $vss['config']['content_style_type'] == 'text') ? 'text' : 'scroll',
                                                    'content_text'      => empty($vss['config']['content_text']) ? '' : $vss['config']['content_text'],
                                                    'text_is_scroll'    => $notice_text_is_scroll,
                                                    'scroll_speed'      => $notice_scroll_speed,
                                                    'direction'         => (isset($vss['config']['content_direction']) && $vss['config']['content_direction'] == 'horizontal') ? 'horizontal' : 'vertical',
                                                    'interval'          => empty($vss['config']['content_interval']) ? 3 : intval($vss['config']['content_interval']),
                                                    'more'              => empty($vss['config']['content_title_more']) ? '' : $vss['config']['content_title_more'],
                                                    'more_url'          => self::LayoutUrlValueHandle(empty($vss['config']['content_to_type']) ? '' : $vss['config']['content_to_type'], empty($vss['config']['content_to_value']) ? '' : $vss['config']['content_to_value']),
                                                    'data_list'         => $notice_list,
                                                ];
                                                break;

                                            // 富文本
                                            case 'rich-text' :
                                                $vss['config'] = [
                                                    'frontend_config'   => empty($vss['config']['frontend_config']) ? [] : $vss['config']['frontend_config'],
                                                    'html'              => empty($vss['config']['content_html']) ? '' : htmlspecialchars_decode($vss['config']['content_html']),
                                                ];
                                                break;

                                            // 自定义html
                                            case 'custom' :
                                                $vss['config']['custom'] = empty($vss['config']['custom']) ? '' : htmlspecialchars_decode($vss['config']['custom']);
                                                break;

                                            case 'search' :
                                                if(!empty($vss['config']['content_button_images']))
                                                {
                                                    $vss['config']['content_button_images'] = ResourcesService::AttachmentPathViewHandle($vss['config']['content_button_images']);
                                                }
                                                // 多商户页面设计的搜索进店铺自己的搜索页，不进系统搜索开始页
                                                if(self::$layout_business === 'shop' && self::$layout_business_id > 0)
                                                {
                                                    $vss['config']['content_search_action'] = PluginsHomeUrl('shop', 'search', 'index', ['id'=>self::$layout_business_id]);
                                                    $vss['config']['content_search_app'] = '/pages/plugins/shop/search/search?shop_id='.self::$layout_business_id;
                                                    $vss['config']['content_mobile_search_start'] = 0;
                                                }
                                                break;

                                            default :
                                                $hook_name = 'plugins_layout_service_module_config_handle';
                                                MyEventTrigger($hook_name, [
                                                    'hook_name'          => $hook_name,
                                                    'is_backend'         => true,
                                                    'layout_business'    => self::$layout_business,
                                                    'layout_business_id' => self::$layout_business_id,
                                                    'value'              => $vss['value'],
                                                    'config'             => &$vss['config'],
                                                ]);
                                                break;
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
        return $config;
    }

    /**
     * 前台模块是否输出
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-12-08
     * @desc    未保存过开关的旧数据视为开启，只有明确关闭的不输出
     * @param   [array]          $module [模块]
     */
    private static function ModuleStatusOn($module)
    {
        if(!is_array($module) || !isset($module['status']) || $module['status'] === '' || $module['status'] === null)
        {
            return true;
        }
        return intval($module['status']) === 1;
    }

    /**
     * 前台这次接口缓存最多保留多久
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-12-08
     * @desc    有显示时间时，缓存不超过下一个开始或结束点，避免到点后还拿旧数据
     */
    public static function ShowTimeCacheExpire()
    {
        $sec = intval(self::$show_time_cache_expire);
        if($sec < 1)
        {
            $sec = 1;
        }
        if($sec > 3600)
        {
            $sec = 3600;
        }
        return $sec;
    }

    /**
     * 当前是否在显示时间内
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-12-08
     * @desc    两个时间都空则一直显示；只填一个就按那一侧判断
     * @param   [array]          $config [布局或模块配置]
     */
    private static function ShowTimeOn($config)
    {
        if(!is_array($config))
        {
            return true;
        }
        $start = isset($config['time_start']) ? trim(strval($config['time_start'])) : '';
        $end = isset($config['time_end']) ? trim(strval($config['time_end'])) : '';
        if($start === '' && $end === '')
        {
            return true;
        }
        $start_ts = ($start === '') ? null : strtotime($start);
        $end_ts = ($end === '') ? null : strtotime($end);
        if($start_ts === false)
        {
            $start_ts = null;
        }
        if($end_ts === false)
        {
            $end_ts = null;
        }
        if($start_ts !== null && $end_ts !== null && $start_ts > $end_ts)
        {
            return false;
        }
        $now = time();
        if($start_ts !== null && $start_ts > $now)
        {
            return false;
        }
        if($end_ts !== null && $end_ts < $now)
        {
            return false;
        }
        return true;
    }

    /**
     * 距离下一个显示时间变化点的秒数
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-12-08
     * @desc    没有未来时间点时保持 3600 秒
     * @param   [array]          $config [整页布局配置]
     */
    private static function ShowTimeCacheSeconds($config)
    {
        $next = 0;
        $now = time();
        if(!is_array($config))
        {
            return 3600;
        }
        foreach($config as $layout)
        {
            if(!is_array($layout))
            {
                continue;
            }
            self::ShowTimeNextPoint(isset($layout['config']) ? $layout['config'] : [], $now, $next);
            if(empty($layout['children']) || !is_array($layout['children']))
            {
                continue;
            }
            foreach($layout['children'] as $column)
            {
                if(empty($column['children']) || !is_array($column['children']))
                {
                    continue;
                }
                foreach($column['children'] as $module)
                {
                    self::ShowTimeNextPoint((is_array($module) && isset($module['config'])) ? $module['config'] : [], $now, $next);
                }
            }
        }
        if($next <= $now)
        {
            return 3600;
        }
        $sec = $next - $now;
        return ($sec > 3600) ? 3600 : $sec;
    }

    /**
     * 记下配置里尚未到来的开始或结束时间
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-12-08
     * @param   [array]          $config [布局或模块配置]
     * @param   [int]            $now    [当前时间戳]
     * @param   [int]            $next   [已记录的下一个时间点]
     */
    private static function ShowTimeNextPoint($config, $now, &$next)
    {
        if(!is_array($config))
        {
            return;
        }
        foreach(['time_start', 'time_end'] as $key)
        {
            if(!isset($config[$key]) || !is_string($config[$key]) || trim($config[$key]) === '')
            {
                continue;
            }
            $ts = strtotime(trim($config[$key]));
            if($ts === false || $ts <= $now)
            {
                continue;
            }
            if($next === 0 || $ts < $next)
            {
                $next = $ts;
            }
        }
    }

    /**
     * 清掉手机端首页或页面设计接口缓存
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-12-08
     * @desc    不传页面 id 时清首页；传入则清该设计页
     * @param   [int]            $design_id [页面设计 id，空为首页]
     */
    public static function ApiDataCacheClear($design_id = null)
    {
        $clients = ['pc', 'h5', 'ios', 'android', 'harmony', 'alipay', 'weixin', 'baidu', 'toutiao', 'qq', 'kuaishou'];
        $langs = [];
        $allow = MyConfig('lang.allow_lang_list');
        if(is_array($allow))
        {
            foreach($allow as $row)
            {
                if(is_array($row) && !empty($row['code']))
                {
                    $langs[] = $row['code'];
                }
            }
        }
        if(empty($langs))
        {
            $langs = ['zh'];
        }
        $systems = ['default'];
        if(defined('SYSTEM_TYPE') && SYSTEM_TYPE !== '')
        {
            $systems[] = SYSTEM_TYPE;
        }
        $systems = array_values(array_unique($systems));
        $design_id = ($design_id === null) ? 0 : intval($design_id);
        foreach($systems as $system)
        {
            foreach($clients as $client)
            {
                foreach($langs as $lang)
                {
                    if($design_id > 0)
                    {
                        MyCache('api_design_data_'.$design_id.'_'.$system.'_'.$client.'_'.$lang, null);
                    } else {
                        MyCache('api_index_data_'.$system.'_'.$client.'_'.$lang, null);
                    }
                }
            }
        }
    }

    /**
     * 配置信息字段保存处理
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2021-06-22
     * @desc    description
     * @param   [array]          $config [配置信息]
     */
    public static function ConfigSaveFieldHandle($config)
    {
        if(!empty($config) && is_array($config))
        {
            // 背景图片地址
            $fields = ['style_background_images'];
            foreach($fields as $v)
            {
                if(!empty($config[$v]))
                {
                    $config[$v] = ResourcesService::AttachmentPathHandle($config[$v]);
                }
            }
        }
        return $config;
    }

    /**
     * 配置信息字段展示处理
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2021-06-22
     * @desc    description
     * @param   [array]          $config                [配置信息]
     * @param   [boolean]        $is_del_surplus_field  [移除多余字段]
     */
    public static function ConfigViewFieldHandle($config, $is_del_surplus_field = false)
    {
        if(!empty($config) && is_array($config))
        {
            // 滚动配置
            if(array_key_exists('view_list_show_style_value', $config))
            {
                $config['view_list_show_style_value_arr'] = empty($config['view_list_show_style_value']) ? '' : json_decode(urldecode($config['view_list_show_style_value']), true);
            }

            // 附件
            $attachment_fields = ['style_background_images', 'style_module_background_images'];
            foreach($attachment_fields as $av)
            {
                if(!empty($config[$av]))
                {
                    $config[$av] = ResourcesService::AttachmentPathViewHandle($config[$av]);
                }
            }

            // 使用端需保留：背景图位置模式（平铺/铺满等），否则会丢模式只显示一张
            $keep_style_fields = [
                'style_background_images',
                'style_background_images_style',
                'style_module_background_images',
                'style_module_background_images_style',
                'style_title_align',
            ];

            // 配置信息多余字段移除
            if($is_del_surplus_field)
            {
                $fields = [
                    'style_',
                    'content_item_keywords_',
                    'content_images_',
                    'content_to_type_',
                    'content_to_name_',
                    'content_to_value_',
                    'view_list_number_',
                ];
                foreach($config as $k=>$v)
                {
                    if(in_array($k, $keep_style_fields, true))
                    {
                        continue;
                    }
                    foreach($fields as $f)
                    {
                        $length = strlen($f);
                        if(substr($k, 0, $length) == $f)
                        {
                            // 悬停渐变、优惠券券面/中间/按钮背景还要在前台现算，不能跟已经烘进样式的边距一起删
                            if($f === 'style_' && (strncmp($k, 'style_anim_', 11) === 0 || strncmp($k, 'style_coupon_', 13) === 0))
                            {
                                break;
                            }
                            unset($config[$k]);
                        }
                    }
                }
            }
        }
        return $config;
    }

    /**
     * 链接地址处理
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2021-06-22
     * @desc    description
     * @param   [string]          $type  [类型]
     * @param   [string]          $value [特殊地址配置值]
     */
    public static function LayoutUrlValueHandle($type, $value)
    {
        // 扩展参数处理
        if(!empty($value) && !is_array($value))
        {
            $value = json_decode(urldecode($value), true);
        }

        // 当前客户端类型
        $client_type = APPLICATION_CLIENT_TYPE;

        // url地址、默认空字符串
        $url = '';

        // 静态地址定义-web端
        $static_url_web_arr = [
            'home'                                      => __MY_URL__,
            'goods_category'                            => MyUrl('index/category/index'),
            'cart'                                      => MyUrl('index/cart/index'),
            'user_center'                               => MyUrl('index/user/index'),
            'user_order_list'                           => MyUrl('index/order/index'),
            'user_order_aftersale_list'                 => MyUrl('index/orderaftersale/index'),
            'user_goods_favor_list'                     => MyUrl('index/usergoodsfavor/index'),
            'user_address_list'                         => MyUrl('index/useraddress/index'),
            'user_goods_browse_list'                    => MyUrl('index/usergoodsbrowse/index'),
            'user_integral_list'                        => MyUrl('index/userintegral/index'),
            'user_message_list'                         => MyUrl('index/message/index'),
        ];

        // 静态地址定义-手机端
        $static_url_app_arr = [
            'home'                                      => '/pages/index/index',
            'goods_category'                            => '/pages/goods-category/goods-category',
            'cart'                                      => '/pages/cart/cart',
            'user_center'                               => '/pages/user/user',
            'user_order_list'                           => '/pages/user-order/user-order',
            'user_order_aftersale_list'                 => '/pages/user-orderaftersale/user-orderaftersale',
            'user_goods_favor_list'                     => '/pages/user-favor/user-favor',
            'user_address_list'                         => '/pages/user-address/user-address',
            'user_goods_browse_list'                    => '/pages/user-goods-browse/user-goods-browse',
            'user_integral_list'                        => '/pages/user-integral/user-integral',
            'user_message_list'                         => '/pages/message/message',
        ];

        // url值处理前钩子
        $hook_name = 'plugins_layout_service_url_value_begin';
        MyEventTrigger($hook_name, [
            'hook_name'           => $hook_name,
            'is_backend'          => true,
            'type'                => $type,
            'value'               => $value,
            'client_type'         => $client_type,
            'static_url_web_arr'  => &$static_url_web_arr,
            'static_url_app_arr'  => &$static_url_app_arr,
        ]);

        // 静态地址
        $url = '';
        $static_url_arr = ($client_type == 'pc') ? $static_url_web_arr : $static_url_app_arr;
        if(array_key_exists($type, $static_url_arr))
        {
            $url = $static_url_arr[$type];
        } else {
            switch($type)
            {
                // 商品
                case 'goods' :
                    if(!empty($value) && !empty($value['id']))
                    {
                        // 商品处理
                        $res = GoodsService::GoodsDataHandle([['goods_id'=>$value['id']]], ['data_key_field'=>'goods_id']);
                        if(!empty($res['data']) && !empty($res['data'][0]) && !empty($res['data'][0]['goods_url']))
                        {
                            $url = $res['data'][0]['goods_url'];
                        }
                    }
                    break;

                // 商品分类
                case 'goods_search' :
                    $gsp = [];
                    if(!empty($value) && !empty($value['type']) && !empty($value['value']))
                    {
                        switch($value['type'])
                        {
                            // 关键字
                            case 'keywords' :
                                $gsp = ($client_type == 'pc') ? ['wd'=>StrToAscii($value['value'])] : '?keywords='.$value['value'];
                                break;

                            // 分类
                            case 'category' :
                                $cid = $value['value'][count($value['value'])-1]['id'];
                                $gsp = ($client_type == 'pc') ? ['cid'=>$cid] : '?category_id='.$cid;
                                break;

                            // 品牌
                            case 'brand' :
                                $gsp = ($client_type == 'pc') ? ['brand'=>$value['value']['id']] : '?brand='.$value['value']['id'];
                                break;
                        }
                    }
                    // 默认搜索页面、无条件
                    $url = ($client_type == 'pc') ? MyUrl('index/search/index', $gsp) : '/pages/goods-search/goods-search'.(empty($gsp) ? '' : $gsp);
                    break;

                // 自定义链接
                case 'pages-custom-url' :
                    $key = 'pages_custom_url_'.$client_type;
                    if(!empty($value) && is_array($value) && array_key_exists($key, $value) && !empty($value[$key]))
                    {
                        $url = htmlspecialchars_decode($value[$key]);
                    }
                    break;
            }
        }

        // url值处理钩子
        $hook_name = 'plugins_layout_service_url_value_handle';
        MyEventTrigger($hook_name, [
            'hook_name'     => $hook_name,
            'is_backend'    => true,
            'type'          => $type,
            'value'         => $value,
            'client_type'   => $client_type,
            'url'           => &$url,
        ]);

        // 返回url
        return $url;
    }

    /**
     * 商品搜索
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2020-07-13
     * @desc    description
     * @param   [array]          $params [输入参数]
     */
    public static function GoodsSearchList($params = [])
    {
        self::LayoutBusinessFill($params);
        // 返回数据
        $result = [
            'page_total'    => 0,
            'page_size'     => 20,
            'page'          => max(1, isset($params['page']) ? intval($params['page']) : 1),
            'total'         => 0,
            'data'          => [],
        ];

        // 条件
        $where = [
            ['g.is_delete_time', '=', 0],
            ['g.is_shelves', '=', 1],
        ];

        // 关键字
        if(!empty($params['keywords']))
        {
            $where[] = ['g.title', 'like', '%'.$params['keywords'].'%'];
        }

        // 数据分类id
        if(!empty($params['category_id']))
        {
            // 默认系统商品分类，并读取分类子级
            $category_field = empty($params['category_field']) ? 'gci.category_id' : $params['category_field'];
            if($category_field == 'gci.category_id')
            {
                $category_id = GoodsCategoryService::GoodsCategoryItemsIds([intval($params['category_id'])]);
            } else {
                $category_id = [intval($params['category_id'])];
            }
            $where[] = [$category_field, 'in', $category_id];
        }

        // 商品搜索列表读取钩子
        $hook_name = 'plugins_layout_service_search_goods_begin';
        MyEventTrigger($hook_name, [
            'hook_name'     => $hook_name,
            'is_backend'    => true,
            'params'        => $params,
            'where'         => &$where,
        ]);

        // 店铺分类等非平台分类字段不联表平台分类
        $category_field = empty($params['category_field']) ? 'gci.category_id' : $params['category_field'];
        $join_category = ($category_field == 'gci.category_id');
        if(!$join_category)
        {
            $plain_where = [];
            foreach($where as $wv)
            {
                if(is_array($wv) && isset($wv[0]) && is_string($wv[0]))
                {
                    $wv[0] = preg_replace('/^g\./', '', $wv[0]);
                }
                $plain_where[] = $wv;
            }
            $where = $plain_where;
        }

        // 获取商品总数
        $result['total'] = $join_category ? GoodsService::CategoryGoodsTotal($where) : GoodsService::GoodsTotal($where);

        // 获取商品列表
        if($result['total'] > 0)
        {
            // 基础参数
            $field = $join_category ? 'g.id,g.title,g.images' : 'id,title,images';
            $order_by = $join_category ? 'g.id desc' : 'id desc';

            // 分页计算
            $m = intval(($result['page']-1)*$result['page_size']);
            $ret = $join_category ? GoodsService::CategoryGoodsList(['where'=>$where, 'm'=>$m, 'n'=>$result['page_size'], 'field'=>$field, 'order_by'=>$order_by, 'is_admin_access'=>1]) : GoodsService::GoodsList(['where'=>$where, 'm'=>$m, 'n'=>$result['page_size'], 'field'=>$field, 'order_by'=>$order_by, 'is_admin_access'=>1]);
            $result['data'] = $ret['data'];
            $result['page_total'] = ceil($result['total']/$result['page_size']);
             // 数据处理
            if(!empty($result['data']) && is_array($result['data']) && !empty($params['goods_ids']))
            {
                $goods_ids = is_array($params['goods_ids']) ? $params['goods_ids'] : explode(',', $params['goods_ids']);
                foreach($result['data'] as &$v)
                {
                    // 是否已添加
                    $v['is_exist'] = in_array($v['id'], $goods_ids) ? 1 : 0;
                }
            }
        }
        return DataReturn(MyLang('handle_success'), 0, $result);
    }

    /**
     * 示例默认图地址
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-11-24
     * @desc    设计页/使用端无真实数据时展示
     */
    public static function ModuleSampleImage()
    {
        return StaticAttachmentUrl('default-images.png');
    }

    /**
     * 示例文案读取
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-11-24
     * @desc    description
     * @param   [string]         $key [语言key]
     * @param   [string]         $def [默认值]
     */
    public static function ModuleSampleLang($key, $def = '')
    {
        $lang = MyLang('layout');
        return empty($lang[$key]) ? $def : $lang[$key];
    }

    /**
     * 模块示例配置填充（无真实数据时补充示意内容）
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-11-24
     * @desc    对齐 DIY：用户已配置的内容优先，未配置的字段补示例
     *          必须在 switch 之前调用（switch 内会重建 config 字段）
     * @param   [string]         $type   [模块类型]
     * @param   [array]          $config [模块 config]
     */
    public static function ModuleSampleConfigHandle($type, $config = [])
    {
        $config = is_array($config) ? $config : [];
        $img = self::ModuleSampleImage();
        $title = self::ModuleSampleLang('view_base_sample_title', '示例标题');
        $notice_text = self::ModuleSampleLang('view_base_sample_notice_text', '这是一条示例内容');
        $rich_text = self::ModuleSampleLang('view_base_sample_rich_text', '<p>这是示例富文本内容，请点击设置更换为真实内容。</p>');
        $custom_text = self::ModuleSampleLang('view_base_sample_custom_text', '示例自定义文本');

        // 前端样式配置兜底（模板直接读取 media_fixed 等字段，缺失会报错）
        if(empty($config['frontend_config']) || !is_array($config['frontend_config']))
        {
            $config['frontend_config'] = [];
        }
        $frontend_config = $config['frontend_config'];
        if(empty($frontend_config['media_fixed']) || !is_array($frontend_config['media_fixed']))
        {
            $frontend_config['media_fixed'] = [
                'media_container_ent'    => '',
                'media_container_style'  => 'width:100%;',
                'media_ent'              => 'am-img-responsive',
            ];
        }
        if(!isset($frontend_config['style'])) { $frontend_config['style'] = ''; }
        if(!isset($frontend_config['bg_color_style'])) { $frontend_config['bg_color_style'] = ''; }
        if(!isset($frontend_config['bg_image_style'])) { $frontend_config['bg_image_style'] = ''; }
        if(!isset($frontend_config['item_style'])) { $frontend_config['item_style'] = ''; }
        if(!isset($frontend_config['list_ent'])) { $frontend_config['list_ent'] = 'module-list-content-avg-10 module-list-sm-2 module-list-md-4 module-list-lg-4 '; }
        if(!isset($frontend_config['nav_dot_ent'])) { $frontend_config['nav_dot_ent'] = ''; }
        if(!isset($frontend_config['item_right_style'])) { $frontend_config['item_right_style'] = ''; }
        if(!isset($frontend_config['item_field_style'])) { $frontend_config['item_field_style'] = []; }
        if(!isset($frontend_config['images_style'])) { $frontend_config['images_style'] = 'width:100%;display:block;'; }
        if(!isset($frontend_config['style_title'])) { $frontend_config['style_title'] = ''; }
        if(!isset($frontend_config['style_title_main'])) { $frontend_config['style_title_main'] = 'font-size:16px;font-weight:bold;'; }
        if(!isset($frontend_config['style_title_vice'])) { $frontend_config['style_title_vice'] = 'color:#999;'; }
        if(!isset($frontend_config['style_title_more'])) { $frontend_config['style_title_more'] = ''; }
        if(!isset($frontend_config['style_news'])) { $frontend_config['style_news'] = ''; }
        if(!isset($frontend_config['style_more'])) { $frontend_config['style_more'] = ''; }
        if(!isset($frontend_config['marquee_px_per_sec'])) { $frontend_config['marquee_px_per_sec'] = 40; }
        $config['frontend_config'] = $frontend_config;

        // 列表展示样式兜底（模板 switch 直接读取该字段）
        // 图片魔方有自己的预设（g4 等），不能落到通用的 list
        if(!isset($config['view_list_show_style']) || $config['view_list_show_style'] === '')
        {
            $config['view_list_show_style'] = (in_array($type, ['images-magic-cube', 'data-magic-cube'], true)) ? 'g4' : 'list';
        }
        if(!isset($config['view_list_show_style_value_arr']) || !is_array($config['view_list_show_style_value_arr']))
        {
            $config['view_list_show_style_value_arr'] = [];
        }

        switch($type)
        {
            // 单图
            case 'images' :
                if(empty($config['content_images']))
                {
                    $config['content_images'] = $img;
                    $config['is_sample'] = 1;
                }
                if(!isset($config['content_to_type'])) { $config['content_to_type'] = ''; }
                if(!isset($config['content_to_name'])) { $config['content_to_name'] = ''; }
                if(!isset($config['content_to_value'])) { $config['content_to_value'] = ''; }
                break;

            // 视频
            case 'video' :
                if(!isset($config['content_video'])) { $config['content_video'] = ''; }
                if(empty($config['content_images']) && empty($config['content_video']))
                {
                    $config['content_images'] = $img;
                    $config['is_sample'] = 1;
                }
                break;

            // 热区
            case 'hot-zone' :
                if(empty($config['content_images']))
                {
                    $config['content_images'] = $img;
                    $config['is_sample'] = 1;
                }
                if(empty($config['data_list']) || !is_array($config['data_list']))
                {
                    $config['data_list'] = self::ModuleSampleDataList('hot-zone');
                    $config['is_sample'] = 1;
                }
                break;

            // 多图 / 图文 / 图片魔方
            case 'many-images' :
            case 'images-text' :
                if(empty($config['data_list']) || !is_array($config['data_list']))
                {
                    $config['data_list'] = self::ModuleSampleDataList($type);
                    $config['is_sample'] = 1;
                }
                break;

            // 图片魔方
            case 'images-magic-cube' :
            case 'data-magic-cube' :
                if(!isset($config['view_list_show_style']) || $config['view_list_show_style'] === '')
                {
                    $config['view_list_show_style'] = 'g4';
                }
                if(!isset($config['magic_cube_density'])) { $config['magic_cube_density'] = 4; }
                if(!isset($config['magic_cube_gap'])) { $config['magic_cube_gap'] = 4; }
                if(empty($config['data_list']) || !is_array($config['data_list']))
                {
                    $config['data_list'] = self::ModuleSampleDataList($type);
                    $config['is_sample'] = 1;
                }
                break;

            // 商品
            case 'goods' :
                if(!isset($config['goods_data_type'])) { $config['goods_data_type'] = 'goods'; }
                if(!isset($config['goods_ids'])) { $config['goods_ids'] = ''; }
                if(!isset($config['goods_title_line'])) { $config['goods_title_line'] = 2; }
                if(!isset($config['goods_price_align'])) { $config['goods_price_align'] = 'left'; }
                $goods_price_default = [
                    'goods_price_font_size' => 14,
                    'goods_price_color' => '#E22C08',
                    'goods_price_symbol_font_size' => 14,
                    'goods_price_symbol_color' => '#E22C08',
                    'goods_original_price_font_size' => 12,
                    'goods_original_price_color' => '#999999',
                    'goods_original_price_symbol_font_size' => 12,
                    'goods_original_price_symbol_color' => '#999999',
                    'goods_original_price_margin' => 8,
                ];
                foreach($goods_price_default as $goods_price_key => $goods_price_val)
                {
                    if(!isset($config[$goods_price_key]) || $config[$goods_price_key] === '')
                    {
                        $config[$goods_price_key] = $goods_price_val;
                    }
                }
                if(empty($config['data_list']) || !is_array($config['data_list']))
                {
                    $config['data_list'] = self::ModuleSampleDataList('goods');
                    $config['is_sample'] = 1;
                }
                break;

            case 'article-tabs' :
                if(empty($config['article_tabs_style'])) { $config['article_tabs_style'] = 'line'; }
                if(!isset($config['article_is_show_cover'])) { $config['article_is_show_cover'] = 1; }
                if(!isset($config['article_is_show_time'])) { $config['article_is_show_time'] = 1; }
                if(!isset($config['article_title_line'])) { $config['article_title_line'] = 1; }
                if(empty($config['tabs']) || !is_array($config['tabs']))
                {
                    $config['tabs'] = [
                        ['name' => '选项卡1', 'article_data_type' => 'article', 'article_ids' => '', 'data_list' => self::ModuleSampleDataList('article'), 'is_sample' => 1],
                        ['name' => '选项卡2', 'article_data_type' => 'article', 'article_ids' => '', 'data_list' => self::ModuleSampleDataList('article'), 'is_sample' => 1],
                    ];
                    $config['is_sample'] = 1;
                }
                break;

            case 'goods-tabs' :
                if(empty($config['goods_tabs_style'])) { $config['goods_tabs_style'] = 'line'; }
                if(!isset($config['goods_title_line'])) { $config['goods_title_line'] = 2; }
                if(!isset($config['goods_price_align'])) { $config['goods_price_align'] = 'left'; }
                $goods_tabs_price_default = [
                    'goods_price_font_size' => 14,
                    'goods_price_color' => '#E22C08',
                    'goods_price_symbol_font_size' => 14,
                    'goods_price_symbol_color' => '#E22C08',
                    'goods_original_price_font_size' => 12,
                    'goods_original_price_color' => '#999999',
                    'goods_original_price_symbol_font_size' => 12,
                    'goods_original_price_symbol_color' => '#999999',
                    'goods_original_price_margin' => 8,
                ];
                foreach($goods_tabs_price_default as $goods_tabs_price_key => $goods_tabs_price_val)
                {
                    if(!isset($config[$goods_tabs_price_key]) || $config[$goods_tabs_price_key] === '')
                    {
                        $config[$goods_tabs_price_key] = $goods_tabs_price_val;
                    }
                }
                if(empty($config['tabs']) || !is_array($config['tabs']))
                {
                    $config['tabs'] = [
                        ['name' => '选项卡1', 'goods_data_type' => 'goods', 'goods_ids' => '', 'data_list' => self::ModuleSampleDataList('goods'), 'is_sample' => 1],
                        ['name' => '选项卡2', 'goods_data_type' => 'goods', 'goods_ids' => '', 'data_list' => self::ModuleSampleDataList('goods'), 'is_sample' => 1],
                    ];
                    $config['is_sample'] = 1;
                }
                break;

            // 文章
            case 'article' :
                if(!isset($config['article_data_type'])) { $config['article_data_type'] = 'article'; }
                if(!isset($config['article_ids'])) { $config['article_ids'] = ''; }
                if(!isset($config['article_is_show_cover'])) { $config['article_is_show_cover'] = 1; }
                if(!isset($config['article_is_show_time'])) { $config['article_is_show_time'] = 1; }
                if(!isset($config['article_title_line'])) { $config['article_title_line'] = 1; }
                if(empty($config['data_list']) || !is_array($config['data_list']))
                {
                    $config['data_list'] = self::ModuleSampleDataList('article');
                    $config['is_sample'] = 1;
                }
                break;

            // 标题
            case 'title' :
                if(!isset($config['content_title_type'])) { $config['content_title_type'] = 'text'; }
                if(!isset($config['content_title_images'])) { $config['content_title_images'] = ''; }
                if(!isset($config['content_title_icon'])) { $config['content_title_icon'] = ''; }
                if(!isset($config['content_title_more'])) { $config['content_title_more'] = ''; }
                if(!isset($config['keywords_list']) || !is_array($config['keywords_list'])) { $config['keywords_list'] = []; }
                if(empty($config['content_title']))
                {
                    $config['content_title'] = $title;
                    $config['is_sample'] = 1;
                }
                if(!isset($config['content_title_vice']))
                {
                    $config['content_title_vice'] = $notice_text;
                }
                if(!isset($config['content_to_type'])) { $config['content_to_type'] = ''; }
                if(!isset($config['content_to_name'])) { $config['content_to_name'] = ''; }
                if(!isset($config['content_to_value'])) { $config['content_to_value'] = ''; }
                // 颜色取色器字段写入示例（打开「设置」时副标题颜色已回显）
                if(!empty($config['is_sample']))
                {
                    $title_style = [
                        'style_title_color'      => '',
                        'style_title_vice_color' => '#999',
                        'style_title_more_color' => '',
                    ];
                    foreach($title_style as $tsk=>$tsv)
                    {
                        if(!array_key_exists($tsk, $config))
                        {
                            $config[$tsk] = $tsv;
                        }
                    }
                }
                break;

            // 公告
            case 'notice' :
                if(!isset($config['content_title_type'])) { $config['content_title_type'] = 'text'; }
                if(!isset($config['content_title_images'])) { $config['content_title_images'] = ''; }
                if(!isset($config['content_title_icon'])) { $config['content_title_icon'] = ''; }
                if(!isset($config['content_title_more'])) { $config['content_title_more'] = ''; }
                if(!isset($config['content_style_type'])) { $config['content_style_type'] = 'text'; }
                if(!isset($config['content_direction'])) { $config['content_direction'] = 'vertical'; }
                if(!isset($config['content_interval'])) { $config['content_interval'] = 3; }
                if(!isset($config['content_scroll_speed'])) { $config['content_scroll_speed'] = 3; }
                if(!isset($config['content_text_is_scroll'])) { $config['content_text_is_scroll'] = 0; }
                if(empty($config['content_title']))
                {
                    $config['content_title'] = self::ModuleSampleLang('view_base_sample_notice_title', '公告');
                    $config['is_sample'] = 1;
                }
                if(empty($config['content_text']))
                {
                    $config['content_text'] = $notice_text;
                    $config['is_sample'] = 1;
                }
                if(empty($config['data_list']) || !is_array($config['data_list']))
                {
                    $config['data_list'] = self::ModuleSampleDataList('notice');
                    $config['is_sample'] = 1;
                }
                if(!isset($config['content_to_type'])) { $config['content_to_type'] = ''; }
                if(!isset($config['content_to_name'])) { $config['content_to_name'] = ''; }
                if(!isset($config['content_to_value'])) { $config['content_to_value'] = ''; }
                // 样式示例写入表单字段（打开「设置」时颜色、边距已回显，用户可直接改文字）
                // 仅示例模块生效：真实配置过的模块不注入示例色，避免覆盖用户已有样式
                if(!empty($config['is_sample']))
                {
                    // 注意：键存在即视为用户已设置（含用户主动清空的空值），不再覆盖
                    $notice_style = [
                        'style_title_color'          => '#fa8c16',
                        'style_background_color'     => '#fff7e6',
                        'style_background_direction' => '90deg',
                        'style_padding_top'          => 8,
                        'style_padding_bottom'       => 8,
                        'style_padding_left'         => 12,
                        'style_padding_right'        => 12,
                    ];
                    foreach($notice_style as $nsk=>$nsv)
                    {
                        if(!array_key_exists($nsk, $config))
                        {
                            $config[$nsk] = $nsv;
                        }
                    }
                    // 色板（多色背景色板回显）
                    if(!array_key_exists('style_background_color_list', $config) && $config['style_background_color'] !== '')
                    {
                        $config['style_background_color_list'] = json_encode([
                            ['color' => $config['style_background_color'], 'color_percentage' => 100],
                        ], JSON_UNESCAPED_UNICODE);
                    }
                    // 背景色独立分层：内容 style 不带 background，背景色走 bg_color_style
                    $notice_frontend = $config['frontend_config'];
                    if(strpos($notice_frontend['style'], 'padding') === false)
                    {
                        $notice_frontend['style'] = 'padding:'.$config['style_padding_top'].'px '.$config['style_padding_right'].'px '.$config['style_padding_bottom'].'px '.$config['style_padding_left'].'px;'.$notice_frontend['style'];
                    }
                    if(empty($notice_frontend['style_title']))
                    {
                        $notice_frontend['style_title'] = 'color:'.$config['style_title_color'].';';
                    }
                    if(empty($notice_frontend['bg_color_style']))
                    {
                        $notice_frontend['bg_color_style'] = 'background-color:'.$config['style_background_color'].';';
                    }
                    $config['frontend_config'] = $notice_frontend;
                }
                break;

            // 富文本
            case 'rich-text' :
                if(empty($config['content_html']))
                {
                    $config['content_html'] = $rich_text;
                    $config['is_sample'] = 1;
                }
                // 示例内边距写入表单字段（打开「设置」时已回显）
                if(!empty($config['is_sample']))
                {
                    $rich_text_style = [
                        'style_padding_top'    => 12,
                        'style_padding_bottom' => 12,
                        'style_padding_left'   => 12,
                        'style_padding_right'  => 12,
                    ];
                    foreach($rich_text_style as $rtsk=>$rtsv)
                    {
                        if(!array_key_exists($rtsk, $config))
                        {
                            $config[$rtsk] = $rtsv;
                        }
                    }
                    $rich_text_frontend = $config['frontend_config'];
                    if(strpos($rich_text_frontend['style'], 'padding') === false)
                    {
                        $rich_text_frontend['style'] = 'padding:'.$config['style_padding_top'].'px '.$config['style_padding_right'].'px '.$config['style_padding_bottom'].'px '.$config['style_padding_left'].'px;'.$rich_text_frontend['style'];
                    }
                    $config['frontend_config'] = $rich_text_frontend;
                }
                break;

            // 自定义html
            case 'custom' :
                if(empty($config['custom']))
                {
                    // 示例文字独立，不与标题模块示例共用
                    $config['custom'] = '<div style="padding:16px;text-align:center;color:#999;background:#f5f5f5;">'.$custom_text.'</div>';
                    $config['is_sample'] = 1;
                }
                break;

            // 搜索
            case 'search' :
                if(!isset($config['content_placeholder']))
                {
                    $config['content_placeholder'] = self::ModuleSampleLang('view_base_sample_search_placeholder', '请输入搜索关键词');
                }
                if(!isset($config['content_icon']))
                {
                    $config['content_icon'] = 'search';
                }
                if(!isset($config['style_icon_color']))
                {
                    $config['style_icon_color'] = '#999999';
                }
                if(!isset($config['content_button_type']) || $config['content_button_type'] === '')
                {
                    $config['content_button_type'] = 'text';
                }
                if(!isset($config['content_button_text']))
                {
                    $config['content_button_text'] = self::ModuleSampleLang('view_base_sample_search_button', '搜索');
                }
                if(empty($config['frontend_config']['search_bar_style']))
                {
                    $config['frontend_config']['search_bar_style'] = 'display:flex;align-items:center;box-sizing:border-box;height:40px;border-radius:20px;border:1px solid #e5e5e5;background-color:#ffffff;color:#999999;padding:0 4px 0 12px;';
                    $config['frontend_config']['search_btn_style'] = 'display:inline-flex;align-items:center;justify-content:center;line-height:1;border-radius:16px;background-color:#1677ff;color:#ffffff;padding:6px 14px;';
                }
                break;
        }
        return $config;
    }

    /**
     * 保留配置里已有的示例列表
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-11-24
     * @desc    description
     * @param   [array]          $config [模块 config]
     */
    public static function ModuleSampleDataListKeep($config = [])
    {
        if(!empty($config['is_sample']) && !empty($config['data_list']) && is_array($config['data_list']))
        {
            return $config['data_list'];
        }
        return [];
    }

    /**
     * 按模块类型生成示例 data_list / 内容字段
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-11-24
     * @desc    对齐 DIY：无真实数据时展示示意内容
     * @param   [string]         $type [模块类型]
     */
    public static function ModuleSampleDataList($type = '')
    {
        $img = self::ModuleSampleImage();
        $lang = MyLang('layout');
        $title = empty($lang['view_base_sample_title']) ? '示例标题' : $lang['view_base_sample_title'];
        $goods_title = empty($lang['view_base_sample_goods_title']) ? '示例商品' : $lang['view_base_sample_goods_title'];
        $article_title = empty($lang['view_base_sample_article_title']) ? '示例文章标题' : $lang['view_base_sample_article_title'];
        $desc_text = empty($lang['view_base_sample_desc']) ? '这是一条示例描述，配置后将显示真实内容' : $lang['view_base_sample_desc'];
        $list = [];
        switch($type)
        {
            case 'goods' :
                for($i = 1; $i <= 4; $i++)
                {
                    $list[] = [
                        'id'                => 0,
                        'title'             => $goods_title.$i,
                        'images'            => $img,
                        'price'             => '99.00',
                        'original_price'    => '199.00',
                        'min_price'         => '99.00',
                        'max_price'         => '99.00',
                        'goods_url'         => 'javascript:;',
                    ];
                }
                break;
            case 'article' :
                for($i = 1; $i <= 4; $i++)
                {
                    $list[] = [
                        'id'            => 0,
                        'title'         => $article_title.$i,
                        'cover'         => $img,
                        'images'        => $img,
                        'add_time'      => '2026-01-01',
                        'access_count'  => 100,
                        'article_url'   => 'javascript:;',
                        'url'           => 'javascript:;',
                    ];
                }
                break;
            case 'many-images' :
                for($i = 0; $i < 4; $i++)
                {
                    $list[] = ['images' => $img, 'name' => '', 'type' => '', 'value' => null, 'url' => ''];
                }
                break;
            case 'images-text' :
                for($i = 1; $i <= 4; $i++)
                {
                    $list[] = [
                        'images' => $img,
                        'title'  => $title.$i,
                        'desc'   => $desc_text,
                        'name'   => '',
                        'type'   => '',
                        'value'  => null,
                        'url'    => '',
                    ];
                }
                break;
            case 'images-magic-cube' :
                // 与前端 g4 预设保持一致：4x4 网格，4 块各占 2x2
                $list = [
                    ['start' => ['x' => 1, 'y' => 1], 'end' => ['x' => 2, 'y' => 2], 'images' => $img, 'name' => '', 'type' => '', 'value' => null, 'url' => ''],
                    ['start' => ['x' => 3, 'y' => 1], 'end' => ['x' => 4, 'y' => 2], 'images' => $img, 'name' => '', 'type' => '', 'value' => null, 'url' => ''],
                    ['start' => ['x' => 1, 'y' => 3], 'end' => ['x' => 2, 'y' => 4], 'images' => $img, 'name' => '', 'type' => '', 'value' => null, 'url' => ''],
                    ['start' => ['x' => 3, 'y' => 3], 'end' => ['x' => 4, 'y' => 4], 'images' => $img, 'name' => '', 'type' => '', 'value' => null, 'url' => ''],
                ];
                break;
            case 'data-magic-cube' :
                $list = [
                    ['start' => ['x' => 1, 'y' => 1], 'end' => ['x' => 2, 'y' => 2], 'data_type' => 'images', 'images' => $img, 'name' => '', 'type' => '', 'value' => null, 'url' => ''],
                    ['start' => ['x' => 3, 'y' => 1], 'end' => ['x' => 4, 'y' => 2], 'data_type' => 'video', 'images' => $img, 'video' => ''],
                    ['start' => ['x' => 1, 'y' => 3], 'end' => ['x' => 2, 'y' => 4], 'data_type' => 'goods', 'goods_ids' => '', 'goods_items' => [['id' => 0, 'title' => $goods_title, 'images' => $img, 'price' => '99.00', 'original_price' => '199.00']]],
                    ['start' => ['x' => 3, 'y' => 3], 'end' => ['x' => 4, 'y' => 4], 'data_type' => 'article', 'article_ids' => '', 'article_items' => [['id' => 0, 'title' => $article_title, 'cover' => $img]]],
                ];
                break;
            case 'hot-zone' :
                $list = [['left' => 10, 'top' => 10, 'width' => 30, 'height' => 30, 'name' => '', 'type' => '', 'value' => null]];
                break;
            case 'notice' :
                $notice_title = empty($lang['view_base_sample_notice_title']) ? '公告' : $lang['view_base_sample_notice_title'];
                for($i = 1; $i <= 2; $i++)
                {
                    $list[] = ['title' => $notice_title.$i, 'name' => '', 'type' => '', 'value' => null];
                }
                break;
        }
        return $list;
    }

    /**
     * 单图类模块无图时补示例图
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-11-24
     * @desc    description
     * @param   [string]         $type   [模块类型]
     * @param   [array]          $config [模块 config]
     */
    public static function ModuleSampleFillEmptyImages($type, $config = [])
    {
        $config = is_array($config) ? $config : [];
        $img = self::ModuleSampleImage();
        $key = ($type === 'video') ? 'content_images' : 'content_images';
        if($type === 'video')
        {
            if(empty($config['content_images']) && empty($config['content_video']))
            {
                $config['content_images'] = $img;
                $config['is_sample'] = 1;
            }
        } else {
            if(empty($config['content_images']))
            {
                $config['content_images'] = $img;
                $config['is_sample'] = 1;
            }
        }
        if($type === 'hot-zone' && (empty($config['data_list']) || !is_array($config['data_list'])))
        {
            $config['data_list'] = self::ModuleSampleDataList('hot-zone');
            $config['is_sample'] = 1;
        }
        unset($key);
        return $config;
    }

    /**
     * 把分类参数收成正整数 id 列表
     * 支持逗号字符串、id 数组、以及 [{id,name}]
     */
    public static function LayoutIdList($value)
    {
        if($value === null || $value === '' || $value === [])
        {
            return [];
        }
        if(is_array($value))
        {
            $list = $value;
        } else {
            $text = trim(strval($value));
            if($text !== '' && ($text[0] === '[' || $text[0] === '{'))
            {
                $list = json_decode($text, true);
                if(!is_array($list))
                {
                    $list = json_decode(urldecode($text), true);
                }
            } else {
                $list = explode(',', $text);
            }
        }
        if(!is_array($list))
        {
            return [];
        }
        $ids = [];
        foreach($list as $v)
        {
            if(is_array($v))
            {
                if(!empty($v['id']))
                {
                    $ids[] = intval($v['id']);
                }
            } else {
                $id = intval($v);
                if($id > 0)
                {
                    $ids[] = $id;
                }
            }
        }
        return array_values(array_unique($ids));
    }

    /**
     * 商品分类已选 id
     * 新数据每项带 path，表示多个分类；旧数据是一条父到子的路径，只取最后一级
     */
    public static function LayoutGoodsCategoryIds($value)
    {
        if(empty($value))
        {
            return [];
        }
        $category = is_array($value) ? $value : json_decode(urldecode($value), true);
        if(empty($category) || !is_array($category))
        {
            return [];
        }
        if(isset($category[0]) && is_array($category[0]) && array_key_exists('path', $category[0]))
        {
            return self::LayoutIdList($category);
        }
        $last = $category[count($category)-1];
        return (empty($last) || empty($last['id'])) ? [] : [intval($last['id'])];
    }

    /**
     * 商品模块 / 单个选项卡的取数参数
     * 商品模块和商品选项卡共用，选项卡一项就是一份这样的配置
     */
    public static function GoodsModuleDataParams($config = [])
    {
        $params = [
            'data_type' => empty($config['goods_data_type']) ? 'goods' : $config['goods_data_type'],
        ];
        switch($params['data_type'])
        {
            case 'goods' :
                $params['goods_ids'] = empty($config['goods_ids']) ? '' : $config['goods_ids'];
                break;
            case 'category' :
                $params['category_id'] = implode(',', self::LayoutGoodsCategoryIds(empty($config['goods_category_value']) ? '' : $config['goods_category_value']));
                $params['order_limit_number'] = empty($config['goods_order_limit_number']) ? 0 : $config['goods_order_limit_number'];
                $params['order_by_type'] = isset($config['goods_order_by_type']) ? $config['goods_order_by_type'] : 0;
                $params['order_by_rule'] = isset($config['goods_order_by_rule']) ? $config['goods_order_by_rule'] : 0;
                break;
        }
        return $params;
    }

    /**
     * 按商品配置写入 data_list，没有真实数据时回落示例
     */
    public static function GoodsModuleDataListFill(&$config, $with_url = false)
    {
        if(!is_array($config))
        {
            $config = [];
        }
        $sample_list = self::ModuleSampleDataListKeep($config);
        $res = self::GoodsDataList(self::GoodsModuleDataParams($config));
        if(!empty($res['data']) && is_array($res['data']))
        {
            if($with_url)
            {
                foreach($res['data'] as &$g)
                {
                    $g['goods_url'] = self::LayoutUrlValueHandle('goods', $g);
                }
                unset($g);
            }
            $config['data_list'] = array_values($res['data']);
            unset($config['is_sample']);
            return true;
        }
        $config['data_list'] = array_values(empty($sample_list) ? self::ModuleSampleDataList('goods') : $sample_list);
        $config['is_sample'] = 1;
        return false;
    }

    /**
     * 商品选项卡：每个选项卡单独取商品，展示样式仍用模块上的公共配置
     */
    public static function GoodsTabsModuleDataListFill(&$config, $with_url = false)
    {
        if(!is_array($config))
        {
            $config = [];
        }
        if(empty($config['tabs']) || !is_array($config['tabs']))
        {
            $config['tabs'] = [];
        }
        if(empty($config['tabs']))
        {
            $config['tabs'][] = [
                'name'            => '选项卡1',
                'goods_data_type' => 'goods',
                'goods_ids'       => '',
            ];
        }
        foreach($config['tabs'] as &$tab)
        {
            if(!is_array($tab))
            {
                $tab = [];
            }
            self::GoodsModuleDataListFill($tab, $with_url);
        }
        unset($tab);
    }

    /**
     * 商品选项卡批量取数（设置弹窗保存预览）
     */
    public static function GoodsTabsDataList($params = [])
    {
        $tabs = empty($params['tabs']) ? [] : $params['tabs'];
        if(!is_array($tabs))
        {
            $tabs = json_decode(htmlspecialchars_decode($tabs), true);
        }
        if(empty($tabs) || !is_array($tabs))
        {
            return DataReturn(MyLang('layout.view_offcanvas_module_goods_tabs_empty'), -1);
        }
        foreach($tabs as &$tab)
        {
            if(!is_array($tab))
            {
                $tab = [];
            }
            $res = self::GoodsDataList(self::GoodsModuleDataParams($tab));
            $name = empty($tab['name']) ? '' : $tab['name'];
            if(empty($res['data']) || !is_array($res['data']))
            {
                $msg = MyLang('layout.base_goods_empty_tips');
                return DataReturn(($name === '' ? '' : $name.' ').$msg, -1);
            }
            $tab['data_list'] = $res['data'];
        }
        unset($tab);
        return DataReturn(MyLang('handle_success'), 0, $tabs);
    }

    /**
     * 文章选项卡：每个选项卡单独取文章
     */
    public static function ArticleTabsModuleDataListFill(&$config)
    {
        if(!is_array($config))
        {
            $config = [];
        }
        if(empty($config['tabs']) || !is_array($config['tabs']))
        {
            $config['tabs'] = [];
        }
        if(empty($config['tabs']))
        {
            $config['tabs'][] = [
                'name'              => '选项卡1',
                'article_data_type' => 'article',
                'article_ids'       => '',
            ];
        }
        foreach($config['tabs'] as &$tab)
        {
            if(!is_array($tab))
            {
                $tab = [];
            }
            $sample_list = self::ModuleSampleDataListKeep($tab);
            $article_list = self::ArticleModuleDataListBuild($tab);
            if(!empty($article_list) && is_array($article_list))
            {
                $tab['data_list'] = $article_list;
                unset($tab['is_sample']);
            } else {
                $tab['data_list'] = empty($sample_list) ? self::ModuleSampleDataList('article') : $sample_list;
                $tab['is_sample'] = 1;
            }
        }
        unset($tab);
    }

    /**
     * 文章选项卡批量取数（设置弹窗保存预览）
     */
    public static function ArticleTabsDataList($params = [])
    {
        $tabs = empty($params['tabs']) ? [] : $params['tabs'];
        if(!is_array($tabs))
        {
            $tabs = json_decode(htmlspecialchars_decode($tabs), true);
        }
        if(empty($tabs) || !is_array($tabs))
        {
            return DataReturn(MyLang('layout.view_offcanvas_module_goods_tabs_empty'), -1);
        }
        foreach($tabs as &$tab)
        {
            if(!is_array($tab))
            {
                $tab = [];
            }
            $list = self::ArticleModuleDataListBuild($tab);
            $name = empty($tab['name']) ? '' : $tab['name'];
            if(empty($list) || !is_array($list))
            {
                $msg = MyLang('layout.base_article_empty_tips');
                return DataReturn(($name === '' ? '' : $name.' ').$msg, -1);
            }
            $tab['data_list'] = $list;
        }
        unset($tab);
        return DataReturn(MyLang('handle_success'), 0, $tabs);
    }

    /**
     * 商品数据
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2020-07-13
     * @desc    description
     * @param   [array]          $params [输入参数]
     */
    public static function GoodsDataList($params = [])
    {
        self::LayoutBusinessFill($params);
        // 数据类型、默认商品
        $data_type = empty($params['data_type']) ? 'goods' : $params['data_type'];
        switch($data_type)
        {
            // 商品
            case 'goods' :
                // 参数处理
                if(empty($params['goods_ids']))
                {
                    return DataReturn(MyLang('layout.base_goods_id_empty_tips'), -1);
                }
                if(!is_array($params['goods_ids']))
                {
                    $params['goods_ids'] = explode(',', $params['goods_ids']);
                }

                // 读取数量
                $m = 0;
                $n = 50;

                // 获取商品
                $order_by = 'id desc';
                $field = 'id,title,images,price,original_price,min_price,max_price,min_original_price,max_original_price,inventory,inventory_unit,site_type';
                $where = [
                    ['is_delete_time', '=', 0],
                    ['is_shelves', '=', 1],
                    ['id', 'in', $params['goods_ids']],
                ];
                break;

            // 商品分类
            case 'category' :
                // 参数处理（支持多个分类 id）
                $category_ids = self::LayoutIdList(isset($params['category_id']) ? $params['category_id'] : '');
                if(empty($category_ids))
                {
                    return DataReturn(MyLang('layout.base_goods_category_empty_tips'), -1);
                }

                // 排序处理
                $order_by_type_list = MyConst('common_goods_order_by_type_list');
                $order_by_rule_list = MyConst('common_data_order_by_rule_list');

                // 排序类型
                $order_by_type = empty($params['order_by_type']) ? $order_by_type_list[0]['value'] : (array_key_exists($params['order_by_type'], $order_by_type_list) ? $order_by_type_list[$params['order_by_type']]['value'] : $order_by_type_list[0]['value']);

                // 排序规则
                $order_by_rule = empty($params['order_by_rule']) ? $order_by_rule_list[0]['value'] : (array_key_exists($params['order_by_rule'], $order_by_rule_list) ? $order_by_rule_list[$params['order_by_rule']]['value'] : $order_by_rule_list[0]['value']);

                // 读取数量
                $m = 0;
                $n = min(empty($params['order_limit_number']) ? 50 : intval($params['order_limit_number']), 50);

                // 获取商品
                $order_by = $order_by_type.' '.$order_by_rule;
                $field = 'g.id,g.title,g.images,g.price,g.original_price,g.min_price,g.max_price,g.min_original_price,g.max_original_price,g.inventory,g.inventory_unit,g.site_type';
                $where = [
                    ['gci.category_id', 'in', GoodsCategoryService::GoodsCategoryItemsIds($category_ids)],
                    ['g.is_delete_time', '=', 0],
                    ['g.is_shelves', '=', 1],
                ];
                break;

            default :
                return DataReturn(MyLang('layout.base_data_type_not_handle_tips').'['.$params['data_type'].']', -1);
        }

        // 商品数据列表读取钩子
        $hook_name = 'plugins_layout_service_goods_data_begin';
        MyEventTrigger($hook_name, [
            'hook_name'     => $hook_name,
            'is_backend'    => true,
            'params'        => $params,
            'data_type'     => $data_type,
            'where'         => &$where,
            'field'         => &$field,
            'm'             => &$m,
            'n'             => &$n,
            'order_by'      => &$order_by,
        ]);

        // 根据请求类型处理数据读取
        switch($data_type)
        {
            // 商品
            case 'goods' :
                $request_params = [
                    'where'            => $where,
                    'm'                => $m,
                    'n'                => $n,
                    'field'            => $field,
                    'order_by'         => $order_by,
                    'is_admin_access'  => 1,
                ];
                $ret = GoodsService::GoodsList($request_params);
                if(!empty($ret['data']))
                {
                    // 商品自定义按照顺序重新调整
                    $goods = [];
                    $temp = array_column($ret['data'], null, 'id');
                    foreach($params['goods_ids'] as $v)
                    {
                        if(array_key_exists($v, $temp))
                        {
                            $goods[] = $temp[$v];
                        }
                    }
                    $ret['data'] = $goods;
                }
                break;

            // 商品分类
            case 'category' :
                $request_params = [
                    'where'            => $where,
                    'm'                => $m,
                    'n'                => $n,
                    'field'            => $field,
                    'order_by'         => $order_by,
                    'is_admin_access'  => 1,
                ];
                // 钩子把平台分类条件换成店铺分类后，不再联表平台分类
                $join_category = false;
                foreach($where as $wv)
                {
                    if(is_array($wv) && isset($wv[0]) && is_string($wv[0]) && strpos($wv[0], 'gci.') === 0)
                    {
                        $join_category = true;
                        break;
                    }
                }
                if($join_category)
                {
                    $ret = GoodsService::CategoryGoodsList($request_params);
                } else {
                    $plain_where = [];
                    foreach($where as $wv)
                    {
                        if(is_array($wv) && isset($wv[0]) && is_string($wv[0]))
                        {
                            $wv[0] = preg_replace('/^g\./', '', $wv[0]);
                        }
                        $plain_where[] = $wv;
                    }
                    $request_params['where'] = $plain_where;
                    $request_params['field'] = str_replace('g.', '', $field);
                    $request_params['order_by'] = str_replace('g.', '', $order_by);
                    $ret = GoodsService::GoodsList($request_params);
                }
                if(!empty($ret['data']) && is_array($ret['data']))
                {
                    $uniq = [];
                    $goods = [];
                    foreach($ret['data'] as $row)
                    {
                        $gid = empty($row['id']) ? 0 : $row['id'];
                        if(empty($gid) || isset($uniq[$gid]))
                        {
                            continue;
                        }
                        $uniq[$gid] = 1;
                        $goods[] = $row;
                    }
                    $ret['data'] = $goods;
                }
                break;
        }
        if(!empty($ret) && isset($ret['code']) && $ret['code'] == 0 && !empty($ret['data']))
        {
            return $ret;
        }
        return DataReturn(MyLang('layout.base_goods_empty_tips'), -1);
    }

    /**
     * 文章模块数据列表构建（管理/前台共用）
     * @param   [array]          $config [模块配置]
     */
    public static function ArticleModuleDataListBuild($config = [])
    {
        if(empty($config) || empty($config['article_data_type']))
        {
            return [];
        }
        $p = [
            'data_type' => $config['article_data_type'],
        ];
        switch($config['article_data_type'])
        {
            case 'article' :
                $p['article_ids'] = empty($config['article_ids']) ? '' : $config['article_ids'];
                break;
            case 'category' :
                $category_ids = [];
                if(!empty($config['article_category_value']))
                {
                    $category = json_decode(urldecode($config['article_category_value']), true);
                    $category_ids = self::LayoutIdList($category);
                }
                if(empty($category_ids) && !empty($config['article_category_id']))
                {
                    $category_ids = self::LayoutIdList($config['article_category_id']);
                }
                if(empty($category_ids))
                {
                    return [];
                }
                $p['category_id'] = implode(',', $category_ids);
                $p['order_limit_number'] = empty($config['article_order_limit_number']) ? 0 : $config['article_order_limit_number'];
                $p['order_by_type'] = isset($config['article_order_by_type']) ? $config['article_order_by_type'] : 0;
                $p['order_by_rule'] = isset($config['article_order_by_rule']) ? $config['article_order_by_rule'] : 0;
                $p['is_only_cover'] = empty($config['article_is_only_cover']) ? 0 : intval($config['article_is_only_cover']);
                break;
            default :
                return [];
        }
        $res = self::ArticleDataList($p);
        if(empty($res['data']) || !is_array($res['data']))
        {
            return [];
        }
        foreach($res['data'] as &$a)
        {
            if(empty($a['cover']) && !empty($a['share_images']))
            {
                $a['cover'] = $a['share_images'];
            }
            $a['article_url'] = empty($a['url']) ? '' : $a['url'];
            // 无封面不给占位图，由前端按「是否展示封面」决定是否渲染
            $a['images'] = empty($a['cover']) ? '' : $a['cover'];
            $a['has_cover'] = empty($a['cover']) ? 0 : 1;
        }
        return $res['data'];
    }

    /**
     * 文章搜索
     * @param   [array]          $params [输入参数]
     */
    public static function ArticleSearchList($params = [])
    {
        $result = [
            'page_total'    => 0,
            'page_size'     => 20,
            'page'          => max(1, isset($params['page']) ? intval($params['page']) : 1),
            'total'         => 0,
            'data'          => [],
        ];

        $where = [
            ['is_enable', '=', 1],
        ];
        if(!empty($params['keywords']))
        {
            $where[] = ['title', 'like', '%'.$params['keywords'].'%'];
        }
        if(!empty($params['category_id']))
        {
            $where[] = ['article_category_id', '=', intval($params['category_id'])];
        }

        $result['total'] = ArticleService::ArticleTotal($where);
        if($result['total'] > 0)
        {
            $m = intval(($result['page']-1)*$result['page_size']);
            $ret = ArticleService::ArticleList([
                'where'     => $where,
                'm'         => $m,
                'n'         => $result['page_size'],
                'field'     => 'id,title,cover,share_images,title_color,article_category_id,add_time',
                'order_by'  => 'id desc',
            ]);
            $result['data'] = empty($ret['data']) ? [] : $ret['data'];
            $result['page_total'] = ceil($result['total']/$result['page_size']);
            if(!empty($result['data']))
            {
                $article_ids = [];
                if(!empty($params['article_ids']))
                {
                    $article_ids = is_array($params['article_ids']) ? $params['article_ids'] : explode(',', $params['article_ids']);
                }
                foreach($result['data'] as &$v)
                {
                    if(empty($v['cover']) && !empty($v['share_images']))
                    {
                        $v['cover'] = $v['share_images'];
                    }
                    $v['images'] = empty($v['cover']) ? '' : $v['cover'];
                    $v['has_cover'] = empty($v['cover']) ? 0 : 1;
                    if(!empty($article_ids))
                    {
                        $v['is_exist'] = in_array($v['id'], $article_ids) ? 1 : 0;
                    }
                }
            }
        }
        return DataReturn(MyLang('handle_success'), 0, $result);
    }

    /**
     * 文章数据
     * @param   [array]          $params [输入参数]
     */
    public static function ArticleDataList($params = [])
    {
        $data_type = empty($params['data_type']) ? 'article' : $params['data_type'];
        switch($data_type)
        {
            case 'article' :
                if(empty($params['article_ids']))
                {
                    return DataReturn(MyLang('layout.base_article_id_empty_tips'), -1);
                }
                if(!is_array($params['article_ids']))
                {
                    $params['article_ids'] = explode(',', $params['article_ids']);
                }
                $m = 0;
                $n = 50;
                $order_by = 'id desc';
                $field = 'id,title,cover,share_images,title_color,article_category_id,add_time,access_count';
                $where = [
                    ['is_enable', '=', 1],
                    ['id', 'in', $params['article_ids']],
                ];
                break;

            case 'category' :
                $category_ids = self::LayoutIdList(isset($params['category_id']) ? $params['category_id'] : '');
                if(empty($category_ids))
                {
                    return DataReturn(MyLang('layout.base_article_category_empty_tips'), -1);
                }
                $order_by_type_list = MyConst('common_article_order_by_type_list');
                $order_by_rule_list = MyConst('common_data_order_by_rule_list');
                $order_by_type = empty($params['order_by_type']) ? $order_by_type_list[0]['value'] : (array_key_exists($params['order_by_type'], $order_by_type_list) ? $order_by_type_list[$params['order_by_type']]['value'] : $order_by_type_list[0]['value']);
                $order_by_rule = empty($params['order_by_rule']) ? $order_by_rule_list[0]['value'] : (array_key_exists($params['order_by_rule'], $order_by_rule_list) ? $order_by_rule_list[$params['order_by_rule']]['value'] : $order_by_rule_list[0]['value']);
                $m = 0;
                $n = min(empty($params['order_limit_number']) ? 50 : intval($params['order_limit_number']), 50);
                $order_by = $order_by_type.' '.$order_by_rule;
                $field = 'id,title,cover,share_images,title_color,article_category_id,add_time,access_count';
                $where = [
                    ['is_enable', '=', 1],
                    ['article_category_id', 'in', $category_ids],
                ];
                // 仅有封面：只要设置了封面的文章
                if(!empty($params['is_only_cover']))
                {
                    $where[] = ['cover', '<>', ''];
                }
                break;

            default :
                return DataReturn(MyLang('layout.base_data_type_not_handle_tips').'['.$params['data_type'].']', -1);
        }

        $ret = ArticleService::ArticleList([
            'where'     => $where,
            'm'         => $m,
            'n'         => $n,
            'field'     => $field,
            'order_by'  => $order_by,
        ]);
        if(!empty($ret['data']) && $data_type == 'article')
        {
            $articles = [];
            $temp = array_column($ret['data'], null, 'id');
            foreach($params['article_ids'] as $v)
            {
                if(array_key_exists($v, $temp))
                {
                    $articles[] = $temp[$v];
                }
            }
            $ret['data'] = $articles;
        }
        if(!empty($ret) && isset($ret['code']) && $ret['code'] == 0 && !empty($ret['data']))
        {
            foreach($ret['data'] as &$a)
            {
                if(empty($a['cover']) && !empty($a['share_images']))
                {
                    $a['cover'] = $a['share_images'];
                }
                $a['images'] = empty($a['cover']) ? '' : $a['cover'];
                $a['has_cover'] = empty($a['cover']) ? 0 : 1;
                $a['article_url'] = empty($a['url']) ? '' : $a['url'];
            }
            return $ret;
        }
        return DataReturn(MyLang('layout.base_article_empty_tips'), -1);
    }

    /**
     * 页面数据
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2021-05-14
     * @desc    description
     * @param   [array]           $params [输入参数]
     */
    public static function PagesList($params = [])
    {
        // 返回页面数据定义
        $data = [
            // 公共
            'common' => [
                'name'  => MyLang('layout.page_system_title'),
                'data'  => [
                    [ 'value' => 'home', 'name' => MyLang('shop_home_title')],
                    [ 'value' => 'goods_category', 'name' => MyLang('layout.page_goods_category')],
                    [ 'value' => 'goods_search', 'name' => MyLang('layout.page_goods_search'), 'tips' => MyLang('layout.page_goods_search_tips')],
                    [ 'value' => 'goods', 'name' => MyLang('layout.page_goods')],
                    [ 'value' => 'cart', 'name' => MyLang('layout.page_cart')],
                    [ 'value' => 'user_center', 'name' => MyLang('layout.page_user_center')],
                    [ 'value' => 'user_order_list', 'name' => MyLang('layout.page_user_order_list')],
                    [ 'value' => 'user_order_aftersale_list', 'name' => MyLang('layout.page_user_order_aftersale_list')],
                    [ 'value' => 'user_goods_favor_list', 'name' => MyLang('layout.page_user_goods_favor_list')],
                    [ 'value' => 'user_address_list', 'name' => MyLang('layout.page_user_address_list')],
                    [ 'value' => 'user_goods_browse_list', 'name' => MyLang('layout.page_user_goods_browse_list')],
                    [ 'value' => 'user_integral_list', 'name' => MyLang('layout.page_user_integral_list')],
                    [ 'value' => 'user_message_list', 'name' => MyLang('layout.page_user_message_list')],
                ],
            ],

            // 插件
            'plugins' => [
                'name'  => MyLang('layout.page_plugins_title'),
                'data'  => [],
            ],
        ];

        // 页面列表钩子
        $hook_name = 'plugins_layout_service_pages_list';
        MyEventTrigger($hook_name, [
            'hook_name'     => $hook_name,
            'is_backend'    => true,
            'params'        => $params,
            'data'          => &$data,
        ]);

        // 返回页面数据
        return $data;
    }

    /**
     * 数据魔方：按每块类型补图片地址、商品和文章
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-12-01
     * @desc    description
     * @param   [array]          $config   [模块配置]
     * @param   [boolean]        $with_url [是否生成商品链接]
     */
    public static function DataMagicCubeFill(&$config, $with_url = false)
    {
        if(empty($config['data_list']) || !is_array($config['data_list']))
        {
            return;
        }
        foreach($config['data_list'] as &$it)
        {
            if(!is_array($it))
            {
                continue;
            }
            $type = empty($it['data_type']) ? 'images' : $it['data_type'];
            if(!empty($it['images']))
            {
                $it['images'] = ResourcesService::AttachmentPathViewHandle($it['images']);
            }
            if(!empty($it['video']))
            {
                $it['video'] = ResourcesService::AttachmentPathViewHandle($it['video']);
            }
            if($type === 'images')
            {
                $it['url'] = self::LayoutUrlValueHandle(empty($it['type']) ? '' : $it['type'], empty($it['value']) ? '' : $it['value']);
            }
            if($type === 'goods' && !empty($it['goods_ids']))
            {
                $res = self::GoodsDataList(['data_type' => 'goods', 'goods_ids' => $it['goods_ids']]);
                $list = (!empty($res['data']) && is_array($res['data'])) ? array_values($res['data']) : [];
                if($with_url)
                {
                    foreach($list as &$g)
                    {
                        $g['goods_url'] = self::LayoutUrlValueHandle('goods', $g);
                    }
                    unset($g);
                }
                $it['goods_list'] = $list;
            }
            if($type === 'article' && !empty($it['article_ids']))
            {
                $it['article_list'] = self::ArticleModuleDataListBuild([
                    'article_data_type' => 'article',
                    'article_ids'       => $it['article_ids'],
                ]);
            }
        }
        unset($it);
    }

    /**
     * 读取布局时把旧数据的边距、边线、圆角写进已有样式
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-11-30
     * @desc    布局写 outer_style，容积写 style；新数据已带变量则不再拼接
     * @param   [array]          $config [布局或容积配置]
     * @param   [string]         $field  [写入的样式字段]
     */
    public static function ScreenStyleApply($config, $field = 'outer_style')
    {
        if(!is_array($config))
        {
            return $config;
        }
        $extra = self::ScreenStyleVars($config);
        if($extra === '')
        {
            return $config;
        }
        if(empty($config['frontend_config']) || !is_array($config['frontend_config']))
        {
            $config['frontend_config'] = [];
        }
        if(empty($config['frontend_config'][$field]))
        {
            $config['frontend_config'][$field] = '';
        }
        $config['frontend_config'][$field] .= $extra;
        return $config;
    }

    /**
     * 旧布局按已保存数值拼接边距、边线、圆角样式
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-11-30
     * @desc    已写入样式的不再重复拼接，旧数据仍按保存的数值生成
     * @param   [array]          $config [布局或容积配置]
     * @return  [string]
     */
    public static function ScreenStyleVars($config = [])
    {
        if(!is_array($config))
        {
            return '';
        }
        $saved = '';
        if(!empty($config['frontend_config']) && is_array($config['frontend_config']))
        {
            $saved .= empty($config['frontend_config']['outer_style']) ? '' : $config['frontend_config']['outer_style'];
            $saved .= empty($config['frontend_config']['style']) ? '' : $config['frontend_config']['style'];
        }
        if(strpos($saved, '--l-') !== false)
        {
            return '';
        }
        $sizes = ['sm', 'md', 'lg'];
        $sides = ['top' => 't', 'right' => 'r', 'bottom' => 'b', 'left' => 'l'];
        $groups = [
            'margin' => 'm',
            'padding' => 'p',
            'border_width' => 'b',
        ];
        $border_style = ['solid' => 1, 'dashed' => 1, 'dotted' => 1, 'double' => 1];
        $style = '';
        foreach($sizes as $size)
        {
            foreach($groups as $field => $name)
            {
                foreach($sides as $side => $key)
                {
                    $raw_key = 'style_'.$size.'_'.$field.'_'.$side;
                    if(!isset($config[$raw_key]) || $config[$raw_key] === '')
                    {
                        continue;
                    }
                    if(!is_numeric($config[$raw_key]))
                    {
                        continue;
                    }
                    $n = intval($config[$raw_key]);
                    if($n <= 0)
                    {
                        continue;
                    }
                    if($n > 100)
                    {
                        $n = 100;
                    }
                    $style .= '--l-'.$size.'-'.$name.$key.':'.$n.'px;';
                }
            }
            foreach($sides as $side => $key)
            {
                $raw_key = 'style_'.$size.'_border_style_'.$side;
                $line = empty($config[$raw_key]) ? '' : $config[$raw_key];
                if(empty($border_style[$line]))
                {
                    continue;
                }
                $style .= '--l-'.$size.'-s'.$key.':'.$line.';';
            }
        }
        if(strpos($saved, 'border-radius') === false)
        {
            foreach(['md', 'sm', 'lg'] as $size)
            {
                $prefix = 'style_'.$size.'_border_radius';
                $corners = ['top_left', 'top_right', 'bottom_right', 'bottom_left'];
                $vals = [];
                $has = false;
                foreach($corners as $corner)
                {
                    $ck = $prefix.'_'.$corner;
                    if(isset($config[$ck]) && $config[$ck] !== '' && is_numeric($config[$ck]))
                    {
                        $has = true;
                        $n = intval($config[$ck]);
                        $vals[] = ($n < 0) ? 0 : (($n > 1000) ? 1000 : $n);
                    }
                    else
                    {
                        $vals[] = 0;
                    }
                }
                $piece = '';
                if($has)
                {
                    if($vals[0] === $vals[1] && $vals[1] === $vals[2] && $vals[2] === $vals[3])
                    {
                        if($vals[0] > 0)
                        {
                            $piece = $vals[0].'px';
                        }
                    }
                    else if($vals[0] > 0 || $vals[1] > 0 || $vals[2] > 0 || $vals[3] > 0)
                    {
                        $piece = $vals[0].'px '.$vals[1].'px '.$vals[2].'px '.$vals[3].'px';
                    }
                }
                else if(isset($config[$prefix]) && $config[$prefix] !== '' && is_numeric($config[$prefix]))
                {
                    $n = intval($config[$prefix]);
                    if($n > 0)
                    {
                        $piece = (($n > 1000) ? 1000 : $n).'px';
                    }
                }
                if($piece !== '')
                {
                    $style .= 'border-radius:'.$piece.';';
                    break;
                }
            }
        }
        return $style;
    }
}
?>