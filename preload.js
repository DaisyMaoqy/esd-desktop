/**
 * 预加载脚本：用 contextBridge 向渲染进程暴露安全 API。
 * 渲染进程不能直接访问 Node / child_process，所有串口操作都通过主进程代理。
 */
'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('esdApi', {
  // 列举串口
  listPorts: () => ipcRenderer.send('list-ports'),
  onPorts: callback => ipcRenderer.on('ports-list', (e, ports) => callback(ports)),

  // 启动/停止采集
  start: cfg => ipcRenderer.send('start采集', cfg),
  stop: () => ipcRenderer.send('stop采集'),

  // 接收采集子进程消息（status / data / error）
  onMessage: callback => ipcRenderer.on('worker-message', (e, msg) => callback(msg)),

  // 悬浮窗显示/隐藏切换
  toggleFloat: () => ipcRenderer.send('toggle-float'),

  // 报警配置（蜂鸣开关 + 黄/橙/红阈值）
  getAlarmConfig: () => ipcRenderer.send('alarm-get-config'),
  setAlarmConfig: cfg => ipcRenderer.send('alarm-set-config', cfg),
  onAlarmConfig: callback => ipcRenderer.on('alarm-config', (e, cfg) => callback(cfg)),

  // 分级蜂鸣指令（主进程判级、等级上升时推送，info:{level,absVolt}）
  onBeep: callback => ipcRenderer.on('alarm-beep', (e, info) => callback(info))
});
