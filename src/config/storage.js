/**
 * @file storage.js
 * @description 存储相关的常量配置模块。定义保存在本地（如 chrome.storage.local）中的键名 (Key) 及版本化规则。
 */

import { APP_NAME } from "./app";

// 存储命名空间独立于发布版本，兼容现有配置；数据迁移由 schema 版本管理。
const STORAGE_NAMESPACE_VERSION = 1;

// --- 浏览器本地存储 (chrome.storage 或 localStorage) 的键名 ---
export const STOKEY_SETTING = `${APP_NAME}_setting_v${STORAGE_NAMESPACE_VERSION}`; // 当前存储版本全局配置缓存键名
export const STOKEY_ONBOARDING = `${APP_NAME}_onboarding`; // 首次安装引导状态；与运行配置分开存储
export const STOKEY_SETTING_BACKUP_V1_BEFORE_V2 = `${STOKEY_SETTING}_backup_v1_before_v2`; // settings v1 升级 v2 前的完整备份
export const STOKEY_RULES = `${APP_NAME}_rules_v${STORAGE_NAMESPACE_VERSION}`; // 当前存储版本网页规则缓存键名
export const STOKEY_RULES_MATHJAX_MIGRATED = `${APP_NAME}_rules_mathjax_v1_migrated`;
export const STOKEY_FAB = `${APP_NAME}_fab`; // 网页翻译悬浮球最近一次位置等配置缓存键名
export const STOKEY_TRANBOX = `${APP_NAME}_tranbox`; // 划词翻译框的最后状态缓存键名
export const STOKEY_SEPARATE_WINDOW = `${APP_NAME}_separate_window`; // 划词翻译独立小窗口的最后边界尺寸(坐标及宽高)缓存键名

// --- 翻译 HTTP 请求的缓存配置 ---
export const CACHE_NAME = `${APP_NAME}_cache`; // 翻译接口响应缓存的 CacheStorage 名称
export const DEFAULT_CACHE_TIMEOUT = 3600 * 24 * 7; // 默认翻译请求缓存有效期 (单位：秒，即 7 天)
