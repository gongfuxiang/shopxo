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
namespace app\service;

use think\facade\Db;
use app\service\UserService;
use app\service\ConfigService;
use app\service\SystemBaseService;
use app\service\AttachmentCategoryService;
use app\service\ThemeAdminService;

/**
 * 资源服务层
 * @author   Devil
 * @blog     http://gong.gg/
 * @version  0.0.1
 * @datetime 2016-12-01T21:51:08+0800
 */
class ResourcesService
{
    /**
     * 业务控制器/方法名安全过滤
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-09-18
     * @desc    仅保留字母数字下划线，供 API 转接入口与插件映射共用
     * @param   [string]          $name [控制器或方法名]
     */
    public static function BusinessCallNameSafe($name)
    {
        return preg_replace('/[^a-zA-Z0-9_]/', '', strval($name));
    }

    /**
     * 编辑器中内容的静态资源替换
     * @author   Devil
     * @blog     http://gong.gg/
     * @version  0.0.1
     * @datetime 2017-01-22T16:07:58+0800
     * @param    [string]    $content [在这个字符串中查找进行替换]
     * @param    [string]    $type    [操作类型[get读取额你让, add写入内容](编辑/展示传入get,数据写入数据库传入add)]
     * @param    [array]     $params  [扩展参数，如 image_scene=detail 供插件处理图片样式]
     * @return   [string]             [正确返回替换后的内容, 则返回原内容]
     */
    public static function ContentStaticReplace($content, $type = 'get', $params = [])
    {
        // 仅处理字符串和数字类型
        if(is_string($content) || is_int($content))
        {
            // 配置文件附件url地址
            $attachment_host = SystemBaseService::AttachmentHost();
            if(empty($attachment_host))
            {
                $attachment_host = substr(__MY_PUBLIC_URL__, 0, -1);
            }
            $attachment_host_path = $attachment_host.'/static/';

            // 根据类型处理附件地址
            switch($type)
            {
                // 读取内容
                case 'get':
                    $content = str_replace('src="/static/', 'src="'.$attachment_host_path, $content);
                    break;

                // 内容写入
                case 'add':
                    $search = [
                        'src="'.__MY_PUBLIC_URL__.'static/',
                        'src="'.__MY_ROOT_PUBLIC__.'static/',
                        'src="'.$attachment_host_path,
                    ];
                    $content = str_replace($search, 'src="/static/', $content);
                    break;
            }

            // 内容静态资源处理结束钩子
            $hook_name = 'plugins_service_resources_content_static_replace_end';
            MyEventTrigger($hook_name, [
                'hook_name'    => $hook_name,
                'is_backend'   => true,
                'content'      => &$content,
                'type'         => $type,
                'image_scene'  => empty($params['image_scene']) ? '' : $params['image_scene'],
                'params'       => $params,
            ]);
        }
        return $content;
    }

    /**
     * 附件集合处理
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2018-08-07
     * @desc    description
     * @param   [array]          $params      [输入参数]
     * @param   [array]          $data        [字段列表]
     * @param   [array]          $image_scene [字段=>样式场景，如 images=>cover]
     */
    public static function AttachmentParams($params, $data, $image_scene = [])
    {
        $result = [];
        if(!empty($data))
        {
            foreach($data as $field)
            {
                $handle_params = [];
                if(!empty($image_scene) && is_array($image_scene) && !empty($image_scene[$field]))
                {
                    $handle_params['image_scene'] = $image_scene[$field];
                }
                $result[$field] = isset($params[$field]) ? self::AttachmentPathHandle($params[$field], 'url', $handle_params) : '';
            }
        }

        return DataReturn('success', 0, $result);
    }

    /**
     * 附件路径处理
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2018-12-12
     * @desc    description
     * @param   [string|array]    $value  [附件路径地址]
     * @param   [string]          $field  [url字段名称]
     * @param   [array]           $params [扩展参数，如 image_scene 供插件处理图片样式]
     */
    public static function AttachmentPathHandle($value, $field = 'url', $params = [])
    {
        if(!empty($value))
        {
            // 配置文件附件url地址
            $attachment_host = SystemBaseService::AttachmentHost();
            $attachment_host_path = empty($attachment_host) ? __MY_PUBLIC_URL__ : $attachment_host.DS;

            // 替换处理
            $search = [
                $attachment_host_path,
                __MY_PUBLIC_URL__,
                __MY_ROOT_PUBLIC__,
            ];

            // 是否数组
            if(is_array($value))
            {
                foreach($value as &$v)
                {
                    // 是否二级
                    if(isset($v[$field]))
                    {
                        $v[$field] = empty($v[$field]) ? '' : str_replace($search, DS, $v[$field]);
                    } else {
                        $v = empty($v) ? '' : str_replace($search, DS, $v);
                    }
                }
            } else {
                $value = empty($value) ? '' : str_replace($search, DS, $value);
            }

            // 附件路径处理结束钩子（插件可按 image_scene 追加云存储图片样式）
            $hook_name = 'plugins_service_attachment_path_handle_end';
            MyEventTrigger($hook_name, [
                'hook_name'    => $hook_name,
                'is_backend'   => true,
                'value'        => &$value,
                'field'        => $field,
                'image_scene'  => empty($params['image_scene']) ? '' : $params['image_scene'],
                'params'       => $params,
            ]);
        }
        return $value;
    }

    /**
     * 附件展示地址处理
     * @author   Devil
     * @blog     http://gong.gg/
     * @version  1.0.0
     * @datetime 2019-01-13T15:13:30+0800
     * @param    [string|array]   $value [附件地址]
     * @param    [string]         $field [url字段名称]
     */
    public static function AttachmentPathViewHandle($value, $field = 'url')
    {
        if(!empty($value))
        {
            // 是否数组
            if(is_array($value))
            {
                $host = SystemBaseService::AttachmentHost();
                foreach($value as &$v)
                {
                    // 是否二级
                    if(isset($v[$field]))
                    {
                        if(substr($v[$field], 0, 4) != 'http')
                        {
                            $v[$field] = $host.$v[$field];
                        }
                    } else {
                        if(substr($v, 0, 4) != 'http')
                        {
                            $v = $host.$v;
                        }
                    }
                }
            } else {
                if(substr($value, 0, 4) != 'http')
                {
                    $value = SystemBaseService::AttachmentHost().$value;
                }
            }
        }
        return $value;
    }

    /**
     * 小程序富文本标签处理
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2020-01-04
     * @desc    description
     * @param   [string]          $content [需要处理的富文本内容]
     */
    public static function ApMiniRichTextContentHandle($content)
    {
        // 标签处理，兼容小程序rich-text
        $search = [
            'style="float:none;"',
            '<img ',
            '<section',
            '/section>',
            '<p style="',
            '<p>',
            '<div>',
            '<table',
            '<tr',
            '<td',
        ];
        $replace = [
            '',
            '<img style="max-width:100%;height:auto;margin:0;padding:0;display:block;" ',
            '<div',
            '/div>',
            '<p style="margin:0;',
            '<p style="margin:0;">',
            '<div style="margin:0;">',
            '<table style="width:100%;margin:0px;border-collapse:collapse;border-color:#ddd;border-style:solid;border-width:0 1px 1px 0;"',
            '<tr style="border-top:1px solid #ddd;"',
            '<td style="margin:0;padding:5px;border-left:1px solid #ddd;"',
        ];
        return str_replace($search, $replace, $content);
    }

    /**
     * 正则匹配富文本附件
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2020-06-16
     * @desc    description
     * @param   [string]      $content  [内容]
     * @param   [string]      $business [业务模块名称]
     * @param   [string]      $type     [附件类型（images 图片, file 文件, video 视频）]
     */
    public static function RichTextMatchContentAttachment($content, $business = '', $type = '')
    {
        if(!empty($content))
        {
            $pattern = (!empty($type) && in_array($type, ['images', 'video'])) ? '/<'.($type == 'images' ? 'img' : $type) : '/<';
            $pattern .= '.*?src=[\'|\"](\/static\/upload';
            if(!empty($type))
            {
                $pattern .= '\/'.$type;
            }
            if(!empty($business))
            {
                $pattern .= '\/'.$business;
            }
            $file_suffix = str_replace('.', '\.', implode('|', MyConfig('ueditor.fileAllowFiles')));
            $pattern .= '\/.*?['.$file_suffix.'])[\'|\"].*?[\/]?>/';
            preg_match_all($pattern, self::AttachmentPathHandle($content), $match);
            return empty($match[1]) ? [] : $match[1];
        }
        return [];
    }

    /**
     * 文件类型匹配
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2024-09-05
     * @desc    description
     * @param   [string]          $file [文件地址]
     */
    public static function AttachmentTypeMatch($file)
    {
        // 截取后缀
        $ext = strtolower(strrchr($file, '.'));
        // 图片
        if(in_array($ext, MyConfig('ueditor.imageAllowFiles')))
        {
            return 'images';
        }
        // 视频
        if(in_array($ext, MyConfig('ueditor.videoAllowFiles')))
        {
            return 'video';
        }
        // 默认文件
        return 'file';
    }

    /**
     * 下单时间/联系信息三态值解析
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-09-20
     * @desc    0关闭、1选择/填写、2必选/必填
     * @param   [mixed]          $value [配置值]
     */
    public static function BuyChoiceModeFromConfig($value)
    {
        $mode = intval($value);
        return in_array($mode, [0, 1, 2], true) ? $mode : 0;
    }

    /**
     * 购买填写时间数据
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2020-09-10
     * @desc    description
     * @param   [array]           $params [输入参数]
     */
    public static function BuyDatetimeData($params = [])
    {
        // 默认配置（0关闭、1选择、2必选）
        $mode = self::BuyChoiceModeFromConfig(MyC('common_buy_datetime_info', 0, true));
        $data = [
            'is_select'     => ($mode > 0) ? 1 : 0,
            'required'      => ($mode == 2) ? 1 : 0,
            'title'         => MyLang('appoint_time_title'),
            'placeholder'   => MyLang('choice_time_title'),
            'error_msg'     => MyLang('form_time_message'),
            'time_start'    => '',
            'time_end'      => '',
            'range_type'    => 1,
            'range_day'     => 7,
            'disabled'      => [],
        ];

        // 钩子
        $hook_name = 'plugins_service_buy_datetime_data';
        MyEventTrigger($hook_name, [
            'hook_name'     => $hook_name,
            'is_backend'    => true,
            'params'        => $params,
            'data'          => &$data,
        ]);

        return $data;
    }

    /**
     * 购买填写客户信息数据
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2020-09-10
     * @desc    description
     * @param   [array]           $params [输入参数]
     */
    public static function BuyExtractionContactData($params = [])
    {
        // 默认配置（0关闭、1填写、2必填）
        $mode = self::BuyChoiceModeFromConfig(MyC('common_buy_extraction_contact_info', 0, true));
        $data = [
            'is_write'   => ($mode > 0) ? 1 : 0,
            'required'   => ($mode == 2) ? 1 : 0,
            'name'       => (empty($params['user']) || empty($params['user']['nickname'])) ? '' : $params['user']['nickname'],
            'tel'        => (empty($params['user']) || empty($params['user']['mobile'])) ? '' : $params['user']['mobile'],
            'error_msg'  => MyLang('form_name_tel_message'),
        ];

        // 钩子
        $hook_name = 'plugins_service_buy_extraction_contact_data';
        MyEventTrigger($hook_name, [
            'hook_name'     => $hook_name,
            'is_backend'    => true,
            'params'        => $params,
            'data'          => &$data,
        ]);

        return $data;
    }

    /**
     * 购买站点类型切换数据
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2020-09-10
     * @desc    description
     * @param   [int]           $common_site_type   [站点类型]
     * @param   [int]           $site_model         [指定站点类型]
     * @param   [array]         $buy_goods          [购买的商品]
     * @param   [array]         $params             [输入参数]
     */
    public static function BuySiteModelData($common_site_type, $site_model, $buy_goods = [], $params = [])
    {
        // 默认配置
        $data = [];

        // 多选切换订单类型
        // 0 快递
        // 1 同城
        // 2 自提
        // 3 虚拟
        // 4 展示
        // -----
        // 5 快递+自提
        // 6 同城+自提
        // 7 快递+同城
        // 8 快递+同城+自提
        if($common_site_type >= 5)
        {
            $common_site_type_list = MyConst('common_site_type_list');
            foreach($common_site_type_list as $v)
            {
                switch($common_site_type)
                {
                    // 快递+自提
                    case 5 :
                        if(in_array($v['value'], [0,2]))
                        {
                            $data[] = $v;
                        }
                        break;

                    // 同城+自提
                    case 6 :
                        if(in_array($v['value'], [1,2]))
                        {
                            $data[] = $v;
                        }
                        break;

                    // 快递+同城
                    case 7 :
                        if(in_array($v['value'], [0,1]))
                        {
                            $data[] = $v;
                        }
                        break;

                    // 快递+同城+自提
                    case 8 :
                        if(in_array($v['value'], [0,1,2]))
                        {
                            $data[] = $v;
                        }
                        break;
                }
            }
        }

        // 钩子
        $hook_name = 'plugins_service_buy_site_model_data';
        MyEventTrigger($hook_name, [
            'hook_name'         => $hook_name,
            'is_backend'        => true,
            'params'            => $params,
            'buy_goods'         => $buy_goods,
            'common_site_type'  => $common_site_type,
            'site_model'        => &$site_model,
            'data'              => &$data,
        ]);

        // 指定类型不在当前范围则使用第一个赋值
        if(!empty($data))
        {
            $site_model_arr = array_column($data, 'value');
            if(!empty($site_model_arr) && ($site_model == -1 || !in_array($site_model, $site_model_arr)))
            {
                $site_model = $site_model_arr[0];
            }
        }

        return [
            'data'        => $data,
            'site_model'  => $site_model,
        ];
    }

    /**
     * 货币信息
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2020-09-10
     * @desc    description
     * @param   [array]           $params [输入参数]
     */
    public static function CurrencyData($params = [])
    {
        // 默认从配置文件读取货币信息
        $data = [
            'currency_symbol'   => MyConfig('shopxo.currency_symbol'),
            'currency_code'     => MyConfig('shopxo.currency_code'),
            'currency_rate'     => MyConfig('shopxo.currency_rate'),
            'currency_name'     => MyConfig('shopxo.currency_name'),
        ];

        // 钩子
        $hook_name = 'plugins_service_currency_data';
        MyEventTrigger($hook_name, [
            'hook_name'     => $hook_name,
            'is_backend'    => true,
            'params'        => $params,
            'data'          => &$data,
        ]);

        return $data;
    }

    /**
     * 商店信息数据
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2025-12-17
     * @desc    description
     * @param   [array]           $params [theme=当前PC主题标识（底部脱敏图配色与缓存）；可选]
     */
    public static function SiteInfoData($params = [])
    {
        $masking_theme = '';
        if(!empty($params['theme']) && is_string($params['theme']))
        {
            $masking_theme = trim($params['theme']);
        }

        // 数据容器
        $data = [
            'base' => [
                'name' => MyLang('form_base_data_title'),
                'data' => [
                    'text'    => [],
                    'images'  => [],
                ],
            ],
            'chat' => [
                'name' => MyLang('online_customer_title'),
                'data' => [
                    'text'    => [],
                    'images'  => [],
                ],
            ],
            'client' => [
                'name' => MyLang('platform_client_title'),
                'data' => [
                    'text'    => [],
                    'images'  => [],
                ],
            ],
        ];

        // 基础（地址、简介）
        $base_text_arr = [
            [
                'name'  => MyLang('address_title'),
                'key'   => 'address',
                'icon'  => 'icon-address-round'
            ],
            [
                'name'  => MyLang('intro_title'),
                'key'   => 'describe',
                'icon'  => 'icon-describe'
            ],
        ];
        foreach($base_text_arr as $v)
        {
            $value = MyC('common_customer_store_'.$v['key'], null, true);
            if(!empty($value))
            {
                $data['base']['data']['text'][$v['key']] = [
                    'name'   => $v['name'],
                    'key'    => $v['key'],
                    'icon'   => $v['icon'],
                    'value'  => $value,
                ];
            }
        }
        // 基础（生活号、公众号）
        $base_qrcode_arr = [
            [
                'name'  => MyLang('life_account_title'),
                'key'   => 'public_alipay',
                'icon'  => 'icon-life'
            ],
            [
                'name'  => MyLang('public_account_title'),
                'key'   => 'public_weixin',
                'icon'  => 'icon-wechart'
            ],
        ];
        foreach($base_qrcode_arr as $v)
        {
            $value = ResourcesService::AttachmentPathViewHandle(MyC('common_customer_store_'.$v['key']));
            if(!empty($value))
            {
                $data['base']['data']['images'][$v['key']] = [
                    'name'   => $v['name'],
                    'key'    => $v['key'],
                    'icon'   => $v['icon'],
                    'value'  => $value,
                ];
            }
        }

        // 客服（电话、邮箱、QQ、url）
        $chat_text_arr = [
            [
                'name'  => MyLang('tel_title'),
                'key'   => 'tel',
                'icon'  => 'icon-tel-sound'
            ],
            [
                'name'  => MyLang('email_title'),
                'key'   => 'email',
                'icon'  => 'icon-email-wide'
            ],
            [
                'name'  => MyLang('qq_title'),
                'key'   => 'qq',
                'icon'  => 'icon-qq-o'
            ],
            [
                'name'  => MyLang('online_title').MyLang('consult_title'),
                'key'   => 'url',
                'icon'  => 'icon-chat'
            ],
        ];
        foreach($chat_text_arr as $v)
        {
            $value = MyC('common_customer_store_chat_'.$v['key'], null, true);
            if(!empty($value))
            {
                $item = [
                    'name'   => $v['name'],
                    'key'    => $v['key'],
                    'icon'   => $v['icon'],
                    'value'  => $value,
                ];
                if(self::IsSensitiveContactImageDisplay() && in_array($v['key'], ['tel', 'email', 'qq'], true))
                {
                    $item['image_url'] = self::SensitiveContactTextImageUrl($value, ['theme' => $masking_theme]);
                    $item['value'] = '';
                }
                $data['chat']['data']['text'][$v['key']] = $item;
            }
        }
        // 客服（line、微信）
        $chat_qrcode_arr = [
            [
                'name'  => 'line咨询',
                'key'   => 'line',
                'icon'  => 'icon-line-line'
            ],
            [
                'name'  => '微信咨询',
                'key'   => 'weixin',
                'icon'  => 'icon-wechart'
            ],
        ];
        foreach($chat_qrcode_arr as $v)
        {
            $value = ResourcesService::AttachmentPathViewHandle(MyC('common_customer_store_chat_'.$v['key']));
            if(!empty($value))
            {
                $data['chat']['data']['images'][$v['key']] = [
                    'name'   => $v['name'],
                    'key'    => $v['key'],
                    'icon'   => $v['icon'],
                    'value'  => $value,
                ];
            }
        }

        // 平台客户端
        $platform_client = ResourcesService::AttachmentPathViewHandle(MyC('common_customer_store_platform_client'));
        if(!empty($platform_client) && is_array($platform_client))
        {
            $platform_type = MyConst('common_platform_type');
            if(!empty($platform_type) && is_array($platform_type))
            {
                foreach($platform_client as $k=>$v)
                {
                    if(array_key_exists($k, $platform_type))
                    {
                        $data['client']['data']['images'][$k] = [
                            'name'   => $platform_type[$k]['name'],
                            'key'    => $k,
                            'icon'   => '',
                            'value'  => $v,
                        ];
                    }
                }
            }
        }

        // 钩子
        $hook_name = 'plugins_service_siteinfo_data';
        MyEventTrigger($hook_name, [
            'hook_name'     => $hook_name,
            'is_backend'    => true,
            'params'        => $params,
            'data'          => &$data,
        ]);

        // 没有数据则置为空
        if(!empty($data) && is_array($data))
        {
            foreach($data as $k=>$v)
            {
                if(!empty($v['data']) && is_array($v['data']))
                {
                    foreach($v['data'] as $ks=>$vs)
                    {
                        if(empty($vs))
                        {
                            $data[$k]['data'][$ks] = '';
                        }
                    }
                }
            }
        }

        return $data;
    }

    /**
     * 货币信息-符号
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2020-09-10
     * @desc    description
     * @param   [array]           $params [输入参数]
     */
    public static function CurrencyDataSymbol($params = [])
    {
        $res = self::CurrencyData($params);
        return empty($res['currency_symbol']) ? MyConfig('shopxo.currency_symbol') : $res['currency_symbol'];
    }

    /**
     * 编辑器文件存放地址
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2021-01-27
     * @desc    description
     * @param   [string]          $value [位置路径名称（[ - ]作为目录分隔符）]
     */
    public static function EditorPathTypeValue($value)
    {
        // 当前操作名称, 兼容插件模块名称
        $module_name = RequestModule();
        $controller_name = RequestController();
        $action_name = RequestAction();

        // 钩子
        $hook_name = 'plugins_service_editor_path_type_'.$module_name.'_'.$controller_name.'_'.$action_name;
        MyEventTrigger($hook_name, [
            'hook_name'     => $hook_name,
            'is_backend'    => true,
            'value'         => &$value,
        ]);

        return $value;
    }

    /**
     * zip压缩包扩展可用格式
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2021-02-02
     * @desc    description
     * @param   [array]           $params [输入参数]
     */
    public static function ZipExtTypeList($params = [])
    {
        return [
            'application/zip',
            'application/octet-stream',
            'application/x-zip-compressed',
        ];
    }

    /**
     * 获取用户唯一id
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2021-04-15
     * @desc    未登录取[uuid]前端传过来的uuid、已登录取[用户id]、都没有则返回空字符串
     */
    public static function UserUniqueId()
    {
        // 取参数uuid、默认空
        $uuid = input('uuid', '');

        // 取当当前session
        if(empty($uuid))
        {
            $uuid = MySession('uuid');
        }
        // 取当当前cookie
        if(empty($uuid))
        {
            $uuid = MyCookie('uuid');
        }

        // 用户信息
        $user = UserService::LoginUserInfo();
        if(!empty($user) && !empty($user['id']))
        {
            $uuid = $user['id'];
        }

        return empty($uuid) ? '' : md5($uuid);
    }

    /**
     * 数据库表名称处理
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2025-11-27
     * @desc    description
     * @param   [string]          $table [表名称、可以是大写字母会自动转为小写前面加下划线分隔]
     */
    public static function TableNameHandle($table)
    {
        $prefix = MyConfig('database.connections.mysql.prefix');
        $table_name = strtolower(preg_replace('/\B([A-Z])/', '_$1', $table));
        if(substr($table_name, 0, strlen($prefix)) != $prefix)
        {
            $table_name = $prefix.$table_name;
        }
        return $table_name;
    }

    /**
     * 获取表主数据
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2025-11-27
     * @desc    description
     * @param   [string]          $table [表名称、可以是大写字母会自动转为小写前面加下划线分隔]
     */
    public static function TableMainData($table)
    {
        $table_name = self::TableNameHandle($table);
        $sql = "SELECT T.TABLE_COMMENT AS 'desc', T.TABLE_NAME AS 'table', 
                    (SELECT COLUMN_NAME  FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE K WHERE K.TABLE_SCHEMA = T.TABLE_SCHEMA AND K.TABLE_NAME = T.TABLE_NAME AND K.CONSTRAINT_NAME = 'PRIMARY' LIMIT 1) AS 'key'
                FROM INFORMATION_SCHEMA.TABLES T WHERE T.TABLE_SCHEMA = DATABASE() AND T.TABLE_NAME = '".$table_name."' AND `table_schema` = '".MyConfig('database.connections.mysql.database')."'";
        // 从缓存获取
        $key = SystemService::CacheKey('shopxo.cache_table_main_data_key').'_'.md5($sql);
        $data = MyCache($key);
        if($data === null || MyEnv('app_debug'))
        {
            $res = Db::query($sql);
            $data = [];
            if(!empty($res) && !empty($res[0]))
            {
                $data = $res[0];
                $arr = explode(' - ', $data['desc']);
                $data['desc'] = $arr[0];
            }

            // 存储缓存
            MyCache($key, $data, 180);
        }
        return $data;
    }

    /**
     * 获取表结构
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2022-11-12
     * @desc    description
     * @param   [string]          $table [表名称、可以是大写字母会自动转为小写前面加下划线分隔]
     */
    public static function TableStructureData($table)
    {
        $table_name = self::TableNameHandle($table);
        $sql = "SELECT COLUMN_NAME AS field,COLUMN_COMMENT AS name FROM INFORMATION_SCHEMA.Columns WHERE `table_name`='".$table_name."' AND `table_schema` = '".MyConfig('database.connections.mysql.database')."'";
        // 从缓存获取
        $key = SystemService::CacheKey('shopxo.cache_table_structure_key').'_'.md5($sql);
        $data = MyCache($key);
        if($data === null || MyEnv('app_debug'))
        {
            // 查询表结构
            $res = Db::query($sql);
            $data = empty($res) ? [] : array_column($res, 'name', 'field');

            // 存储缓存
            MyCache($key, $data, 180);
        }
        return $data;
    }

    /**
     * 获取表字段列表
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-06-15
     * @desc    description
     * @param   [string]          $table [表名称、可以是大写字母会自动转为小写前面加下划线分隔]
     */
    public static function TableStructureFields($table)
    {
        $data = self::TableStructureData($table);
        return empty($data) ? [] : array_keys($data);
    }

    /**
     * 查询字段映射
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-06-15
     * @desc    description
     * @param   [string|array]    $table [表名称、或别名映射['a'=>'User','b'=>'UserPlatform']]
     */
    private static function DbAllowFieldsMap($table)
    {
        if(is_array($table))
        {
            $map = [];
            foreach($table as $alias => $table_name)
            {
                if(!is_string($alias) || !preg_match('/^[a-zA-Z0-9_]+$/', $alias) || empty($table_name))
                {
                    continue;
                }
                $fields = self::TableStructureFields($table_name);
                if(!empty($fields))
                {
                    $map[$alias] = $fields;
                }
            }
            return $map;
        }

        $fields = self::TableStructureFields($table);
        return empty($fields) ? [] : ['' => $fields];
    }

    /**
     * 查询字段项安全校验
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-06-15
     * @desc    description
     * @param   [string]          $field_item [字段项]
     * @param   [array]           $allow_map  [允许字段映射]
     */
    private static function DbFieldItemSafeValidate($field_item, $allow_map)
    {
        if(empty($allow_map) || !is_string($field_item))
        {
            return false;
        }

        // 联表 alias.field / alias.*
        if(strpos($field_item, '.') !== false)
        {
            $parts = explode('.', $field_item, 2);
            if(count($parts) !== 2 || !preg_match('/^[a-zA-Z0-9_]+$/', $parts[0]) || !isset($allow_map[$parts[0]]))
            {
                return false;
            }
            // 支持 u.* / g.* 这类整表字段
            if($parts[1] === '*')
            {
                return $parts[0].'.*';
            }
            if(!preg_match('/^[a-zA-Z0-9_]+$/', $parts[1]) || !in_array($parts[1], $allow_map[$parts[0]], true))
            {
                return false;
            }
            return $parts[0].'.'.$parts[1];
        }

        // 单表 field（无别名时，兼容仅传了联表映射的场景：落到任一别名表字段）
        if(!preg_match('/^[a-zA-Z0-9_]+$/', $field_item))
        {
            return false;
        }
        if(isset($allow_map['']) && in_array($field_item, $allow_map[''], true))
        {
            return $field_item;
        }
        // 仅联表别名映射时，无前缀字段若唯一命中某张表则放行（仍禁止注入字符）
        $hit_alias = [];
        foreach($allow_map as $alias => $fields)
        {
            if($alias === '' || !is_array($fields))
            {
                continue;
            }
            if(in_array($field_item, $fields, true))
            {
                $hit_alias[] = $alias;
            }
        }
        if(count($hit_alias) === 1)
        {
            return $hit_alias[0].'.'.$field_item;
        }
        return false;
    }

    /**
     * 查询字段安全处理
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-06-15
     * @desc    description
     * @param   [string]          $field   [字段、支持 id,title 或 a.id,b.name]
     * @param   [string|array]    $table   [表名称、或别名映射['a'=>'User','b'=>'UserPlatform']]
     * @param   [string]          $default [默认字段]
     */
    public static function DbFieldSafeHandle($field, $table, $default = '*')
    {
        if(empty($field) || $field === '*')
        {
            return '*';
        }
        if(!is_string($field))
        {
            return $default;
        }

        $allow_map = self::DbAllowFieldsMap($table);
        if(empty($allow_map))
        {
            return $default;
        }

        $fields = array_filter(array_map('trim', explode(',', $field)));
        if(empty($fields))
        {
            return $default;
        }

        $safe_fields = [];
        foreach($fields as $v)
        {
            $safe_field = self::DbFieldItemSafeValidate($v, $allow_map);
            if($safe_field === false)
            {
                return $default;
            }
            $safe_fields[] = $safe_field;
        }
        return empty($safe_fields) ? $default : implode(',', array_unique($safe_fields));
    }

    /**
     * 查询排序安全处理
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-06-15
     * @desc    description
     * @param   [string]          $order_by [排序、支持 id desc 或 a.id desc,b.sort asc]
     * @param   [string|array]    $table    [表名称、或别名映射['a'=>'User','b'=>'UserPlatform']]
     * @param   [string]          $default  [默认排序]
     */
    public static function DbOrderBySafeHandle($order_by, $table, $default = 'id desc')
    {
        if(empty($order_by) || !is_string($order_by))
        {
            return $default;
        }

        $allow_map = self::DbAllowFieldsMap($table);
        if(empty($allow_map))
        {
            return $default;
        }

        $order_by = trim($order_by);
        $items = array_filter(array_map('trim', explode(',', $order_by)));
        if(empty($items))
        {
            return $default;
        }

        $safe_items = [];
        foreach($items as $item)
        {
            $parts = preg_split('/\s+/', $item);
            if(empty($parts[0]))
            {
                return $default;
            }
            $safe_field = self::DbFieldItemSafeValidate($parts[0], $allow_map);
            if($safe_field === false)
            {
                return $default;
            }
            $rule = isset($parts[1]) ? strtolower($parts[1]) : 'asc';
            if(!in_array($rule, ['asc', 'desc'], true))
            {
                return $default;
            }
            $safe_items[] = $safe_field.' '.$rule;
        }
        return empty($safe_items) ? $default : implode(',', $safe_items);
    }

    /**
     * 更新字段名安全处理（状态开关等单列更新）
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-11-29
     * @desc    仅允许单个真实列名，禁止表达式/多字段
     * @param   [string]          $field [字段名]
     * @param   [string|array]    $table [表名称或别名映射]
     * @return  [string|false]           [安全字段名或 false]
     */
    public static function DbUpdateFieldSafeHandle($field, $table)
    {
        if(empty($field) || !is_string($field))
        {
            return false;
        }
        $field = trim($field);
        // 更新列名不允许别名点号与星号
        if($field === '*' || strpos($field, '.') !== false || strpos($field, ',') !== false)
        {
            return false;
        }
        $safe = self::DbFieldSafeHandle($field, $table, '');
        if(empty($safe) || $safe === '*' || strpos($safe, ',') !== false)
        {
            return false;
        }
        // 联表映射时可能被补成 alias.field，更新语句只需列名
        if(strpos($safe, '.') !== false)
        {
            $parts = explode('.', $safe, 2);
            $safe = $parts[1];
        }
        return $safe;
    }

    /**
     * 商品导航菜单
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2025-12-24
     * @desc    description
     * @param   [array]           $params [输入参数]
     */
    public static function GoodsAdminNavList($params = [])
    {
        // 商品管理导航数据
        $data = MyConst('common_goods_admin_nav_list');

        // 插件配置区域
        $data['extends']['tips'] = MyLang('plugins_view_region_config_tips');

        // 商品管理导航自定义数据
        $custom = MyC('common_goods_admin_nav_custom_data');
        if(!empty($custom) && is_array($custom))
        {
            foreach($custom as $k=>$v)
            {
                if(!empty($v) && is_array($v) && array_key_exists($k, $data))
                {
                    if(!empty($v['name']))
                    {
                        $data[$k]['name'] = $v['name'];
                    }
                    if(!empty($v['tips']))
                    {
                        $data[$k]['tips'] = explode("\n", str_replace(["\r", "\t"], '', $v['tips']));
                    }
                }
            }
        }

        return $data;
    }

    /**
     * 订单详情商品使用指南配置
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-01-12
     * @desc    description
     * @param   [array]           $params [输入参数]
     */
    public static function OrderDetailGoodsUseGuideConfig($params = [])
    {
        return [
            'title'  => MyC('common_order_detail_goods_use_guide_title', MyLang('use_guide_title'), true),
            'desc'   => MyC('common_order_detail_goods_use_guide_describe'),
            'tap'    => MyLang('view_tap_title').' >>',
            'data'   => [],
        ];
    }

    /**
     * 页面静态资源地址信息
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2024-01-29
     * @desc    description
     * @param   [string]          $theme      [当前主题标识]
     * @param   [string]          $group      [当前模块]
     * @param   [string]          $controller [控制器]
     * @param   [string]          $action     [方法]
     */
    public static function StaticCssOrJsPathData($theme, $group, $controller, $action)
    {
        // 公共css,js
        $common_css = $group.DS.$theme.DS.'css'.DS.'common.css';
        if(!file_exists(ROOT_PATH.'static'.DS.$common_css))
        {
            $default_common_css = $group.DS.'default'.DS.'css'.DS.'common.css';
            if(file_exists(ROOT_PATH.'static'.DS.$default_common_css))
            {
                $common_css = $default_common_css;
            } else {
                $common_css = '';
            }
        }
        $common_js = $group.DS.$theme.DS.'js'.DS.'common.js';
        if(!file_exists(ROOT_PATH.'static'.DS.$common_js))
        {
            $default_common_js = $group.DS.'default'.DS.'js'.DS.'common.js';
            if(file_exists(ROOT_PATH.'static'.DS.$default_common_js))
            {
                $common_js = $default_common_js;
            } else {
                $common_js = '';
            }
        }

        // 主题指定引入css,js
        $theme_import_css = [];
        $theme_import_js = [];
        $config = APP_PATH.$group.DS.'view'.DS.$theme.DS.'config.json';
        if(file_exists($config))
        {
            $theme_config = json_decode(file_get_contents($config), true);
            if(!empty($theme_config['import_css']))
            {
                if(is_array($theme_config['import_css']))
                {
                    foreach($theme_config['import_css'] as $v)
                    {
                        if(!empty($v) && !is_array($v))
                        {
                            // 前面是否增加了斜杠、则去除
                            if(substr($v, 0, 1) == DS)
                            {
                                $v = substr($v, 1);
                            }
                            if(file_exists(ROOT_PATH.'static'.DS.$v))
                            {
                                $theme_import_css[] = $v;
                            }
                        }
                    }
                } else {
                    // 前面是否增加了斜杠、则去除
                    if(substr($theme_config['import_css'], 0, 1) == DS)
                    {
                        $theme_config['import_css'] = substr($theme_config['import_css'], 1);
                    }
                    if(file_exists(ROOT_PATH.'static'.DS.$theme_config['import_css']))
                    {
                        $theme_import_css[] = $theme_config['import_css'];
                    }
                }
            }
            if(!empty($theme_config['import_js']))
            {
                if(is_array($theme_config['import_js']))
                {
                    foreach($theme_config['import_js'] as $v)
                    {
                        if(!empty($v) && !is_array($v))
                        {
                            // 前面是否增加了斜杠、则去除
                            if(substr($v, 0, 1) == DS)
                            {
                                $v = substr($v, 1);
                            }
                            if(file_exists(ROOT_PATH.'static'.DS.$v))
                            {
                                $theme_import_js[] = $v;
                            }
                        }
                    }
                } else {
                    // 前面是否增加了斜杠、则去除
                    if(substr($theme_config['import_js'], 0, 1) == DS)
                    {
                        $theme_config['import_js'] = substr($theme_config['import_js'], 1);
                    }
                    if(file_exists(ROOT_PATH.'static'.DS.$theme_config['import_js']))
                    {
                        $theme_import_js[] = $theme_config['import_js'];
                    }
                }
            }
        }

        // 主题专属css,js
        $other_css = $group.DS.$theme.DS.'css'.DS.'other.css';
        if(!file_exists(ROOT_PATH.'static'.DS.$other_css))
        {
            $default_other_css = $group.DS.'default'.DS.'css'.DS.'other.css';
            if(file_exists(ROOT_PATH.'static'.DS.$default_other_css))
            {
                $other_css = $default_other_css;
            } else {
                $other_css = '';
            }
        }
        $other_js = $group.DS.$theme.DS.'js'.DS.'other.js';
        if(!file_exists(ROOT_PATH.'static'.DS.$other_js))
        {
            $default_other_js = $group.DS.'default'.DS.'js'.DS.'other.js';
            if(file_exists(ROOT_PATH.'static'.DS.$default_other_js))
            {
                $other_js = $default_other_js;
            } else {
                $other_js = '';
            }
        }

        // 公共模块css,js
        $module_css = $group.DS.$theme.DS.'css'.DS.'module.css';
        if(!file_exists(ROOT_PATH.'static'.DS.$module_css))
        {
            $default_module_css = $group.DS.'default'.DS.'css'.DS.'module.css';
            if(file_exists(ROOT_PATH.'static'.DS.$default_module_css))
            {
                $module_css = $default_module_css;
            } else {
                $module_css = '';
            }
        }
        $module_js = $group.DS.$theme.DS.'js'.DS.'module.js';
        if(!file_exists(ROOT_PATH.'static'.DS.$module_js))
        {
            $default_module_js = $group.DS.'default'.DS.'js'.DS.'module.js';
            if(file_exists(ROOT_PATH.'static'.DS.$default_module_js))
            {
                $module_js = $default_module_js;
            } else {
                $module_js = '';
            }
        }

        // 控制器静态文件状态css,js
        // 页面css
        $page_css = '';
        $css = $group.DS.$theme.DS.'css'.DS.$controller;
        // 对应方法不存在 或 非默认主题则走默认主题的文件
        if(file_exists(ROOT_PATH.'static'.DS.$css.'.'.$action.'.css') && $theme != 'default')
        {
            $page_css = $css.'.'.$action.'.css';
        } else {
            $default_css = $group.DS.'default'.DS.'css'.DS.$controller;
            if(file_exists(ROOT_PATH.'static'.DS.$default_css.'.'.$action.'.css'))
            {
                $page_css = $default_css.'.'.$action.'.css';
            }
        }
        if(empty($page_css))
        {
            $page_css = $css.'.css';
            if(!file_exists(ROOT_PATH.'static'.DS.$page_css))
            {
                // 不存在则赋空
                $page_css = '';

                // 非默认主题则走默认主题的文件
                if($theme != 'default')
                {
                    $default_css = $group.DS.'default'.DS.'css'.DS.$controller.'.css';
                    if(file_exists(ROOT_PATH.'static'.DS.$default_css))
                    {
                        $page_css = $default_css;
                    }
                }
            }
        }
        // 页面js
        $page_js = '';
        $js = $group.DS.$theme.DS.'js'.DS.$controller;
        // 对应方法不存在 或 非默认主题则走默认主题的文件
        if(file_exists(ROOT_PATH.'static'.DS.$js.'.'.$action.'.js') && $theme != 'default')
        {
            $page_js = $js.'.'.$action.'.js';
        } else {
            $default_js = $group.DS.'default'.DS.'js'.DS.$controller;
            if(file_exists(ROOT_PATH.'static'.DS.$default_js.'.'.$action.'.js'))
            {
                $page_js = $default_js.'.'.$action.'.js';
            }
        }
        if(empty($page_js))
        {
            $page_js = $js.'.js';
            if(!file_exists(ROOT_PATH.'static'.DS.$page_js))
            {
                // 不存在则赋空
                $page_js = '';

                // 非默认主题则走默认主题的文件
                if($theme != 'default')
                {
                    $default_js = $group.DS.'default'.DS.'js'.DS.$controller.'.js';
                    if(file_exists(ROOT_PATH.'static'.DS.$default_js))
                    {
                        $page_js = $default_js;
                    }
                }
            }
        }

        // 是否插件
        $plugins_common_css = '';
        $plugins_common_js = '';
        $plugins_css = '';
        $plugins_js = '';
        $control = RequestController();
        $plugins_name = PluginsRequestName();
        if($control == 'plugins' && !empty($plugins_name))
        {
            $plugins_control = PluginsRequestController();
            $plugins_action = PluginsRequestAction();

            // 新版本插件目录
            // 页面css
            $pcss = $control.DS.$plugins_name.DS.'css'.DS.$group.DS.$plugins_control;
            $pcss .= file_exists(ROOT_PATH.'static'.DS.$pcss.'.'.$plugins_action.'.css') ? '.'.$plugins_action.'.css' : '.css';
            $page_css = file_exists(ROOT_PATH.'static'.DS.$pcss) ? $pcss : '';
            if(empty($page_css))
            {
                // 页面css - 老版本
                $pcss = $control.DS.'css'.DS.$plugins_name.DS.$group.DS.$plugins_control;
                $pcss .= file_exists(ROOT_PATH.'static'.DS.$pcss.'.'.$plugins_action.'.css') ? '.'.$plugins_action.'.css' : '.css';
                $page_css = file_exists(ROOT_PATH.'static'.DS.$pcss) ? $pcss : '';
            }

            // 页面js
            $pjs = $control.DS.$plugins_name.DS.'js'.DS.$group.DS.$plugins_control;
            $pjs .= file_exists(ROOT_PATH.'static'.DS.$pjs.'.'.$plugins_action.'.js') ? '.'.$plugins_action.'.js' : '.js';
            $page_js = file_exists(ROOT_PATH.'static'.DS.$pjs) ? $pjs : '';
            if(empty($page_js))
            {
                // 页面js - 老版本
                $pjs = $control.DS.'js'.DS.$plugins_name.DS.$group.DS.$plugins_control;
                $pjs .= file_exists(ROOT_PATH.'static'.DS.$pjs.'.'.$plugins_action.'.js') ? '.'.$plugins_action.'.js' : '.js';
                $page_js = file_exists(ROOT_PATH.'static'.DS.$pjs) ? $pjs : '';
            }

            // 应用前后端共用css（plugins/{name}/css/common.css，不区分 admin/index）
            $plugins_common_css = $control.DS.$plugins_name.DS.'css'.DS.'common.css';
            $plugins_common_css = file_exists(ROOT_PATH.'static'.DS.$plugins_common_css) ? $plugins_common_css : '';
            if(empty($plugins_common_css))
            {
                // 应用前后端共用css - 老版本目录
                $plugins_common_css = $control.DS.'css'.DS.$plugins_name.DS.'common.css';
                $plugins_common_css = file_exists(ROOT_PATH.'static'.DS.$plugins_common_css) ? $plugins_common_css : '';
            }
            // 应用前后端共用js（plugins/{name}/js/common.js，不区分 admin/index）
            $plugins_common_js = $control.DS.$plugins_name.DS.'js'.DS.'common.js';
            $plugins_common_js = file_exists(ROOT_PATH.'static'.DS.$plugins_common_js) ? $plugins_common_js : '';
            if(empty($plugins_common_js))
            {
                // 应用前后端共用js - 老版本目录
                $plugins_common_js = $control.DS.'js'.DS.$plugins_name.DS.'common.js';
                $plugins_common_js = file_exists(ROOT_PATH.'static'.DS.$plugins_common_js) ? $plugins_common_js : '';
            }

            // 应用端公共css（plugins/{name}/css/{admin|index}/common.css）
            $plugins_css = $control.DS.$plugins_name.DS.'css'.DS.$group.DS.'common.css';
            $plugins_css = file_exists(ROOT_PATH.'static'.DS.$plugins_css) ? $plugins_css : '';
            if(empty($plugins_css))
            {
                // 应用端公共css - 老版本
                $plugins_css = $control.DS.'css'.DS.$plugins_name.DS.$group.DS.'common.css';
                $plugins_css = file_exists(ROOT_PATH.'static'.DS.$plugins_css) ? $plugins_css : '';
            }
            // 应用端公共js（plugins/{name}/js/{admin|index}/common.js）
            $plugins_js = $control.DS.$plugins_name.DS.'js'.DS.$group.DS.'common.js';
            $plugins_js = file_exists(ROOT_PATH.'static'.DS.$plugins_js) ? $plugins_js : '';
            if(empty($plugins_js))
            {
                // 应用端公共js - 老版本
                $plugins_js = $control.DS.'js'.DS.$plugins_name.DS.$group.DS.'common.js';
                $plugins_js = file_exists(ROOT_PATH.'static'.DS.$plugins_js) ? $plugins_js : '';
            }
        }

        return [
            // 公共
            'common_css'         => $common_css,
            'common_js'          => $common_js,
            // 主题指定
            'theme_import_css'   => $theme_import_css,
            'theme_import_js'    => $theme_import_js,
            // 主题专属
            'other_css'          => $other_css,
            'other_js'           => $other_js,
            // 公共模块
            'module_css'         => $module_css,
            'module_js'          => $module_js,
            // 当前页面
            'page_css'           => $page_css,
            'page_js'            => $page_js,
            // 插件前后端共用
            'plugins_common_css' => $plugins_common_css,
            'plugins_common_js'  => $plugins_common_js,
            // 插件端公共（admin/index）
            'plugins_css'        => $plugins_css,
            'plugins_js'         => $plugins_js,
        ];
    }

    /**
     * 数据隐私脱敏
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-06-15
     * @desc    description
     * @param   [string]          $value [原始数据]
     * @param   [string]          $type  [类型 mobile|email|username]
     */
    public static function DataSecurity($value, $type = 'username')
    {
        if($value === '' || $value === null)
        {
            return '';
        }
        switch($type)
        {
            // 手机号（前3 + 后4）
            case 'mobile' :
                $len = mb_strlen($value, 'utf-8');
                if($len <= 4)
                {
                    return mb_substr($value, 0, 1, 'utf-8').'***';
                }
                if($len <= 7)
                {
                    return mb_substr($value, 0, 2, 'utf-8').'***'.mb_substr($value, -2, null, 'utf-8');
                }
                return mb_substr($value, 0, 3, 'utf-8').'****'.mb_substr($value, -4, null, 'utf-8');

            // 邮箱（@前保留1~2位）
            case 'email' :
                $pos = mb_strpos($value, '@', 0, 'utf-8');
                if($pos === false)
                {
                    return self::DataSecurity($value, 'username');
                }
                $local = mb_substr($value, 0, $pos, 'utf-8');
                $domain = mb_substr($value, $pos, null, 'utf-8');
                $local_len = mb_strlen($local, 'utf-8');
                if($local_len <= 1)
                {
                    $local_security = '*';
                } elseif($local_len == 2)
                {
                    $local_security = mb_substr($local, 0, 1, 'utf-8').'*';
                } else {
                    $local_security = mb_substr($local, 0, 2, 'utf-8').'***';
                }
                return $local_security.$domain;

            // 用户名（前后各1位）
            case 'username' :
            default :
                $len = mb_strlen($value, 'utf-8');
                if($len <= 1)
                {
                    return '*';
                }
                if($len == 2)
                {
                    return mb_substr($value, 0, 1, 'utf-8').'*';
                }
                return mb_substr($value, 0, 1, 'utf-8').'***'.mb_substr($value, -1, null, 'utf-8');
        }
    }

    /**
     * 是否将客服电话/邮箱/QQ 以图片形式展示（页面不出现明文，便于等保类场景）
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-05-13
     */
    public static function IsSensitiveContactImageDisplay()
    {
        return (int) MyC('common_is_sensitive_data_masking', 0, true) === 1;
    }

    /**
     * 敏感联系方式图片地址（实现见 extend/base/TextCreateImage.php）
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-05-13
     * @param    [string]          $text   [展示内容，如电话、邮箱、QQ]
     * @param    [array]           $params [theme=当前PC模板目录名；use_theme_footer_masking_color 缺省 true，false 为多商户（不读页脚主题色）]
     */
    public static function SensitiveContactTextImageUrl($text, $params = [])
    {
        $defaults = [
            'font_size'             => 22,
            'font_size_min'         => 7,
            'canvas_h'              => 36,
            'pad_x'                 => 3,
            'max_inner_width'       => 640,
            'text_vertical_margin'  => 2,
            'color_rgb'             => [0, 0, 0],
            'bg_transparent'        => true,
            'font_variant'          => 'thin',
            'theme'                 => empty($params['theme']) ? ThemeAdminService::DefaultTheme() : trim($params['theme']),
        ];
        $use_theme_footer_masking_color = isset($params['use_theme_footer_masking_color']) ? $params['use_theme_footer_masking_color'] : true;
        $style = array_merge($defaults, ThemeAdminService::SensitiveContactMaskingStyleForTheme($defaults['theme'], $use_theme_footer_masking_color));
        return \base\TextCreateImage::ImageUrl($text, $style);
    }

    /**
     * 读取并解析 iconfont.json（布局图标选择用，走本地文件避免 CDN/跨域读不到）
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-11-20
     * @desc    description
     * @return  [array]        [prefix + list]
     */
    public static function IconfontData()
    {
        static $iconfont_data = null;
        if($iconfont_data !== null)
        {
            return $iconfont_data;
        }

        $result = [
            'prefix' => 'icon-',
            'list'   => [],
        ];
        $file = ROOT_PATH.'static'.DS.'common'.DS.'iconfont'.DS.'iconfont.json';
        if(!file_exists($file))
        {
            $iconfont_data = $result;
            return $iconfont_data;
        }

        $json = json_decode(file_get_contents($file), true);
        if(empty($json) || !is_array($json))
        {
            $iconfont_data = $result;
            return $iconfont_data;
        }

        $prefix = empty($json['css_prefix_text']) ? 'icon-' : $json['css_prefix_text'];
        $list = [];
        if(!empty($json['glyphs']) && is_array($json['glyphs']))
        {
            foreach($json['glyphs'] as $g)
            {
                $font_class = empty($g['font_class']) ? '' : trim($g['font_class']);
                if($font_class === '')
                {
                    continue;
                }
                $name = empty($g['name']) ? $font_class : strval($g['name']);
                $list[] = [
                    'name'       => $name,
                    'font_class' => $font_class,
                    'search'     => strtolower($name.' '.$font_class.' '.$prefix.$font_class),
                ];
            }
        }
        $result['prefix'] = $prefix;
        $result['list'] = $list;
        $iconfont_data = $result;
        return $iconfont_data;
    }
}
?>