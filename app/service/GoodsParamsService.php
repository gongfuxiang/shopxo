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
use app\service\GoodsCategoryService;
use app\service\I18nService;

/**
 * 商品参数服务层
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2020-11-27
 * @desc    description
 */
class GoodsParamsService
{
    /**
     * 商品分类参数模板
     * @author   Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2018-12-18
     * @desc    description
     * @param   [array]          $params [输入参数]
     */
    public static function GoodsCategoryParamsTemplateList($params = [])
    {
        // 请求类型
        $p = [
            [
                'checked_type'      => 'empty',
                'key_name'          => 'category_ids',
                'error_msg'         => MyLang('common_service.goodsparamstemplate.form_item_category_id_message'),
            ],
        ];
        $ret = ParamsChecked($params, $p);
        if($ret !== true)
        {
            return DataReturn($ret, -1);
        }

        // 获取分类所有分类下级id
        $data = [];
        $ids = GoodsCategoryService::GoodsCategoryItemsIds($params['category_ids']);
        if(!empty($ids))
        {
            $where = [
                ['category_id', 'in', $ids],
                ['is_enable', '=', 1],
            ];
            $data = Db::name('GoodsParamsTemplate')->where($where)->field('id,name,config_count')->order('id desc')->select()->toArray();
            if(empty($data))
            {
                // 子分类没有模板，则向上的分类获取模板
                $ids = GoodsCategoryService::GoodsCategoryParentIds($params['category_ids']);
                if(!empty($ids))
                {
                    $where = [
                        ['category_id', 'in', $ids],
                        ['is_enable', '=', 1],
                    ];
                    $data = Db::name('GoodsParamsTemplate')->where($where)->field('id,name,config_count')->order('id desc')->select()->toArray();
                }
            }
            $data = self::GoodsParamsTemplateListHandle($data, $params);
        }
        return DataReturn(MyLang('operate_success'), 0, $data);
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
    public static function GoodsParamsTemplateListHandle($data, $params = [])
    {
        if(!empty($data))
        {
            // 获取配置数据
            $res = Db::name('GoodsParamsTemplateConfig')->where(['template_id'=>array_column($data, 'id')])->field('id,template_id,scope,name,required,data_type,value')->order('id asc')->select()->toArray();

            // 配置行多语言替换（按模板内行序号）
            I18nService::ParamsTemplateConfigHandle($res);
            $config = [];
            if(!empty($res))
            {
                $scope_list = MyConst('common_goods_parameters_scope_list');
                $data_type_list = MyConst('common_goods_parameters_data_type_list');
                foreach($res as $c)
                {
                    $c['key'] = md5($c['scope'].$c['name'].$c['data_type']);
                    $c['scope_name'] = isset($scope_list[$c['scope']]) ? $scope_list[$c['scope']]['name'] : '';
                    $c['data_type_name'] = isset($data_type_list[$c['data_type']]) ? $data_type_list[$c['data_type']]['name'] : '';
                    $c['value'] = empty($c['value']) ? '' : (in_array($c['data_type'], [1,2]) ? explode("\n", str_replace(["\r\n"], "\n", $c['value'])) : $c['value']);
                    $config[$c['template_id']][] = $c;
                }
            }

            // 商品分类
            $category_names = GoodsCategoryService::GoodsCategoryName(array_unique(array_filter(array_column($data, 'category_id'))));

            // 模板名称多语言替换
            I18nService::DataHandle($data, 'goods_params_template');

            foreach($data as &$v)
            {
                // 参数配置
                $v['config_data'] = empty($config[$v['id']]) ? [] : $config[$v['id']];

                // 商品分类
                $v['category_name'] = (empty($category_names) || empty($v['category_id']) || empty($category_names[$v['category_id']])) ? '' : $category_names[$v['category_id']];

                // 时间
                if(array_key_exists('add_time', $v))
                {
                    $v['add_time'] = date('Y-m-d H:i:s', $v['add_time']);
                }
                if(array_key_exists('upd_time', $v))
                {
                    $v['upd_time'] = empty($v['upd_time']) ? '' : date('Y-m-d H:i:s', $v['upd_time']);
                }
            }
        }
        return $data;
    }

    /**
     * 保存
     * @author   Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2018-12-18
     * @desc    description
     * @param   [array]          $params [输入参数]
     */
    public static function GoodsParamsTemplateSave($params = [])
    {
        // 请求类型
        $p = [
            [
                'checked_type'      => 'empty',
                'key_name'          => 'category_id',
                'error_msg'         => MyLang('common_service.goodsparamstemplate.form_item_category_id_message'),
            ],
            [
                'checked_type'      => 'length',
                'key_name'          => 'name',
                'checked_data'      => '1,80',
                'error_msg'         => MyLang('common_service.goodsparamstemplate.form_item_name_message'),
            ],
        ];
        $ret = ParamsChecked($params, $p);
        if($ret !== true)
        {
            return DataReturn($ret, -1);
        }

        // 获取参数解析并添加
        $config = self::GoodsParamsTemplateHandle($params);
        if($config['code'] != 0)
        {
            return $config;
        }

        // 数据
        $data = [
            'category_id'   => intval($params['category_id']),
            'name'          => $params['name'],
            'config_count'  => count($config['data']),
            'is_enable'     => isset($params['is_enable']) ? intval($params['is_enable']) : 0,
        ];

        // 保存处理钩子
        $hook_name = 'plugins_service_goods_params_template_save_handle';
        $ret = EventReturnHandle(MyEventTrigger($hook_name, [
            'hook_name'     => $hook_name,
            'is_backend'    => true,
            'params'        => &$params,
            'data'          => &$data,
            'data_id'       => isset($params['id']) ? intval($params['id']) : 0,
        ]));
        if(isset($ret['code']) && $ret['code'] != 0)
        {
            return $ret;
        }

        // 启动事务
        Db::startTrans();

        // 捕获异常
        try {
            // 添加/编辑
            if(empty($params['id']))
            {
                $data['add_time'] = time();
                $template_id = Db::name('GoodsParamsTemplate')->insertGetId($data);
                if($template_id <= 0)
                {
                    throw new \Exception(MyLang('insert_fail'));
                }
            } else {
                $data['upd_time'] = time();
                if(Db::name('GoodsParamsTemplate')->where(['id'=>intval($params['id'])])->update($data) === false)
                {
                    throw new \Exception(MyLang('update_fail'));
                } else {
                    $template_id = $params['id'];
                }
            }

            // 删除商品参数
            Db::name('GoodsParamsTemplateConfig')->where(['template_id'=>$template_id])->delete();

            // 参数配置
            if($config['code'] == 0 && !empty($config['data']))
            {
                foreach($config['data'] as &$v)
                {
                    $v['template_id'] = $template_id;
                    $v['add_time'] = time();
                }
                if(Db::name('GoodsParamsTemplateConfig')->insertAll($config['data']) < count($config['data']))
                {
                    throw new \Exception(MyLang('common_service.goodsparamstemplate.save_params_data_insert_fail_tips'));
                }
            }

            // 多语言数据保存（模板名称+配置行、隐藏域未提交则不处理）
            $i18n_data = I18nService::RequestData($params);
            if($i18n_data !== null)
            {
                I18nService::SaveData('goods_params_template', $template_id, $i18n_data);
            }

            // 完成
            Db::commit();
            return DataReturn(MyLang('operate_success'), 0);
        } catch(\Exception $e) {
            Db::rollback();
            return ErrorExceptionDataReturn($e);
        }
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
    public static function GoodsParamsTemplateDelete($params = [])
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

        // 启动事务
        Db::startTrans();

        // 捕获异常
        try {
            // 模板删除
            if(!Db::name('GoodsParamsTemplate')->where(['id'=>$params['ids']])->delete())
            {
                throw new \Exception(MyLang('common_service.goodsparamstemplate.delete_params_template_fail_tips'));
            }

            // 参数配置删除
            if(Db::name('GoodsParamsTemplateConfig')->where(['template_id'=>$params['ids']])->delete() === false)
            {
                throw new \Exception(MyLang('common_service.goodsparamstemplate.delete_params_data_fail_tips'));
            }

            // 多语言数据删除
            I18nService::DeleteData('goods_params_template', $params['ids']);

            // 完成
            Db::commit();
            return DataReturn(MyLang('delete_success'), 0);
        } catch(\Exception $e) {
            Db::rollback();
            return ErrorExceptionDataReturn($e);
        }
    }

    /**
     * 状态更新
     * @author   Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2018-12-18
     * @desc    description
     * @param   [array]          $params [输入参数]
     */
    public static function GoodsParamsTemplateStatusUpdate($params = [])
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
        $safe_field = ResourcesService::DbUpdateFieldSafeHandle($params['field'], 'GoodsParamsTemplate');
        if($safe_field === false)
        {
            return DataReturn(MyLang('operate_field_error_tips'), -1);
        }
        if(Db::name('GoodsParamsTemplate')->where(['id'=>intval($params['id'])])->update([$safe_field=>intval($params['state']), 'upd_time'=>time()]))
        {
            return DataReturn(MyLang('operate_success'), 0);
        }
        return DataReturn(MyLang('operate_fail'), -100);
    }

    /**
     * 商品参数处理
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2020-08-31
     * @desc    description
     * @param   [array]             $params   [输入参数]
     */
    public static function GoodsParamsTemplateHandle($params = [])
    {
        // 展示范围、参数名称、参数值
        if(!empty($params['parameters_scope']) && !empty($params['parameters_name']) && !empty($params['parameters_required']) && !empty($params['parameters_data_type']) && !empty($params['parameters_value']))
        {
            if(is_array($params['parameters_scope']) && is_array($params['parameters_name']) && is_array($params['parameters_required']) && is_array($params['parameters_data_type']) && is_array($params['parameters_value']))
            {
                $data = [];
                foreach($params['parameters_scope'] as $k=>$v)
                {
                    if(isset($params['parameters_name'][$k]) && isset($params['parameters_required'][$k]) && isset($params['parameters_data_type'][$k]) && isset($params['parameters_value'][$k]))
                    {
                        $data[] = [
                            'scope'      => $v,
                            'name'       => $params['parameters_name'][$k],
                            'required'   => $params['parameters_required'][$k],
                            'data_type'  => $params['parameters_data_type'][$k],
                            'value'      => $params['parameters_value'][$k],
                        ];
                    }
                }
                if(!empty($data))
                {
                    return DataReturn(MyLang('handle_success'), 0, $data);
                }
            }
        }
        return DataReturn(MyLang('common_service.goodsparamstemplate.save_params_data_empty_tips'), -1);
    }

    /**
     * 商品参数保存处理
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2020-08-31
     * @desc    description
     * @param   [array]             $params   [输入参数]
     */
    public static function GoodsParamsTemplateSaveHandle($params = [])
    {
        // 展示范围、参数名称、参数值
        if(!empty($params['parameters_scope']) && !empty($params['parameters_name']) && !empty($params['parameters_data_type']) && !empty($params['parameters_value']))
        {
            if(is_array($params['parameters_scope']) && is_array($params['parameters_name']) && is_array($params['parameters_data_type']) && is_array($params['parameters_value']))
            {
                $data = [];
                foreach($params['parameters_scope'] as $k=>$v)
                {
                    if(isset($params['parameters_name'][$k]) && isset($params['parameters_data_type'][$k]) && isset($params['parameters_value'][$k]))
                    {
                        $data[] = [
                            'scope'      => $v,
                            'data_type'  => $params['parameters_data_type'][$k],
                            'name'       => $params['parameters_name'][$k],
                            'value'      => $params['parameters_value'][$k],
                            'md5_key'    => empty($params['parameters_value'][$k]) ? '' : md5($params['parameters_value'][$k]),
                        ];
                    }
                }
                if(!empty($data))
                {
                    return DataReturn(MyLang('handle_success'), 0, $data);
                }
            }
        }
        return DataReturn(MyLang('common_service.goodsparamstemplate.save_params_data_empty_tips'), -1);
    }

    /**
     * 商品参数保存验证
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-04-21
     * @desc    description
     * @param   [array]           $params [输入参数]
     */
    public static function GoodsParamsTemplateSaveCheck($params = [])
    {
        if(MyC('common_is_goods_parameters_custom_mode') != 1)
        {
            // 商品分类id
            if(empty($params['category_ids']))
            {
                $category_ids = empty($params['category_id']) ? [] : (is_array($params['category_id']) ? $params['category_id'] : explode(',', $params['category_id']));
            } else {
                $category_ids = is_array($params['category_ids']) ? $params['category_ids'] : explode(',', $params['category_ids']);
            }
            // 获取商品分类对应的模板
            $parameter_template = self::GoodsCategoryParamsTemplateList(['category_ids'=>$category_ids]);
            if(!empty($parameter_template['data']))
            {
                // 当前已经填写的数据
                $parameter_value = [];
                if(!empty($params['parameter_value']))
                {
                    foreach($params['parameter_value'] as $pv)
                    {
                        if(isset($pv['name']) && isset($pv['data_type']) && isset($pv['value']))
                        {
                            $parameter_value[$pv['name'].$pv['data_type']] = $pv['value'];
                        }
                    }
                }
                // 根据模板验证数据
                foreach($parameter_template['data'] as $ptv)
                {
                    if(!empty($ptv['config_data']) && is_array($ptv['config_data']))
                    {
                        foreach($ptv['config_data'] as $ptvc)
                        {
                            if(isset($ptvc['required']) && $ptvc['required'] == 1 && isset($ptvc['name']) && isset($ptvc['data_type']))
                            {
                                $temp_key = $ptvc['name'].$ptvc['data_type'];
                                if(!array_key_exists($temp_key, $parameter_value) || $parameter_value[$temp_key] === null || $parameter_value[$temp_key] === '')
                                {
                                    $first_msg = ($ptvc['data_type'] == 0) ? MyLang('not_fill_in_error') : MyLang('not_choice_error');
                                    return DataReturn($first_msg.MyLang('goods_params').'('.$ptvc['name'].')', -1);
                                }
                            }
                        }
                    }
                }
            }
        }
        return DataReturn('success', 0);
    }
}
?>