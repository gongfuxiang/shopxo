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
use think\db\exception\DbException;
use think\db\exception\PDOException as ThinkPDOException;
use PDOException;
use Throwable;

/**
 * 错误日志数据
 * @author  Devil
 * @blog    http://gong.gg/
 * @version 1.0.0
 * @date    2020-09-04
 * @desc    description
 */
class ErrorLogService
{
    // 防止写日志本身再触发异常导致递归
    private static $is_logging = false;

    /**
     * 错误日志添加
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2023-11-19
     * @desc    description
     * @param   [array]          $data         [日志数据]
     */
    public static function ErrorLogAdd($data)
    {
        if(Db::name('ErrorLog')->insertGetId($data))
        {
            return DataReturn(MyLang('insert_success'), 0, $data);
        }
        return DataReturn(MyLang('insert_fail'), -1);
    }

    /**
     * 异常写入错误日志（含 SQL、业务侧调用栈位置）
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-03-26
     * @desc    try/catch 吞掉的异常不会进 ExceptionHandle，需主动调用本方法
     * @param   [Throwable]      $exception [异常对象]
     */
    public static function ErrorLogException(Throwable $exception)
    {
        if(self::$is_logging)
        {
            return DataReturn('logging', 0);
        }
        self::$is_logging = true;
        try {
            $request = request();
            $params = $request->param();
            $runtime = round(microtime(true) - app()->getBeginTime(), 10);
            $memory_use = (memory_get_usage() - app()->getBeginMem()) / 1024;
            if($memory_use > 1024)
            {
                $memory_use = $memory_use / 1024;
                if($memory_use > 1024)
                {
                    $memory_use = number_format($memory_use / 1024, 2).'GB';
                } else {
                    $memory_use = number_format($memory_use, 2).'MB';
                }
            } else {
                $memory_use = number_format($memory_use, 2).'KB';
            }

            $sql = self::ExceptionSqlExtract($exception);
            $app_trace = self::ExceptionAppTraceExtract($exception);
            $locate = self::ExceptionAppLocate($app_trace, $exception);

            $message = $exception->getMessage();
            if($sql !== '')
            {
                $message .= "\n[SQL]\n".$sql;
            }
            if(!empty($app_trace))
            {
                $message .= "\n[APP]\n".implode("\n", array_slice($app_trace, 0, 12));
            }

            $request_params = empty($params) ? [] : (is_array($params) ? $params : ['raw'=>$params]);
            if($sql !== '')
            {
                $request_params['__error_sql__'] = $sql;
            }
            if(!empty($app_trace))
            {
                $request_params['__error_app_trace__'] = array_slice($app_trace, 0, 20);
            }

            $data = [
                'message'         => $message,
                'file'            => $locate['file'],
                'line'            => $locate['line'],
                'code'            => method_exists($exception, 'getCode') ? strval($exception->getCode()) : '',
                'ip'              => $request->ip(),
                'uri'             => $request->url(),
                'request_params'  => empty($request_params) ? '' : json_encode($request_params, JSON_UNESCAPED_UNICODE),
                'tsc'             => number_format($runtime, 6),
                'memory_use'      => $memory_use,
                'add_time'        => time(),
            ];
            return self::ErrorLogAdd($data);
        } catch(\Throwable $e) {
            // 写日志失败时不可再递归进 ErrorExceptionDataReturn
            return DataReturn($e->getMessage(), -1);
        } finally {
            self::$is_logging = false;
        }
    }

    /**
     * catch 内返回：先写错误日志再 DataReturn（数据库/系统级异常必记）
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-03-26
     * @desc    description
     * @param   [Throwable]      $exception [异常]
     * @param   [int]            $code      [返回码]
     * @param   [mixed]          $data      [返回数据]
     */
    public static function ErrorLogCatchReturn(Throwable $exception, $code = -1, $data = '')
    {
        if(self::IsRecordableException($exception))
        {
            self::ErrorLogException($exception);
        }
        return DataReturn($exception->getMessage(), $code, $data);
    }

    /**
     * 是否需要记入错误日志（catch 场景）
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-03-26
     * @desc    数据库/系统级异常必记；普通业务 throw new Exception(提示文案) 不记，避免刷屏
     * @param   [Throwable]      $exception [异常]
     */
    public static function IsRecordableException(Throwable $exception)
    {
        if(
            $exception instanceof DbException ||
            $exception instanceof ThinkPDOException ||
            $exception instanceof PDOException ||
            $exception instanceof \Error ||
            $exception instanceof \ErrorException ||
            $exception instanceof \TypeError ||
            $exception instanceof \ParseError
        )
        {
            return true;
        }
        $msg = $exception->getMessage();
        return is_string($msg) && preg_match('/SQLSTATE|SQL syntax|Integrity constraint|Unknown column|Incorrect .+ value|Base table or view not found/i', $msg);
    }

    /**
     * 从数据库异常提取 SQL
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-03-26
     * @desc    description
     * @param   [Throwable]      $exception [异常]
     */
    public static function ExceptionSqlExtract(Throwable $exception)
    {
        if(method_exists($exception, 'getData'))
        {
            $data = $exception->getData();
            if(is_array($data))
            {
                if(!empty($data['Database Status']['Error SQL']))
                {
                    return strval($data['Database Status']['Error SQL']);
                }
                if(!empty($data['Database Status']['ErrorSQL']))
                {
                    return strval($data['Database Status']['ErrorSQL']);
                }
                foreach($data as $item)
                {
                    if(is_array($item))
                    {
                        foreach(['Error SQL', 'ErrorSQL', 'sql', 'SQL'] as $key)
                        {
                            if(!empty($item[$key]) && is_string($item[$key]))
                            {
                                return $item[$key];
                            }
                        }
                    }
                }
            }
        }
        return '';
    }

    /**
     * 提取业务侧（app/）调用栈
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-03-26
     * @desc    description
     * @param   [Throwable]      $exception [异常]
     */
    public static function ExceptionAppTraceExtract(Throwable $exception)
    {
        $result = [];
        $root = str_replace('\\', '/', dirname(__DIR__));
        foreach($exception->getTrace() as $frame)
        {
            if(empty($frame['file']))
            {
                continue;
            }
            $file = str_replace('\\', '/', $frame['file']);
            if(strpos($file, '/vendor/') !== false || strpos($file, '\\vendor\\') !== false)
            {
                continue;
            }
            if(strpos($file, $root) !== 0 && strpos($file, '/app/') === false)
            {
                continue;
            }
            $short = (strpos($file, $root) === 0) ? ltrim(substr($file, strlen($root)), '/') : $file;
            $line = isset($frame['line']) ? intval($frame['line']) : 0;
            $call = '';
            if(!empty($frame['class']))
            {
                $call = $frame['class'].($frame['type'] ?? '::').($frame['function'] ?? '');
            } elseif(!empty($frame['function']))
            {
                $call = $frame['function'];
            }
            $result[] = $short.':'.$line.($call === '' ? '' : ' '.$call);
        }
        return $result;
    }

    /**
     * 业务侧定位文件行号（优先 app 栈顶，否则用异常自身）
     * @author  Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2026-03-26
     * @desc    description
     * @param   [array]          $app_trace  [业务栈]
     * @param   [Throwable]      $exception  [异常]
     */
    public static function ExceptionAppLocate($app_trace, Throwable $exception)
    {
        if(!empty($app_trace[0]) && preg_match('/^(.*?):(\d+)/', $app_trace[0], $m))
        {
            $root = str_replace('\\', '/', dirname(__DIR__));
            $file = $m[1];
            if($file !== '' && $file[0] !== '/' && !preg_match('/^[A-Za-z]:\//', $file))
            {
                $file = $root.'/'.$file;
            }
            return [
                'file' => $file,
                'line' => intval($m[2]),
            ];
        }
        return [
            'file' => $exception->getFile(),
            'line' => intval($exception->getLine()),
        ];
    }

    /**
     * 删除
     * @author   Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2021-11-18
     * @desc    description
     * @param   [array]          $params [输入参数]
     */
    public static function ErrorLogDelete($params = [])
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
        if(Db::name('ErrorLog')->where(['id'=>$params['ids']])->delete())
        {
            return DataReturn(MyLang('delete_success'), 0);
        }
        return DataReturn(MyLang('delete_fail'), -100);
    }

    /**
     * 清空全部
     * @author   Devil
     * @blog    http://gong.gg/
     * @version 1.0.0
     * @date    2021-11-18
     * @desc    description
     * @param   [array]          $params [输入参数]
     */
    public static function ErrorLogAllDelete($params = [])
    {
        $where = [
            ['id', '>', 0]
        ];
        if(Db::name('ErrorLog')->where($where)->delete() === false)
        {
            return DataReturn(MyLang('operate_fail'), -100);
        }
        return DataReturn(MyLang('operate_success'));
    }
}
?>
