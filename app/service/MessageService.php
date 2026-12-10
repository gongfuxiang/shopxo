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

/**
 * 消息服务层
 * @author   Devil
 * @blog     http://gong.gg/
 * @version  0.0.1
 * @datetime 2016-12-01T21:51:08+0800
 */
class MessageService
{
    /**
     * 消息添加
     * @author   Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2018-09-21
     * @desc    description
     * @param    [int]              $user_id        [用户id]
     * @param    [string]           $title          [标题]
     * @param    [string]           $detail         [内容]
     * @param    [string]           $business_type  [业务类型（英文 key，系统如 order/integral；插件建议 plugins_插件名_业务）]
     * @param    [int]              $business_id    [业务id]
     * @param    [int]              $type           [类型（默认0  普通消息）]
     * @return   [boolean]                          [成功true, 失败false]
     */
    public static function MessageAdd($user_id, $title, $detail, $business_type = '', $business_id = 0, $type = 0)
    {
        $data = [
            'system_type'       => SYSTEM_TYPE,
            'title'             => $title,
            'detail'            => $detail,
            'user_id'           => intval($user_id),
            'business_type'     => empty($business_type) ? self::BusinessTypeNameDefault() : trim($business_type),
            'business_id'       => intval($business_id),
            'type'              => intval($type),
            'is_read'           => 0,
            'add_time'          => time(),
        ];
        $message_id = Db::name('Message')->insertGetId($data);
        if($message_id > 0)
        {
            // 消息添加钩子
            $hook_name = 'plugins_service_message_add';
            MyEventTrigger($hook_name, [
                'hook_name'     => $hook_name,
                'is_backend'    => true,
                'data'          => $data,
                'data_id'       => $message_id,
            ]);
            return true;
        }
        return false;
    }

    /**
     * 前端消息列表条件
     * @author   Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2018-09-29
     * @desc    description
     * @param   [array]          $params [输入参数]
     */
    public static function MessageListWhere($params = [])
    {
        // 条件初始化
        $where = [
            ['is_delete_time', '=', 0],
        ];

        // id
        if(!empty($params['id']))
        {
            $where[] = ['id', '=', $params['id']];
        }

        // 用户id
        if(!empty($params['user']))
        {
            $where[] = ['user_id', '=', $params['user']['id']];
        }
        
        // 关键字
        if(!empty($params['keywords']))
        {
            $where[] = ['title|detail', 'like', '%'.$params['keywords'].'%'];
        }

        // 是否更多条件
        if(isset($params['is_more']) && $params['is_more'] == 1)
        {
            // 等值
            if(!empty($params['business_type']))
            {
                $where[] = ['business_type', '=', $params['business_type']];
            }
            if(isset($params['type']) && $params['type'] > -1)
            {
                $where[] = ['type', '=', intval($params['type'])];
            }
            if(isset($params['is_read']) && $params['is_read'] > -1)
            {
                $where[] = ['is_read', '=', intval($params['is_read'])];
            }

            if(!empty($params['time_start']))
            {
                $where[] = ['add_time', '>', strtotime($params['time_start'])];
            }
            if(!empty($params['time_end']))
            {
                $where[] = ['add_time', '<', strtotime($params['time_end'])];
            }
        }

        return $where;
    }

    /**
     * 消息总数
     * @author   Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2018-09-29
     * @desc    description
     * @param   [array]          $where [条件]
     */
    public static function MessageTotal($where = [])
    {
        // 消息总数读取前钩子
        $hook_name = 'plugins_service_message_total_begin';
        MyEventTrigger($hook_name, [
            'hook_name'     => $hook_name,
            'is_backend'    => true,
            'where'         => &$where,
        ]);

        // 获取总数
        return (int) Db::name('Message')->where($where)->count();
    }

    /**
     * 用户消息总数
     * @author   Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2018-09-29
     * @desc    description
     * @param   [array]          $params [输入参数]
     * @return  [int|string]             [超过99则返回 99+]
     */
    public static function UserMessageTotal($params = [])
    {
        // 请求参数
        $p = [
            [
                'checked_type'      => 'empty',
                'key_name'          => 'user',
                'error_msg'         => MyLang('user_info_incorrect_tips'),
            ],
        ];
        $ret = ParamsChecked($params, $p);
        if($ret !== true)
        {
            return 0;
        }
        $total = self::MessageTotal(self::MessageListWhere($params));
        return ($total > 99) ? '99+' : $total;
    }

    /**
     * 列表
     * @author   Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2018-09-29
     * @desc    description
     * @param   [array]          $params [输入参数]
     */
    public static function MessageList($params = [])
    {
        $where = empty($params['where']) ? [] : $params['where'];
        $field = empty($params['field']) ? '*' : ResourcesService::DbFieldSafeHandle($params['field'], 'Message');
        $order_by = empty($params['order_by']) ? 'id desc' : ResourcesService::DbOrderBySafeHandle($params['order_by'], 'Message');
        $m = isset($params['m']) ? intval($params['m']) : 0;
        $n = isset($params['n']) ? intval($params['n']) : 10;

        // 消息列表读取前钩子
        $hook_name = 'plugins_service_message_list_begin';
        MyEventTrigger($hook_name, [
            'hook_name'     => $hook_name,
            'is_backend'    => true,
            'params'        => &$params,
            'where'         => &$where,
            'field'         => &$field,
            'order_by'      => &$order_by,
            'm'             => &$m,
            'n'             => &$n,
        ]);

        // 获取数据列表
        $data = Db::name('Message')->where($where)->field($field)->limit($m, $n)->order($order_by)->select()->toArray();
        return DataReturn(MyLang('handle_success'), 0, self::MessageListHandle($data, $params));
    }

    /**
     * 列表数据处理
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2022-08-01
     * @desc    description
     * @param   [array]          $data   [数据列表]
     * @param   [array]          $params [输入参数]
     */
    public static function MessageListHandle($data, $params = [])
    {
        if(!empty($data))
        {
            // 列表钩子-前面
            $hook_name = 'plugins_service_message_list_handle_begin';
            MyEventTrigger($hook_name, [
                'hook_name'     => $hook_name,
                'is_backend'    => true,
                'params'        => &$params,
                'data'          => &$data,
            ]);

            // 字段列表
            $keys = ArrayKeys($data);
            
            // 用户列表
            if(in_array('user_id', $keys) && isset($params['is_public']) && $params['is_public'] == 0)
            {
                $user_list = UserService::GetUserViewInfo(array_column($data, 'user_id'));
            }

            $common_is_read_list = MyConst('common_is_read_list');
            $common_message_type_list = MyConst('common_message_type_list');
            $default_link_title = MyLang('view_detail_title').' >>';
            $system_link_config = self::SystemMessageLinkConfig();
            $business_type_name_data = self::MessageBusinessTypeNameData();
            foreach($data as &$v)
            {
                // 用户信息
                if(isset($v['user_id']))
                {
                    if(isset($params['is_public']) && $params['is_public'] == 0)
                    {
                        $v['user'] = (!empty($user_list) && is_array($user_list) && array_key_exists($v['user_id'], $user_list)) ? $user_list[$v['user_id']] : [];
                    }
                }

                // 消息类型
                $v['type_text'] = $common_message_type_list[$v['type']]['name'];

                // 业务类型中文名（存英文 key，展示用名称）
                $type = empty($v['business_type']) ? '' : strval($v['business_type']);
                $v['business_type_name'] = (!empty($business_type_name_data[$type]['name'])) ? $business_type_name_data[$type]['name'] : $type;

                // 是否已读
                $v['is_read_text'] = $common_is_read_list[$v['is_read']]['name'];

                // 用户是否已删除
                $v['user_is_delete_time_text'] = ($v['user_is_delete_time'] == 0) ? MyLang('no_title') : MyLang('yes_title');

                // 时间
                $v['add_time_time'] = date('Y-m-d H:i:s', $v['add_time']);
                $v['add_time_date'] = date('Y-m-d', $v['add_time']);

                // 正文纯文本（不再渲染 HTML 链接，详情走 link_data）
                if(isset($v['detail']))
                {
                    $v['detail'] = trim(strip_tags(htmlspecialchars_decode(strval($v['detail']))));
                }

                // 按 business_type 配置生成 link_data（插件可在链接配置钩子追加，也可在列表后面钩子覆盖）
                $v['link_data'] = null;
                $bid = empty($v['business_id']) ? 0 : intval($v['business_id']);
                if($type !== '' && array_key_exists($type, $system_link_config))
                {
                    $link = self::MessageLinkDataByConfig($system_link_config[$type], $bid, $default_link_title);
                    if(!empty($link))
                    {
                        $v['link_data'] = $link;
                    }
                }
            }

            // 列表钩子-后面
            $hook_name = 'plugins_service_message_list_handle_end';
            MyEventTrigger($hook_name, [
                'hook_name'     => $hook_name,
                'is_backend'    => true,
                'params'        => &$params,
                'data'          => &$data,
            ]);
        }
        return $data;
    }

    /**
     * 默认业务类型 key
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-11-12
     * @desc    description
     */
    public static function BusinessTypeNameDefault()
    {
        return 'default';
    }

    /**
     * 业务类型名称数据（英文 key => 展示名）
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-11-12
     * @desc    系统内置 + 插件钩子 plugins_service_message_business_type_name 追加
     */
    public static function MessageBusinessTypeNameData()
    {
        static $result = null;
        if($result !== null)
        {
            return $result;
        }

        $integral_msg = MyLang('common_service.integral.add_message_data');
        $data = [
            self::BusinessTypeNameDefault() => [
                'id'    => self::BusinessTypeNameDefault(),
                'name'  => MyLang('common_service.message.save_business_type_default'),
            ],
            OrderService::BusinessTypeName() => [
                'id'    => OrderService::BusinessTypeName(),
                'name'  => MyLang('order_title'),
            ],
            OrderAftersaleService::BusinessTypeName() => [
                'id'    => OrderAftersaleService::BusinessTypeName(),
                'name'  => MyLang('common_service.orderaftersale.refund_message_business_type_name'),
            ],
            IntegralService::BusinessTypeName() => [
                'id'    => IntegralService::BusinessTypeName(),
                'name'  => empty($integral_msg['title']) ? 'integral' : $integral_msg['title'],
            ],
        ];

        // 插件追加业务类型中文名
        $hook_name = 'plugins_service_message_business_type_name';
        MyEventTrigger($hook_name, [
            'hook_name'     => $hook_name,
            'is_backend'    => true,
            'data'          => &$data,
        ]);

        $result = $data;
        return $result;
    }

    /**
     * 业务类型展示映射（含库中已有未登记类型）
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-11-12
     * @desc    供动态表格 view_data 使用，key=business_type
     */
    public static function MessageBusinessTypeNameViewData()
    {
        $map = self::MessageBusinessTypeNameData();
        $types = Db::name('Message')->group('business_type')->column('business_type');
        if(!empty($types) && is_array($types))
        {
            foreach($types as $type)
            {
                $type = strval($type);
                if($type === '' || isset($map[$type]))
                {
                    continue;
                }
                $map[$type] = [
                    'id'    => $type,
                    'name'  => $type,
                ];
            }
        }
        return $map;
    }

    /**
     * 业务类型筛选列表（库中已有类型 + 展示名）
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-11-12
     * @desc    description
     */
    public static function MessageBusinessTypeList()
    {
        $types = Db::name('Message')->group('business_type')->column('business_type');
        if(empty($types) || !is_array($types))
        {
            return [];
        }
        $map = self::MessageBusinessTypeNameData();
        $result = [];
        foreach($types as $type)
        {
            $type = strval($type);
            if($type === '')
            {
                continue;
            }
            $result[] = [
                'id'    => $type,
                'name'  => (!empty($map[$type]['name'])) ? $map[$type]['name'] : $type,
            ];
        }
        return $result;
    }

    /**
     * 系统消息业务链接配置
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-11-12
     * @desc    key=business_type（英文）
     *          web=PC路径（home/api/admin 短路径，或 plugins://插件/控制器/方法）
     *          app=小程序路径
     *          web_key/app_key=各端参数名（可不同，空则不带参）
     *          module=home|api|admin（默认 home）
     *          title=链接文案（可选）
     */
    public static function SystemMessageLinkConfig()
    {
        $data = [
            // 订单详情
            OrderService::BusinessTypeName() => [
                'web'     => 'order/detail',
                'app'     => '/pages/user-order-detail/user-order-detail',
                'web_key' => 'id',
                'app_key' => 'id',
                'module'  => 'home',
            ],
            // 订单售后详情
            OrderAftersaleService::BusinessTypeName() => [
                'web'     => 'orderaftersale/detail',
                'app'     => '/pages/user-orderaftersale-detail/user-orderaftersale-detail',
                'web_key' => 'id',
                'app_key' => 'id',
                'module'  => 'home',
            ],
            // 积分列表
            IntegralService::BusinessTypeName() => [
                'web'     => 'userintegral/index',
                'app'     => '/pages/user-integral/user-integral',
                'web_key' => '',
                'app_key' => '',
                'module'  => 'home',
            ],
        ];

        // 插件追加链接配置
        $hook_name = 'plugins_service_message_link_config';
        MyEventTrigger($hook_name, [
            'hook_name'     => $hook_name,
            'is_backend'    => true,
            'data'          => &$data,
        ]);

        return $data;
    }

    /**
     * 按链接配置生成 link_data
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-11-12
     * @desc    description
     * @param   [array]          $cfg           [链接配置]
     * @param   [int]            $business_id   [业务id]
     * @param   [string]         $default_title [默认标题]
     */
    public static function MessageLinkDataByConfig($cfg, $business_id = 0, $default_title = '')
    {
        if(empty($cfg) || !is_array($cfg))
        {
            return null;
        }
        $business_id = intval($business_id);
        $web_key = empty($cfg['web_key']) ? '' : strval($cfg['web_key']);
        $app_key = empty($cfg['app_key']) ? '' : strval($cfg['app_key']);
        // 任一端需要参数却没有业务id则跳过
        if(($web_key !== '' || $app_key !== '') && $business_id <= 0)
        {
            return null;
        }

        $link = ['web'=>'', 'app'=>''];
        foreach(['web', 'app'] as $client)
        {
            switch($client)
            {
                // PC
                case 'web' :
                    $link['web'] = self::MessageWebUrlByConfig($cfg, $business_id);
                    break;
                // 手机
                case 'app' :
                    $app = empty($cfg['app']) ? '' : strval($cfg['app']);
                    if($app !== '' && $app_key !== '')
                    {
                        $app .= (strpos($app, '?') === false ? '?' : '&').$app_key.'='.$business_id;
                    }
                    $link['app'] = $app;
                    break;
            }
        }
        if($link['web'] === '' && $link['app'] === '')
        {
            return null;
        }
        if($default_title === '')
        {
            $default_title = MyLang('view_detail_title').' >>';
        }
        return [
            'web'   => $link['web'],
            'app'   => $link['app'],
            'title' => empty($cfg['title']) ? $default_title : strval($cfg['title']),
        ];
    }

    /**
     * 按配置生成 PC 链接
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-11-12
     * @desc    module=home|api|admin；web 支持 plugins://插件/控制器/方法
     * @param   [array]          $cfg         [链接配置]
     * @param   [int]            $business_id [业务id]
     */
    public static function MessageWebUrlByConfig($cfg, $business_id = 0)
    {
        $web = empty($cfg['web']) ? '' : trim(strval($cfg['web']));
        if($web === '')
        {
            return '';
        }
        $module = empty($cfg['module']) ? 'home' : strval($cfg['module']);
        $web_key = empty($cfg['web_key']) ? '' : strval($cfg['web_key']);
        $params = ($web_key !== '' && $business_id > 0) ? [$web_key=>$business_id] : [];

        // 插件地址 plugins://name/control/action
        if(stripos($web, 'plugins://') === 0)
        {
            $arr = explode('/', trim(substr($web, 10), '/'));
            $plugins_name = empty($arr[0]) ? '' : $arr[0];
            if($plugins_name === '')
            {
                return '';
            }
            $plugins_control = empty($arr[1]) ? 'index' : $arr[1];
            $plugins_action = empty($arr[2]) ? 'index' : $arr[2];
            switch($module)
            {
                case 'admin' :
                    return PluginsAdminUrl($plugins_name, $plugins_control, $plugins_action, $params);
                case 'api' :
                    return PluginsApiUrl($plugins_name, $plugins_control, $plugins_action, $params);
                default :
                    return PluginsHomeUrl($plugins_name, $plugins_control, $plugins_action, $params);
            }
        }

        // 系统模块路径（已带模块前缀则不再拼接）
        $path = $web;
        switch($module)
        {
            case 'admin' :
                if(stripos($path, 'admin/') !== 0)
                {
                    $path = 'admin/'.$path;
                }
                break;
            case 'api' :
                if(stripos($path, 'api/') !== 0)
                {
                    $path = 'api/'.$path;
                }
                break;
            default :
                if(stripos($path, 'index/') !== 0 && stripos($path, 'admin/') !== 0 && stripos($path, 'api/') !== 0)
                {
                    $path = 'index/'.$path;
                }
                break;
        }
        return MyUrl($path, $params);
    }

    /**
     * 消息更新未已读
     * @author   Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2018-10-15
     * @desc    description
     * @param   [array]          $params [输入参数]
     */
    public static function MessageRead($params = [])
    {
        // 请求参数
        $p = [
            [
                'checked_type'      => 'empty',
                'key_name'          => 'user',
                'error_msg'         => MyLang('user_info_incorrect_tips'),
            ]
        ];
        $ret = ParamsChecked($params, $p);
        if($ret !== true)
        {
            return DataReturn($ret, -1);
        }

        // 更新用户未读消息为已读
        $where = ['user_id'=>$params['user']['id'], 'is_read'=>0];
        $ret = Db::name('Message')->where($where)->update(['is_read'=>1]);
        return DataReturn(MyLang('handle_success'), 0, $ret);
    }

    /**
     * 删除
     * @author   Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2018-12-18
     * @desc    description
     * @param   [array]          $params [输入参数]
     */
    public static function MessageDelete($params = [])
    {
        // 参数是否有误
        if(empty($params['ids']))
        {
            return DataReturn(MyLang('data_id_error_tips'), -1);
        }
        // 是否数组
        if(!is_array($params['ids']))
        {
            $params['ids'] = explode(',', $params['ids']);
        }

        // 删除操作
        if(Db::name('Message')->where(['id'=>$params['ids']])->delete())
        {
            return DataReturn(MyLang('delete_success'), 0);
        }

        return DataReturn(MyLang('delete_fail'), -100);
    }
}
?>