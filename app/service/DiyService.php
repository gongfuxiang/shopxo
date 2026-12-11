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
use app\module\DiyModule;
use app\service\ResourcesService;
use app\service\AttachmentService;
use app\service\StoreService;
use app\service\AppMiniUserService;
use app\service\GoodsCategoryService;

/**
 * DIY装修服务层
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2021-02-14
 * @desc    description
 */
class DiyService
{
    // 排除的文件后缀
    /**
     * 手机端首页diy数据
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2024-10-28
     * @desc    description
     * @param   [array]           $params [输入参数]
     */
    public static function AppClientHomeDiyData($params = [])
    {
        return self::AppClientPageDiyData('common_app_home_data_diy_mode', $params, true);
    }

    /**
     * 手机端页面diy数据
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-10-27
     * @desc    未配置或已过期时返回空，调用方继续用系统默认页
     * @param   [string]          $config_key [配置标记]
     * @param   [array]           $params     [输入参数]
     * @param   [boolean]         $is_home    [是否首页，保留首页钩子]
     */
    public static function AppClientPageDiyData($config_key, $params = [], $is_home = false)
    {
        if($is_home || $config_key === 'common_app_home_data_diy_mode')
        {
            $diy_id = self::AppClientHomeDiyId($params);
        } elseif($config_key === 'common_app_goods_detail_data_diy_mode')
        {
            $diy_id = self::AppClientGoodsDetailDiyId($params);
        } elseif($config_key === 'common_app_user_center_data_diy_mode')
        {
            $diy_id = self::AppClientUserCenterDiyId($params);
        } else {
            $diy_id = self::AppClientDiyId($config_key);
        }
        if(empty($diy_id))
        {
            return '';
        }
        return self::DiyData(array_merge($params, ['id'=>intval($diy_id), 'diy_id'=>intval($diy_id)]));
    }

    /**
     * 手机端首页diyid
     * 插件可通过 plugins_service_diy_app_client_home_diy_data 改写 diy_id
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2024-10-28
     * @desc    description
     * @param   [array]           $params [输入参数]
     */
    public static function AppClientHomeDiyId($params = [])
    {
        $diy_id = self::AppClientDiyId('common_app_home_data_diy_mode');
        return self::AppClientDiyIdHook('plugins_service_diy_app_client_home_diy_data', $diy_id, $params);
    }

    /**
     * 手机端商品详情diyid
     * 有 goods_id 时：第一品类→向上找→默认 DIY；公共 init 无 goods_id 时只返回默认
     * 插件可通过 plugins_service_diy_app_client_goods_detail_diy_data 改写 diy_id
     * @param   [array]           $params [输入参数]
     */
    public static function AppClientGoodsDetailDiyId($params = [])
    {
        $diy_id = 0;
        $goods_id = empty($params['goods_id']) ? 0 : intval($params['goods_id']);
        if($goods_id > 0)
        {
            $diy_id = self::AppClientGoodsDetailCategoryDiyId($goods_id);
        }
        if(empty($diy_id))
        {
            $diy_id = self::AppClientDiyId('common_app_goods_detail_data_diy_mode');
        }
        return self::AppClientDiyIdHook('plugins_service_diy_app_client_goods_detail_diy_data', $diy_id, $params);
    }

    /**
     * 商品详情是否启用 DIY（公共 init：默认已配或任意品类已配当前端）
     * 手机端用此状态决定是否先出骨架，最终模板以详情接口为准
     * @param   [array]           $params [输入参数]
     */
    public static function AppClientGoodsDetailDiyEnable($params = [])
    {
        if(!empty(self::AppClientDiyId('common_app_goods_detail_data_diy_mode')))
        {
            return 1;
        }
        $mode = MyC('common_app_goods_detail_category_diy_mode');
        if(empty($mode) || !is_array($mode))
        {
            return 0;
        }
        $client = APPLICATION_CLIENT_TYPE;
        foreach($mode as $clients)
        {
            if(empty($clients) || !is_array($clients) || empty($clients[$client]))
            {
                continue;
            }
            if(self::DiyModeClientDiyId($clients[$client]) > 0)
            {
                return 1;
            }
        }
        return 0;
    }

    /**
     * 按商品第一品类向上匹配 DIY
     * @param   [int]          $goods_id [商品id]
     */
    public static function AppClientGoodsDetailCategoryDiyId($goods_id)
    {
        $goods_id = intval($goods_id);
        if($goods_id <= 0)
        {
            return 0;
        }
        $mode = MyC('common_app_goods_detail_category_diy_mode');
        if(empty($mode) || !is_array($mode))
        {
            return 0;
        }
        // 多品类取关联表第一条（按 join.id 升序）
        $category_id = intval(Db::name('GoodsCategoryJoin')->where(['goods_id'=>$goods_id])->order('id asc')->value('category_id'));
        if($category_id <= 0)
        {
            return 0;
        }
        $client = APPLICATION_CLIENT_TYPE;
        $guard = 0;
        while($category_id > 0 && $guard < 5)
        {
            $guard++;
            $key = (string) $category_id;
            if(!empty($mode[$key]) && is_array($mode[$key]) && !empty($mode[$key][$client]))
            {
                $diy_id = self::DiyModeClientDiyId($mode[$key][$client]);
                if($diy_id > 0)
                {
                    return $diy_id;
                }
            }
            $category_id = intval(Db::name('GoodsCategory')->where(['id'=>$category_id])->value('pid'));
        }
        return 0;
    }

    /**
     * 解析单端 DIY 配置（含有效期校验）
     * @param   [mixed]          $diy [diy_id 或 [diy_id,time_start,time_end]]
     */
    public static function DiyModeClientDiyId($diy)
    {
        $diy_id = 0;
        if(empty($diy))
        {
            return 0;
        }
        if(is_array($diy))
        {
            if(!empty($diy['diy_id']))
            {
                $diy_id = intval($diy['diy_id']);
                if(!empty($diy['time_start']) && strtotime($diy['time_start']) > time())
                {
                    $diy_id = 0;
                }
                if(!empty($diy['time_end']) && strtotime($diy['time_end']) < time())
                {
                    $diy_id = 0;
                }
            }
        } else {
            $diy_id = intval($diy);
        }
        if($diy_id > 0)
        {
            $diy_id = intval(Db::name('Diy')->where([
                ['is_enable', '=', 1],
                ['id', '=', $diy_id],
            ])->value('id'));
        }
        return empty($diy_id) ? 0 : $diy_id;
    }

    /**
     * 后台：商品详情品类 DIY 列表（含分类路径、模板名）
     */
    public static function GoodsDetailCategoryDiyAdminList()
    {
        $mode = MyC('common_app_goods_detail_category_diy_mode');
        if(empty($mode) || !is_array($mode))
        {
            return [];
        }
        $diy_ids = [];
        foreach($mode as $clients)
        {
            if(empty($clients) || !is_array($clients))
            {
                continue;
            }
            foreach($clients as $client_cfg)
            {
                $id = is_array($client_cfg) ? (empty($client_cfg['diy_id']) ? 0 : intval($client_cfg['diy_id'])) : intval($client_cfg);
                if($id > 0)
                {
                    $diy_ids[] = $id;
                }
            }
        }
        $diy_names = empty($diy_ids) ? [] : Db::name('Diy')->where([['id', 'in', array_unique($diy_ids)]])->column('name', 'id');
        $platform = MyConst('common_platform_type');
        $list = [];
        foreach($mode as $category_id=>$clients)
        {
            $category_id = intval($category_id);
            if($category_id <= 0 || empty($clients) || !is_array($clients))
            {
                continue;
            }
            $level = GoodsCategoryService::GoodsCategoryLevel($category_id);
            $client_text = [];
            $field_list = [];
            foreach($platform as $pv)
            {
                if(in_array($pv['value'], ['pc']))
                {
                    continue;
                }
                $cfg = empty($clients[$pv['value']]) ? [] : $clients[$pv['value']];
                $diy_id = is_array($cfg) ? (empty($cfg['diy_id']) ? 0 : intval($cfg['diy_id'])) : intval($cfg);
                if($diy_id <= 0)
                {
                    continue;
                }
                $name = empty($diy_names[$diy_id]) ? ('#'.$diy_id) : $diy_names[$diy_id];
                $client_text[] = $pv['name'].'：'.$name;
                $field_list[] = [
                    'client'     => $pv['value'],
                    'diy_id'     => $diy_id,
                    'time_start' => (is_array($cfg) && !empty($cfg['time_start'])) ? $cfg['time_start'] : '',
                    'time_end'   => (is_array($cfg) && !empty($cfg['time_end'])) ? $cfg['time_end'] : '',
                ];
            }
            if(empty($field_list))
            {
                continue;
            }
            $list[] = [
                'category_id'   => $category_id,
                'category_name' => empty($level['text']) ? ('#'.$category_id) : $level['text'],
                'clients'       => $clients,
                'client_text'   => implode('；', $client_text),
                'field_list'    => $field_list,
            ];
        }
        return $list;
    }

    /**
     * 手机端用户中心diyid
     * 插件可通过 plugins_service_diy_app_client_user_center_diy_data 改写 diy_id
     * @param   [array]           $params [输入参数]
     */
    public static function AppClientUserCenterDiyId($params = [])
    {
        $diy_id = self::AppClientDiyId('common_app_user_center_data_diy_mode');
        return self::AppClientDiyIdHook('plugins_service_diy_app_client_user_center_diy_data', $diy_id, $params);
    }

    /**
     * 装修id钩子，插件给 diy_id 赋值后，公共接口和页面数据用的是同一个结果
     * @param   [string]          $hook_name [钩子名称]
     * @param   [int]             $diy_id    [装修id]
     * @param   [array]           $params    [输入参数]
     */
    private static function AppClientDiyIdHook($hook_name, $diy_id, $params = [])
    {
        MyEventTrigger($hook_name, [
            'hook_name'   => $hook_name,
            'is_backend'  => true,
            'params'      => $params,
            'diy_id'      => &$diy_id,
        ]);
        return intval($diy_id);
    }

    /**
     * 按配置读取当前客户端可用的diy页面id
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-10-27
     * @desc    description
     * @param   [string]          $config_key [配置标记]
     */
    public static function AppClientDiyId($config_key)
    {
        $diy_id = 0;
        $diy_mode = MyC($config_key);
        if(!empty($diy_mode) && is_array($diy_mode) && !empty($diy_mode[APPLICATION_CLIENT_TYPE]))
        {
            $diy = $diy_mode[APPLICATION_CLIENT_TYPE];
            if(!empty($diy))
            {
                if(is_array($diy))
                {
                    if(!empty($diy['diy_id']))
                    {
                        $diy_id = $diy['diy_id'];

                        // 开始时间
                        if(!empty($diy['time_start']) && strtotime($diy['time_start']) > time())
                        {
                            $diy_id = 0;
                        }
                        // 结束时间
                        if(!empty($diy['time_end']) && strtotime($diy['time_end']) < time())
                        {
                            $diy_id = 0;
                        }
                    }
                } else {
                    $diy_id = $diy;
                }
            }
        }
        if(!empty($diy_id))
        {
            $where = [
                ['is_enable', '=', 1],
                ['id', '=', $diy_id],
            ];
            $diy_id = Db::name('Diy')->where($where)->value('id');
        }
        return $diy_id;
    }

    /**
     * diy数据
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2024-09-06
     * @desc    description
     * @param   [array]          $params [输入参数]
     */
    public static function DiyData($params = [])
    {
        $data = null;
        $id = empty($params['diy_id']) ? (empty($params['id']) ? 0 : intval($params['id'])) : intval($params['diy_id']);
        if(!empty($params['id']))
        {
            $ret = self::DiyList(array_merge($params, [
                'n'      => 1,
                'field'  => 'id,config',
                'where'  => [
                    ['is_enable', '=', 1],
                    ['id', '=', $id],
                ],
                'is_config_handle'       => 1,
                'is_config_data_handle'  => 1,
                'is_view'                => 1,
            ]));
            $data = (empty($ret['data']) || empty($ret['data'][0])) ? null : $ret['data'][0];
        }
        return $data;
    }

    /**
     * diy配置是否包含动态参数变量
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-06-15
     * @desc    description
     * @param   [int]             $diy_id [diy id]
     */
    public static function DiyConfigHasDynamicParams($diy_id = 0)
    {
        if(empty($diy_id))
        {
            return false;
        }
        $config = Db::name('Diy')->where(['id'=>intval($diy_id)])->value('config');
        return DiyModule::ConfigHasDynamicParams($config);
    }

    /**
     * 列表
     * @author   Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2021-06-16
     * @desc    description
     * @param   [array]          $params [输入参数]
     */
    public static function DiyList($params = [])
    {
        $where = empty($params['where']) ? [] : $params['where'];
        $field = empty($params['field']) ? '*' : ResourcesService::DbFieldSafeHandle($params['field'], 'Diy');
        $order_by = empty($params['order_by']) ? 'id desc' : ResourcesService::DbOrderBySafeHandle($params['order_by'], 'Diy');
        $m = isset($params['m']) ? intval($params['m']) : 0;
        $n = isset($params['n']) ? intval($params['n']) : 10;

        // 获取数据
        $data = Db::name('Diy')->where($where)->limit($m, $n)->order($order_by)->select()->toArray();
        return DataReturn(MyLang('handle_success'), 0, self::DiyListHandle($data, $params));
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
    public static function DiyListHandle($data, $params = [])
    {
        if(!empty($data))
        {
            $is_config_handle = isset($params['is_config_handle']) && $params['is_config_handle'] == 1;
            foreach($data as &$v)
            {
                // logo
                if(array_key_exists('logo', $v))
                {
                    $v['logo'] = ResourcesService::AttachmentPathViewHandle($v['logo']);
                }

                // 配置处理
                if($is_config_handle && array_key_exists('config', $v))
                {
                    $v['config'] = DiyModule::ConfigViewHandle($v['config'], $params);
                }

                // 类型：公共 / 商品详情（按购买导航识别，供列表展示与编辑入口）
                $v['page_type'] = self::IsGoodsDetailDesign($v) ? 'goods-detail' : 'common';
                $v['page_type_name'] = $v['page_type'] === 'goods-detail' ? MyLang('diy.nav_goods_detail_diy_name') : MyLang('diy.nav_common_diy_name');

                // 时间
                if(array_key_exists('upd_time', $v))
                {
                    $v['upd_time'] = empty($v['upd_time']) ? '' : date('Y-m-d H:i:s', $v['upd_time']);
                }
                if(array_key_exists('add_time', $v))
                {
                    $v['add_time'] = date('Y-m-d H:i:s', $v['add_time']);
                }
            }
        }
        return $data;
    }

    /**
     * 是否商品详情装修
     * 底部为购买导航时，编辑要进入商品详情设计页
     */
    public static function IsGoodsDetailDesign($data = [])
    {
        $config = '';
        if(is_array($data) && array_key_exists('config', $data))
        {
            $config = $data['config'];
        } elseif(!empty($data['id']))
        {
            $config = Db::name('Diy')->where(['id'=>intval($data['id'])])->value('config');
        }
        if(empty($config))
        {
            return false;
        }
        if(!is_array($config))
        {
            $config = json_decode($config, true);
        }
        $key = empty($config['footer']['key']) ? '' : $config['footer']['key'];
        return $key === 'goods-detail-buy-nav' || $key === 'goods-bottom-nav';
    }

    /**
     * 保存
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2021-06-16
     * @desc    description
     * @param   [array]           $params [输入参数]
     */
    public static function DiySave($params = [])
    {
        // 附件
        $attachment = ResourcesService::AttachmentParams($params, ['logo']);

        // 配置信息
        $config = empty($params['config']) ? '' : DiyModule::ConfigSaveHandle($params['config']);

        // 数据
        $data = [
            'logo'       => $attachment['data']['logo'],
            'name'       => empty($params['name']) ? MyLang('common_service.diy.create_name_default').''.date('mdHi') : $params['name'],
            'describe'   => empty($params['describe']) ? '' : $params['describe'],
            'config'     => $config,
            'is_enable'  => isset($params['is_enable']) ? intval($params['is_enable']) : 1,
        ];
        $info = empty($params['id']) ? [] : Db::name('Diy')->where(['id'=>intval($params['id'])])->find();
        if(empty($info) || empty($info['md5_key']))
        {
            $data['md5_key'] = md5(time().GetNumberCode(10).RandomString(10));
        } else {
            $data['md5_key'] = $info['md5_key'];
        }
        if(empty($info))
        {
            $data['add_time'] = time();
            $data_id = Db::name('Diy')->insertGetId($data);
            if($data_id <= 0)
            {
                return DataReturn(MyLang('insert_fail'), -1);
            }
        } else {
            // 安全验证
            $ret = self::DiyLegalCheck($data['md5_key'], $data);
            if($ret['code'] != 0)
            {
                return $ret;
            }
            // 更新数据
            $data_id = intval($params['id']);
            $data['upd_time'] = time();
            if(Db::name('Diy')->where(['id'=>$data_id])->update($data) === false)
            {
                return DataReturn(MyLang('update_fail'), -1);
            }
        }
        return DataReturn(MyLang('operate_success'), 0, $data_id);
    }

    /**
     * 状态更新
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2021-06-23
     * @desc    description
     * @param   [array]           $params [输入参数]
     */
    public static function DiyStatusUpdate($params = [])
    {
        // 请求参数
        $p = [
            [
                'checked_type'      => 'empty',
                'key_name'          => 'id',
                'error_msg'         => MyLang('data_id_error_tips'),
            ],
            [
                'checked_type'      => 'empty',
                'key_name'          => 'field',
                'error_msg'         => MyLang('operate_field_error_tips'),
            ],
            [
                'checked_type'      => 'in',
                'key_name'          => 'state',
                'checked_data'      => [0,1],
                'error_msg'         => MyLang('form_status_range_message'),
            ],
        ];
        $ret = ParamsChecked($params, $p);
        if($ret !== true)
        {
            return DataReturn($ret, -1);
        }

        // 数据更新
        // 操作字段白名单
        $safe_field = ResourcesService::DbUpdateFieldSafeHandle($params['field'], 'Diy');
        if($safe_field === false)
        {
            return DataReturn(MyLang('operate_field_error_tips'), -1);
        }
        if(Db::name('Diy')->where(['id'=>intval($params['id'])])->update([$safe_field=>intval($params['state']), 'upd_time'=>time()]))
        {
           return DataReturn(MyLang('operate_success'), 0);
        }
        return DataReturn(MyLang('operate_fail'), -100);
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
    public static function DiyDelete($params = [])
    {
        // 请求参数
        $p = [
            [
                'checked_type'      => 'empty',
                'key_name'          => 'ids',
                'error_msg'         => MyLang('data_id_error_tips'),
            ],
        ];
        $ret = ParamsChecked($params, $p);
        if($ret !== true)
        {
            return DataReturn($ret, -1);
        }

        // 是否数组
        if(!is_array($params['ids']))
        {
            $params['ids'] = explode(',', $params['ids']);
        }
        $ids = array_values(array_unique(array_filter(array_map('intval', $params['ids']))));
        if(empty($ids))
        {
            return DataReturn(MyLang('data_id_error_tips'), -1);
        }

        // 删除前先取封面，便于按地址清理
        $logo_map = Db::name('Diy')->where([['id', 'in', $ids]])->column('logo', 'id');

        // 删除操作
        if(Db::name('Diy')->where(['id'=>$ids])->delete())
        {
            foreach($ids as $v)
            {
                // 删除附件库（按 path_type）
                AttachmentService::AttachmentPathTypeDelete(self::AttachmentPathTypeValue($v));
                // 封面按地址再删一次（兼容跨端导入路径未入库）
                if(!empty($logo_map[$v]))
                {
                    AttachmentService::AttachmentUrlDelete($logo_map[$v]);
                }
                // 物理目录
                self::DiyUploadDirDelete($v);
            }
            return DataReturn(MyLang('delete_success'), 0);
        }
        return DataReturn(MyLang('delete_fail'), -100);
    }
    
    /**
     * 页面访问统计加1
     * @author   Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2018-10-15
     * @desc    description
     * @param   [array]          $params [输入参数]
     */
    public static function DiyAccessCountInc($params = [])
    {
        if(!empty($params['diy_id']))
        {
            return Db::name('Diy')->where(['id'=>intval($params['diy_id'])])->inc('access_count')->update();
        }
        return false;
    }

    /**
     * 附件标识
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2021-06-23
     * @desc    description
     * @param   [int]          $data_id [数据 id]
     */
    public static function AttachmentPathTypeValue($data_id)
    {
        return 'diy-'.$data_id;
    }

    /**
     * 导入附件路径改写为平台 DIY 目录
     * @author  Devil
     * @version 1.0.0
     * @date    2026-11-17
     * @desc    多商户包 plugins_shop/user_diy、错误 shop_diy → diy/{id}
     * @param   [string]         $content  [路径或配置内容]
     * @param   [int]            $data_id  [新DIY id]
     */
    public static function DiyImportPathHandle($content, $data_id)
    {
        if($content === null || $content === '')
        {
            return $content;
        }
        $data_id = intval($data_id);
        // 统一斜杠，便于跨端包路径匹配
        $content = str_replace('\\', '/', $content);
        $target = '/diy/'.$data_id.'/';
        // 多商户 plugins_shop/user_diy/{shop_id}/{id} → 平台 diy/{id}
        $content = preg_replace('#/plugins_shop/user_diy/\d+/'.$data_id.'/#', $target, $content);
        // 错误目录 shop_diy/{id} → diy/{id}
        $content = str_replace('/shop_diy/'.$data_id.'/', $target, $content);
        return $content;
    }

    /**
     * 删除平台 DIY 附件物理目录
     * @author  Devil
     * @version 1.0.0
     * @date    2026-11-17
     * @param   [int]          $data_id [DIY id]
     */
    public static function DiyUploadDirDelete($data_id)
    {
        $data_id = intval($data_id);
        if($data_id <= 0)
        {
            return;
        }
        $base = ROOT.'public'.DS.'static'.DS.'upload'.DS;
        foreach(['images', 'video', 'file'] as $type)
        {
            $dir = $base.$type.DS.'diy'.DS.$data_id;
            if(is_dir($dir))
            {
                \base\FileUtil::UnlinkDir($dir);
            }
            // 历史从多商户包导入误落到 shop_diy/{diy_id}
            $dir = $base.$type.DS.'shop_diy'.DS.$data_id;
            if(is_dir($dir))
            {
                \base\FileUtil::UnlinkDir($dir);
            }
        }
    }

    /**
     * 下载
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2022-04-17
     * @desc    description
     * @param   [array]           $params [输入参数]
     */
    public static function DiyDownload($params = [])
    {
        // 兼容单个 id / 批量 ids
        $ids = empty($params['ids']) ? (empty($params['id']) ? '' : $params['id']) : $params['ids'];
        if(empty($ids))
        {
            return DataReturn(MyLang('data_id_error_tips'), -1);
        }
        if(!is_array($ids))
        {
            $ids = explode(',', $ids);
        }
        $ids = array_values(array_unique(array_filter(array_map('intval', $ids))));
        if(empty($ids))
        {
            return DataReturn(MyLang('data_id_error_tips'), -1);
        }

        // 单个：保持原逻辑
        if(count($ids) == 1)
        {
            $params['id'] = $ids[0];
            $package = self::DiyDownloadHandle($params);
            if($package['code'] != 0)
            {
                return $package;
            }
            if(\base\FileUtil::DownloadFile($package['data']['file'], $package['data']['data']['name'].'_v'.date('YmdHis').'.zip', true))
            {
                return DataReturn(MyLang('download_success'), 0);
            }
            return DataReturn(MyLang('download_fail'), -100);
        }

        // 多个：每个 DIY 单独打成设计包，再打进一个外层 zip
        $batch_dir = ROOT.'runtime'.DS.'data'.DS.'diy'.DS.'batch_'.GetNumberCode(6).time();
        \base\FileUtil::CreateDir($batch_dir);
        $created = [];
        foreach($ids as $id)
        {
            $package = self::DiyDownloadHandle(['id'=>$id]);
            if($package['code'] != 0)
            {
                foreach($created as $f)
                {
                    @unlink($f);
                }
                \base\FileUtil::UnlinkDir($batch_dir);
                return $package;
            }
            $src = $package['data']['file'];
            $raw_name = empty($package['data']['data']['name']) ? ('diy_'.$id) : $package['data']['data']['name'];
            $safe = preg_replace('/[\\\\\\/:*?"<>|\\s]+/u', '_', $raw_name);
            $safe = trim($safe, '._');
            if($safe === '')
            {
                $safe = 'diy_'.$id;
            }
            $dest = $batch_dir.DS.$safe.'_'.$id.'.zip';
            if(!@rename($src, $dest))
            {
                if(!@copy($src, $dest))
                {
                    foreach($created as $f)
                    {
                        @unlink($f);
                    }
                    @unlink($src);
                    \base\FileUtil::UnlinkDir($batch_dir);
                    return DataReturn(MyLang('form_generate_zip_message'), -1);
                }
                @unlink($src);
            }
            $created[] = $dest;
        }

        $batch_zip = $batch_dir.'.zip';
        $zip = new \base\ZipFolder();
        if(!$zip->zip($batch_zip, $batch_dir))
        {
            foreach($created as $f)
            {
                @unlink($f);
            }
            \base\FileUtil::UnlinkDir($batch_dir);
            return DataReturn(MyLang('form_generate_zip_message'), -2);
        }
        \base\FileUtil::UnlinkDir($batch_dir);

        if(\base\FileUtil::DownloadFile($batch_zip, 'diy_'.count($ids).'_v'.date('YmdHis').'.zip', true))
        {
            return DataReturn(MyLang('download_success'), 0);
        }
        return DataReturn(MyLang('download_fail'), -100);
    }

    /**
     * 上传到应用商店
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2023-08-17
     * @desc    description
     * @param   [array]           $params [输入参数]
     */
    public static function DiyStoreUpload($params = [])
    {
        // 请求参数
        $p = [
            [
                'checked_type'      => 'empty',
                'key_name'          => 'describe',
                'error_msg'         => MyLang('common_service.diy.form_item_desc_message'),
            ],
            [
                'checked_type'      => 'empty',
                'key_name'          => 'apply_version',
                'error_msg'         => MyLang('common_service.diy.form_item_apply_version_message'),
            ],
        ];
        $ret = ParamsChecked($params, $p);
        if($ret !== true)
        {
            return DataReturn($ret, -1);
        }

        // 生成下载包
        $package = self::DiyDownloadHandle($params);
        if($package['code'] != 0)
        {
            return $package;
        }

        // 帐号信息
        $user = StoreService::AccountsData();
        if(empty($user['accounts']) || empty($user['password']))
        {
            return DataReturn(MyLang('store_account_not_bind_tips'), -300);
        }

        // 上传到远程
        $params['md5_key'] = $package['data']['md5_key'];
        $params['file'] = new \CURLFile($package['data']['file']);
        $ret = StoreService::RemoteStoreData($user['accounts'], $user['password'], MyConfig('shopxo.store_diy_upload_url'), $params, 2);
        // 是个与否都删除本地生成的zip包
        @unlink($package['data']['file']);
        // 返回数据
        return $ret;
    }

    /**
     * 下载处理
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2022-04-17
     * @desc    description
     * @param   [array]           $params [输入参数]
     */
    public static function DiyDownloadHandle($params = [])
    {
        // 请求参数
        $p = [
            [
                'checked_type'      => 'empty',
                'key_name'          => 'id',
                'error_msg'         => MyLang('data_id_error_tips'),
            ],
        ];
        $ret = ParamsChecked($params, $p);
        if($ret !== true)
        {
            return DataReturn($ret, -1);
        }

        // 获取数据
        $data = Db::name('Diy')->where(['id'=>intval($params['id'])])->find();
        if(empty($data))
        {
            return DataReturn(MyLang('data_no_exist_error_tips'), -1);
        }

        // 安全验证
        $ret = self::DiyLegalCheck($data['md5_key'], $data);
        if($ret['code'] != 0)
        {
            return $ret;
        }

        // 目录不存在则创建
        $dir = ROOT.'runtime'.DS.'data'.DS.'diy'.DS.GetNumberCode(6).$data['id'];
        \base\FileUtil::CreateDir($dir);

        // 临时数据id
        $data_id = GetNumberCode(6).time().GetNumberCode(6);

        // 解析下载数据
        $data_config = self::ConfigDownloadHandle($data_id, $data['config'], $dir);

        // 基础信息
        $config = [
            'data_id'   => $data_id,
            'name'      => $data['name'],
            'md5_key'   => $data['md5_key'],
            'logo'      => self::FileSave($data_id, $data['logo'], 'images', $dir),
            'config'    => $data_config,
        ];
        if(@file_put_contents($dir.DS.'config.json', JsonFormat($config)) === false)
        {
            return DataReturn(MyLang('common_service.diy.download_config_file_create_fail_tips'), -1);
        }

        // 生成压缩包
        $dir_zip = $dir.'.zip';
        $zip = new \base\ZipFolder();
        if(!$zip->zip($dir_zip, $dir))
        {
            return DataReturn(MyLang('form_generate_zip_message'), -2);
        }

        // 生成成功删除目录
        \base\FileUtil::UnlinkDir($dir);

        // 返回数据
        return DataReturn('success', 0, [
            'file'     => $dir_zip,
            'config'   => $config,
            'data'     => $data,
            'md5_key'  => $data['md5_key'],
        ]);
    }

    /**
     * 配置数据下载处理
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2022-04-17
     * @desc    description
     * @param   [int]            $data_id [数据id]
     * @param   [array]          $config  [配置数据]
     * @param   [string]         $dir     [存储目录]
     */
    public static function ConfigDownloadHandle($data_id, $config, $dir)
    {
        if(!empty($config))
        {
            // 非数组则解析
            if(!is_array($config))
            {
                $config = json_decode($config, true);
            }

            // 附件处理
            $config = self::ConfigDownloadAnnexHandle($config, $data_id, $dir);
        }
        return $config;
    }

    /**
     * 配置数据下载附件地址处理
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2024-09-05
     * @desc    description
     * @param   [array]          $data [配置数据]
     */
    public static function ConfigDownloadAnnexHandle($data, $data_id, $dir)
    {
        if(!empty($data) && is_array($data))
        {
            $system_first = '/static/app/tabbar/';
            foreach($data as $k=>$v)
            {
                if(!empty($v) && is_array($v))
                {
                    // 附件地址
                    if(!empty($v[0]) && isset($v[0]['url']))
                    {
                        if(!empty($v[0]['url']))
                        {
                            // 排除底部菜单系统默认图标
                            if(stripos($v[0]['url'], $system_first) === false)
                            {
                                $data[$k][0]['url'] = self::FileSave($data_id, $v[0]['url'], ResourcesService::AttachmentTypeMatch($v[0]['url']), $dir);
                            }
                        }

                    // 富文本
                    } elseif(!empty($v['content']) && !empty($v['content']['html']))
                    {
                        $annex = ResourcesService::RichTextMatchContentAttachment($data[$k]['content']['html']);
                        if(!empty($annex) && is_array($annex))
                        {
                            foreach($annex as $rtav)
                            {
                                $data[$k]['content']['html'] = str_replace($rtav, self::FileSave($data_id, $rtav, ResourcesService::AttachmentTypeMatch($rtav), $dir), $data[$k]['content']['html']);
                            }
                        }

                    // 数组继续处理
                    } else {
                        $data[$k] = self::ConfigDownloadAnnexHandle($v, $data_id, $dir);
                    }
                }
            }
        }
        return $data;
    }

    /**
     * 文件保存
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2022-04-18
     * @desc    description
     * @param   [int]             $data_id  [数据id]
     * @param   [string]          $file     [文件地址]
     * @param   [string]          $type     [类型]
     * @param   [string]          $dir      [存储路径]
     */
    public static function FileSave($data_id, $file, $type, $dir)
    {
        if(!empty($file))
        {
            static $diy_file_save_data = [];
            $md5 = md5($file);
            if(!array_key_exists($md5, $diy_file_save_data))
            {
                $arr = explode('/', $file);
                $path = 'static'.DS.'upload'.DS.$type.DS.'diy'.DS.$data_id.DS.date('Y/m/d');
                $filename = $path.DS.$arr[count($arr)-1];
                \base\FileUtil::CreateDir($dir.DS.$path);

                $status = false;
                if(substr($file, 0, 4) == 'http')
                {
                    $temp = ResourcesService::AttachmentPathHandle($file);
                    if(substr($temp, 0, 4) == 'http' || !file_exists(ROOT.'public'.$temp))
                    {
                        // 远程下载
                        $temp_data = RequestGet($file);
                        if(!empty($temp_data))
                        {
                            file_put_contents($dir.DS.$filename, $temp_data);
                            $status = true;
                        }
                    } else {
                        $file = $temp;
                    }
                }
                if(!$status)
                {
                    \base\FileUtil::CopyFile(ROOT.'public'.$file, $dir.DS.$filename);
                }
                $diy_file_save_data[$md5] = DS.$filename;
            }
            return $diy_file_save_data[$md5];
        }
        return '';
    }

    /**
     * 导入
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2022-04-19
     * @desc    description
     * @param   [array]           $params [输入参数]
     */
    public static function DiyUpload($params = [])
    {
        // 文件上传校验
        $error = FileUploadError('file');
        if($error !== true)
        {
            return DataReturn($error, -1);
        }

        // 文件格式化校验
        $type = ResourcesService::ZipExtTypeList();
        if(!in_array($_FILES['file']['type'], $type))
        {
            return DataReturn(MyLang('form_upload_zip_message'), -2);
        }

        // 上传处理
        return self::DiyUploadHandle($_FILES['file']['tmp_name'], $params);
    }
    
    /**
     * 导入处理
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2022-04-19
     * @desc    description
     * @param   [string]         $package_file [软件包地址]
     * @param   [array]          $params       [输入参数]
     */
    public static function DiyUploadHandle($package_file, $params = [])
    {
        // 应用upload目录权限校验
        $app_upload_dir = ROOT.'public'.DS.'static'.DS.'upload';
        if(!is_writable($app_upload_dir))
        {
            return DataReturn(MyLang('common_service.diy.upload_dir_no_power_tips').'['.$app_upload_dir.']', -3);
        }

        if(!ZipPackageFileIsReadablePkMagic($package_file))
        {
            return DataReturn(MyLang('form_open_zip_message').'[-12]', -11);
        }

        // 开始解压文件
        $zip = new \ZipArchive();
        $resource = $zip->open($package_file);
        if($resource !== true)
        {
            return DataReturn(MyLang('form_open_zip_message').'['.$resource.']', -11);
        }

        // 批量包：外层 zip 内含多个独立设计包（无 config.json）
        $batch_ret = self::DiyUploadBatchHandle($zip, $package_file, $params);
        if($batch_ret !== null)
        {
            return $batch_ret;
        }

        // 配置信息
        $config = [];
        $data_id = empty($params['data_id']) ? 0 : intval($params['data_id']);
        $name = '';
        for($i=0; $i<$zip->numFiles; $i++)
        {
            $file = $zip->getNameIndex($i);
            if(stripos($file, 'config.json') !== false)
            {
                if(ZipArchiveEntryRelativePathUnsafe($file))
                {
                    $zip->close();
                    return DataReturn(MyLang('common_service.diy.upload_config_file_handle_fail_tips'), -1);
                }
                // 打开文件资源
                $stream = $zip->getStream($file);
                if($stream === false)
                {
                    $zip->close();
                    return DataReturn(MyLang('common_service.diy.upload_config_file_get_fail_tips'), -1);
                }

                // 获取配置信息并解析
                $file_content = stream_get_contents($stream);
                $config = empty($file_content) ? [] : json_decode($file_content, true);
                if(empty($config) || empty($config['data_id']) || empty($config['name']) || empty($config['md5_key']))
                {
                    $zip->close();
                    return DataReturn(MyLang('common_service.diy.upload_config_file_error_tips'), -1);
                }

                // 安全验证
                $ret = self::DiyLegalCheck($config['md5_key'], $config);
                if($ret['code'] != 0)
                {
                    $zip->close();
                    return $ret;
                }

                // 数据不存在则添加
                if(empty($data_id))
                {
                    $data = [
                        'name'      => $config['name'],
                        'md5_key'   => $config['md5_key'],
                        'describe'  => empty($config['describe']) ? '' : $config['describe'],
                        'add_time'  => time(),
                    ];
                    $data_id = Db::name('Diy')->insertGetId($data);
                    if($data_id <= 0)
                    {
                        $zip->close();
                        return DataReturn(MyLang('insert_fail'), -1);
                    }
                }
                $name = $config['name'];

                // 更新配置信息（id 替换后再改写到平台 diy 目录，兼容多商户包）
                $config_json = empty($config['config']) ? '' : str_replace($config['data_id'], $data_id, json_encode($config['config'], JSON_UNESCAPED_UNICODE));
                $upd_data = [
                    'md5_key'   => $config['md5_key'],
                    'config'    => self::DiyImportPathHandle($config_json, $data_id),
                    'upd_time'  => time(),
                ];
                if(!empty($config['logo']))
                {
                    $logo = str_replace($config['data_id'], $data_id, $config['logo']);
                    $upd_data['logo'] = self::DiyImportPathHandle($logo, $data_id);
                }
                if(Db::name('Diy')->where(['id'=>$data_id])->update($upd_data) === false)
                {
                    $zip->close();
                    return DataReturn(MyLang('update_fail'), -1);
                }
                break;
            }
        }
        if(empty($config) || empty($data_id))
        {
            return DataReturn(MyLang('common_service.diy.upload_config_file_handle_fail_tips'), -1);
        }

        // 文件处理
        $error = 0;
        for($i=0; $i<$zip->numFiles; $i++)
        {
            // 资源文件
            $file = $zip->getNameIndex($i);

            // 排除临时文件和临时目录
            if(strpos($file, '/.') === false && strpos($file, '__') === false)
            {
                if(ZipArchiveEntryRelativePathUnsafe($file))
                {
                    continue;
                }
                // 排除后缀文件
                $pos = strripos($file, '.');
                if($pos !== false)
                {
                    $info = pathinfo($file);
                    if(isset($info['extension']) && ZipPublicDirExtensionIsForbidden($info['extension']))
                    {
                        continue;
                    }
                }

                // 去除第一个目录（为原始数据的id）
                $slash_pos = strpos($file, '/');
                if($slash_pos === false)
                {
                    continue;
                }
                $temp_file = substr($file, $slash_pos + 1);
                if(ZipArchiveEntryRelativePathUnsafe($temp_file))
                {
                    continue;
                }
                if(empty($temp_file) || in_array($temp_file, ['static/', 'static/upload/', 'config.json']))
                {
                    continue;
                }

                // 先替换临时 data_id，再改写到平台 diy 目录（兼容多商户包）
                $mapped = str_replace($config['data_id'], $data_id, $temp_file);
                $mapped = self::DiyImportPathHandle($mapped, $data_id);
                if(ZipArchiveEntryRelativePathUnsafe($mapped))
                {
                    continue;
                }
                $new_file = ROOT.'public'.DS.str_replace('/', DS, $mapped);
                $file_path = substr($new_file, 0, strrpos($new_file, DS));

                // 路径不存在则创建
                \base\FileUtil::CreateDir($file_path);

                // 如果不是目录则写入文件
                if(!is_dir($new_file))
                {
                    // 读取这个文件
                    $stream = $zip->getStream($file);
                    if($stream !== false)
                    {
                        $file_content = stream_get_contents($stream);
                        if($file_content !== false)
                        {
                            if(!file_put_contents($new_file, $file_content))
                            {
                                $error++;
                            }
                        }
                        fclose($stream);
                    }
                }
            }
        }
        // 关闭zip
        $zip->close();

        // 附件同步到数据库
        AttachmentService::AttachmentDiskFilesToDb('diy'.DS.$data_id, self::AttachmentPathTypeValue($data_id), ['name'=>$name]);

        if($error > 0)
        {
            return DataReturn(MyLang('common_service.diy.upload_invalid_packet_tips'), -1);
        }
        return DataReturn(MyLang('import_success'), 0, $data_id);
    }

    /**
     * 批量导入处理（外层 zip 内多个设计包）
     * @author  Devil
     * @version 1.0.0
     * @date    2026-11-17
     * @desc    有 config.json 则返回 null 走单包逻辑；无配置且含嵌套 zip 则批量导入
     * @param   [\ZipArchive]    $zip           [已打开的压缩包]
     * @param   [string]         $package_file  [原包路径]
     * @param   [array]          $params        [输入参数]
     * @return  [array|null]                    [批量结果或 null]
     */
    public static function DiyUploadBatchHandle($zip, $package_file, $params = [])
    {
        $has_config = false;
        $nested_zips = [];
        for($i=0; $i<$zip->numFiles; $i++)
        {
            $file = $zip->getNameIndex($i);
            if($file === false || substr($file, -1) === '/')
            {
                continue;
            }
            if(stripos($file, 'config.json') !== false)
            {
                $has_config = true;
                break;
            }
            if(preg_match('/\.zip$/i', $file) && !ZipArchiveEntryRelativePathUnsafe($file))
            {
                $nested_zips[] = $file;
            }
        }
        // 单包或无可导入子包
        if($has_config || empty($nested_zips))
        {
            return null;
        }

        // 防止递归批量过深
        $depth = empty($params['batch_depth']) ? 0 : intval($params['batch_depth']);
        if($depth >= 2)
        {
            $zip->close();
            return DataReturn(MyLang('common_service.diy.upload_config_file_handle_fail_tips'), -1);
        }

        $temp_dir = ROOT.'runtime'.DS.'data'.DS.'diy'.DS.'import_batch_'.GetNumberCode(6).time();
        \base\FileUtil::CreateDir($temp_dir);
        $success = 0;
        $fail = 0;
        $ids = [];
        foreach($nested_zips as $entry)
        {
            $stream = $zip->getStream($entry);
            if($stream === false)
            {
                $fail++;
                continue;
            }
            $content = stream_get_contents($stream);
            fclose($stream);
            if($content === false || $content === '')
            {
                $fail++;
                continue;
            }
            $temp_file = $temp_dir.DS.basename(str_replace(['\\', '/'], DS, $entry));
            if(@file_put_contents($temp_file, $content) === false)
            {
                $fail++;
                continue;
            }
            if(!ZipPackageFileIsReadablePkMagic($temp_file))
            {
                @unlink($temp_file);
                $fail++;
                continue;
            }
            // 批量导入始终新增，不沿用外层 data_id
            $sub_params = $params;
            unset($sub_params['data_id']);
            $sub_params['batch_depth'] = $depth + 1;
            $ret = self::DiyUploadHandle($temp_file, $sub_params);
            @unlink($temp_file);
            if($ret['code'] == 0)
            {
                $success++;
                if(!empty($ret['data']))
                {
                    $ids[] = $ret['data'];
                }
            } else {
                $fail++;
            }
        }
        $zip->close();
        \base\FileUtil::UnlinkDir($temp_dir);

        if($success <= 0)
        {
            return DataReturn(MyLang('common_service.diy.upload_config_file_handle_fail_tips'), -1);
        }
        $msg = MyLang('import_success');
        if($fail > 0)
        {
            $msg .= '（'.MyLang('success_title').$success.'、'.MyLang('fail_title').$fail.'）';
        }
        return DataReturn($msg, 0, ['success'=>$success, 'fail'=>$fail, 'ids'=>$ids]);
    }

    /**
     * 安全判断
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2023-05-26
     * @desc    description
     * @param   [string]         $md5_key  [唯一标识]
     * @param   [array]          $data     [diy数据]
     */
    public static function DiyLegalCheck($md5_key, $data = [])
    {
        if(RequestModule() == 'admin')
        {
            $ret = MyCacheRemember('diy_legal_check_'.$md5_key, function() use($data, $md5_key)
            {
                if(!is_array($data) && !empty($data))
                {
                    $data = json_decode($data, true);
                }
                if(!empty($data) && is_array($data) && isset($data['config']))
                {
                    unset($data['config']);
                }
                $check_params = [
                    'type'      => 'diy',
                    'config'    => $data,
                    'plugins'   => $md5_key,
                ];
                return StoreService::PluginsLegalCheck($check_params);
            }, 3600);
            if(!in_array($ret['code'], [0, -9999]))
            {
                return $ret;
            }
        }
        return DataReturn('success', 0);
    }

    /**
     * 预览数据
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2024-09-05
     * @desc    description
     * @param   [array]           $data [diy数据]
     */
    public static function DiyPreviewData($data = [])
    {
        // 数据
        if(empty($data))
        {
            return DataReturn(MyLang('no_data'), -1);
        }

        // 商品详情 DIY 依赖具体商品页，不支持独立预览/二维码
        if(self::IsGoodsDetailDesign($data))
        {
            return DataReturn(MyLang('common_service.diy.goods_detail_preview_not_support_tips'), -1);
        }

        // h5地址
        $h5_url = MyC('common_app_h5_url');

        // 生成各平台二维码
        $qrcode = [];
        $platform = MyConst('common_platform_type');
        if(!empty($platform) && is_array($platform))
        {
            // 自定义路径和名称
            $time_dir = date('Y/m/d', is_numeric($data['add_time']) ? $data['add_time'] : strtotime($data['add_time']));
            $filename = $data['id'].'.png';

            // 地址信息
            $page = 'pages/diy/diy';
            $query = 'id='.$data['id'];
            // h5地址拼接
            if(!empty($h5_url))
            {
                $h5_url .= $page.'?'.$query;
            }
            foreach($platform as $v)
            {
                // 存储信息
                $path = 'download'.DS.'diy'.DS.'qrcode'.DS.$v['value'].DS.$time_dir.DS;
                // 二维码处理参数
                $dir_params = [
                    'path'      => DS.$path,
                    'filename'  => $filename,
                    'dir'       => ROOT.'public'.DS.$path.$filename,
                ];
                $status = false;
                if(!file_exists($dir_params['dir']))
                {
                    // 根据平台处理
                    switch($v['value'])
                    {
                        // h5
                        case 'h5' :
                            if(!empty($h5_url))
                            {
                                $ret = (new \base\Qrcode())->Create(array_merge($dir_params, ['content'=>$h5_url]));
                                if($ret['code'] == 0)
                                {
                                    $status = true;
                                }
                            }
                            break;

                        // 微信
                        case 'weixin' :
                            $appid = AppMiniUserService::AppMiniConfig('common_app_mini_weixin_appid');
                            $appsecret = AppMiniUserService::AppMiniConfig('common_app_mini_weixin_appsecret');
                            if(!empty($appid) && !empty($appsecret))
                            {
                                $request_params = [
                                    'page'  => $page,
                                    'scene' => $query,
                                    'width' => 300,
                                ];
                                $ret = (new \base\Wechat($appid, $appsecret))->MiniQrCodeCreate($request_params);
                                if($ret['code'] == 0)
                                {
                                    if(\base\FileUtil::CreateDir(ROOT.'public'.DS.$path))
                                    {
                                        if(@file_put_contents($dir_params['dir'], $ret['data']) !== false)
                                        {
                                            $status = true;
                                        }
                                    }
                                }
                            }
                            break;

                        // 支付宝小程序
                        case 'alipay' :
                            $appid = AppMiniUserService::AppMiniConfig('common_app_mini_alipay_appid');
                            if(!empty($appid))
                            {
                                $request_params = [
                                    'appid' => $appid,
                                    'page'  => $page,
                                    'scene' => $query,
                                    'width' => 300,
                                ];
                                $ret = (new \base\Alipay())->MiniQrCodeCreate($request_params);
                                if($ret['code'] == 0)
                                {
                                    if(\base\FileUtil::CreateDir(ROOT.'public'.DS.$path))
                                    {
                                        if(@file_put_contents($dir_params['dir'], RequestGet($ret['data'])) !== false)
                                        {
                                            $status = true;
                                        }
                                    }
                                }
                            }
                            break;

                        // 头条小程序
                        case 'toutiao' :
                            $config = [
                                'appid'   => AppMiniUserService::AppMiniConfig('common_app_mini_toutiao_appid'),
                                'secret'  => AppMiniUserService::AppMiniConfig('common_app_mini_toutiao_appsecret'),
                            ];
                            if(!empty($config['appid']) && !empty($config['secret']))
                            {
                                $request_params = [
                                    'page'  => $page,
                                    'scene' => $query,
                                    'width' => 300,
                                ];
                                $ret = (new \base\Toutiao($config))->MiniQrCodeCreate($request_params);
                                if($ret['code'] == 0)
                                {
                                    if(\base\FileUtil::CreateDir(ROOT.'public'.DS.$path))
                                    {
                                        if(@file_put_contents($dir_params['dir'], $ret['data']) !== false)
                                        {
                                            $status = true;
                                        }
                                    }
                                }
                            }
                            break;

                        // 百度小程序
                        case 'baidu' :
                            $config = [
                                'appid'   => AppMiniUserService::AppMiniConfig('common_app_mini_baidu_appid'),
                                'key'     => AppMiniUserService::AppMiniConfig('common_app_mini_baidu_appkey'),
                                'secret'  => AppMiniUserService::AppMiniConfig('common_app_mini_baidu_appsecret'),
                            ];
                            if(!empty($config['appid']) && !empty($config['key']) && !empty($config['secret']))
                            {
                                $request_params = [
                                    'page'  => $page,
                                    'scene' => $query,
                                    'width' => 300,
                                ];
                                $ret = (new \base\Baidu($config))->MiniQrCodeCreate($request_params);
                                if($ret['code'] == 0)
                                {
                                    if(\base\FileUtil::CreateDir(ROOT.'public'.DS.$path))
                                    {
                                        if(@file_put_contents($dir_params['dir'], $ret['data']) !== false)
                                        {
                                            $status = true;
                                        }
                                    }
                                }
                            }
                            break;

                        // 快手小程序
                        case 'kuaishou' :
                            $appid = AppMiniUserService::AppMiniConfig('common_app_mini_kuaishou_appid');
                            if(!empty($appid))
                            {
                                $url = 'kwai://miniapp?appId='.$appid.'&KSMP_source=011012&KSMP_internal_source=011012&path='.urlencode($page.'?'.$query);
                                $ret = (new \base\Qrcode())->Create(array_merge($dir_params, ['content'=>$url]));
                                if($ret['code'] == 0)
                                {
                                    $status = true;
                                }
                            }
                            break;
                    }
                } else {
                    $status = true;
                }
                if($status)
                {
                    if(($v['value'] == 'h5' && !empty($h5_url)) || $v['value'] != 'h5')
                    {
                        $qrcode[] = [
                            'name'    => $v['name'],
                            'type'    => $v['value'],
                            'url'     => ($v['value'] == 'h5') ? $h5_url : '',
                            'qrcode'  => ResourcesService::AttachmentPathViewHandle($dir_params['path'].$dir_params['filename']),
                        ];
                    }
                }
            }
        }
        return DataReturn('success', 0, [
            'qrcode'  => $qrcode,
            'h5_url'  => $h5_url,
        ]);
    }

    /**
     * 模板市场
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2022-04-19
     * @desc    description
     * @param   [array]           $params [输入参数]
     */
    public static function DiyMarket($params = [])
    {
        $params['type'] = 'diy';
        return StoreService::PackageDataList($params);
    }
}
?>